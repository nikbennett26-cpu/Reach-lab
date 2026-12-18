// Run in Chromium against either app build. Instrumentation is injected by the
// local test server only; source/test hooks are never written to a built page.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,devices} from 'playwright';
const mark='\n}\n</script>\n<script>/* inside the Android app';
const check=`
window.__hardwareBrowser180=(type)=>{
 const fitting=hardware173.find(h=>h.catchRun&&h.a>3&&h.z<W-3&&h.y>5&&h.v<H-8);
 if(type==='state')return {wall:cur.id,overlay:overOn&&overL.c.width}; if(type==='latchOil'){
  const h=hardware173.find(h=>h.front207&&h.a>3&&h.z<W-3&&h.v<H-9);
  if(!h)return null;
  const px=h.a+(h.z-h.a)*.76,mid=(h.y+h.v)*.5;
  const alpha=(x,y)=>overL.c.width?overL.x.getImageData(Math.round(x*dpr),Math.round(y*dpr),1,1).data[3]:0;
  // Send the oil-silver run through the real wall, mask and collision path.
  const g0=gMode;gMode='down';
  const y0=h.y-11;
  drip(px,y0,1.6,{ty:'oil',col:'#b9bdc2',force:1,r:1.65,rootVerified:true});
  const d=drips.at(-1);if(!d)return null;
  Object.assign(d,{x:px,y:y0,ox:px,oy:y0,sy:y0,sx:px,ex:px,ey:y0,lx:px,ly:y0,r:1.65,em:1,_run:1,t0:0,gx:0,gy:1,spd:42,rh:null,thick:false,v126Checked:1,out:2,fq:.03,ph:1.7});
  let caught=false,active=0,front=0,side=0,release=null,composited=0,landing=null;
  for(let n=0;n<180&&!d.dead;n++){
   runDrips(.016);
   if(d.fit180?.h===h){caught=true;landing=d.fit180.x}
   if(d.fit180?.h===h&&d.fit180.delay<d.fit180.frontTime*.38){
    compose();
    const v=dctx.getImageData(Math.round(landing*dpr),Math.round(mid*dpr),1,1).data;
    const t=d.fit180.frontTime;d.fit180.frontTime=0;compose();
    const w=dctx.getImageData(Math.round(landing*dpr),Math.round(mid*dpr),1,1).data;
    d.fit180.frontTime=t;
    composited=Math.max(composited,Math.abs(v[0]-w[0])+Math.abs(v[1]-w[1])+Math.abs(v[2]-w[2]));active++;
   }
   if(caught&&!d.fit180&&d.y>h.v){release={x:d.x,y:d.y};break}
  }
  if(landing!=null){for(let dx=-2;dx<=2;dx+=.4)front=Math.max(front,alpha(landing+dx,mid));side=alpha(landing-5,mid)}
  gMode=g0;const i=drips.indexOf(d);if(i>=0)drips.splice(i,1);
  const plate=hardware173.find(k=>k.front207&&k.y>h.y&&k.v>h.v&&landing>=k.a&&landing<=k.z);
  let plateFront=null;
  if(plate&&release?.y>plate.v)for(let dx=-2;dx<=2;dx+=.4)plateFront=Math.max(plateFront||0,alpha(release.x+dx,(plate.y+plate.v)*.5));
  return {caught,front,side,active,composited,release,landing,plateFront,rect:h};
 }

 if(!fitting)return null;
 if(type==='fall'){
  const oldMode=gMode;
  let origin=null;
  for(const h of hardware173.filter(o=>o.catchRun&&o.a>=3&&o.z<=W-3&&o.y>=14&&o.v<H-8)){
   for(const frac of [.72,.28,.52,.8,.2]){
    const x=h.a+(h.z-h.a)*frac,y=h.y-9;
    if(coverHit(x,y)||coverHit(x,y+3))continue;
    origin={x,y};break
   }
   if(origin)break
  }
  if(!origin)return {caught:false,reason:'no exposed downward approach'};
  const {x,y}=origin;
  let flight;
  try{
   gMode='down';drip(x,y,1.3,{ty:'alcpaint',col:'#f8f6f2',r:1.7,force:1,rootVerified:true});
   flight=drips[drips.length-1];if(!flight)return null;
   Object.assign(flight,{x,y,ox:x,oy:y,sy:y,sx:x,ex:x,ey:y,lx:x,ly:y,r:1.7,em:1,_run:1,t0:0,gx:0,gy:1,spd:45,rh:null,thick:false,v126Checked:1,out:2,fq:.03,ph:1.7});
   let caught=false,drained=false,fit,hitX,releaseX,releaseY,dropDx;
   for(let i=0;i<180;i++){
    runDrips(.016);
    if(!caught&&flight.fit180){caught=true;fit=flight.fit180.h;hitX=flight.fit180.x}
    if(caught&&!flight.fit180&&!drained){drained=flight.y>fit.v&&!flight.dead;if(drained){releaseX=flight.x;releaseY=flight.y}}
    if(drained&&flight.y>=releaseY+18){dropDx=Math.abs(flight.x-releaseX);break}
    if(flight.dead||(drained&&flight.fit180))break
   }
   return {caught,drained,offset:drained?Math.abs(releaseX-hitX):null,dropDx,pos:[flight.x,flight.y],fitting:fit,dead:!!flight.dead}
  }finally{gMode=oldMode;const i=drips.indexOf(flight);if(i>=0)drips.splice(i,1)}
 }
 const x=(fitting.a+fitting.z)*.5,y=fitting.y;
 const sample=(cx,cy)=>overL.c.width?overL.x.getImageData(Math.floor(cx*dpr),Math.floor(cy*dpr),1,1).data[3]:0;
 const before=sample(x,y+1),snap=uSnap();
 const d={x,y:y+1,gy:1,gx:0,r:1.7,vol:.95,em:1,spd:24,col:'#f8f6f2',pts:[x,y-6,1]};
 const hit=catchFitting180(d,x,y-6),pause=d.fit180?.delay;
 const landed=sample(x,y+1);
 releaseFitting180(d,.55);
 const after=sample(d.x,d.y-1),finalAlpha=sample(x,y+1);
 const saved=uSnap();uPut(snap);const undo=sample(x,y+1);
 uPut(saved);const redo=sample(x,y+1);uFree(snap);uFree(saved);
 return {wall:cur.id,before,landed,pause,after,finalAlpha,undo,redo,hit,child:d.y>fitting.v,remaining:d.vol,offset:Math.abs(x-d.x),fitting};
};`;
const pages=Object.fromEntries(['index.html','ipad.html'].map(n=>{
 const raw=readFileSync(n,'utf8');assert.equal(raw.split(mark).length,2);return [n,raw.replace(mark,check+mark)]
}));
const server=createServer((req,res)=>{const html=pages[req.url.slice(1)];if(!html){res.writeHead(404).end();return}res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(html)});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const url='http://127.0.0.1:'+server.address().port+'/';let b;
try{
 b=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME,args:['--no-sandbox']}:undefined);
 for(const [file,device] of [['index.html','Pixel 7'],['ipad.html','iPad (gen 7) landscape']]){
  const c=await b.newContext({...devices[device],deviceScaleFactor:1}),p=await c.newPage(),errs=[];
  p.on('pageerror',e=>errs.push(e.message));
  await p.goto(url+file);
  await p.waitForFunction(()=>typeof window.__hardwareBrowser180==='function');
  for(const wall of ['reddoor','gbox','rbox']){
   await p.evaluate(id=>window.__rlSel(null,id),wall);
   await p.waitForTimeout(250);
   if(wall==='reddoor'){
    const l=await p.evaluate(()=>window.__hardwareBrowser180('latchOil'));
    assert(l?.caught&&l.front>80&&l.side<5&&l.active>0&&l.composited>10&&(l.plateFront==null||l.plateFront>45),JSON.stringify({file,l}));
    assert(l.release&&Math.abs(l.release.x-l.landing)<=3.001,JSON.stringify({file,l}));
    console.log(file,'oil silver crosses the front of the Red Door latch:',JSON.stringify(l));
    await p.evaluate(()=>window.__rlSel(null,'reddoor'));
   }
   const q=await p.evaluate(()=>window.__hardwareBrowser180('test'));
   if(!q){console.log(file,wall,'target fittings outside viewport');continue}
   assert.equal(q.wall,wall);assert(q.hit&&q.landed>70&&q.pause>.08,JSON.stringify(q));
   assert(q.undo<q.landed&&Math.abs(q.redo-q.finalAlpha)<=2,JSON.stringify(q));
   assert(q.child&&q.offset<=3.001,JSON.stringify(q));
   const fall=await p.evaluate(()=>window.__hardwareBrowser180('fall'));
   assert(fall?.caught,JSON.stringify(fall));
   if(fall.drained)assert(fall.offset<=3.001&&(fall.dropDx==null||fall.dropDx<=4.5),JSON.stringify(fall));
   console.log(file,wall,'landing, near-vertical underside release and undo/reapply passed; live:',JSON.stringify(fall));
  }
  assert.deepEqual(errs,[]);await c.close();
 }
}finally{if(b)await b.close();server.close()}
