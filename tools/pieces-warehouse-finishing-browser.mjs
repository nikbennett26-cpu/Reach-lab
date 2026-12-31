import {createServer} from 'node:http';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const root=resolve('docs'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.mp3':'audio/mpeg','.png':'image/png','.woff2':'font/woff2'};
const raw=readFileSync(resolve(root,'pieces/index.html'),'utf8'),marker='\n}\n</script>\n</body>';
assert.ok(raw.includes(marker));
const hook=`
const heardQA=[];const oldPlayQA=hearPlay;
hearPlay=function(...a){const n=oldPlayQA(...a);if(n)heardQA.push({t:ac.currentTime,surf:doc.surf,duration:a[0]?.duration,gain:a[1],off:a[3],len:a[4]});return n};
window.__whQA={
 prep(surf,light){create(0,surf);doc.light=light;$('intro').hidden=true;$('shop').hidden=true;Object.assign(S,{room:true,music:false,snd:false,scene:true});ui();if(light===2)nightTex();wakeAudio()},
 ready(){return !!(surfPx&&surfMap&&hr?.air&&hr?.schedule&&(doc.light!==2||NIGHTS[doc.surf]))},
 fit(){view.s=Math.min(innerWidth/doc.W,innerHeight/doc.H)*.94;view.x=(innerWidth-doc.W*view.s)/2;view.y=(innerHeight-doc.H*view.s)/2;dirtyView=true},
 state(){return {surf:doc.surf,light:doc.light,slots:hr?.schedule?.map(s=>s.names),ready:!!hr?.air,bits:!!hr?.bits,road:!!hr?.road,room:hr?.profile.room,incident:hr?.remote?.s.buffer.duration,gain:hr?.remote?.g.gain.value,aircraft:atmosphereVoice?.kind,quiet:hr?.quietUntil,frame:nightLife?.v,water:fx?.w,dust:!!dustAir?.el,fallen:fx?.d?.map(d=>d.t),trouble,gl:gl.getError(),heard:heardQA.slice()}},
 clear(){heardQA.length=0;stopRemote(hr);for(const s of hr.schedule)s.due=Infinity;hr.resumeAt=0;hr.pauseUntil=0;hr.quietFrom=hr.quietUntil=0},
 cue(name){__whQA.clear();const slot=hr.schedule.find(s=>s.names.includes(name));if(!slot)return false;slot.names=[name];slot.due=0;remoteTick(hr,hearScene(),false);return true},
 dust(){warehouseDustStep(.2);dustAir.wait=0;warehouseDustStep(.2);return !!dustAir.el},
 window(){nightLifeStep(.1);nightLife.at=0;nightLifeStep(.3);nightLifeStep(8);return nightLife.v},
 drip(){__whQA.clear();fxStep(.05);fx.q=1;fx.d=[{x:770,y:915,t:-.03,a:1}];fxStep(.05);return {trace:heardQA.slice(),fall:fx.d[0]?.t}},
 aircraftStart(){__whQA.clear();weatherAirReset();weatherAirStep(.05);weatherAir.a=0;weatherAirStep(.05);return weatherAir.event?.kind},
 aircraftStop(){weatherAirReset()},
 traffic(){__whQA.clear();const a=hearPass(1);hr.pass=Infinity;return {lead:a,clock:hr.passClock,remaining:Math.max(0,(hr.passUntil||0)-now)}}
};
`;
const server=createServer((q,r)=>{const p=new URL(q.url,'http://localhost').pathname,f=resolve(root,'.'+p);if(p==='/pieces/index.html')return r.writeHead(200,{'content-type':'text/html'}).end(raw.replace(marker,hook+marker));if(!f.startsWith(root+'/')||!existsSync(f)||!statSync(f).isFile())return r.writeHead(404).end();r.writeHead(200,{'content-type':mime[extname(f)]||'application/octet-stream'}).end(readFileSync(f))}).listen(0,'127.0.0.1');
await new Promise(r=>server.once('listening',r));const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
try{
 const [w,h]=process.env.TABLET?[1080,810]:[412,850],ctx=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:true,hasTouch:true,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[],files=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.url().endsWith('.mp3'))files.push([r.url().split('/').pop(),r.status()])});
 await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 await p.goto(base+'/pieces/index.html?from=start',{waitUntil:'domcontentloaded',timeout:120000});await p.waitForFunction(()=>window.PIECES?.doc&&window.__whQA,{},{timeout:120000});
 for(const [surf,light] of [['warehouse',0],['warehouse',2],['beck',0],['beck',2],['panel',0],['panel',2]].filter(([k])=>!process.env.ONLY||process.env.ONLY===k)){
  await p.evaluate(([s,l])=>__whQA.prep(s,l),[surf,light]);await p.waitForFunction(()=>__whQA.ready(),{},{timeout:120000});await p.evaluate(()=>__whQA.fit());
  const q=await p.evaluate(()=>__whQA.state());console.log('scene',w,JSON.stringify(q));assert.equal(q.surf,surf);assert.equal(q.light,light);assert.equal(q.gl,0);assert.equal(q.trouble,'');
  if(surf==='warehouse'){
   assert.ok(q.slots.some(a=>a.includes('warehouseChain')&&a.includes('roofCreak')));
   await p.waitForFunction(()=>__whQA.state().bits,{},{timeout:30000});
   assert.ok(await p.evaluate(()=>__whQA.dust()));
   if(light===2){const value=await p.evaluate(()=>__whQA.window());assert.ok(value>0&&value<1);console.log('cloud shadow',value)}
   const drip=await p.evaluate(()=>__whQA.drip());assert.ok(drip.fall>=0);assert.equal(drip.trace.length,1);assert.ok(drip.trace[0].gain<.24);console.log('drip on visual landing',JSON.stringify(drip));
   for(const cue of ['pigeonCooA','warehouseChain']){
    assert.ok(await p.evaluate(n=>__whQA.cue(n),cue));await p.waitForFunction(()=>__whQA.state().heard.some(h=>h.duration>4&&h.duration<10),{},{timeout:30000});const z=await p.evaluate(()=>__whQA.state());console.log('cue',cue,JSON.stringify(z));assert.ok(z.heard.some(h=>h.duration>4&&h.duration<10&&h.gain>0&&h.gain<.16));await p.evaluate(()=>__whQA.clear());
   }
  }else if(surf==='beck'){
   if(light===2){assert.equal(await p.evaluate(()=>__whQA.aircraftStart()),'aircraft');await p.waitForFunction(()=>__whQA.state().aircraft==='aircraft',{},{timeout:30000});console.log('aircraft linked',JSON.stringify(await p.evaluate(()=>__whQA.state())));await p.evaluate(()=>__whQA.aircraftStop());assert.equal(await p.evaluate(()=>__whQA.state().aircraft),undefined)}
   else {assert.ok(q.slots.some(a=>a.includes('dove')));assert.ok(await p.evaluate(()=>__whQA.cue('dove')));await p.waitForFunction(()=>__whQA.state().heard.some(h=>h.duration>5&&h.duration<8),{},{timeout:30000});await p.evaluate(()=>__whQA.clear())}
  }else{
   await p.waitForFunction(()=>__whQA.state().road,{},{timeout:30000});
   if(light===2){let value=await p.evaluate(()=>__whQA.window());assert.ok(value>0&&value<=1);console.log('panel distant window',value)}
   await p.evaluate(()=>__whQA.clear());let t=await p.evaluate(()=>__whQA.traffic());if(!t.lead){assert.ok(t.remaining>0);console.log('existing offscreen road pass retained across lighting change; no overlap',JSON.stringify(t));await p.waitForTimeout((t.remaining+.7)*1000);t=await p.evaluate(()=>__whQA.traffic())}console.log('road pass clock',JSON.stringify(t));assert.ok(t.lead>0&&t.clock.end>t.clock.peak&&t.clock.peak>t.clock.start)
  }
 }
 console.log('audio requests',JSON.stringify(files),'errors',errors);assert.deepEqual(errors,[]);if(!process.env.ONLY||process.env.ONLY==='warehouse')assert.ok(files.some(f=>f[0]==='v11-warehouse-chain.mp3'&&f[1]===200));await ctx.close();
}finally{await browser.close();server.close()}
