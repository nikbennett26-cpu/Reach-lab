import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,devices} from 'playwright';
// App HTML is unchanged on disk. Inject a probe only into the local QA page.
const token='\n}\n</script>\n<script>/* inside the Android app';
const probe=`
let qa194=false,qaSight194=0,oldPrepare194=prepareWetCover187;
prepareWetCover187=ctx=>{
 const r=oldPrepare194(ctx);
 qa194=!!(r&&stroke.wetOrder194);qaSight194=stroke.cover187?.length||0;return r
};
window.__order194={
 setup(wall,id,app='eptm05',disabled=false){
  window.__rlSel(app,wall);resetBoard();ensureStd();
  const b=BOTTLES.find(q=>q.id===id);
  fillPen(pen,b,true);color=b.colors[0];qa194=false;qaSight194=0;
  Object.assign(pen,{sat:.88,mix:1,life:1,flow:1,capped:false,tipDry:0,_wetOrder194:disabled?0:1,_wetCover187:disabled?0:1});
 },
 sample(x,y){
  const P=dpr,X=Math.round(x*P)-2,Y=Math.round(y*P)-2;
  const avg=o=>{let a=[0,0,0];for(let i=0;i<o.length;i+=4)for(let j=0;j<3;j++)a[j]+=o[i+j]/(o.length/4);return a};
  const log=cleanSeq(recList()).at(-1);
  return {ink:avg(baked.x.getImageData(X,Y,5,5).data),bg:avg(bg.x.getImageData(X,Y,5,5).data),sid:v126InkAt(x,y),wet:wg[inkCell(x,y)],hit:qa194,num:qaSight194,log:log?.wetSites187?.length||0,flag:log?.wetOrder194}
 },
 dry(){wg.fill(0);fw.fill(0);drips.length=0},
 reload(){Object.assign(pen,{sat:.88,mix:1,life:1,flow:1,capped:false,tipDry:0})}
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
  for(const [id,app,dye] of [
   ['std-oil-white','eptm05',false],['std-oil-yellow','eptm05',false],
   ['std-paint-white','bpm85',false],['std-alcohol-navy','eptm05',true],
   ['std-alcohol-red','eptm05',true]]){
   const x=r.width*.56,y=r.height*.49;
   const setup=()=>p.evaluate(a=>window.__order194.setup(...a),['shop',id,app]);
   const sample=(a,b)=>p.evaluate(q=>window.__order194.sample(...q),[a,b]);
   await setup();
   await line(x-48,y,x+48,y);
   const single=await sample(x,y);
   assert(single.sid&&!single.hit&&single.flag===1,JSON.stringify({id,app,single}));
   await setup();
   await line(x,y-48,x,y+48);
   await p.evaluate(()=>window.__order194.reload());
   await line(x-48,y,x+48,y);
   const wet=await sample(x,y),stem=await sample(x,y-30);
   assert(wet.hit&&wet.log>0&&stem.sid&&stem.sid<wet.sid,JSON.stringify({id,app,wet,stem}));
   await setup();
   await line(x,y-48,x,y+48);
   await p.evaluate(()=>{window.__order194.dry();window.__order194.reload()});
   await line(x-48,y,x+48,y);
   const dry=await sample(x,y);
   assert(!dry.hit&&!dry.log,JSON.stringify({id,app,dry}));
   const delta=lum(wet.ink)-lum(single.ink);
   if(dye)assert(delta<1&&lum(wet.ink)>=lum(dry.ink)-9,JSON.stringify({id,app,single,wet,dry,delta}));
   else assert(delta<13&&delta>-16,JSON.stringify({id,app,single,wet,dry,delta}));
   console.log(file,id,app,JSON.stringify({single:lum(single.ink),wet:lum(wet.ink),dry:lum(dry.ink),contacts:wet.log}));
  }
  assert.deepEqual(err,[]);await c.close();
 }
}finally{if(b)await b.close();srv.close()}
