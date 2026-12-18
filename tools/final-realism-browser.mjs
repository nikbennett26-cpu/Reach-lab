// Run in Chromium against either app build. Instrumentation is injected by the
// local test server only; source/test hooks are never written to a built page.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,devices} from 'playwright';
const mark='\n}\n</script>\n<script>/* inside the Android app';
const check=`
window.__realism182=(mode)=>{
 if(mode==='night'){
  const f=lampMap145();if(!f)return null;
  const c=document.createElement('canvas');c.width=Math.ceil(W/2);c.height=Math.ceil(H/2);
  const g=c.getContext('2d'),p=nightGlint175(g,c.width,c.height,true);
  const X=f.x*c.width/W,Y=f.y*c.height/H;
  g.fillStyle=p;g.fillRect(0,0,c.width,c.height);
  const clip=(v,t)=>Math.max(0,Math.min(t-1,Math.round(v)));
  const grab=(x,y)=>[...g.getImageData(clip(x,c.width),clip(y,c.height),1,1).data];
  const near=grab(X,Y),far=grab(X<c.width/2?c.width-2:1,Y<c.height/2?c.height-2:1);
  return {near,far,cache:nightGlint175(g,c.width,c.height,true)===p}
 }
 if(mode==='tube'){
  const strips=tubeStrips();if(!strips)return null;
  for(const g of strips.filter(q=>q.a==='h'&&q.y0>8&&q.y1<H-8)){
   for(const f of [.38,.52,.64,.72]){
    const x=g.x0+(g.x1-g.x0)*f;
    if(x<3||x>W-3||coverHit(x,g.y0+1.25)||coverHit(x+2,g.y1+1.05))continue;
    const d={x,y:g.y0+1,gx:.16,gy:1,r:1.7,vol:.86,em:1,spd:37,ink:INK.alcpaint,col:'#1b1740',pts:[x,g.y0-4,1]};
    const got=catchCarriageRail182(d,x,g.y0-4);
    if(!got)continue;
    const wait=d.rail182.hold;
    advanceCarriageRail182(d,.03);const paused=!!d.rail182;
    advanceCarriageRail182(d,.25);
    return {got,paused,wait,release:!d.dead&&d.y>g.y1,loss:.86-d.vol,side:Math.abs(d.x-x)};
   }
  }
  return null
 }
 const slats=lipYs();if(!slats?.length||W<=H)return null;
 for(const y of slats)for(const x of [W*.35,W*.46,W*.6]){
  if(y<6||y>H-6||!runOverHere({x,y},'gapZone'))continue;
  const d={x,y:y+1,lipY:y-2,slatX175:x,r:1.7,vol:.83,spd:40,gy:1,em:1};
  shutterSlat175(d,slats,.016);if(!d.slatHold175)continue;
  const residue=d.wq?.L,wait=d.slatHold175.left;
  shutterSlat175(d,slats,.12);
  return {wait,residue,r:d.r,loss:.83-d.vol,side:Math.abs(d.x-x),dead:!!d.dead}
 }
 return null
};
`;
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
  await p.waitForFunction(()=>typeof window.__realism182==='function');
  for(const [wall,mode] of [['night','night'],['tube','tube'],...(file==='ipad.html'?[['unit','slat']]:[])]){
   await p.evaluate(id=>window.__rlSel(null,id),wall);await p.waitForTimeout(320);
   const q=await p.evaluate(k=>window.__realism182(k),mode);
   assert(q,mode+' not visible on '+file);
   if(mode==='night')assert(q.cache&&q.near[3]>225&&q.far[3]<100&&q.near[0]>q.near[2]&&q.far[2]>q.far[0],JSON.stringify(q));
   if(mode==='tube')assert(q.paused&&q.release&&q.loss>0&&q.side<=3.25,JSON.stringify(q));
   if(mode==='slat')assert(q.wait<.1&&q.r<1.7&&q.loss>0&&q.side===0&&!q.dead,JSON.stringify(q));
   console.log(file,mode,JSON.stringify(q));
  }
  assert.deepEqual(errs,[]);await c.close();
 }
}finally{if(b)await b.close();server.close()}
