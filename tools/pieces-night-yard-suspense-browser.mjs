import {createServer} from 'node:http';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const root=resolve(process.env.BASE_DOCS||'/tmp/suspense-final/docs'),overlay=resolve('docs'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.mp3':'audio/mpeg','.png':'image/png','.woff2':'font/woff2'};
const raw=readFileSync(resolve(overlay,'pieces/index.html'),'utf8'),marker='\n}\n</script>\n</body>';
assert.ok(raw.includes(marker));
const hook=`
let heliPan=null,lastPlay=null;const origHearSide=hearSide;hearSide=x=>{heliPan=origHearSide(x);return heliPan};
const origHearPlay=hearPlay;hearPlay=(...a)=>{const n=origHearPlay(...a);if(n)lastPlay={clip:n.s.buffer.duration,loop:n.s.loop,at:ac.currentTime,gain:n.g.gain.value};return n};
window.__heliQA={
 prep(surf,light){create(0,surf);doc.light=light;doc.bag=['#111111','#ffffff'];$('intro').hidden=true;$('shop').hidden=true;Object.assign(S,{room:true,music:false,snd:false,scene:true,drips:false});ui();wakeAudio();if(light===2)nightTex()},
 state(){const H=hr,s=H?.schedule?.find(x=>x.names.includes('nightYardHelicopter'));return {surf:doc.surf,light:doc.light,hr:H?.k,ready:!!(H?.air&&H.schedule&&ac?.state==='running'&&H.wasNight===doc.light),slot:!!s,twig:!!H?.schedule?.some(x=>x.names.includes('nightYardTwig')),hush:!!H?.trackHush?.event,duck:H?.air?.duck?.gain.value,yard:!!H?.remote?.yardSuspense,lo:s?.lo,hi:s?.hi,due:s?.due-ac?.currentTime,remote:!!H?.remote,loop:H?.remote?.s.loop,clip:H?.remote?.s.buffer.duration,gain:H?.remote?.g.gain.value,pan:heliPan?.pan.value,pending:H?.pending,blue:!!H?.blue,pause:H?.pauseUntil-ac?.currentTime,road:!!road?.tex,night:!!NIGHTS[doc.surf],error:gl.getError()}},
 clear(){const H=hr;lastPlay=null;if(weatherAir?.event){weatherAirStop(weatherAir.event);weatherAir.event=null}if(weatherAir)weatherAir.a=Infinity;H.token=(H.token||0)+1;H.pending=false;stopRemote(H);stopBlue(H);H.pauseUntil=0;H.passUntil=0;H.quietFrom=H.quietUntil=0;H.resumeAt=0;for(const s of H.schedule||[])s.due=Infinity;H.pass=Infinity;if(road?.tex){road.q=1;road.car=road.dip=road.come=null;road.carAt=road.dipAt=Infinity}},
 slot(name='nightYardHelicopter'){const H=hr,s=H.schedule.find(x=>x.names.includes(name));s.due=0;return s},
 guard(){this.clear();const H=hr,s=this.slot(),t=ac.currentTime;
 H.quietFrom=t-1;H.quietUntil=t+60;remoteTick(H,hearScene(),false);const quiet=!H.pending&&!H.remote;
 H.quietFrom=H.quietUntil=0;H.passUntil=now+20;remoteTick(H,hearScene(),false);const tyre=!H.pending&&!H.remote;
 H.passUntil=0;remoteTick(H,hearScene(),true);const paint=!H.pending&&!H.remote&&H.resumeAt>t;
 H.resumeAt=0;let visual=true;
 if(doc.surf==='hopper'){
   if(weatherAir)weatherAir.a=Infinity;const W=weatherAir||={key:doc.surf+'|'+doc.id+'|'+doc.light,a:Infinity,event:null};
   S.room=false;W.event=weatherAirBegin('aircraft');S.room=true;const active=nightYardAircraftActive();
   remoteTick(H,hearScene(),false);visual=active&&!H.pending&&!H.remote&&s.due>t;weatherAirStop(W.event);W.event=null;
 }
 return {quiet,tyre,paint,visual}
 },
 force(name){this.clear();this.slot(name);remoteTick(hr,hearScene(),false)},
 last(){return lastPlay},
 weatherHold(){if(doc.surf!=='hopper')return true;const W=weatherAir;if(!W||W.event)return false;W.a=-1;weatherAirStep(.3);const blocked=!W.event&&W.a===-1;W.a=Infinity;return blocked},

 light(l){doc.light=l;dirtyView=true;if(l===2)nightTex()},
 room(on){S.room=on}
};`;
const srv=createServer((q,r)=>{const p=new URL(q.url,'http://localhost').pathname,op=resolve(overlay,'.'+p),bp=resolve(root,'.'+p),f=existsSync(op)?op:bp;if(p==='/pieces/index.html')return r.writeHead(200,{'content-type':'text/html'}).end(raw.replace(marker,hook+marker));if(!(f.startsWith(root+'/')||f.startsWith(overlay+'/'))||!existsSync(f)||!statSync(f).isFile())return r.writeHead(404).end();r.writeHead(200,{'content-type':mime[extname(f)]||'application/octet-stream'}).end(readFileSync(f))}).listen(0,'127.0.0.1');
await new Promise(r=>srv.once('listening',r));const base='http://127.0.0.1:'+srv.address().port;
const browser=await chromium.launch({executablePath:process.env.CHROME||'/tmp/gate-chrome/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
try{
for(const [W,h] of (process.env.TABLET?[[1080,810]]:[[412,850]])){
 const ctx=await browser.newContext({viewport:{width:W,height:h},screen:{width:W,height:h},deviceScaleFactor:1,isMobile:true,hasTouch:true,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[],files=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(/v13-night-helicopter|v13-trackside-twig/.test(r.url()))files.push([r.url().split('/').pop(),r.status()])});await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 await p.goto(base+'/pieces/index.html?from=start',{waitUntil:'commit',timeout:120000});await p.waitForFunction(()=>window.PIECES?.doc&&window.__heliQA,{},{timeout:120000});
 for(const surf of ['longsprinter','hopper']){
  await p.evaluate(s=>__heliQA.prep(s,0),surf);await p.waitForFunction(()=>__heliQA.state().ready,{},{timeout:60000});let q=await p.evaluate(()=>__heliQA.state());assert.ok(!q.slot&&!q.twig&&!q.remote&&q.light===0);console.log(W,surf,'day excluded',JSON.stringify(q));
  await p.evaluate(()=>{__heliQA.light(2)});await p.waitForFunction(()=>{const q=__heliQA.state();return q.ready&&q.slot&&q.twig},{},{timeout:60000}).catch(async e=>{console.log('night debug',await p.evaluate(()=>__heliQA.state()));throw e});q=await p.evaluate(()=>__heliQA.state());assert.ok(q.lo===230&&q.hi===470&&q.due>45&&q.due<=168);console.log(W,surf,'rare slots',JSON.stringify(q));
  const guard=await p.evaluate(()=>__heliQA.guard());assert.deepEqual(guard,{quiet:true,tyre:true,paint:true,visual:true});console.log(W,surf,'guards',JSON.stringify(guard));
  await p.evaluate(()=>__heliQA.force('nightYardHelicopter'));await p.waitForFunction(()=>__heliQA.state().remote,{},{timeout:25000});const first=await p.evaluate(()=>__heliQA.state());console.log(W,surf,'recording started',JSON.stringify(first));assert.ok(first.clip>39&&first.clip<40&&!first.loop&&!first.blue&&first.yard&&first.pause>30&&first.due>220&&first.due<1180);
  assert.ok(await p.evaluate(()=>__heliQA.weatherHold()),'Hopper aircraft waits for active helicopter');
  await p.waitForFunction(g=>__heliQA.state().gain>g*1.15,first.gain,{timeout:20000});const second=await p.evaluate(()=>__heliQA.state());assert.ok(Math.abs(second.pan-first.pan)>.005);console.log(W,surf,'approach and arc',JSON.stringify(second));
  await p.evaluate(()=>__heliQA.force('nightYardTwig'));await p.waitForFunction(()=>{const x=__heliQA.last();return x&&x.clip>.35&&x.clip<.6},{},{timeout:18000});const twig=await p.evaluate(()=>({last:__heliQA.last(),state:__heliQA.state()}));assert.ok(!twig.last.loop&&!twig.state.hush&&(twig.state.duck===undefined||twig.state.duck>.95));console.log(W,surf,'individual twig',JSON.stringify(twig));
  await p.evaluate(()=>__heliQA.light(0));await p.waitForFunction(()=>{const q=__heliQA.state();return q.ready&&q.light===0&&!q.slot&&!q.twig&&!q.remote&&!q.blue},{},{timeout:15000});q=await p.evaluate(()=>__heliQA.state());assert.ok(!q.remote&&q.error===0);console.log(W,surf,'cleanup',JSON.stringify(q));
 }
 assert.ok(files.filter(x=>x[0]==='v13-night-helicopter.mp3'&&x[1]===200).length>=2);assert.ok(files.filter(x=>x[0]==='v13-trackside-twig.mp3'&&x[1]===200).length>=2);assert.deepEqual(errors,[]);console.log(W,'fetched',JSON.stringify(files));await p.evaluate(()=>__heliQA.room(false));await p.waitForFunction(()=>!__heliQA.state().hr,{},{timeout:15000});await ctx.close()
}
}finally{await browser.close();srv.close()}
