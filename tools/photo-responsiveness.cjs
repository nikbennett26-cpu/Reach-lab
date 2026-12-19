const fs=require('fs'),{chromium,devices}=require('playwright'),assert=require('node:assert/strict');
const target='https://handstylestudio.com/app/';
const layouts=[
 ['Android phone','index.html','Pixel 7',{width:412,height:692},2],
 ['iPad landscape','ipad.html','iPad (gen 7) landscape',null,2],
 ['Desktop','index.html',null,{width:1366,height:850},1],
];
const wanted=process.argv[2],base=process.env.BENCH_BASE,root=base||__dirname+'/..', build=base?'baseline':'candidate'; 
function log(group,stage,data){console.log(JSON.stringify({build,group,stage,...data}))}
(async()=>{
const browser=await chromium.launch({executablePath:'/tmp/chromium',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
try {
 for(const [name,file,device,viewport,dpr] of layouts){
 if(wanted&&!name.startsWith(wanted))continue;
 const ctx=await browser.newContext({...devices[device],...(viewport?{viewport}:{}),deviceScaleFactor:dpr,acceptDownloads:true});
 const source=fs.readFileSync(root+'/'+file);
 // Test the exact public response, pinned to the same build throughout the runs.
 await ctx.route(u=>u.pathname==='/app/'+file,rt=>rt.fulfill({status:200,body:source,contentType:'text/html; charset=utf-8'}));
 const page=await ctx.newPage(),errors=[];const L=id=>page.locator('#'+id);page.setDefaultTimeout(5000);
 page.on('pageerror',e=>errors.push(e.message));
 await ctx.addInitScript(()=>{
  for(const k of ['rlGuide','mtbCoach','rlGetApp'])localStorage.setItem(k,'1');
  let frame=0,t=[],spans=[],busy=[],event=[],evq=[],running=false,markAt=0;
  try{const po=new PerformanceObserver(l=>{for(const e of l.getEntries())busy.push([e.startTime,e.duration]);});po.observe({entryTypes:['longtask']});}catch(_){}
  document.addEventListener('pointermove',e=>{if(running&&e.buttons&&e.target.id==='cv')evq.push(performance.now())},true);
  function tick(now){if(running){if(frame&&now>frame)t.push(now-frame);for(const q of evq)event.push(performance.now()-q);evq=[];frame=now}requestAnimationFrame(tick)}
  requestAnimationFrame(tick);
  const summary=a=>{const b=a.slice().sort((x,y)=>x-y),p=q=>Math.round(b[Math.min(b.length-1,Math.floor(b.length*q))]||0);return {n:a.length,p50:p(.5),p95:p(.95),max:p(1)}};
  window.perfStart=()=>{running=true;frame=0;t=[];event=[];evq=[];busy=[];markAt=performance.now()};
  window.perfEnd=()=>{running=false;return {raf:summary(t),nextFrameAfterPointer:summary(event),longTasks:summary(busy.filter(e=>e[0]>=markAt).map(e=>e[1])),elapsed:Math.round(performance.now()-markAt)}};
 });
 const cdp=await ctx.newCDPSession(page);
 const capture=async (label,fn)=>{await page.evaluate(()=>window.perfStart());const a=Date.now();try{return await fn()}finally{const d=await page.evaluate(()=>window.perfEnd());log(name,label,{...d,wall:Date.now()-a})}};
 try{
 await page.goto(target+file,{waitUntil:'domcontentloaded'});
 for(let i=0;i<5;i++){
  await page.evaluate(()=>{for(const b of document.querySelectorAll('button'))if(/^(start writing|got it|not now|done|skip guide)$/i.test(b.textContent.trim())&&b.offsetParent)b.click()});
  if(await L('intro').isHidden())break;
  await page.waitForTimeout(140);
 }
 await L('intro').waitFor({state:'hidden',timeout:8000});
 const screen=await page.evaluate(()=>({w:innerWidth,h:innerHeight,dpr:devicePixelRatio,version:document.body.innerText.match(/version 7\.99\.\d+/)?.[0]||document.documentElement.innerHTML.match(/version 7\.99\.\d+/)?.[0]}));
 log(name,'loaded',screen);
 const press=async id=>device?L(id).tap():L(id).click();
 const ready=async()=>page.waitForFunction(()=>!document.querySelector('#save159').disabled);
 const set=async(id,value)=>{const a=performance.now();await L(id).evaluate((q,n)=>{q.value=n;q.dispatchEvent(new Event('input',{bubbles:true}))},value);await ready();return Math.round(performance.now()-a)};
 const draw=async(ybase,force=.78)=>{
  const box=await L('cv').boundingBox();
  const a=async(type,x,y)=>{const X=box.x+x*box.width,Y=box.y+y*box.height;
   if(device)await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:X,y:Y,force,id:1,radiusX:4,radiusY:4}]});
   else if(type==='touchStart'){await page.mouse.move(X,Y);await page.mouse.down()}
   else if(type==='touchEnd')await page.mouse.up();else await page.mouse.move(X,Y);
  };
  await a('touchStart',.28,ybase);
  for(let i=1;i<=27;i++){await a('touchMove',.28+i*.017,ybase+Math.sin(i*.22)*.055);if(!device)await page.waitForTimeout(8)}
  await a('touchEnd',0,0);
 };
 async function goStudio(){await press('moreBtn');const sect=page.locator('summary').filter({hasText:'Save & export'});if(await sect.locator('..').getAttribute('open')===null)await sect.click();await press('photo159');await ready();}
 await page.evaluate(()=>{window.__rlSel('eptm05','shop');const q=window.__rlP();const b=q.BOTTLES.find(b=>b.id==='std-oil-white');q.fillPen(q.pen,b,false);window.__rlCol(b.colors[0]);Object.assign(q.pen,{life:1,mix:1,capped:false,sat:.85})});
 await page.waitForTimeout(350);
 await capture('draw before video',async()=>{await draw(.31);await draw(.47);await draw(.61);await page.waitForTimeout(300)});
 await capture('open Photo studio',goStudio);
 async function photoAdjust(label){
  await press('lens159');await ready();await press('adjustTab159');
  await set('angle159',0);await set('flash159',0);const times=[];
  await capture(label,async()=>{for(const v of [10,-14,23])times.push(await set('angle159',v));for(const v of [30,100,71])times.push(await set('flash159',v))});
  log(name,label+' control-to-preview ms',{times,median:times.slice().sort((a,b)=>a-b)[Math.floor(times.length/2)]});
 }
 await photoAdjust('photo before video');
 const loops=process.env.ONCE?1:2;
 for(let pass=1;pass<=loops;pass++){
  await press('video159');await ready();
  let vidTime=Date.now();
  await capture('record '+pass,async()=>{
   await press('save159');
   await page.waitForTimeout(4100);
   if(await L('vidView').isHidden())await press('save159');
   // Allow the replay to finish naturally; do not mock recording or decode.
   await L('vidView').waitFor({state:'visible',timeout:35000});
  });
  const vid=await L('vidPrev').evaluate(async v=>{
   if(v.readyState<2)await new Promise((ok,no)=>{const t=setTimeout(()=>no(Error(v.error?.message||'video ready timed out')),7000);v.addEventListener('loadeddata',()=>{clearTimeout(t);ok()},{once:true})});
   return {d:v.duration,w:v.videoWidth,h:v.videoHeight,rate:v.playbackRate,paused:v.paused,loop:v.loop,src:!!v.src,top:document.elementFromPoint(...(()=>{const r=document.querySelector('#vidClose').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})())?.closest('button')?.id};
  });
  log(name,'video metadata '+pass,{...vid,recordMs:Date.now()-vidTime});
  const m=await capture('decoded playback '+pass,()=>L('vidPrev').evaluate(async v=>{
   const counts=()=>{const q=v.getVideoPlaybackQuality();return [q.totalVideoFrames,q.droppedVideoFrames]};
   const t0=performance.now(),begin=counts(),frames=[],from=v.currentTime;let back=0,last=from,active=true;
   const cb=(now,t)=>{if(!active)return;frames.push(t.mediaTime);if(t.mediaTime<last-.12)back++;last=t.mediaTime;v.requestVideoFrameCallback(cb)};
   if(v.paused)await v.play();
   const loopSet=!!v.loop;
   const dur=Number.isFinite(v.duration)?v.duration:0;
   if(v.requestVideoFrameCallback)v.requestVideoFrameCallback(cb);
   if(loopSet&&dur>0){const target=performance.now()+Math.min(11500,dur*1000+900);while(!back&&performance.now()<target)await new Promise(r=>setTimeout(r,70))}
   v.loop=false;const ended=await new Promise(r=>{if(v.ended)return r(true);const t=setTimeout(()=>r(false),Math.min(16000,Math.max(5000,dur*1000+1000)));v.addEventListener('ended',()=>{clearTimeout(t);r(true)},{once:true})});
   active=false;const end=counts();return {sampleFps:frames.length>3?Math.round(1000*(frames.length-1)/(performance.now()-t0)*10)/10:0,frames:end[0]-begin[0],dropped:end[1]-begin[1],callbacks:frames.length,looped:back>=1,ended,current:v.currentTime,paused:v.paused};
  }));
  log(name,'playback verification '+pass,m);assert.equal(m.ended,true);assert(m.frames>8);
  const before=await L('shot159').evaluate(c=>[c.width,c.height]);
  await capture('close video '+pass,async()=>{await press('vidClose');await L('vidView').waitFor({state:'hidden'});await ready();await page.waitForTimeout(250)});
  if(!base)await page.waitForFunction(()=>Math.max(document.querySelector('#shot159').width,document.querySelector('#shot159').height)>540,null,{timeout:5000});
  const after=await L('shot159').evaluate(c=>[c.width,c.height]);const detached=await L('vidPrev').evaluate(v=>!v.hasAttribute('src')&&v.paused);
  log(name,'studio after clip '+pass,{before,after,detached,mode:await L('video159').getAttribute('aria-pressed'),save:await L('save159').textContent()});
  assert(detached);await photoAdjust('photo after video '+pass);
 }
 await capture('fast-forward and PNG after two videos',async()=>{
  await press('time159');await ready();await press('age1a');await ready();await press('age0a');await ready();
  const dl=page.waitForEvent('download',{timeout:14000});
  await press('save159');const f=await dl;const b=fs.readFileSync(await f.path());assert.equal(b.subarray(1,4).toString(),'PNG');
  log(name,'PNG after videos',{bytes:b.length,w:b.readUInt32BE(16),h:b.readUInt32BE(20)});
 });
 await press('exit159');
 await capture('draw after two videos',async()=>{await draw(.36);await draw(.52);await draw(.66);await page.waitForTimeout(300)});
 assert.deepEqual(errors,[]);log(name,'complete',{errors});
 }catch(e){process.exitCode=1;log(name,'failed',{error:e.message,errors,save:await L('save159').textContent().catch(()=>null),info:await L('message159').textContent().catch(()=>null)})}
 finally{await ctx.close();}
 }
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
