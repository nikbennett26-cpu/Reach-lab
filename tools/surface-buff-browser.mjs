// Run in Chromium against the phone and iPad builds. Instrumentation is injected by the
// local test server only; source/test hooks are never written to a built page.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,devices} from 'playwright';
const mark='\n}\n</script>\n<script>/* inside the Android app';
const check=`
window.__testBuff215=(type)=>{
 if(type==='select'){
  const j=cur.id==='passage'?joint142(W*.5,H*.515):null;
  if(j){
   const y=j.yj,x=[W*.5,W*.51,W*.48,W*.56].find(t=>Math.abs(joint142(t,y+8).dx)>9);
   return {id:cur.id,x,y};
  }
  const m=material206Geometry(cur),z=m?.z[0];
  return {id:cur.id,x:z?(Math.max(14,z[0])+Math.min(W-14,z[2]))*.5:W*.5,y:z?(Math.max(96,z[1])+Math.min(H-60,z[3]))*.5:H*.52};
 }
 if(type==='mask'){
  const pane=material206Geometry(cur).z[0],x=Math.floor(pane[0]),y=Math.floor((pane[1]+pane[3])*.5),D=160*dpr,X=(x-80)*dpr,Y=(y-80)*dpr;
  const M=tcan(D,'testBufMask');M.x.fillStyle='#fff';M.x.fillRect(0,0,D,D);
  const c=buffGlass215(cur,X,Y,D,M),g=c?.getContext('2d');
  return {in:g?.getImageData(90*dpr,79*dpr,1,1).data[3],out:g?.getImageData(70*dpr,79*dpr,1,1).data[3],x,y};
 }
 if(type==='seed'){
  const {x,y}=window.__testBuff215('select'),col='#542781';
  // Identical cured dye laid across one real seam, to compare pixels at equal
  // distance from the same real rag stroke (8 px apart at phone scale).
  for(const [g,a] of [[baked.x,1],[idm.x,1],[ghostC.x,.55]]){
   g.save();g.fillStyle=col;g.globalAlpha=a;g.fillRect(x-12,y-23,24,46);g.restore()
  }
  for(let i=0;i<inkG.length;i++){
   const ix=(i%GW+.5)*C,iy=(Math.floor(i/GW)+.5)*C;
   if(Math.abs(ix-x)<14&&Math.abs(iy-y)<23){inkG[i]=Object.keys(INK).indexOf('alcohol')+1;colG[i]=col}
  }
  return {x,y};
 }
 const {x,y}=window.__testBuff215('select'),samples=(dx,dy)=>{
  const X=Math.round((x+dx)*dpr),Y=Math.round((y+dy)*dpr),read=g=>Array.from(g.getImageData(X,Y,1,1).data);
  const a=read(baked.x),b=read(bg.x),q=read(ghostC.x);
  return {ghost:q[3],shade:Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),rgb:q.slice(0,3)};
 };
 return {grout:samples(0,0),face:samples(0,8),bare:samples(19,0),pass:Math.max(...buffPass)};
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
  await c.addInitScript(()=>{for(const k of ['rlGuide','mtbCoach','rlGetApp'])localStorage.setItem(k,'1')});
  await p.goto(url+file);
  await p.waitForFunction(()=>typeof window.__testBuff215==='function');
  for(let i=0;i<4;i++){
   await p.evaluate(()=>{for(const e of document.querySelectorAll('button'))if(/^(start writing|go tagging|got it|not now|done|skip guide)$/i.test(e.textContent.trim())&&e.offsetParent)e.click()});
   await p.waitForTimeout(140)
  }
  const cdp=await c.newCDPSession(p);
  const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,force:.65,id:1,radiusX:5,radiusY:5}]});
  const get=type=>p.evaluate(type=>window.__testBuff215(type),type);
  const results={};
  for(const id of ['passage','shop','plastic']){
   await p.evaluate(id=>window.__rlSel(null,id),id);
   let setup=await get('select');assert.equal(setup.id,id);assert(Number.isFinite(setup.x));
   await p.waitForTimeout(300);
   if(id==='shop'){const q=await get('mask');assert(q.in>230&&q.out<10,JSON.stringify(q))}
   const s=await get('seed'),cv=await p.locator('#cv').boundingBox();
   const B=p.locator('[data-tool="buff"]');
   if(await B.getAttribute('aria-pressed')!=='true')await B.evaluate(b=>b.click());
   async function pass(){
    const x=cv.x+s.x,y=cv.y+s.y+4;
    await touch('touchStart',x-53,y);
    for(let i=1;i<=10;i++)await touch('touchMove',x-53+10.5*i,y);
    await touch('touchEnd',x+52,y);
   }
   const before=await get('read');await pass();const first=await get('read');
   for(let i=0;i<3;i++)await pass();
   const late=await get('read');await pass();await pass();const final=await get('read');
   console.log(file,id,JSON.stringify({before,first,late,final}));
   assert(before.face.ghost>130&&first.face.ghost>108&&first.face.ghost<=before.face.ghost);
   assert(late.face.ghost<first.face.ghost&&final.face.ghost<=late.face.ghost&&final.bare.ghost===0);
   if(id==='passage'){
    assert(late.grout.ghost>=late.face.ghost+16&&late.face.shade<late.grout.shade,JSON.stringify(late));
    assert(final.grout.ghost<first.grout.ghost&&final.grout.ghost>=final.face.ghost+8,JSON.stringify(final));
    assert(Math.abs(late.grout.rgb[0]-84)<13&&Math.abs(late.grout.rgb[2]-129)<13&&late.grout.rgb[2]>late.grout.rgb[0]&&late.grout.rgb[0]>late.grout.rgb[1],JSON.stringify(late));
   }
   results[id]={late,first};
   if(await B.getAttribute('aria-pressed')==='true')await B.evaluate(b=>b.click());
  }
  assert(results.shop.late.face.ghost+12<results.plastic.late.face.ghost,JSON.stringify(results));
  assert.deepEqual(errs,[]);await c.close();
 }
}finally{if(b)await b.close();server.close()}
