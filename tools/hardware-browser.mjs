// Run in Chromium against either app build. Instrumentation is injected by the
// local test server only; source/test hooks are never written to a built page.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,devices} from 'playwright';
const mark='\n}\n</script>\n<script>/* inside the Android app';
const check=`
window.resetForLatch=()=>resetBoard();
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
  Object.assign(d,{latch213:false,x:px,y:y0,ox:px,oy:y0,sy:y0,sx:px,ex:px,ey:y0,lx:px,ly:y0,r:1.65,em:1,_run:1,t0:0,gx:0,gy:1,spd:42,rh:null,thick:false,v126Checked:1,out:2,fq:.03,ph:1.7});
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

 if(type==='cornerOil'||type==='cornerDry'||type.startsWith('green')){
  const green=type.startsWith('green');
  const h=hardware173.find(h=>(green?h.green214?.eye!=null:h.lip213)&&h.a>3&&h.z<W-3&&h.v<H-9);
  if(!h)return null;
  const x=h.a+(h.z-h.a)*(green?(type==='greenInner'?.44:.235):.76),y=h.y-11;
  gMode='down';drip(x,y,1.8,{ty:'oil',col:'#bec2c7',force:1,r:1.75,rootVerified:true});
  const d=drips.at(-1);if(!d)return null;
  Object.assign(d,{x,y,ox:x,oy:y,sy:y,sx:x,ex:x,ey:y,lx:x,ly:y,r:1.75,em:1,_run:1,t0:0,gx:0,gy:1,spd:43,rh:null,thick:false,v126Checked:1,out:2,fq:.03,ph:1.7});
  let q,release;
  for(let n=0;n<240&&!q;n++){runDrips(.016);q=d.fit180}
  if(!q||!q.lip)return null;
  const a=(g,x,y)=>g?.canvas.width?g.getImageData(Math.round(x*dpr),Math.round(y*dpr),1,1).data[3]:0;
  const midX=(q.x+q.lip.corner)*.5,midY=(q.h.y+q.lip.lipY)*.5;
  if(type==='cornerDry'||type==='greenDry'){
   window.__cornerRun213={d,q,alpha:()=>a(overL.x,midX,q.lip.lipY),endpoint:()=>a(baked.x,d.x,d.y-2.5),fast:()=>fastDry};
   return {lip:q.lip,impact:q.x}
  }
  for(let n=0;n<100&&d.fit180;n++)runDrips(.012);
  release={x:d.x,y:d.y};
  const ink={face:a(overL.x,q.x,midY),lip:a(overL.x,midX,q.lip.lipY),
   air:a(overL.x,midX,midY),corner:a(overL.x,q.lip.corner,q.lip.lipY)};
  for(let n=0;n<240&&d.y<release.y+19&&!d.dead;n++)runDrips(.016);
  const xAfter=d.x,fall=d.y-release.y;
  drips.length=0;
  return {impact:q.x,lip:q.lip,release,ink,xAfter,fall,delay:q.frontTime,green:q.h.green214}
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
   Object.assign(flight,{latch213:false,x,y,ox:x,oy:y,sy:y,sx:x,ex:x,ey:y,lx:x,ly:y,r:1.7,em:1,_run:1,t0:0,gx:0,gy:1,spd:45,rh:null,thick:false,v126Checked:1,out:2,fq:.03,ph:1.7});
   flight.green214=false;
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
 const sample=(cx,cy)=>{const X=Math.floor(cx*dpr),Y=Math.floor(cy*dpr);if(fitting.cabinet515){const u=baked.x.getImageData(X,Y,1,1).data,v=bg.x.getImageData(X,Y,1,1).data;return Math.min(255,Math.abs(u[0]-v[0])+Math.abs(u[1]-v[1])+Math.abs(u[2]-v[2]))}return overL.c.width?overL.x.getImageData(X,Y,1,1).data[3]:0};
 const before=sample(x,y+1),snap=uSnap();
 const d={latch213:false,x,y:y+1,gy:1,gx:0,r:1.7,vol:.95,em:1,spd:24,col:'#f8f6f2',pts:[x,y-6,1]};
 const hit=catchFitting180(d,x,y-6),pause=d.fit180?.delay;
 const landed=sample(x,y+1);
 releaseFitting180(d,Math.max(.55,(pause||0)+.02));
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
    await p.evaluate(()=>resetForLatch());
    const corner=await p.evaluate(()=>window.__hardwareBrowser180('cornerOil'));
    assert(corner&&corner.delay>.37&&corner.ink.face>95&&corner.ink.lip>95&&corner.ink.corner>100&&corner.ink.air<10,JSON.stringify({file,corner}));
    assert(Math.abs(corner.release.x-corner.lip.corner)<6&&Math.abs(corner.release.x-corner.impact)>4&&corner.fall>=16&&Math.abs(corner.xAfter-corner.release.x)<4.5,JSON.stringify({file,corner}));
    console.log(file,'live corner release leaves a continuous lip, not a diagonal line:',JSON.stringify(corner));
    await p.evaluate(()=>resetForLatch());
    assert(await p.evaluate(()=>window.__hardwareBrowser180('cornerDry')),file+' dry fixture');
    await p.locator('#dryNow').evaluate(el=>el.click());
    await p.waitForFunction(()=>!window.__cornerRun213.fast(),undefined,{timeout:16000});
    const dry=await p.evaluate(()=>{const t=window.__cornerRun213;return {lip:t.alpha(),endpoint:t.endpoint(),exit:t.q.exit,d:{x:t.d.x,y:t.d.y},corner:t.q.lip.corner}});
    assert(dry.lip>95&&dry.endpoint>20&&dry.exit&&Math.abs(dry.exit.x-dry.corner)<6&&dry.d.y>dry.exit.y+16,JSON.stringify({file,dry}));
    console.log(file,'Fast Dry retained lip and final dripped length:',JSON.stringify(dry));
    await p.evaluate(()=>resetForLatch());
   }
   if(wall==='gbox'){
    for(const mode of ['greenOuter','greenInner']){
     await p.evaluate(()=>resetForLatch());
     const q=await p.evaluate(k=>window.__hardwareBrowser180(k),mode);
     console.log(file,mode,JSON.stringify(q));
     assert(q?.lip.green&&q.delay>.32&&q.ink.face>75&&q.ink.lip>80&&q.ink.air<10&&q.fall>=16,JSON.stringify({file,mode,q}));
     assert.equal(q.lip.corner,mode==='greenOuter'?q.green.left:q.green.inner);
     assert(Math.abs(q.release.x-q.lip.corner)<6&&Math.abs(q.xAfter-q.release.x)<4.5,JSON.stringify({file,mode,q}));
    }
    await p.evaluate(()=>resetForLatch());
    assert(await p.evaluate(()=>window.__hardwareBrowser180('greenDry')),file+' green dry fixture');
    await p.locator('#dryNow').evaluate(el=>el.click());
    await p.waitForFunction(()=>!window.__cornerRun213.fast(),undefined,{timeout:16000});
    const dry=await p.evaluate(()=>{const t=window.__cornerRun213;return {lip:t.alpha(),endpoint:t.endpoint(),exit:t.q.exit,d:{x:t.d.x,y:t.d.y},corner:t.q.lip.corner}});
    assert(dry.lip>80&&dry.endpoint>20&&dry.exit&&Math.abs(dry.exit.x-dry.corner)<6&&dry.d.y>dry.exit.y+16,JSON.stringify({file,dry}));
    console.log(file,'green Fast Dry retained lip and final dripped length:',JSON.stringify(dry));
    await p.evaluate(()=>resetForLatch());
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
