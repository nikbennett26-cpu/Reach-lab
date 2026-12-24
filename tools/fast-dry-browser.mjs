import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,devices} from 'playwright';
const token='\n}\n</script>\n<script>/* inside the Android app';
const probe=`
window.__dryQA208={
 setup(){
  window.__rlSel('eptm05','tube');resetBoard();ensureStd();
  Math.random=()=>.46; // identical stochastic contacts for the paired fixture
  const b=BOTTLES.find(q=>q.id==='std-alcohol-violet');fillPen(pen,b,true);color=b.colors[0];
  Object.assign(pen,{sat:.7,mix:1,life:1,flow:1,capped:false,tipDry:0});
 },
 run:null,
 makeRun(delay){
  gMode='down';const x=W*.40,y=H*.25;
  drip(x,y,1.8,{ty:'oil',col:'#786557',r:1.55,force:1,rootVerified:true});
  const d=drips.at(-1);if(!d)throw new Error('test run missing');
  Object.assign(d,{x,y,ox:x,oy:y,sy:y,sx:x,ex:x,ey:y,lx:x,ly:y,r:1.55,em:1,_run:0,t0:delay?performance.now()+delay:0,gx:0,gy:1,
   spd:30,rh:null,thick:false,v126Checked:1,out:2,fq:.03,ph:1.7,srcCell:-1});
  return this.run=d;
 },
 sampleLength(){return this.run.y-this.run.oy},
 control(){
  resetBoard();this.makeRun(0);
  for(let n=0;n<2000&&drips.includes(this.run);n++)runDrips(.018);
  if(drips.includes(this.run))throw new Error('control never settled');
  return this.sampleLength()
 },
 prime(){
  resetBoard();
  const X=Math.round(W*.73*dpr),Y=Math.round(H*.56*dpr),c=document.createElement('canvas');c.width=c.height=9;
  const x=c.getContext('2d');x.fillStyle='#063cde';x.fillRect(0,0,9,9);
  bleedL.push({c,x:X,y:Y,t0:performance.now()+90000,dur:24000,slowFD:1,a:1});
  addWater({x:W*.7,y:H*.56},24,1);
  this.makeRun(27000);
  return [X+4,Y+4];
 },
 state(){return {fastDry,deadline:dryDeadline208,drips:drips.length,bleed:bleedL.length,wet:waterOn,wgOn,flowOn}},
 sample(a){return [...baked.x.getImageData(a[0],a[1],1,1).data]}
};`;
const pages=Object.fromEntries(['index.html','ipad.html'].map(n=>{
 const body=readFileSync(n,'utf8');assert.equal(body.split(token).length,2);return [n,body.replace(token,probe+token)];
}));
const srv=createServer((req,res)=>{
 const page=pages[req.url.slice(1)];if(!page){res.writeHead(404).end();return}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(page);
});
await new Promise(ok=>srv.listen(0,'127.0.0.1',ok));
const root='http://127.0.0.1:'+srv.address().port+'/';
let b;
try{
 b=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME,args:['--no-sandbox']}:{});
 for(const [file,device] of [['index.html','Pixel 7'],['ipad.html','iPad (gen 7) landscape']]){
  const c=await b.newContext({...devices[device],deviceScaleFactor:1}),p=await c.newPage(),err=[];
  p.on('pageerror',e=>err.push(e.message));
  await c.addInitScript(()=>{for(const k of ['rlGuide','mtbCoach','rlGetApp'])localStorage.setItem(k,'1')});
  await p.goto(root+file);
  for(let i=0;i<4;i++){await p.evaluate(()=>{for(const b of document.querySelectorAll('button'))if(/^(start writing|go tagging|got it|not now|done|skip guide)$/i.test(b.textContent.trim())&&b.offsetParent)b.click()});await p.waitForTimeout(100)}
  await p.evaluate(()=>window.__dryQA208.setup());
  const control=await p.evaluate(()=>window.__dryQA208.control());
  assert(control>30,JSON.stringify({file,control}));
  const spot=await p.evaluate(()=>window.__dryQA208.prime());
  const before=await p.evaluate(z=>window.__dryQA208.sample(z),spot);
  const start=Date.now();
  await p.locator('#dryNow').evaluate(el=>el.click());
  const first=await p.evaluate(()=>window.__dryQA208.state());
  assert(first.fastDry&&first.deadline&&first.bleed);
  await p.waitForTimeout(650);
  await p.locator('#dryNow').evaluate(el=>el.click());
  assert.equal((await p.evaluate(()=>window.__dryQA208.state())).deadline,first.deadline);
  await p.waitForFunction(()=>performance.now()>window.__dryQA208.state().deadline,undefined,{timeout:3500});
  assert.equal((await p.evaluate(()=>window.__dryQA208.state())).drips,1,'must not clear a delayed run at the curing deadline');
  await p.waitForFunction(()=>!window.__dryQA208.state().fastDry,undefined,{timeout:13500});
  const len=await p.evaluate(()=>window.__dryQA208.sampleLength());
  assert(Math.abs(len-control)<Math.max(7,control*.1),JSON.stringify({file,len,control}));
  const after=await p.evaluate(z=>window.__dryQA208.sample(z),spot);
  const final=await p.evaluate(()=>window.__dryQA208.state());
  assert.deepEqual(final,{fastDry:false,deadline:0,drips:0,bleed:0,wet:false,wgOn:false,flowOn:false});
  assert.notDeepEqual(before,after);
  assert.deepEqual(after,[6,60,222,255]);
  assert.deepEqual(err,[]);
  console.log(file,'Fast Dry finished on a delayed load in',Date.now()-start,'ms, retaining cured colour and full run',len.toFixed(1),control.toFixed(1));
  await c.close();
 }
}finally{if(b)await b.close();srv.close()}
