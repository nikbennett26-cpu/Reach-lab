import {createServer} from 'node:http';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const root=resolve('docs'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.mp3':'audio/mpeg','.woff2':'font/woff2','.jpg':'image/jpeg'};
const raw=readFileSync(resolve(root,'pieces/index.html'),'utf8'),marker='\n}\n</script>\n</body>';
assert.ok(raw.includes(marker));
const hook=`
window.__railQA={
 prepare(surf,light){create(0,surf);doc.light=light;$('intro').hidden=true;$('shop').hidden=true;Object.assign(S,{room:true,music:false,snd:false,scene:true});ui();wakeAudio()},
 state(){const H=hr,A=hearScene(),b=[...H?.all||[]].find(n=>n.loop)?.buffer;return {surf:doc.surf,light:doc.light,hr:H?.k,ready:!!H?.air,profile:H?.profile?.room,ac:ac?.state,slots:H?.schedule?.map(s=>s.names),clip:b?.duration,airGain:H?.air?.g.gain.value,roomGain:H?.g.gain.value,train:!!H?.train,road:!!H?.road,amb:!!H?.amb,mechanical:!!A?.mechanical,nightable:!NONIGHT.includes(doc.surf),metroMotion:!!amb,remote:!!H?.remote,far:!!(H?.fr?.end>now),quiet:!!sceneResting(),trouble}},
 meter(){const H=hr;if(!H)return null;if(!H.auditMeter){H.auditMeter=ac.createAnalyser();H.auditMeter.fftSize=2048;H.g.connect(H.auditMeter)}const v=new Float32Array(H.auditMeter.fftSize);H.auditMeter.getFloatTimeDomainData(v);return {rms:Math.sqrt(v.reduce((a,b)=>a+b*b,0)/v.length),peak:Math.max(...v.map(Math.abs))}},
 startTrack(){passOut();passStep(.016);passOut();passAt=0;passGet=0;quiet=-99;this.closest=null;},
 track(){if(!pass)return null;const p=PASS.tracks,span=surfSc[2]*surfPx.W;return {wait:pass.wait,lead:pass.lead,snd:pass.snd,d:pass.d,v:p.v,span,L:p.w*p.k,clock:ac.currentTime,now,liveTrain:!!hr?.tr,dir:pass.dir,light:!!trainLight,centre:pass.lead+(span+p.w*p.k)/(2*p.v)}},
 longTrainOverlap(){const H=hr;H.remote={};H.bit=H.bell=H.far=0;H.pauseUntil=0;hearStep(.016);const res={bit:H.bit-now,bell:H.bell-now,far:!!(H.fr?.end>now)};H.remote=null;return res},
 rover(){const H=hr;for(const s of H.schedule)s.due=Infinity;H.air.at=now+100;H.pauseUntil=0;H.resumeAt=0;H.quietFrom=H.quietUntil=0;window.dispatchEvent(new CustomEvent('pieces-atmosphere-event',{detail:{kind:'aircraft',phase:'start',duration:28}}))},
 roadState(){return {graph:hr?.cars?.size||0,traffic:mw?.cars.length||0,matched:[...hr?.cars||[]].every(([c,n])=>mw?.cars.includes(c)&&n.s.loop&&n.f.type==='lowpass'),night:!NONIGHT.includes(doc.surf),noFlickerSound:!!hr?.buzz}},
 room(on){S.room=on}
};
STEPS.push(()=>{const Q=window.__railQA,t=Q.track();if(!t?.snd||t.wait>0)return;const f=t.d/(t.span+t.L),err=Math.abs(f-.5);if(!Q.closest||err<Q.closest.err)Q.closest={err,t};});
`;
const server=createServer((q,r)=>{const p=new URL(q.url,'http://localhost').pathname,path=resolve(root,'.'+p);if(p==='/pieces/index.html')return r.writeHead(200,{'content-type':'text/html'}).end(raw.replace(marker,hook+marker));if(!path.startsWith(root+'/')||!existsSync(path)||!statSync(path).isFile())return r.writeHead(404).end();r.writeHead(200,{'content-type':mime[extname(path)]||'application/octet-stream'});r.end(readFileSync(path))}).listen(0,'127.0.0.1');
await new Promise(r=>server.once('listening',r));const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
try{for(const [W,h] of [process.env.TABLET?[1080,810]:[412,850]]){
 const ctx=await browser.newContext({viewport:{width:W,height:h},deviceScaleFactor:1,isMobile:true,hasTouch:true,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[],files=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.url().endsWith('.mp3'))files.push([r.url().split('/').pop(),r.status()])});
 await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 await p.goto(base+'/pieces/index.html?from=start',{waitUntil:'commit',timeout:120000});await p.waitForFunction(()=>window.PIECES?.doc&&window.__railQA,{},{timeout:120000});
 const ready=async (s,l,profile)=>{await p.evaluate(([s,l])=>__railQA.prepare(s,l),[s,l]);await p.waitForFunction(([s,l])=>{const q=__railQA.state();return q.surf===s&&q.hr===s&&q.light===l&&q.ready&&q.ac==='running'},[s,l],{timeout:60000});await p.waitForFunction(()=>__railQA.state().airGain>.004,{},{timeout:16000});const q=await p.evaluate(()=>__railQA.state());assert.equal(q.profile,profile);await p.evaluate(()=>__railQA.meter());await p.waitForTimeout(600);const m=await p.evaluate(()=>__railQA.meter());assert.ok(m.rms>1e-6&&m.peak<1,JSON.stringify(m));console.log('scene',W,s,l,JSON.stringify({q,m}));return q};
 if(!process.env.SKIP_TRACKS)for(const l of [0,2]){
  const q=await ready('tracks',l,'v3-tracks.mp3');assert.equal(q.nightable,true);await p.waitForFunction(()=>__railQA.state().train,{},{timeout:16000});await p.evaluate(()=>__railQA.startTrack());await p.waitForFunction(()=>__railQA.track()?.snd,{},{timeout:45000});const tr=await p.evaluate(()=>__railQA.track());assert.ok(Math.abs(tr.centre-10.6)<.02&&tr.liveTrain&&tr.lead>=7,JSON.stringify(tr));console.log('init track clock',W,l,JSON.stringify(tr));
  await p.waitForFunction(()=>__railQA.closest?.err<.14,{},{timeout:45000}).catch(async e=>{console.log('track timeout state',JSON.stringify(await p.evaluate(()=>({t:__railQA.track(),s:__railQA.state(),near:__railQA.closest}))),'errors',errors);throw e});const mid=await p.evaluate(()=>__railQA.closest.t);const elapsed=mid.clock-mid.snd+mid.lead;assert.ok(Math.abs(elapsed-10.6)<.7&&mid.liveTrain,JSON.stringify(mid));console.log('mid track clock',W,l,JSON.stringify({elapsed,mid}));
  await p.mouse.move(W*.5,h*.5);await p.mouse.down();await p.mouse.move(W*.53,h*.54);await p.waitForFunction(()=>!__railQA.track()&&!PIECES.pass,{},{timeout:10000});await p.mouse.up();
 }
 if(process.env.TRACK_ONLY){await ctx.close();continue}
 const metro=await ready('metro',0,'snd-metro-mechanical.mp3');assert.ok(metro.mechanical&&!metro.train&&!metro.amb&&!metro.road&&!metro.nightable);assert.equal(metro.slots.length,0);await p.waitForFunction(()=>__railQA.state().metroMotion,{},{timeout:25000});
 const longtrain=await ready('longtrain',0,'snd-subway.mp3');assert.ok(!longtrain.nightable);await p.waitForFunction(()=>__railQA.state().amb,{},{timeout:10000});const ov=await p.evaluate(()=>__railQA.longTrainOverlap());assert.ok(ov.bit>=3&&ov.bell>=3&&!ov.far,JSON.stringify(ov));console.log('longtrain guards',W,JSON.stringify(ov));
 for(const l of [0,2]){
  const sp=await ready('longsprinter',l,'v3-longsprinter.mp3');assert.ok(sp.nightable&&!sp.road&&!sp.train);assert.equal(sp.slots.flat().includes('dove'),l===0);
  const hp=await ready('hopper',l,'v3-hopper.mp3');assert.ok(hp.nightable&&!hp.road&&!hp.train);assert.equal(hp.slots.flat().includes('yardRumble'),l===2);
  if(l===2){await p.evaluate(()=>__railQA.rover());await p.waitForFunction(()=>__railQA.state().remote,{},{timeout:15000});console.log('hopper aircraft sound matched visual event',W);}
 }
 const mw=await ready('motorway',0,'snd-motorway.mp3');assert.equal(mw.nightable,false);await p.waitForFunction(()=>__railQA.state().road&&__railQA.roadState().graph>0,{},{timeout:25000});const mwq=await p.evaluate(()=>__railQA.roadState());assert.ok(mwq.matched&&mwq.traffic>0&&mwq.graph>0);console.log('motorway clocks',W,JSON.stringify(mwq));
 await p.evaluate(()=>__railQA.room(false));await p.waitForFunction(()=>!__railQA.state().hr,{},{timeout:10000});assert.deepEqual(errors,[]);console.log('audio assets',W,JSON.stringify(files),'errors',errors);await ctx.close();
}}finally{await browser.close();server.close()}
