import {createServer} from 'node:http';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const root=resolve('docs'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.mp3':'audio/mpeg','.png':'image/png','.woff2':'font/woff2'};
const raw=readFileSync(resolve(root,'pieces/index.html'),'utf8'),marker='\n}\n</script>\n</body>';
assert.ok(raw.includes(marker));
const hook=`
window.__underQA={
 prepare(surf,light){create(0,surf);doc.light=light;$('intro').hidden=true;$('shop').hidden=true;Object.assign(S,{room:true,music:false,snd:false});ui();wakeAudio()},
 state(){const H=hr,F=fx,R=road;return {surf:doc.surf,light:doc.light,hr:H?.k,ready:!!H?.air,ac:ac?.state,t:ac?.currentTime,cut:H?.air?.f.frequency.value,gain:H?.air?.g.gain.value,bits:H?.bits?.duration,train:H?.train?.duration,amb:H?.amb?.duration,away:H?.awayUntil||0,parkBusy:parkAwayBusy(),sources:H?.all.size,roadReady:!!H?.road,passClock:H?.passClock,slots:H?.schedule?.map(s=>s.names),remote:H?.remote?.s?.buffer?.duration,pass:pass?{snd:pass.snd,wait:pass.wait,d:pass.d}:null,hold:passAudioUntil,night:!!NIGHTS[doc.surf],fx:F?{q:F.q,car:!!F.car,come:F.come?.at,lock:!!F.bl,fit:!!F.fit,kind:F.k,on:F.on}:null,road:R?{tex:!!R.tex,q:R.q,car:!!R.car,come:R.come?{at:R.come.at,T:R.come.T,clock:R.come.clock}:null}:null}},
 forceTrain(){if(pass&&!pass.snd)passOut();quiet=now-10;passAt=0;passStep(.016)},
 trainMiddle(){if(pass?.snd){pass.snd=ac.currentTime-.25;passStep(.016)}return this.state()},
 forceAway(){const H=hr,F=fx;F.fit=null;F.fitAt=1e6;F.carAt=1e6;F.blAt=1e6;F.T=[1,1,1];H.bell=now-1;hearPark(H,hearScene())},
 challengeAway(){const F=fx;F.carAt=-1;F.blAt=-1;quiet=now-10;fxStep(.016)},
 forceCar(){const F=fx;F.fitAt=1e6;F.blAt=1e6;F.bl=null;F.carAt=-1;quiet=now-10;fxStep(.016)},
 forceDrip(){const H=hr;H.bit=Infinity;for(const s of H.schedule||[])s.due=Infinity;hearDrip(0,.7)},
 forceCave(name){const H=hr;stopRemote(H);for(const s of H.schedule||[])s.due=Infinity;const slot=H.schedule.find(s=>s.names.includes(name));slot.names=[name];slot.due=0;H.pauseUntil=H.resumeAt=0;remoteTick(H,hearScene(),false)},
 forceDayCar(){const H=hr;H.pauseUntil=H.passUntil=0;H.pass=0;hearPasses(H,hearScene(),false)},
 forceNightCar(){const H=hr,R=road;H.pauseUntil=H.passUntil=0;H.quietUntil=0;R.dip=null;R.dipAt=1e6;R.carAt=-1;quiet=now-10;roadStep(.016)},
 stop(){hearOff();S.room=false}
};
`;
const server=createServer((q,r)=>{const p=new URL(q.url,'http://localhost').pathname,path=resolve(root,'.'+p);if(p==='/pieces/index.html')return r.writeHead(200,{'content-type':'text/html'}).end(raw.replace(marker,hook+marker));if(!path.startsWith(root+'/')||!existsSync(path)||!statSync(path).isFile())return r.writeHead(404).end();r.writeHead(200,{'content-type':mime[extname(path)]||'application/octet-stream'}).end(readFileSync(path))}).listen(0,'127.0.0.1');
await new Promise(r=>server.once('listening',r));const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
try{
const tablet=process.env.TABLET==='1',ctx=await browser.newContext({viewport:tablet?{width:1080,height:810}:{width:412,height:850},deviceScaleFactor:1,isMobile:true,hasTouch:true,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[],files=[];
p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.url().endsWith('.mp3'))files.push([r.url().split('/').pop(),r.status()])});
let releaseTrain; const trainGate=new Promise(r=>{releaseTrain=r}); await p.route('**/*',async r=>{if(!r.request().url().startsWith(base))return r.abort();if(r.request().url().endsWith('snd-subway-train.mp3'))await trainGate;return r.continue()});
await p.goto(base+'/pieces/index.html?from=start',{waitUntil:'commit',timeout:120000});await p.waitForFunction(()=>window.PIECES?.doc&&window.__underQA,{},{timeout:120000});
const q=()=>p.evaluate(()=>window.__underQA.state()),run=(n,...a)=>p.evaluate(([n,a])=>window.__underQA[n](...a),[n,a]),ready=async(s,l)=>{await run('prepare',s,l);await p.waitForFunction(([s,l])=>{const q=window.__underQA.state();return q.surf===s&&q.hr===s&&q.ready&&q.light===l},[s,l],{timeout:45000})};
await ready('subway',0);await run('forceTrain');await p.waitForFunction(()=>window.__underQA.state().hold>0,{},{timeout:45000});let hold=await q();assert.ok(!hold.pass&&!hold.train);console.log('subway cold cache correctly defers visual until real sound ready',JSON.stringify(hold));releaseTrain();await p.waitForFunction(()=>window.__underQA.state().amb>72,{},{timeout:45000});
let st=await q();console.log('subway loaded',JSON.stringify(st));assert.ok(st.train>12&&st.bits>22);
if(!(await q()).pass?.snd)await run('forceTrain');await p.waitForFunction(()=>window.__underQA.state().pass?.snd>0,{},{timeout:45000});st=await q();assert.ok(st.pass.snd-st.t>0&&st.pass.snd-st.t<=4.1);console.log('subway approach',JSON.stringify(st.pass));st=await run('trainMiddle');assert.ok(st.pass?.d>0&&Math.abs(st.pass.d-8348*(st.t-st.pass.snd))<1600);console.log('subway moving on sound clock',JSON.stringify(st.pass));
await ready('carpark',0);await p.waitForFunction(()=>window.__underQA.state().bits>19&&window.__underQA.state().fx?.q===1,{},{timeout:30000});await run('forceAway');st=await q();assert.ok(st.parkBusy&&st.away-st.t>3);await run('challengeAway');st=await q();assert.ok(!st.fx.come&&!st.fx.lock&&!st.fx.car);console.log('carpark away sound blocks new synchronized light incidents',JSON.stringify(st));await p.waitForFunction(()=>!window.__underQA.state().parkBusy,{},{timeout:15000});await run('forceCar');st=await q();if(st.fx.come){assert.ok(st.fx.come-st.t>0&&st.fx.come-st.t<=4.8);console.log('carpark car lead',st.fx.come-st.t);await p.waitForFunction(()=>window.__underQA.state().fx?.car,{},{timeout:12000})}else assert.ok(st.fx.car);console.log('carpark moving',JSON.stringify((await q()).fx));
await ready('water',0);await p.waitForFunction(()=>window.__underQA.state().bits>22&&window.__underQA.state().fx?.on,{},{timeout:30000});st=await q();assert.ok(st.cut<4000);const count=st.sources;await run('forceDrip');assert.ok((await q()).sources>count);await p.waitForFunction(count=>window.__underQA.state().sources<=count,count,{timeout:10000});console.log('water room and drip',JSON.stringify(await q()));
await ready('culvert',0);await p.waitForFunction(()=>window.__underQA.state().slots,{},{timeout:10000});st=await q();assert.ok(st.cut<1500&&st.gain<.03);await run('forceCave','culvertWater');await p.waitForFunction(()=>window.__underQA.state().remote>4.5,{},{timeout:10000});console.log('culvert real cave echo',JSON.stringify(await q()));
await ready('under',0);await p.waitForFunction(()=>window.__underQA.state().roadReady,{},{timeout:30000});await run('forceDayCar');st=await q();assert.ok(st.passClock&&st.passClock.end>st.passClock.peak);assert.equal(st.road,null);console.log('under day tyres',JSON.stringify(st));
await ready('under',2);await p.waitForFunction(()=>window.__underQA.state().night&&window.__underQA.state().road?.tex&&window.__underQA.state().road?.q===1,{},{timeout:45000});await run('forceNightCar');st=await q();assert.ok(st.road.come?.clock);assert.ok(Math.abs(st.road.come.at-(st.passClock.peak-st.road.come.T*.90/1.02))<1e-7);console.log('under night shared headlight/tyre clock',JSON.stringify(st));await p.waitForFunction(()=>window.__underQA.state().road?.car,{},{timeout:15000});console.log('under night moving headlights',JSON.stringify((await q()).road));
await run('stop');assert.equal((await q()).hr,undefined);console.log(tablet?'tablet':'phone','fetched',JSON.stringify(files),'errors',errors);assert.deepEqual(errors,[]);await ctx.close()
}finally{await browser.close();server.close()}
