import {createServer} from 'node:http';import {readFileSync,existsSync,statSync} from 'node:fs';import {resolve,extname} from 'node:path';import {chromium} from 'playwright';import assert from 'node:assert/strict';
const root=resolve('docs'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.mp3':'audio/mpeg','.png':'image/png','.woff2':'font/woff2'};
const raw=readFileSync(resolve(root,'pieces/index.html'),'utf8'),marker='\n}\n</script>\n</body>';
assert.ok(raw.includes(marker));
const hook=`
let sweepMeter=null,sweepOwner=null,sweepBuffer=null;
window.__sweepQA={
 modes(){return SHOWN.flatMap(s=>NONIGHT.includes(s)?[[s,0]]:[[s,0],[s,2]])},
 prepare(s,l){if(sweepOwner&&sweepMeter)try{sweepOwner.g.disconnect(sweepMeter)}catch{}sweepMeter=sweepOwner=null;create(0,s);doc.light=l; $('intro').hidden=true;$('shop').hidden=true;$('gal').hidden=true;Object.assign(S,{room:true,music:false,snd:false,scene:true});panel(null);ui();wakeAudio();dirtyView=true},
 state(){const H=hr;const A=H?.profile;return{surf:doc.surf,light:doc.light,ready:!!(H?.air&&surfPx&&(!A?.place||H.schedule)),room:A?.room,hr:H?.k,ac:ac?.state,sun:doc.sun,err:gl.getError(),trouble,assets:!!surfPx,night:!!NIGHTS[doc.surf],sources:H?.all.size,slots:H?.schedule?.map(x=>x.names)}},
 meter(){const H=hr;if(!H||!H.air)return null;if(sweepOwner!==H){sweepMeter=ac.createAnalyser();sweepMeter.fftSize=2048;sweepBuffer=new Float32Array(sweepMeter.fftSize);H.g.connect(sweepMeter);sweepOwner=H}sweepMeter.getFloatTimeDomainData(sweepBuffer);let sum=0,peak=0;for(const v of sweepBuffer){sum+=v*v;peak=Math.max(peak,Math.abs(v))}return{rms:20*Math.log10(Math.max(1e-8,Math.sqrt(sum/sweepBuffer.length))),peak:20*Math.log10(Math.max(1e-8,peak)),gain:H.air.g.gain.value,mix:H.g.gain.value}},
 gallery(on){$('gal').hidden=!on;dirtyView=true;if(on)loopGo(performance.now())}, off(){S.room=false}, scene(){return{pass:!!pass,road:!!(road?.car||road?.come),park:!!(fx?.car||fx?.come),motorway:!!mw,weather:!!weatherAir?.event}}
};
`;
const server=createServer((q,r)=>{const path=new URL(q.url,'http://localhost').pathname,f=resolve(root,'.'+path);if(path==='/pieces/index.html')return r.writeHead(200,{'content-type':'text/html'}).end(raw.replace(marker,hook+marker));if(!f.startsWith(root+'/')||!existsSync(f)||!statSync(f).isFile())return r.writeHead(404).end();r.writeHead(200,{'content-type':mime[extname(f)]||'application/octet-stream'}).end(readFileSync(f))}).listen(0,'127.0.0.1');
await new Promise(r=>server.once('listening',r));const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
try{
 const dims=process.env.TABLET?[1080,810]:[412,850],ctx=await browser.newContext({viewport:{width:dims[0],height:dims[1]},screen:{width:dims[0],height:dims[1]},deviceScaleFactor:1,isMobile:true,hasTouch:true,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[],failures=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)failures.push([r.status(),r.url()])});await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());await p.goto(base+'/pieces/index.html?from=start',{waitUntil:'commit',timeout:120000});await p.waitForFunction(()=>window.PIECES?.doc&&window.__sweepQA,{},{timeout:120000});
 let modes=await p.evaluate(()=>__sweepQA.modes());console.log('OFFERED',JSON.stringify(modes));if(process.env.FILTER)modes=modes.filter(([s])=>process.env.FILTER.split(',').includes(s));
 for(const [surf,light] of modes){
  await p.evaluate(([s,l])=>__sweepQA.prepare(s,l),[surf,light]);
  await p.waitForFunction(([s,l])=>{const q=__sweepQA.state();return q.surf===s&&q.light===l&&q.hr===s&&q.ready&&q.ac==='running'&&(!l||q.night)},[surf,light],{timeout:90000});
  const levels=[];await p.evaluate(()=>__sweepQA.meter());for(let j=0;j<4;j++){await p.waitForTimeout(500);levels.push(await p.evaluate(()=>__sweepQA.meter()))}
  const q=await p.evaluate(()=>__sweepQA.state());console.log('SURFACE',dims[0],surf,light,JSON.stringify({...q,levels}));assert.equal(q.err,0);assert.ok(q.assets);assert.ok(levels.some(x=>x?.peak>-100),JSON.stringify(q));
  await p.evaluate(()=>__sweepQA.gallery(true));await p.waitForFunction(()=>!__sweepQA.state().hr,{},{timeout:25000});const scene=await p.evaluate(()=>__sweepQA.scene());assert.ok(!Object.values(scene).some(Boolean),JSON.stringify(scene));await p.evaluate(()=>__sweepQA.gallery(false));
 }
 console.log('errors',JSON.stringify(errors),'failed responses',JSON.stringify(failures));assert.deepEqual(errors,[]);assert.deepEqual(failures.filter(x=>!x[1].includes('favicon')),[]);await ctx.close();
}finally{await browser.close();server.close()}
