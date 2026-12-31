import {createServer} from 'node:http';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const root=resolve('docs'), mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.mp3':'audio/mpeg','.png':'image/png','.woff2':'font/woff2'};
const raw=readFileSync(resolve(root,'pieces/index.html'),'utf8'),marker='\n}\n</script>\n</body>';
assert.ok(raw.includes(marker));
const hook=`
window.__streetSweep={
 prep(surf,light){create(0,surf);doc.light=light;doc.bag=['#111111','#ffffff'];$('intro').hidden=true;$('shop').hidden=true;Object.assign(S,{room:true,music:false,snd:false,scene:true,drips:false});ui();wakeAudio();if(light===2)nightTex()},
 ready(){const H=hr;return !!(surfPx&&H?.k===doc.surf&&H.air&&(H.schedule||doc.surf==='midnight')&&ac?.state==='running'&&H.wasNight===doc.light&&(doc.light!==2||NIGHTS[doc.surf]))},
 state(){const H=hr,src=[...H?.all||[]].find(n=>n.loop);return {surf:doc.surf,light:doc.light,hr:H?.k,profile:H?.profile?.room,bits:H?.bits?.duration,gain:H?.air?.g.gain.value,cut:H?.air?.f.frequency.value,clip:src?.buffer?.duration,slots:H?.schedule?.map(s=>s.names),remote:H?.remote?.s?.buffer?.duration,blue:H?.blue?.len,blueFrame:[...blueFrame],blueAge:H?.blue?ac.currentTime-H.blue.start:null,roadReady:!!road?.tex,night:!!NIGHTS[doc.surf],room:!!roomS?.c,cloud:!!cloudAir?.el,error:gl.getError()}},
 clear(){if(hr){stopRemote(hr);stopBlue(hr);hr.pauseUntil=0;hr.passUntil=0;hr.quietFrom=hr.quietUntil=0;hr.resumeAt=0;for(const s of hr.schedule||[])s.due=Infinity;hr.pass=Infinity}if(road?.tex){road.q=1;road.car=road.dip=road.come=null;road.carAt=road.dipAt=Infinity}if(rainScene)rainScene.next=Infinity},
 force(name){this.clear();const H=hr,s=H.schedule.find(s=>s.names.includes(name));if(!s)return false;s.names=[name];s.due=0;remoteTick(H,hearScene(),false);return true},
 cloud(){if(!cloudAir)cloudShadeStep(.1);if(!cloudAir)return false;cloudAir.wait=0;cloudShadeStep(.16);return !!cloudAir.el},
 startRoad(){this.clear();if(!road?.tex||!hr?.road)return false;road.carAt=-1;road.q=1;roadStep(.1);return !!road.come?.clock&&road.come.clock===hr.passClock},
 roadState(){roadStep(.05);const H=hr,C=road?.car;return {age:ac.currentTime-H.passClock.start,peak:H.passClock.peak-H.passClock.start,center:C?.clock===H.passClock?roadLightX(C.t,C.T):null,expected:C?.T?roadLightX(ac.currentTime-C.at,C.T):null,T:C?.T,light:[...road.v],clock:C?.clock===H.passClock}},
 guardMidnight(){this.clear();const H=hr,r=rainScene;if(!r||!H?.bits)return false;H.quietFrom=ac.currentTime-1;H.quietUntil=ac.currentTime+60;r.next=-1;r.stamp=-1;rainStep();return !r.pass&&r.next>now},
 startMidnight(){this.clear();const r=rainScene;r.next=-1;r.stamp=-1;rainStep();return !!r.pass&&r.audioH===hr},
 midState(){rainScene.stamp=-1;rainStep();const r=rainScene;return {age:ac.currentTime-r.audioAt,duration:r.duration,delay:r.delay,x:r.x,x2:r.x2,car:r.car,clip:r.pass?.s.buffer.duration,blocked:roadSoundBusy(),passUntil:hr.passUntil-now,error:gl.getError()}},
 forceWeather(kind){this.clear();if(rainScene)rainScene.next=Infinity;window.dispatchEvent(new CustomEvent('pieces-atmosphere-event',{detail:{kind,phase:'start',duration:kind==='drizzle'?20:30}}))},
 stopWeather(kind){window.dispatchEvent(new CustomEvent('pieces-atmosphere-event',{detail:{kind,phase:'stop',duration:0}}))},
 light(l){doc.light=l},room(on){S.room=on}
};`;
const srv=createServer((q,r)=>{const p=new URL(q.url,'http://localhost').pathname,f=resolve(root,'.'+p);if(p==='/pieces/index.html')return r.writeHead(200,{'content-type':'text/html'}).end(raw.replace(marker,hook+marker));if(!f.startsWith(root+'/')||!existsSync(f)||!statSync(f).isFile())return r.writeHead(404).end();r.writeHead(200,{'content-type':mime[extname(f)]||'application/octet-stream'}).end(readFileSync(f))}).listen(0,'127.0.0.1');
await new Promise(r=>srv.once('listening',r));const base='http://127.0.0.1:'+srv.address().port;
const browser=await chromium.launch({executablePath:process.env.CHROME||'/tmp/sweep-chromium/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
const variants=[['brick',0,'street','v3-brick.mp3'],['brick',2,'siren','v3-brick.mp3'],['shops',0,'lane','v3-shops.mp3'],['shops',2,'bikeBell','v3-shops.mp3'],['shutter',0,'street','v3-shutter.mp3'],['shutter',2,'policeUK','v3-shutter.mp3'],['gate',0,'dove','v3-gate.mp3'],['gate',2,null,'v10-gate-night.mp3'],['luton',0,'street','snd-motorway.mp3'],['luton',2,'ambulance','snd-motorway.mp3'],['midnight',0,null,'midnight-room.mp3']];
try{
for(const [W,h] of (process.env.TABLET?[[1080,810]]:[[412,850]])){
 const ctx=await browser.newContext({viewport:{width:W,height:h},screen:{width:W,height:h},deviceScaleFactor:1,isMobile:true,hasTouch:true,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[],files=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.url().includes('.mp3'))files.push([r.url().split('/').pop(),r.status()])});await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 await p.goto(base+'/pieces/index.html?from=start',{waitUntil:'commit',timeout:120000});await p.waitForFunction(()=>window.PIECES?.doc&&window.__streetSweep,{},{timeout:120000});
 for(const [surf,light,detail,file] of variants.filter(([k,l])=>!process.env.ONLY||process.env.ONLY.split(',').includes(k+':'+l)||process.env.ONLY.split(',').includes(k))){
  await p.evaluate(([s,l])=>__streetSweep.prep(s,l),[surf,light]);await p.waitForFunction(()=>__streetSweep.ready(),{},{timeout:60000});let q=await p.evaluate(()=>__streetSweep.state());assert.equal(q.profile,file);
  if(light!==2&&surf!=='midnight'){assert.ok(await p.evaluate(()=>__streetSweep.cloud()),surf+' daylight cloud');assert.ok((await p.evaluate(()=>__streetSweep.state())).cloud)}
  else if(light===2){assert.ok(!q.cloud);assert.ok(q.night)}
  if(detail){assert.ok(await p.evaluate(n=>__streetSweep.force(n),detail),detail);const blue=light===2&&['siren','policeUK','ambulance'].includes(detail);await p.waitForFunction(b=>!!(b?__streetSweep.state().blue:__streetSweep.state().remote),blue,{timeout:18000});q=await p.evaluate(()=>__streetSweep.state());assert.ok((blue?q.blue:q.remote)>0);if(blue&&process.env.BLUE_TEST){await p.waitForFunction(()=>__streetSweep.state().blueFrame[1]>.05,{},{timeout:12000});console.log('blue flash',W,surf,JSON.stringify(await p.evaluate(()=>__streetSweep.state())))}await p.evaluate(()=>__streetSweep.clear())}
  if(surf==='gate'&&light===2){assert.equal(q.slots.length,0);await p.waitForFunction(()=>__streetSweep.state().gain>.08,{},{timeout:12000});q=await p.evaluate(()=>__streetSweep.state());assert.ok(q.cut>6000&&q.clip>54);console.log('Gate level',W,q.gain,q.cut)}
  if(light===2&&['brick','shops','luton'].includes(surf)){await p.waitForFunction(()=>__streetSweep.state().roadReady,{},{timeout:30000});assert.ok(await p.evaluate(()=>__streetSweep.startRoad()),surf+' one shared clock');await p.waitForFunction(()=>{let r=__streetSweep.roadState();return Math.abs(r.age-r.peak)<.38&&r.clock},{},{timeout:15000});const r=await p.evaluate(()=>__streetSweep.roadState());console.log('tyre clock',W,surf,JSON.stringify(r));assert.ok(Math.abs(r.center-r.expected)<.12&&Math.abs(r.center-.5)<.38);await p.evaluate(()=>__streetSweep.clear())}
  if(surf==='midnight'){
   await p.waitForFunction(()=>__streetSweep.state().room&&__streetSweep.state().bits,{},{timeout:15000});assert.ok(await p.evaluate(()=>__streetSweep.guardMidnight()));
   assert.ok(await p.evaluate(()=>__streetSweep.startMidnight()));
   await p.waitForFunction(()=>Math.abs(__streetSweep.midState().age-5.05)<.38,{},{timeout:12000});let r=await p.evaluate(()=>__streetSweep.midState());console.log('Midnight measured peak',W,JSON.stringify(r));assert.ok(Math.abs(r.x-.5)<.25&&r.car===1&&r.blocked&&r.clip>6.8);
   await p.waitForFunction(()=>__streetSweep.midState().age>7.2,{},{timeout:10000});r=await p.evaluate(()=>__streetSweep.midState());assert.ok(!r.clip,'full clip reached natural end');
   for(const k of ['drizzle','aircraft']){await p.evaluate(k=>__streetSweep.forceWeather(k),k);await p.waitForFunction(()=>!!__streetSweep.state().remote,{},{timeout:15000});await p.evaluate(k=>__streetSweep.stopWeather(k),k);assert.ok(!(await p.evaluate(()=>__streetSweep.state().remote)))}
  }
  assert.equal((await p.evaluate(()=>__streetSweep.state())).error,0);console.log('variant',W,surf,light,JSON.stringify(q))
 }
 await p.evaluate(()=>__streetSweep.room(false));await p.waitForFunction(()=>!__streetSweep.state().hr,{},{timeout:10000});assert.deepEqual(errors,[]);console.log('fetched',JSON.stringify(files));await ctx.close()
}
}finally{await browser.close();srv.close()}
