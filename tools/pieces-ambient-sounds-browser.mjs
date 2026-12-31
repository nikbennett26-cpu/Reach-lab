import {createServer} from 'node:http';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const root=resolve('docs'), overlay=resolve('docs'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.mp3':'audio/mpeg','.png':'image/png','.woff2':'font/woff2'};
const raw=readFileSync(resolve(overlay,'pieces/index.html'),'utf8'),marker='\n}\n</script>\n</body>';
assert.ok(raw.includes(marker));
const hook=`
window.__audioQA={
 prepare(surf,light){create(0,surf);doc.light=light;$( 'intro').hidden=true;$( 'shop').hidden=true;Object.assign(S,{room:true,music:false,snd:false});ui();wakeAudio()},
 state(){return {surf:doc.surf,light:doc.light,hr:hr?.k,ready:!!hr?.air,ac:ac?.state,slots:hr?.schedule?.map(s=>s.names),remote:!!hr?.remote,pending:!!hr?.pending}},
 force(name){const H=hr;for(const s of H.schedule)s.due=Infinity;const s=H.schedule.find(s=>s.names.includes(name));if(!s)return false;s.names=[name];s.due=0;H.pauseUntil=0;H.resumeAt=0;H.passUntil=0;stopRemote(H);remoteTick(H,hearScene(),false);return true},
 visual(kind,phase,duration){window.dispatchEvent(new CustomEvent('pieces-atmosphere-event',{detail:{kind,phase,duration}}))},
 clean(){if(hr){stopRemote(hr);hr.pauseUntil=0;hr.passUntil=0}}
};
`;
const server=createServer((q,r)=>{const p=new URL(q.url,'http://localhost').pathname,op=resolve(overlay,'.'+p),bp=resolve(root,'.'+p),path=existsSync(op)?op:bp;if(p==='/pieces/index.html')return r.writeHead(200,{'content-type':'text/html'}).end(raw.replace(marker,hook+marker));if(!path.startsWith(root+'/')&&!path.startsWith(overlay+'/')||!existsSync(path)||!statSync(path).isFile())return r.writeHead(404).end();r.writeHead(200,{'content-type':mime[extname(path)]||'application/octet-stream'}).end(readFileSync(path))}).listen(0,'127.0.0.1');
await new Promise(r=>server.once('listening',r));const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
try{
const ctx=await browser.newContext({viewport:{width:412,height:850},deviceScaleFactor:1,isMobile:true,hasTouch:true,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[],files=[];
p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.url().includes('v7-'))files.push([r.url().split('/').pop(),r.status()])});
await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
await p.goto(base+'/pieces/index.html?from=start',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.PIECES?.doc&&window.__audioQA);
for(const [surf,light,detail] of [['luton',2,'dogA'],['brick',2,'dogB'],['shops',2,'bikeBell'],['warehouse',2,'roofCreak'],['hopper',2,'yardRumble'],['luton',0,null],['van',2,null]]){
 await p.evaluate(([s,l])=>window.__audioQA.prepare(s,l),[surf,light]);
 await p.waitForFunction(([s,l])=>{const q=window.__audioQA.state();return q.surf===s&&q.hr===s&&q.ready&&q.slots&&q.light===l},[surf,light],{timeout:45000});
 const q=await p.evaluate(()=>window.__audioQA.state());console.log('scene',JSON.stringify(q));
 if(!detail){assert.ok(!q.slots.flat().some(n=>n.startsWith('dog')));continue}
 assert.ok(q.slots.flat().includes(detail)); assert.ok(await p.evaluate(n=>window.__audioQA.force(n),detail));
 await p.waitForFunction(()=>window.__audioQA.state().remote,{timeout:15000});await p.evaluate(()=>window.__audioQA.clean());
}
await p.evaluate(()=>window.__audioQA.prepare('midnight',0));await p.waitForFunction(()=>window.__audioQA.state().hr==='midnight'&&window.__audioQA.state().ready);
for(const [kind,d] of [['drizzle',15],['aircraft',29]]){
 await p.evaluate(([k,d])=>{window.__audioQA.clean();window.__audioQA.visual(k,'start',d)},[kind,d]);await p.waitForFunction(()=>window.__audioQA.state().remote,{timeout:15000});
 await p.evaluate(k=>window.__audioQA.visual(k,'stop',0),kind);assert.ok(!(await p.evaluate(()=>window.__audioQA.state().remote)));
}
console.log('Fetched',JSON.stringify(files),'errors',errors);assert.equal(files.filter(x=>x[1]===200).length,7);assert.deepEqual(errors,[]);await ctx.close();
}finally{await browser.close();server.close()}
