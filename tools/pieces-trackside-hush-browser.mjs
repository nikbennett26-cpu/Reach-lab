import {createServer} from 'node:http';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const root=resolve('docs'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.mp3':'audio/mpeg','.woff2':'font/woff2','.jpg':'image/jpeg'};
const raw=readFileSync(resolve(root,'pieces/index.html'),'utf8'),marker='\n}\n</script>\n</body>';
assert.ok(raw.includes(marker));
const hook=`
window.__trackHushQA={
 prepare(light){create(0,'tracks');doc.light=light;$('intro').hidden=true;$('shop').hidden=true;Object.assign(S,{room:true,music:false,snd:false,scene:true});ui();wakeAudio()},
 state(){const H=hr,q=H?.trackHush,e=q?.event;return {scene:doc.surf,light:doc.light,audio:ac?.state,ready:!!H?.air?.duck,air:H?.air?.g.gain.value,duck:H?.air?.duck?.gain.value,active:!!trackHushActive(H),event:e?{snap:e.snap,start:e.start,until:e.until,len:e.n.s.buffer.duration}:null,armed:!!q,clip:!!q?.buffer,time:ac?.currentTime,train:!!H?.tr,pass:!!pass,trouble}},
 force(){const H=hr;passOut();passAt=now+1000;quiet=now-10;stopRemote(H);H.pending=false;H.pauseUntil=0;H.resumeAt=0;H.quietFrom=H.quietUntil=0;H.air.at=now+100;H.air.next=now+100;H.air.g.gain.cancelScheduledValues(ac.currentTime);H.air.g.gain.setValueAtTime(.5,ac.currentTime);for(const s of H.schedule||[])s.due=Infinity;trackHushTick(H,false);if(H.trackHush)H.trackHush.due=0;trackHushTick(H,false)},
 hasPriority(){const H=hr,t=ac.currentTime;const real=H.tr;H.tr={};const b=trackHushBusy(H,t),allowed=trackHushBegin(H,H.trackHush,t);H.tr=real;return {b,allowed}},
 meter(){const H=hr;if(!H)return null;if(!H.auditMeter){H.auditMeter=ac.createAnalyser();H.auditMeter.fftSize=2048;H.g.connect(H.auditMeter)}const v=new Float32Array(H.auditMeter.fftSize);H.auditMeter.getFloatTimeDomainData(v);return {rms:Math.sqrt(v.reduce((a,b)=>a+b*b,0)/v.length),peak:Math.max(...v.map(Math.abs))}},
 daylight(){doc.light=0;hearStep(.016)},
 leave(){create(0,'brick')},
 cancel(){trackHushCancel(hr)}
};
`;
const srv=createServer((q,r)=>{const p=new URL(q.url,'http://localhost').pathname,path=resolve(root,'.'+p);if(p==='/pieces/index.html')return r.writeHead(200,{'content-type':'text/html'}).end(raw.replace(marker,hook+marker));if(!path.startsWith(root+'/')||!existsSync(path)||!statSync(path).isFile())return r.writeHead(404).end();r.writeHead(200,{'content-type':mime[extname(path)]||'application/octet-stream'});r.end(readFileSync(path))}).listen(0,'127.0.0.1');await new Promise(r=>srv.once('listening',r));const base='http://127.0.0.1:'+srv.address().port;
const b=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
try{for(const [W,h] of process.env.TABLET?[[1080,810]]:process.env.BOTH?[[412,850],[1080,810]]:[[412,850]]){
 const c=await b.newContext({viewport:{width:W,height:h},deviceScaleFactor:1,isMobile:true,hasTouch:true,serviceWorkers:'block'}),p=await c.newPage(),errors=[],files=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.url().includes('v13-trackside-twig'))files.push(r.status())});
 await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 await p.goto(base+'/pieces/index.html?from=start',{waitUntil:'commit',timeout:120000});await p.waitForFunction(()=>window.PIECES?.doc&&window.__trackHushQA,{},{timeout:120000});
 await p.evaluate(()=>__trackHushQA.prepare(2));await p.waitForFunction(()=>{const q=__trackHushQA.state();return q.scene==='tracks'&&q.light===2&&q.audio==='running'&&q.ready},{},{timeout:80000});
 await p.evaluate(()=>{__trackHushQA.meter();__trackHushQA.force()});
 await p.waitForFunction(()=>__trackHushQA.state().active,{},{timeout:25000});
 const start=await p.evaluate(()=>__trackHushQA.state());assert.ok(start.event.len>.35&&start.event.len<.5&&start.event.snap-start.event.start>=4.3&&start.event.snap-start.event.start<=6.2);assert.ok(start.event.until-start.event.snap>3);
 await p.waitForFunction(()=>{const q=__trackHushQA.state();return q.duck<.025&&q.air>.2&&q.time<q.event?.snap},{},{timeout:10000});const quiet=await p.evaluate(()=>({s:__trackHushQA.state(),meter:__trackHushQA.meter()}));assert.ok(quiet.s.duck<.025&&quiet.s.air>.2);console.log('quiet',W,JSON.stringify(quiet));
 // The snap's finite decoded source is scheduled on the same audio clock; wait for its elapsed time.
 await p.waitForFunction(()=>{const q=__trackHushQA.state();return q.event&&q.time>=q.event.snap},{},{timeout:15000});
 const during=await p.evaluate(()=>__trackHushQA.state());assert.ok(during.event&&during.duck<.05);console.log('snap elapsed',W,JSON.stringify(during));
 await p.waitForFunction(()=>{const q=__trackHushQA.state();return !q.active&&q.duck>.97},{},{timeout:15000});
 const end=await p.evaluate(()=>__trackHushQA.state());assert.equal(end.active,false);assert.ok(end.duck>.97);
 const priority=await p.evaluate(()=>__trackHushQA.hasPriority());assert.deepEqual(priority,{b:true,allowed:false});console.log('restored',W,JSON.stringify({end,priority}));
 // New forced occurrence is interrupted by the actual pointerdown listener before the snap.
 await p.evaluate(()=>__trackHushQA.force());await p.waitForFunction(()=>__trackHushQA.state().active,{},{timeout:10000});
 await p.mouse.move(W*.47,h*.45);await p.mouse.down();await p.mouse.up();await p.waitForFunction(()=>{const q=__trackHushQA.state();return !q.active&&q.duck>.90},{},{timeout:10000});
 await p.evaluate(()=>__trackHushQA.daylight());const day=await p.evaluate(()=>__trackHushQA.state());assert.equal(day.active,false);assert.equal(day.armed,false);assert.ok(day.duck>.9);assert.ok(files.includes(200));console.log('cancel/day',W,JSON.stringify({day,files,errors}));assert.deepEqual(errors,[]);
 await c.close();
}}finally{await b.close();srv.close()}
