import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,devices} from 'playwright';
const token='\n}\n</script>\n<script>/* inside the Android app';
const probe=`
const speckQA217={calls:0,ink:[],q:[]};
const qaNative217=flickSpecks217;
flickSpecks217=(...a)=>{speckQA217.calls++;const n=drips.length;qaNative217(...a);speckQA217.q.push(...drips.slice(n).filter(d=>d.fleck217))};
window.__speckQA217={
 setup(on=true){
  window.__rlSel('eptm05','wplastic');resetBoard();ensureStd();
  const b=BOTTLES.find(q=>q.id==='std-paint-black');fillPen(pen,b,true);color=b.colors[0];
  Object.assign(pen,{sat:1.35,mix:1,life:1,flow:1,capped:false,tipDry:0});gMode='down';upright=on;
  speckQA217.calls=0;speckQA217.q=[];speckQA217.ink=[];
 },
 controlled(legacy=false){
  const g=baked.x,old=g.ellipse,random=Math.random,orig=playOn,found=[];let n=0;
  g.ellipse=function(x,y,a,b,...args){found.push({x,y,a,b});return old.call(this,x,y,a,b,...args)};
  try{
   Math.random=()=>[.41,.63,.24,.68,.39,.62,.18,.51,.28,.67,.4,.7][n++%12];
   playOn=legacy;pen._flickSpecks217=0;
   flingDrops(W*.36,H*.38,1,0,1.35,.86,13);
  }finally{g.ellipse=old;Math.random=random;playOn=orig;}
  const q=speckQA217.q.at(0),d=q?.fleck217;
  return {found,r0:pen.w*MM/2*curScale,sid:cur.id,q:d?{x:q.x,y:q.y,width:d.w,length:d.length,due:q.t0}:null};
 },
 state(){return {calls:speckQA217.calls,n:speckQA217.q.length,flag:cleanSeq(recList()).at(-1)?.flickSpecks217}},
 settled(){return !fastDry},
 route(){
  const q=speckQA217.q[0];if(!q)return null;const p=q.fleck217;
  const at=(x,y)=>Array.from(baked.x.getImageData(Math.round(x*dpr),Math.round(y*dpr),1,1).data);
  return {dx:q.x-q.ox,dy:q.y-q.y0s,length:p.length,walk:p.walk,dead:!!q.dead,
    root:at(q.ox,q.y0s),trail:at(q.ox,q.y0s+p.walk*.56),near:at(q.ox+4,q.y0s+p.walk*.56)};
 }
};`;
const pages=Object.fromEntries(['index.html','ipad.html'].map(n=>{
 const s=readFileSync(n,'utf8');assert.equal(s.split(token).length,2);return [n,s.replace(token,probe+token)];
}));
const server=createServer((req,res)=>{const a=pages[req.url.slice(1)];if(!a){res.writeHead(404).end();return}
 res.writeHead(200,{'Content-Type':'text/html'}).end(a)});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));let b;
try{
 b=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME,args:['--no-sandbox']}:undefined);
 for(const [file,device] of [['index.html','Pixel 7'],['ipad.html','iPad (gen 7) landscape']]){
  const c=await b.newContext({...devices[device],deviceScaleFactor:1}),p=await c.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&m.text().startsWith('FRAME'))errors.push(m.text())});
  await c.addInitScript(()=>{for(const k of ['rlGuide','mtbCoach','rlGetApp'])localStorage.setItem(k,'1')});
  await p.goto('http://127.0.0.1:'+server.address().port+'/'+file);
  for(let i=0;i<4;i++){await p.evaluate(()=>{for(const el of document.querySelectorAll('button'))if(/^(start writing|go tagging|got it|not now|done|skip guide)$/i.test(el.textContent.trim())&&el.offsetParent)el.click()});await p.waitForTimeout(100)}
  const fixture=(upright,legacy=false)=>p.evaluate(([on,old])=>{window.__speckQA217.setup(on);return window.__speckQA217.controlled(old)},[upright,legacy]);
  const legacy=await fixture(false,true),flat=await fixture(false),modern=await fixture(true);
  const mean=q=>q.found.reduce((n,p)=>n+p.a*p.b,0)/q.found.length;
  assert(legacy.found.length>=4&&modern.found.length===flat.found.length);
  assert(mean(modern)<mean(legacy)*.59&&!flat.q&&modern.q,JSON.stringify({file,flat,modern}));
  assert(modern.q.width<=1.28&&modern.q.length>=3&&modern.q.length<=16);
  await p.locator('#dryNow').evaluate(e=>e.click());
  await p.waitForFunction(()=>window.__speckQA217.settled(),undefined,{timeout:15000});
  const route=await p.evaluate(()=>window.__speckQA217.route());
  assert(route.dead&&Math.abs(route.dx)<.1&&route.dy>=3&&Math.abs(route.dy-route.length)<.2,JSON.stringify({file,route}));
  assert(route.trail[0]+34<route.near[0]||route.trail[3]>route.near[3]+30,JSON.stringify({file,route}));
  await p.evaluate(()=>window.__speckQA217.setup());
  const r=await p.locator('#cv').boundingBox(),cdp=await c.newCDPSession(p);
  const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:r.x+x,y:r.y+y,force:.65,id:1,radiusX:4,radiusY:4}]});
  let state;
  for(let i=0;i<5;i++){
   const y=r.height*(.26+i*.092),x=r.width*.19,step=file==='ipad.html'?52:32;
   await touch('touchStart',x,y);
   for(let j=1;j<=6;j++)await touch('touchMove',x+j*step,y+Math.sin(j*.85)*5);
   await touch('touchEnd',0,0);
   state=await p.evaluate(()=>window.__speckQA217.state());if(state.calls)break;
  }
  assert(state.calls>0&&state.flag===1,JSON.stringify({file,state}));
  assert.deepEqual(errors,[]);
  console.log(file,JSON.stringify({areaRatio:mean(modern)/mean(legacy),staticFlat:true,queue:modern.q,route,touch:state}));
  await c.close();
 }
}finally{await b?.close();server.close()}
