import {createServer} from 'node:http';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const root=resolve('docs'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.mp3':'audio/mpeg','.mp4':'video/mp4','.woff2':'font/woff2','.jpg':'image/jpeg'};
const raw=readFileSync(resolve(root,'pieces/index.html'),'utf8'),marker='\n}\n</script>\n</body>';
const hook=`
window.__speedTest={
 prepare(){create(0,'motorway');$('intro').hidden=true;$('shop').hidden=true;Object.assign(S,{scene:true,room:false,music:false,snd:false});ui()},
 ready(){return !!mw&&!!surfPx},
 freeze(){STEPS[STEPS.indexOf(mwStep)]=()=>{}},
 fitScene(){view=whole();glide=null;dirtyView=true;$('toast').style.opacity=0;},
 set({v=33,st=0,enabled=true,k=0,l=2,z=MW_CAMERA_Z-.2,at=0}={}){mw.flash=null;mw.flashEl.style.display='none';mwCameraAt=at;mw.cars=[{k,l,z,v}];mw.st=[st,st,st,st];mw.next=[100,100,100,100];mw.plan=[];mw.pAt=100;fx&&(fx.fit=null);quiet=now-10;S.scene=enabled;mwStep(.033);return this.state()},
 state(){return {flash:mw.flash,shown:mw.flashEl.style.display==='block',background:mw.flashEl.style.background,roadBG:mw.flashEl.firstElementChild.firstElementChild.style.background,roadClip:mw.flashEl.firstElementChild.firstElementChild.style.maskImage,roadMask:mw.flashEl.firstElementChild.style.maskImage,opacity:mw.flashEl.style.opacity,until:mwCameraAt-now,carZ:mw.cars[0]?.z}},
 advance(n=7){for(let i=0;i<n;i++)mwStep(.033);return this.state()},
 leave(){create(0,'brick');mwStep(.033);return !document.getElementById('mwFlash')},
 hold(){move=true;mwStep(.033);move=false;return this.state()},
};
`;
assert.ok(raw.includes(marker));const html=raw.replace(marker,hook+marker);
const srv=createServer((q,r)=>{const p=new URL(q.url,'http://localhost').pathname,path=resolve(root,'.'+p);if(p==='/pieces/index.html')return r.writeHead(200,{'content-type':'text/html'}).end(html);if(!path.startsWith(root+'/')||!existsSync(path)||!statSync(path).isFile())return r.writeHead(404).end();r.writeHead(200,{'content-type':mime[extname(path)]||'application/octet-stream'}).end(readFileSync(path))}).listen(0,'127.0.0.1');
await new Promise(r=>srv.once('listening',r));const base='http://127.0.0.1:'+srv.address().port;
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{for(const [w,h] of [[412,850],[1080,810]]){
 const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:true,hasTouch:true,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());await p.goto(base+'/pieces/index.html?from=start',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.PIECES?.doc&&window.__speedTest);
 await p.evaluate(()=>window.__speedTest.prepare());await p.waitForFunction(()=>__speedTest.ready(),{timeout:60000});await p.evaluate(()=>__speedTest.freeze());
 if(process.env.PREVIEW){await p.evaluate(()=>__speedTest.fitScene());await p.waitForTimeout(300);await p.evaluate(()=>__speedTest.set({at:1e9}));await p.evaluate(()=>__speedTest.advance(1));await p.screenshot({path:process.env.PREVIEW+'-'+w+'-base.png'});await p.evaluate(()=>__speedTest.set());await p.evaluate(()=>__speedTest.advance(1));await p.screenshot({path:process.env.PREVIEW+'-'+w+'-flash.png'})}
 const result=await p.evaluate(()=>{const T=__speedTest;return {fast:T.set(),after:T.advance(),lane0:T.set({l:0}),lane1:T.set({l:1}),slow:T.set({v:21}),higherLimit:T.set({v:26,st:3}),lowerLimit:T.set({v:23,st:2}),closed:T.set({st:4}),dark:T.set({st:1}),cooldown:T.set({at:1e9}),beforeZone:T.set({z:30}),behind:T.set({z:45}),noOtherSide:T.set({k:5,v:-30}),disabled:T.set({enabled:false}),flashBeforeHold:T.set(),hold:T.hold()}});
 assert.ok(result.fast.shown&&result.fast.until>=18&&result.fast.until<=30&&result.fast.carZ>42,JSON.stringify(result.fast));assert.equal(result.after.shown,false);assert.ok(result.lowerLimit.shown);for(const n of ['slow','higherLimit','closed','dark','cooldown','beforeZone','behind','noOtherSide','disabled','hold'])assert.equal(result[n].shown,false,n);
 assert.ok(result.lane0.shown&&result.lane1.shown&&result.lane0.roadBG===result.fast.roadBG&&result.lane1.roadBG===result.fast.roadBG);assert.ok(result.fast.background.includes('0.07')&&result.fast.roadBG.includes('0.78')&&result.fast.roadBG.includes('0% 88%')&&result.fast.roadMask.includes('69%'));
 assert.ok(result.flashBeforeHold.shown);await p.emulateMedia({reducedMotion:'reduce'});assert.equal((await p.evaluate(()=>__speedTest.set())).shown,false);
 assert.equal(await p.evaluate(()=>__speedTest.leave()),true);assert.deepEqual(errors,[]);
 console.log(JSON.stringify({viewport:[w,h],...result,reduceMotion:true,left:true}));await ctx.close()
}}finally{await b.close();srv.close()}
