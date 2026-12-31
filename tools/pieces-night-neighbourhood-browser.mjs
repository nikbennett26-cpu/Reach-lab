import {createServer} from 'node:http';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const root=resolve('docs'), mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.mp3':'audio/mpeg','.png':'image/png','.woff2':'font/woff2'};
const raw=readFileSync(resolve(root,'pieces/index.html'),'utf8'),marker='\n}\n</script>\n</body>';
assert.ok(raw.includes(marker));
const hook=`
let alarmNode=null,alarmMeter=null;
window.__alarmQA={
 prep(surf,light){if(alarmNode&&alarmMeter)try{alarmNode.g.disconnect(alarmMeter)}catch{}alarmNode=alarmMeter=null;create(0,surf);doc.light=light;doc.bag=['#111111','#ffffff'];$('intro').hidden=true;$('shop').hidden=true;$('gal').hidden=true;Object.assign(S,{room:true,music:false,snd:false,scene:true});panel(null);ui();wakeAudio();if(light===2)nightTex()},
 ready(surf,l){return !!(surfPx&&hr?.k===surf&&hr.air&&hr.schedule&&ac?.state==='running'&&hr.wasNight===l&&hr.late===(l===2))},
 state(){const H=hr,n=H?.remote;return {light:doc.light,slots:H?.schedule?.map(s=>s.names),clip:n?.s?.buffer?.duration,gain:n?.g?.gain.value,blue:!!H?.blue,blocked:roadSoundBusy(),paused:H?.pauseUntil-ac.currentTime,room:H?.profile?.room,err:gl.getError(),trouble}},
 force(name){const H=hr;stopRemote(H);stopBlue(H);H.pauseUntil=H.passUntil=H.quietFrom=H.quietUntil=H.resumeAt=0;for(const s of H.schedule)s.due=Infinity;H.pass=Infinity;if(road?.tex){road.q=1;road.car=road.dip=road.come=null;road.carAt=road.dipAt=Infinity}const slot=H.schedule.find(s=>s.names.includes(name));if(!slot)return false;slot.due=0;remoteTick(H,hearScene(),false);return true},
 meter(){const n=hr?.remote;if(!n)return null;if(alarmNode!==n){alarmMeter=ac.createAnalyser();alarmMeter.fftSize=2048;n.g.connect(alarmMeter);alarmNode=n}const x=new Float32Array(alarmMeter.fftSize);alarmMeter.getFloatTimeDomainData(x);let peak=0;for(const v of x)peak=Math.max(peak,Math.abs(v));return 20*Math.log10(Math.max(1e-8,peak))},
 off(){S.room=false}
};`;
const srv=createServer((q,r)=>{const p=new URL(q.url,'http://localhost').pathname,f=resolve(root,'.'+p);if(p==='/pieces/index.html')return r.writeHead(200,{'content-type':'text/html'}).end(raw.replace(marker,hook+marker));if(!f.startsWith(root+'/')||!existsSync(f)||!statSync(f).isFile())return r.writeHead(404).end();r.writeHead(200,{'content-type':mime[extname(f)]||'application/octet-stream'}).end(readFileSync(f))}).listen(0,'127.0.0.1');
await new Promise(r=>srv.once('listening',r));const base='http://127.0.0.1:'+srv.address().port;
const browser=await chromium.launch({executablePath:process.env.CHROME||'/tmp/sweep-chromium/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
try{
 for(const [W,h] of [[412,850],[1080,810]]){
 const ctx=await browser.newContext({viewport:{width:W,height:h},screen:{width:W,height:h},deviceScaleFactor:1,isMobile:true,hasTouch:true,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[],files=[];
 p.on('pageerror',e=>{errors.push(e.message);console.log('PAGEERROR',e.message)});p.on('response',r=>{if(r.url().includes('.mp3'))files.push([r.url().split('/').pop(),r.status()])});await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 await p.goto(base+'/pieces/index.html?from=start',{waitUntil:'commit',timeout:120000});await p.waitForFunction(()=>window.PIECES?.doc&&window.__alarmQA,{},{timeout:120000});
 for(const [surf,name] of [['brick','brickAlarm'],['longsprinter','purpleGuardDog']]){
  await p.evaluate(([surf,l])=>__alarmQA.prep(surf,l),[surf,0]);await p.waitForFunction(surf=>__alarmQA.ready(surf,0),surf,{timeout:90000});assert.ok(!(await p.evaluate(name=>__alarmQA.state().slots.flat().includes(name),name)));assert.ok(!(await p.evaluate(name=>__alarmQA.force(name),name)));
  await p.evaluate(([surf,l])=>__alarmQA.prep(surf,l),[surf,2]);await p.waitForFunction(surf=>__alarmQA.ready(surf,2),surf,{timeout:90000});assert.ok(await p.evaluate(name=>__alarmQA.force(name),name));
  await p.waitForFunction(()=>__alarmQA.state().clip>1,{},{timeout:30000});const q=await p.evaluate(()=>__alarmQA.state());assert.ok(q.clip>2&&q.clip<10);assert.ok(q.gain>.04&&q.gain<.25);assert.ok(q.blocked);assert.equal(q.blue,false);assert.equal(q.err,0);
  if(surf==='brick'){assert.ok(q.slots.flat().includes('dogA'));assert.ok(q.slots.flat().includes('dogB'));assert.ok(q.slots.flat().includes('siren'))}
  else{assert.ok(q.slots.flat().includes('nightYardHelicopter'));assert.ok(q.slots.flat().includes('nightYardTwig'));assert.ok(q.slots.flat().includes('far'))}
  await p.waitForFunction(()=>__alarmQA.meter()>-70,{},{timeout:9000});const peak=await p.evaluate(()=>__alarmQA.meter());console.log('NEIGHBOURHOOD',W,h,surf,JSON.stringify({...q,peak}));
  await p.waitForFunction(()=>!__alarmQA.state().clip,{},{timeout:14000});
 }
 assert.ok(files.some(x=>x[0]==='v13-brooklyn-car-alarm.mp3'&&x[1]===200));assert.ok(files.some(x=>x[0]==='v13-purple-guard-dog.mp3'&&x[1]===200));assert.deepEqual(errors,[]);
 await p.evaluate(()=>__alarmQA.off());await ctx.close();
 }
}finally{await browser.close();srv.close()}
