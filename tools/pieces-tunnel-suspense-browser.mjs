import {createServer} from 'node:http';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const root=resolve('docs'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.mp3':'audio/mpeg','.png':'image/png','.woff2':'font/woff2'};
const raw=readFileSync(resolve(root,'pieces/index.html'),'utf8'),marker='\n}\n</script>\n</body>';
assert.ok(raw.includes(marker));
const hook=`
window.__tunnelQA={
 prepare(surf){create(0,surf);doc.light=0;$('intro').hidden=true;$('shop').hidden=true;Object.assign(S,{room:true,music:false,snd:false});ui();wakeAudio()},
 state(){const H=hr,F=fx,n=H?.remote;return {surf:doc.surf,k:H?.k,ac:ac?.state,t:ac?.currentTime,air:!!H?.air,cut:H?.air?.f.frequency.value,room:H?.air?.g.gain.value,dripUntil:H?.dripUntil||0,bits:H?.bits?.duration,slots:H?.schedule?.map(s=>({names:s.names,due:s.due,lo:s.lo,hi:s.hi})),remote:n?{duration:n.s.buffer.duration,loop:n.s.loop,gain:n.g.gain.value,rate:n.s.playbackRate.value}:null,pending:!!H?.pending,pause:H?.pauseUntil,flow:F?.k==='flow'&&F.on}},
 force(n,drip=false){const H=hr;stopRemote(H);H.pauseUntil=H.resumeAt=0;for(const q of H.schedule||[])q.due=Infinity;const slot=H.schedule?.find(q=>q.names.includes(n));if(!slot)return false;slot.names=[n];slot.due=0;if(drip)hearDrip(0,.7);H.bit=1e9;remoteTick(H,hearScene(),false);return true},
 off(){S.room=false;hearOff()}
};
`;
const server=createServer((q,r)=>{const p=new URL(q.url,'http://localhost').pathname,path=resolve(root,'.'+p);if(p==='/pieces/index.html')return r.writeHead(200,{'content-type':'text/html'}).end(raw.replace(marker,hook+marker));if(!path.startsWith(root+'/')||!existsSync(path)||!statSync(path).isFile())return r.writeHead(404).end();r.writeHead(200,{'content-type':mime[extname(path)]||'application/octet-stream'}).end(readFileSync(path))}).listen(0,'127.0.0.1');
await new Promise(r=>server.once('listening',r));const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
try{
const tablet=process.env.TABLET==='1',ctx=await browser.newContext({viewport:tablet?{width:1080,height:810}:{width:412,height:850},deviceScaleFactor:1,isMobile:true,hasTouch:true,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[],files=[];
p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.url().endsWith('.mp3'))files.push([r.url().split('/').pop(),r.status()])});
await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
await p.goto(base+'/pieces/index.html?from=start',{waitUntil:'commit',timeout:120000});await p.waitForFunction(()=>window.PIECES?.doc&&window.__tunnelQA,{},{timeout:120000});
const q=()=>p.evaluate(()=>window.__tunnelQA.state()),run=(n,...a)=>p.evaluate(([n,a])=>window.__tunnelQA[n](...a),[n,a]),ready=async(s)=>{await run('prepare',s);await p.waitForFunction(s=>{const q=window.__tunnelQA.state();return q.surf===s&&q.k===s&&q.air&&q.slots&&q.ac==='running'},s,{timeout:45000})};
await ready('water');await p.waitForFunction(()=>window.__tunnelQA.state().bits>22&&window.__tunnelQA.state().flow,{},{timeout:30000});
let st=await q();assert.ok(st.slots.some(a=>a.names.includes('gutter'))&&st.slots.some(a=>a.names.includes('tunnelSplash')));assert.ok(st.cut<3000);console.log('water existing room, flow and two event slots',JSON.stringify(st));
assert.ok(await run('force','tunnelSplash',true));st=await q();assert.equal(st.remote,null);assert.equal(st.pending,false);assert.ok(st.dripUntil>st.t);console.log('new splash guarded by prior real-time drip tail',JSON.stringify(st));
await p.waitForFunction(()=>window.__tunnelQA.state().remote?.duration>5.5,{},{timeout:20000});st=await q();assert.ok(st.remote.duration>6&&st.remote.duration<6.2&&!st.remote.loop&&st.remote.gain>.06&&st.remote.gain<.13);assert.ok(st.pause>st.t+6&&st.flow);assert.ok(st.dripUntil<=st.t);console.log('water decoded finite distant rock splash after drip tail, flow stays active',JSON.stringify(st));
await ready('culvert');st=await q();assert.ok(st.slots.some(a=>a.names.join(' ')==='cave culvertWater')&&st.slots.some(a=>a.names.includes('culvertCan')));assert.ok(st.cut<1500&&st.room<.03);assert.ok(!st.remote);
assert.ok(await run('force','culvertCan',false));await p.waitForFunction(()=>window.__tunnelQA.state().remote?.duration>7,{},{timeout:20000});st=await q();assert.ok(st.remote.duration>=7.5&&st.remote.duration<7.6&&!st.remote.loop&&st.remote.gain>.06&&st.remote.gain<.12);assert.ok(st.pause>st.t+7);console.log('culvert decoded finite distant can, quiet room and old cave slot retained',JSON.stringify(st));
await ready('under');st=await q();assert.ok(!st.slots.some(a=>a.names.includes('tunnelSplash')||a.names.includes('culvertCan')));assert.equal(st.remote,null);console.log('outside underpass no tunnel cues or carry-over',JSON.stringify(st));
await run('off');console.log(tablet?'tablet':'phone','fetched',JSON.stringify(files.filter(x=>x[0].startsWith('v13-'))),'errors',errors);
assert.deepEqual(errors,[]);assert.equal(files.filter(x=>x[0].startsWith('v13-')&&x[1]===200).length,2);await ctx.close();
}finally{await browser.close();server.close()}
