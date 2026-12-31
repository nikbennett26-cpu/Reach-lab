import {createServer} from 'node:http';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const root='docs', overlay=resolve('docs'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.mp3':'audio/mpeg','.png':'image/png','.woff2':'font/woff2'};
const raw=readFileSync(resolve(overlay,'pieces/index.html'),'utf8'),marker='\n}\n</script>\n</body>';
assert.ok(raw.includes(marker));
const hook=`
window.__audioQA={
 prepare(surf,light){create(0,surf);doc.light=light;$( 'intro').hidden=true;$( 'shop').hidden=true;Object.assign(S,{room:true,music:false,snd:false});ui();wakeAudio()},
 light(l){doc.light=l},
 room(on){S.room=on},
 state(){let b=[...hr?.all||[]].find(n=>n.loop)?.buffer;return {surf:doc.surf,light:doc.light,hr:hr?.k,profile:hr?.profile?.room,ready:!!hr?.air,ac:ac?.state,slots:hr?.schedule?.map(s=>s.names),remote:!!hr?.remote,clip:b?.duration,gain:hr?.air?.g.gain.value,cut:hr?.air?.f.frequency.value}},
 lull(){const H=hr,a=H.air;a.up=true;a.restCount=1;a.at=now-1;const rnd=Math.random;try{Math.random=()=>.1;hearAir(H,hearScene())}finally{Math.random=rnd}return {lull:sceneResting(),duration:H.quietUntil-H.quietFrom}}
};
`;
const server=createServer((q,r)=>{const p=new URL(q.url,'http://localhost').pathname,op=resolve(overlay,'.'+p),bp=resolve(root,'.'+p),path=existsSync(op)?op:bp;if(p==='/pieces/index.html')return r.writeHead(200,{'content-type':'text/html'}).end(raw.replace(marker,hook+marker));if(!path.startsWith(root+'/')&&!path.startsWith(overlay+'/')||!existsSync(path)||!statSync(path).isFile())return r.writeHead(404).end();r.writeHead(200,{'content-type':mime[extname(path)]||'application/octet-stream'}).end(readFileSync(path))}).listen(0,'127.0.0.1');
await new Promise(r=>server.once('listening',r));const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
try{
for(const [W,h] of [process.env.TABLET? [1080,810]:[412,850]]){const ctx=await browser.newContext({viewport:{width:W,height:h},deviceScaleFactor:1,isMobile:true,hasTouch:true,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[],files=[];
p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(/v10-gate-night|v3-gate/.test(r.url()))files.push([r.url().split('/').pop(),r.status()])});
await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
await p.goto(base+'/pieces/index.html?from=start',{waitUntil:'commit',timeout:120000});await p.waitForFunction(()=>window.PIECES?.doc&&window.__audioQA,{},{timeout:120000});


await p.evaluate(()=>window.__audioQA.prepare('gate',2));
 const ready=async file=>p.waitForFunction(f=>{const q=window.__audioQA.state();return q.profile===f&&q.ready&&q.ac==='running'&&q.slots},file,{timeout:60000});
 await ready('v10-gate-night.mp3');
 await p.waitForFunction(()=>window.__audioQA.state().gain>.08,{},{timeout:12000});
 let q=await p.evaluate(()=>window.__audioQA.state());assert.ok(q.clip>54&&q.clip<55);assert.ok(q.cut>6000);assert.deepEqual(q.slots,[]);assert.equal(q.remote,false);console.log('night bed audible',W,JSON.stringify(q));
 const hush=await p.evaluate(()=>window.__audioQA.lull());assert.ok(hush.lull&&hush.duration>=30&&hush.duration<=56);
 await p.waitForTimeout(2500);q=await p.evaluate(()=>window.__audioQA.state());assert.ok(q.gain>.075);console.log('quiet night bed',W,JSON.stringify(q));
 await p.evaluate(()=>window.__audioQA.light(0));await ready('v3-gate.mp3');q=await p.evaluate(()=>window.__audioQA.state());assert.ok(q.slots.flat().includes('dove'));assert.ok(q.slots.flat().includes('air'));console.log('day intact',W,JSON.stringify(q));
 await p.evaluate(()=>window.__audioQA.light(2));await ready('v10-gate-night.mp3');q=await p.evaluate(()=>window.__audioQA.state());assert.deepEqual(q.slots,[]);
 await p.evaluate(()=>window.__audioQA.prepare('beck',2));await ready('v3-beck.mp3');q=await p.evaluate(()=>window.__audioQA.state());assert.equal(q.hr,'beck');assert.ok(q.slots.flat().includes('air'));
 await p.evaluate(()=>window.__audioQA.room(false));await p.waitForFunction(()=>!window.__audioQA.state().hr,{},{timeout:10000});
 console.log('Fetched',JSON.stringify(files),'errors',errors);assert.ok(files.some(x=>x[0]==='v10-gate-night.mp3'&&x[1]===200));assert.deepEqual(errors,[]);await ctx.close();}
}finally{await browser.close();server.close()}
