// Run in Chromium against either app build. Instrumentation is injected by the
// local test server only; source/test hooks are never written to a built page.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,devices} from 'playwright';
const mark='\n}\n</script>\n<script>/* inside the Android app';
const check=`
window.__contacts200=(test)=>{
 const x=W*.56,y=H*.47;
 const p=(x,y,r=.9)=>({x,y,lx:x,ly:y,lvis:1,lre:r,r:2.7,_run:1,sx:x,sy:y-48,vol:.7,v0:1,col:'#f5f4f2',spd:30});
 if(test==='channels'){
  RCH.clear();rchN=0;chanAdd(x,y,1,9000,1);
  const far=chanNear(x+2.9,y,1,2),near=chanNear(x+1.3,y,1,2),wrongY=chanNear(x,y+6,1,2);
  RCH.clear();rchN=0;return {far,near,wrongY}
 }
 if(test==='tips'){
  const a=p(x,y),b=p(x+2.6,y+.7);
  drips.push(a,b);mergeRuns(.016);
  const apart=!a.dead&&!b.dead&&a.x===x&&b.x===x+2.6;
  b.lx=b.x=x+1.15;mergeRuns(.016);
  const joined=a.dead===1&&!b.dead&&b.x===x+1.15&&b.vol>.7;
  drips.length=0;return {apart,joined,wall:cur.id}
 }
 const wall=cur.id;
 const drops=[];
 try{
  gMode='down';
  for(const [dx,offset] of [[-4,0],[4,1.1]]){
   const px=x+dx,py=y+offset;
   drip(px,py,1.25,{ty:'oil',col:'#f5f4f2',r:1.6,force:1,rootVerified:true});
   const d=drips.at(-1);if(!d||drops.includes(d))return {error:'drop not made',x,y,wall};
   drops.push(d);
   Object.assign(d,{x:px,y:py,ox:px,oy:py-35,sy:py-35,sx:px,ex:px,ey:py-35,lx:px,ly:py,lre:1.1,lvis:1,r:1.6,em:1,_run:1,t0:0,gx:0,gy:1,spd:38,rh:null,thick:false,v126Checked:1,out:2,fq:.03,ph:1.2+offset});
  }
  const [left,right]=drops;let minGap=right.lx-left.lx;
  for(let i=0;i<65;i++){
   runDrips(.016);
   if(left.lvis&&right.lvis)minGap=Math.min(minGap,right.lx-left.lx);
   if(left.dead||right.dead)break
  }
  return {wall,minGap,movement:drops.map(d=>d.y-y),alive:drops.map(d=>!d.dead),geometry:drops.map(d=>[d.x,d.y])};
 }finally{drips.length=0;RCH.clear();rchN=0}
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
  await p.waitForFunction(()=>typeof window.__contacts200==='function');
  for(const wall of ['shop','night']){
   await p.evaluate(id=>window.__rlSel(null,id),wall);
   await p.waitForTimeout(210);
   const tips=await p.evaluate(()=>window.__contacts200('tips'));
   assert(tips.wall===wall&&tips.apart&&tips.joined,JSON.stringify(tips));
   const channel=await p.evaluate(()=>window.__contacts200('channels'));
   assert(channel.far===null&&channel.near!==null&&channel.wrongY===null,JSON.stringify(channel));
   const runs=await p.evaluate(()=>window.__contacts200('runs'));
   assert(!runs.error&&runs.alive.every(Boolean)&&runs.movement.every(v=>v>11)&&runs.minGap>4,JSON.stringify(runs));
   console.log(file,wall,JSON.stringify(runs));
  }
  assert.deepEqual(errs,[]);await c.close();
 }
}finally{if(b)await b.close();server.close()}
