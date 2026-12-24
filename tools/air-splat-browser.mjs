import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,devices} from 'playwright';
const token='\n}\n</script>\n<script>/* inside the Android app';
const probe=`
const airQA218={picks:[]},beforeAir218=pickSplat218;
pickSplat218=(impact,k)=>{
 const rng=Math.random;
 try{
  if(impact&&Number.isFinite(airQA218.next)){const x=airQA218.next;Math.random=()=>x;}
  const q=beforeAir218(impact,k);
  airQA218.picks.push({impact,k,air:q===_AIR218,previous:_SPL.includes(q),slam:q?.slam219||0});return q
 }finally{Math.random=rng}
};
window.__airQA218={
 setup(){
  window.__rlSel('eptm05','wplastic');resetBoard();ensureStd();
  const b=BOTTLES.find(q=>q.id==='std-paint-black');fillPen(pen,b,true);color=b.colors[0];
  Object.assign(pen,{sat:1.28,mix:1,life:1,flow:1,capped:false,tipDry:0});gMode='down';upright=true;
  airQA218.picks=[];airQA218.next=null;
 },
 pick(q){airQA218.next=q},
 get(){const rec=cleanSeq(recList()).at(-1);return {picks:airQA218.picks,record:rec?.airSplat218,revision:rec?.impactSplat219,
  ready:_AIR218.i.naturalWidth&&_SLAM219.every(q=>q.i.naturalWidth===640)?640:0}},
 bank(){
  return _SLAM219.map(q=>{
   const c=document.createElement('canvas');c.width=c.height=640;const g=c.getContext('2d');g.drawImage(q.i,0,0);
   const a=g.getImageData(0,0,640,640).data,at=(x,y)=>a[(y*640+x)*4+3];
   let core=0,ink=0,margin=0,lowest=0;
   for(let y=0;y<640;y++)for(let x=0;x<640;x++){
    const v=at(x,y);if(x<5||x>634||y<5||y>634)margin=Math.max(margin,v);
    if(v<125)continue;ink++;
    if(Math.hypot(x-320,y-320)<65)core++;
    if(y>435&&x>=305&&x<=335)lowest++;
   }
   return {id:q.slam219,core,ink,margin,lowest};
  })
 },
 retired(){
  const p=playOn,old=Math.random;
  try{playOn=true;pen._airSplat218=0;Math.random=()=>.01;return beforeAir218(true,.94)!==_AIR218}
  finally{playOn=p;Math.random=old}
 },
 asset(){
  const c=document.createElement('canvas');c.width=c.height=640;const g=c.getContext('2d');g.drawImage(_AIR218.i,0,0);
  const a=g.getImageData(0,0,640,640).data;let core=0,scatter=0,quiet=0;
  for(let y=0;y<640;y++)for(let x=0;x<640;x++){
   if(a[(y*640+x)*4+3]<120)continue;
   const d=Math.hypot(x-321,y-321);
   if(d<80)core++;if(d>136&&x>321)scatter++;if(d>136&&x<321)quiet++;
  }
  return {core,scatter,quiet}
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
  await p.evaluate(()=>window.__airQA218.setup());
  await p.waitForFunction(()=>window.__airQA218.get().ready===640);
  const asset=await p.evaluate(()=>window.__airQA218.asset());assert(asset.core>15000&&asset.scatter>100&&asset.scatter>asset.quiet*2&&asset.scatter<asset.core*.13,JSON.stringify(asset));
  const r=await p.locator('#cv').boundingBox(),cdp=await c.newCDPSession(p);
  const touch=(type,x,y,force)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:r.x+x,y:r.y+y,force,id:1,radiusX:4,radiusY:4}]});
  const get=()=>p.evaluate(()=>window.__airQA218.get());
  const tap=async(x,y,force,ms)=>{await touch('touchStart',x,y,force);await p.waitForTimeout(ms);await touch('touchEnd',0,0,0)};
  await tap(r.width*.48,r.height*.37,.27,490);
  const hold=await get();assert(hold.picks.some(q=>!q.impact&&q.previous)&&!hold.picks.some(q=>q.air),JSON.stringify({file,hold}));
  await p.evaluate(()=>window.__airQA218.setup());
  await touch('touchStart',r.width*.23,r.height*.30,.92);
  for(let j=1;j<=6;j++)await touch('touchMove',r.width*.23+j*16,r.height*.30+j*2,.92);
  await touch('touchEnd',0,0,0);
  assert(!(await get()).picks.length,'continuous flick stroke must not select an impact splat');
  await p.evaluate(()=>window.__airQA218.setup());
  let modern;
  for(let i=0;i<4;i++){
   await p.evaluate(n=>window.__airQA218.pick(n),[.08,.46,.60,.95][i]);
   await tap(r.width*(.29+i*.12),r.height*.30,.94,40);
   modern=await get();
  }
  assert(modern.picks.some(q=>q.air&&q.impact&&q.k>=.38)&&modern.picks.some(q=>q.previous),JSON.stringify({file,modern}));
  assert(modern.record===1&&modern.revision===1&&await p.evaluate(()=>window.__airQA218.retired()));
  assert.deepEqual(modern.picks.map(q=>q.slam),[0,1,2,0],JSON.stringify({file,modern}));
  const bank=await p.evaluate(()=>window.__airQA218.bank());assert(bank.every(q=>q.core>7500&&q.ink>13000&&q.margin===0&&q.lowest<80),JSON.stringify({file,bank}));
  assert.deepEqual(errors,[]);
  console.log(file,JSON.stringify({asset,bank,hold:hold.picks,hardTaps:modern.picks}));
  await c.close();
 }
}finally{await b?.close();server.close()}
