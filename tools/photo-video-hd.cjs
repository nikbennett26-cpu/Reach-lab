const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const {chromium,devices}=require('playwright');
const root=path.resolve(__dirname,'..'),origin='https://handstyle.test';
function inspect(file){
 return JSON.parse(execFileSync('ffprobe',['-v','error','-select_streams','v:0','-show_entries','stream=width,height,nb_frames,duration,r_frame_rate,bit_rate','-of','json',file],{encoding:'utf8'})).streams[0]
}
function lumStats(file,x,y,t){
 const b=execFileSync('ffmpeg',['-v','error','-threads','1','-ss',String(t),'-i',file,'-frames:v','1','-vf','scale=160:160,format=gray','-f','rawvideo','-'],{maxBuffer:1048576});
 assert.equal(b.length,25600,'decodable frame at '+t);
 let n=0,s=0;
 for(let j=Math.round(y*160)-3;j<Math.round(y*160)+4;j++)for(let i=Math.round(x*160)-3;i<Math.round(x*160)+4;i++){s+=b[j*160+i];n++}
 return Math.round(s/n)
}
function firstInk(file){
 const n=160,N=n*n;
 const b=execFileSync('ffmpeg',['-v','error','-threads','1','-i',file,'-vf','fps=30,scale=160:160,format=gray','-frames:v','55','-f','rawvideo','-'],{maxBuffer:3*1024*1024});
 for(let j=1;j<b.length/N;j++){
  let ct=0,lo=n,hi=0;
  for(let y=57;y<72;y++)for(let x=30;x<120;x++){
   const k=y*n+x;
   if(b[k]-b[j*N+k]>=48){ct++;lo=Math.min(lo,x);hi=Math.max(hi,x)}
  }
  if(ct>=6)return {seconds:j/30,minX:lo,maxX:hi}
 }
 return null
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/tmp/chromium',args:['--no-sandbox']});
 try{
 for(const [name,file,device,viewport] of [
  ['phone','index.html','Pixel 7',{width:412,height:692}],['ipad','ipad.html','iPad (gen 7) landscape',null]
 ]){
  const c=await browser.newContext({...devices[device],deviceScaleFactor:2,...(viewport?{viewport}:{}),acceptDownloads:true});
  const p=await c.newPage();p.setDefaultTimeout(7500);const errors=[],workers=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('worker',e=>workers.push(e.url()));
  await p.route(u=>u.pathname==='/'+file,r=>r.fulfill({body:fs.readFileSync(path.join(root,file)),contentType:'text/html'}));
  await c.addInitScript(()=>{
   for(const k of ['rlGuide','mtbCoach','rlGetApp'])localStorage.setItem(k,'1');
   const original=Worker.prototype.postMessage;
   Worker.prototype.postMessage=function(data,...args){if(data?.init&&data?.cfg){
    window.__workerFrames227=0;
    this.addEventListener('message',e=>{if(e.data?.shot)window.__workerFrames227++});
   } return original.call(this,data,...args)}
  });
  const L=id=>p.locator('#'+id),ready=()=>p.waitForFunction(()=>!document.querySelector('#save159').disabled);
  await p.goto(origin+'/'+file,{waitUntil:'domcontentloaded'});
  for(let i=0;i<5;i++){
   await p.evaluate(()=>{for(const b of document.querySelectorAll('button'))if(/^(start writing|got it|not now|done|skip guide)$/i.test(b.textContent.trim())&&b.offsetParent)b.click()});
   if(await L('intro').isHidden())break;await p.waitForTimeout(140);
  }
  await L('intro').waitFor({state:'hidden',timeout:8500});
  await p.evaluate(()=>{
   window.__rlSel('eptroller3','wplastic');
   const q=window.__rlP();const b=q.BOTTLES.find(b=>b.id==='std-oil-black');q.fillPen(q.pen,b,false);
   window.__rlCol(b.colors[0]);Object.assign(q.pen,{life:1,mix:1,capped:false,sat:.85});
  });
  await p.waitForTimeout(500);
  const cdp=await c.newCDPSession(p),r=await L('cv').boundingBox();
  const touch=async(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:r.x+x*r.width,y:r.y+y*r.height,id:1,force:.78,radiusX:4,radiusY:4}]});
  await touch('touchStart',.28,.40);
  for(let i=1;i<=29;i++){await touch('touchMove',.28+i*.014,.40);await p.waitForTimeout(20)}
  await touch('touchEnd',0,0);
  await L('moreBtn').tap();const sect=p.locator('summary').filter({hasText:'Save & export'});
  if(await sect.locator('..').getAttribute('open')===null)await sect.tap();
  await L('photo159').tap();await ready();await L('video159').tap();await ready();
  await L('adjustTab159').tap();
  for(const [key,value] of [['real159',31],['flash159',0],['angle159',0]]){
   await L(key).evaluate((q,n)=>{q.value=n;q.dispatchEvent(new Event('input',{bubbles:true}))},value);await ready()
  }
  await L('save159').tap();await p.waitForTimeout(3700);if(await L('vidView').isHidden())await L('save159').tap();
  await L('vidView').waitFor({state:'visible',timeout:20000});
  const v=await L('vidPrev').evaluate(async el=>{
   if(el.readyState<2)await new Promise(r=>el.addEventListener('loadeddata',r,{once:true}));
   const x=await fetch(el.src);return {size:[el.videoWidth,el.videoHeight],data:Array.from(new Uint8Array(await x.arrayBuffer()))};
  });
  assert.equal(Math.max(...v.size),540);
  const quick='/tmp/hs227-'+name+'-preview.mp4';fs.writeFileSync(quick,Buffer.from(v.data));
  const dl=p.waitForEvent('download',{timeout:45000});
  await L('vidSaveBtn').tap();const f=await dl;const saved='/tmp/hs227-'+name+'-saved.mp4';
  await f.saveAs(saved);const before=inspect(quick),after=inspect(saved);
  assert(Math.max(after.width,after.height)>=1000);
  assert(after.width*after.height>=3*before.width*before.height);
  assert(f.suggestedFilename().includes('hd-'));
  const low0=lumStats(quick,.31,.40,0),low1=lumStats(quick,.31,.40,1.3);
  const hd0=lumStats(saved,.31,.40,0),hd1=lumStats(saved,.31,.40,1.5);
  assert(low0-low1>=25&&hd0-hd1>=25,JSON.stringify({name,low0,low1,hd0,hd1}));
  const starts=[firstInk(quick),firstInk(saved)];
  assert(starts.every(a=>a&&a.minX>=34&&a.minX<=49&&a.maxX<62),JSON.stringify({name,starts}));
  assert((await p.evaluate(()=>window.__workerFrames227||0))>=2,JSON.stringify({name,workers}));
  await L('vidClose').tap();await p.waitForFunction(()=>Math.max(document.querySelector('#shot159').width,document.querySelector('#shot159').height)>540);
  assert.deepEqual(errors,[]);
  console.log(name,JSON.stringify({before,after,low0,low1,hd0,hd1,starts,workerFrames:await p.evaluate(()=>window.__workerFrames227)}));
  await c.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
