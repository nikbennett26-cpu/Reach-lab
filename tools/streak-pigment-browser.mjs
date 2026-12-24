import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,devices} from 'playwright';
// App HTML is unchanged on disk. Inject a probe only into the local QA page.
const token='\n}\n</script>\n<script>/* inside the Android app';
const probe=`
let result199=null;
const render199=chromeDragFilm189;
chromeDragFilm189=()=>{
 const [X,Y,W0,H0]=sBox(),w=Math.min(W0,stk.c.width-X),h=Math.min(H0,stk.c.height-Y);
 const g=stk.x;
 if(w<2||h<2)return render199();
 const before=g.getImageData(X,Y,w,h),pref=pen._streakAccent199;
 pen._streakAccent199=0;render199();
 const legacy=g.getImageData(X,Y,w,h);
 g.putImageData(before,X,Y);pen._streakAccent199=pref;
 render199();const next=g.getImageData(X,Y,w,h);
 const delta=z=>{let sum=0;for(let k=0;k<before.data.length;k+=4){
  if(before.data[k+3]<150)continue;
  for(let j=0;j<4;j++)sum+=Math.abs(z.data[k+j]-before.data[k+j]);
 }return sum};
 result199={old:delta(legacy),new:delta(next),accent:streakAccent199(stroke.ink)};
};
window.__accent199={
 setup(id){
  window.__rlSel('eptm05','shop');resetBoard();ensureStd();
  const b=BOTTLES.find(q=>q.id===id);fillPen(pen,b,true);color=b.colors[0];
  Object.assign(pen,{sat:.68,mix:1,life:1,flow:1,capped:false,tipDry:0});
 },
 reload(){Object.assign(pen,{sat:.63,mix:1,life:1,flow:1,capped:false,tipDry:0})},
 get(){return {...result199,flag:cleanSeq(recList()).at(-1)?.streakAccent199}}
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
  for(const [id,accent] of [['std-paint-silver',1],['std-oil-yellow',2],['std-oil-white',0]]){
   await p.evaluate(id=>window.__accent199.setup(id),id);
   let seen=0,old=0,modern=0;
   for(let j=0;j<12&&seen<3;j++){
    const x=r.width*.52+j%3*4,y=r.height*(.27+j*.033);
    await p.evaluate(()=>window.__accent199.reload());
    await touch('touchStart',x-48,y+15);
    const pts=[[-41,8],[-33,1],[-24,-4],[-15,-8],[-6,-9],[4,-8],[14,-6],[24,-2],[33,4],[42,14],[48,24]];
    for(const [dx,dy] of pts)await touch('touchMove',x+dx,y+dy);
    await touch('touchEnd');await p.waitForTimeout(45);
    const q=await p.evaluate(()=>window.__accent199.get());
    assert(q.accent===accent&&q.flag===1,JSON.stringify({id,q}));
    if(q.old>12){seen++;old+=q.old;modern+=q.new}
   }
   assert(seen>0,JSON.stringify({file,id,seen}));
   assert(accent?modern>=old*1.21:Math.abs(modern-old)<Math.max(12,old*.025),JSON.stringify({file,id,seen,old,modern}));
   console.log(file,id,JSON.stringify({seen,old,modern}));
  }
  assert.deepEqual(err,[]);await c.close();
 }
}finally{if(b)await b.close();srv.close()}
