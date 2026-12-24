import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,devices} from 'playwright';
// App HTML is unchanged on disk. Inject a probe only into the local QA page.
const token='\n}\n</script>\n<script>/* inside the Android app';
const probe=`
window.__dyePane192={
 setup(wall,id){
  window.__rlSel('eptm05',wall);resetBoard();ensureStd();
  const b=BOTTLES.find(q=>q.id===id);
  fillPen(pen,b,true);color=b.colors[0];
  Object.assign(pen,{sat:.82,mix:1,life:1,flow:1,capped:false,tipDry:0});
 },
 sample(x,y){
  const P=dpr,X=Math.round(x*P)-2,Y=Math.round(y*P)-2;
  const avg=o=>{let a=[0,0,0];for(let i=0;i<o.length;i+=4)for(let j=0;j<3;j++)a[j]+=o[i+j]/(o.length/4);return a};
  return {ink:avg(baked.x.getImageData(X,Y,5,5).data),bg:avg(bg.x.getImageData(X,Y,5,5).data),sid:v126InkAt(x,y),type:pen.ink,wall:cur.id,active:alcoholGlassActive192(surfAt(x,y),INK[pen.ink],curCol()),flag:cleanSeq(recList()).at(-1)?.alcoholGlass192};
 },
 dry(){wg.fill(0);fw.fill(0);drips.length=0},
 undo(){undoStep()}
};`;
const pages=Object.fromEntries(['index.html','ipad.html'].map(n=>{
 const s=readFileSync(n,'utf8');assert.equal(s.split(token).length,2);return [n,s.replace(token,probe+token)]
}));
const srv=createServer((req,res)=>{
 const page=pages[req.url.slice(1)];if(!page){res.writeHead(404).end();return}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(page)
});
await new Promise(ok=>srv.listen(0,'127.0.0.1',ok));
const root='http://127.0.0.1:'+srv.address().port+'/';let b;
try{
 b=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME,args:['--no-sandbox']}:undefined);
 for(const [file,device] of [['index.html','Pixel 7'],['ipad.html','iPad (gen 7) landscape']]){
  const c=await b.newContext({...devices[device],deviceScaleFactor:1}),p=await c.newPage(),err=[];
  p.on('pageerror',e=>err.push(e.message));
  await c.addInitScript(()=>{for(const k of ['rlGuide','mtbCoach','rlGetApp'])localStorage.setItem(k,'1')});
  await p.goto(root+file);
  for(let i=0;i<4;i++){
   await p.evaluate(()=>{for(const el of document.querySelectorAll('button'))if(/^(start writing|go tagging|got it|not now|done|skip guide)$/i.test(el.textContent.trim())&&el.offsetParent)el.click()});
   await p.waitForTimeout(150);
  }
  const r=await p.locator('#cv').boundingBox(),cdp=await c.newCDPSession(p);
  const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x+r.x,y:y+r.y,force:.65,id:1,radiusX:5,radiusY:5}]});
  async function line(x0,y0,x1,y1){
   await touch('touchStart',x0,y0);
   for(let a=1;a<=16;a++)await touch('touchMove',x0+(x1-x0)*a/16,y0+(y1-y0)*a/16);
   await touch('touchEnd');await p.waitForTimeout(100)
  }
  const lum=([r,g,b])=>.2126*r+.7152*g+.0722*b;
  for(const [wall,hue,id] of [
   ['shop',2,'std-alcohol-navy'],['glass',2,'std-alcohol-navy'],
   ['shop',0,'std-alcohol-red'],['shop',2,'std-alcohol-violet'],['glass',-1,'std-black']]){
   await p.evaluate(([w,id])=>window.__dyePane192.setup(w,id),[wall,id]);
   const x=r.width*.54,y=r.height*.39;
   const sample=(a,b)=>p.evaluate(q=>window.__dyePane192.sample(...q),[a,b]);
   await line(x,y-48,x,y+48);
   const first=await sample(x,y);
   assert(['alcohol','stain','bleed','flow'].includes(first.type)&&first.sid>0&&first.active&&first.flag===1&&(hue<0||first.ink[hue]>first.ink[1]+8),JSON.stringify({file,wall,first}));
   assert(hue<0||first.ink[hue]>15&&first.ink[hue]<242,JSON.stringify(first));
   await p.evaluate(()=>window.__dyePane192.dry());
   await line(x-49,y,x+49,y);
   const cross=await sample(x,y),free=await sample(x+37,y);
   assert(cross.sid>first.sid&&lum(cross.ink)<lum(first.ink)-1,JSON.stringify({file,wall,first,cross,free}));
   await p.evaluate(()=>window.__dyePane192.undo());
   const undo=await sample(x,y);
   assert(Math.abs(lum(undo.ink)-lum(first.ink))<5,JSON.stringify({first,undo}));
   console.log(file,wall,id,JSON.stringify({first,cross,free}));
  }
  assert.deepEqual(err,[]);await c.close();
 }
}finally{if(b)await b.close();srv.close()}
