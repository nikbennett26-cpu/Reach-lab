import {createServer} from 'node:http';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const root=resolve('docs'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.mp3':'audio/mpeg','.mp4':'video/mp4','.woff2':'font/woff2','.jpg':'image/jpeg'};
const raw=readFileSync(resolve(root,'pieces/index.html'),'utf8'),marker='\n}\n</script>\n</body>';
const hook=`
window.__midnightTest={
 prepare(){create(0,'midnight');doc.bag=['#111111','#ffffff','#1277c8'];$('intro').hidden=true;$('shop').hidden=true;Object.assign(S,{room:false,music:false,snd:false,drips:false,cap:'superfat'});S.cap=cap().id;ui();},
 state(){const q=surfPx,at=(x,y)=>q?wallAt((x-surfSc[0])/surfSc[2]*doc.W,(y-surfSc[1])/surfSc[3]*doc.H):null;return {surface:doc.surf,photo:q?[q.PW,q.PH]:null,field:q?.field?{w:q.field.w,h:q.field.h,soft:q.field.soft,texture:!!photoTex}:null,cap:S.cap,caps:CAPS.map(c=>c.id),mask:[at(.37,.59),at(.72,.59),at(.49,.92),at(.49,.2)],history:hist.length,open:!!open,err:gl.getError(),motion:rainScene?{signal:rainScene.signal,car:rainScene.car,tv:rainScene.tv,program:!!rainP}:null}},
 use(id,dist,col){S.cap=id;S.dist=dist;S.press=.86;S.col=col;ui();},
 settle(){settle();close()},
 compareSignal(){const r=rainScene;rainScene={...r,car:0,tv:0,signal:midnightSignal(12),x:.5};const a=render(420,315,{wall:true});rainScene.signal=midnightSignal(45);const b=render(420,315,{wall:true});rainScene=r;dirtyView=true;let changed=0,off=0;for(let j=0;j<315;j++)for(let i=0;i<420;i++){const k=(j*420+i)*4,v=Math.abs(a.data[k]-b.data[k])+Math.abs(a.data[k+1]-b.data[k+1])+Math.abs(a.data[k+2]-b.data[k+2]);if(v>4){changed++;if(j<245)off++}}return {changed,off,err:gl.getError()}},
 capture(){let capture=sampleScene(520,391,4,{wall:true,photo:true}),small=sampleScene(520,391,2,{wall:false});let n=0;for(let i=3;i<small.data.length;i+=4)if(small.data[i]>5)n++;return {w:capture.width,h:capture.height,alpha:capture.data[3],paint:n,err:gl.getError()}},
 comparePhoto(){const t=photoTex,a=render(240,180,{wall:true,lit:true});photoTex=null;let b;try{b=render(240,180,{wall:true,lit:true})}finally{photoTex=t;dirtyView=true}let n=0,sum=0;for(let i=0;i<a.data.length;i+=4){let v=0;for(let j=0;j<3;j++)v+=Math.abs(a.data[i+j]-b.data[i+j]);if(v>3)n++;sum+=v}return {n,sum,err:gl.getError()}},
};
`;
assert.ok(raw.includes(marker));const html=raw.replace(marker,hook+marker);
const srv=createServer((q,r)=>{const p=new URL(q.url,'http://localhost').pathname,path=resolve(root,'.'+p);if(p==='/pieces/index.html')return r.writeHead(200,{'content-type':'text/html'}).end(html);if(!path.startsWith(root+'/')||!existsSync(path)||!statSync(path).isFile())return r.writeHead(404).end();const data=readFileSync(path);if(q.headers.range){const [,a,b]=q.headers.range.match(/bytes=(\d+)-(\d*)/)||[];if(a!=null){const x=+a,y=b?Math.min(+b,data.length-1):data.length-1;r.writeHead(206,{'Content-Type':mime[extname(path)]||'application/octet-stream','Accept-Ranges':'bytes','Content-Range':`bytes ${x}-${y}/${data.length}`,'Content-Length':y-x+1});return r.end(data.subarray(x,y+1))}}r.writeHead(200,{'content-type':mime[extname(path)]||'application/octet-stream','Content-Length':data.length});r.end(data)}).listen(0,'127.0.0.1');
await new Promise(r=>srv.once('listening',r));const base='http://127.0.0.1:'+srv.address().port;
const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{for(const [w,h] of [[412,850],[1080,810]]){
 const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:true,hasTouch:true,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());await p.goto(base+'/pieces/index.html?from=start',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.PIECES?.doc&&window.__midnightTest);
 await p.evaluate(()=>window.__midnightTest.prepare());await p.waitForFunction(()=>PIECES.surfPx&&PIECES.doc.surf==='midnight',{timeout:60000});
 const read=()=>p.evaluate(()=>window.__midnightTest.state());let a=await read();
 assert.equal(a.cap,'fat');assert.ok(!a.caps.includes('superfat')&&a.caps.includes('super')&&a.caps.includes('needle')&&a.caps.includes('astro'));
 assert.ok(a.mask[0]>.5&&a.mask[1]>.5&&a.mask[2]===0&&a.mask[3]===0,JSON.stringify(a));assert.equal(a.err,0);assert.ok(a.field?.texture&&a.field.w>0&&a.field.h>0);
 for(const [i,id,dist,col]of [[0,'needle',12,'#ffffff'],[1,'astro',26,'#111111'],[2,'fat',18,'#1277c8']]){
  await p.evaluate(x=>window.__midnightTest.use(...x),[id,dist,col]);const y=h*(.51+i*.045),x=w*.31;
  await p.mouse.move(x,y);await p.mouse.down();for(let j=1;j<=10;j++)await p.mouse.move(x+w*.036*j,y+Math.sin(j)*4);await p.mouse.up();await p.evaluate(()=>window.__midnightTest.settle());let z=await read();assert.ok(z.history>a.history,JSON.stringify({id,a,z}));assert.equal(z.err,0);a=z;
 }
 await p.waitForTimeout(1000);const comparison=await p.evaluate(()=>window.__midnightTest.comparePhoto());assert.ok(comparison.n>10&&comparison.sum>100,JSON.stringify(comparison));assert.equal(comparison.err,0);let z=await read();z.photoComparison=comparison;z.reflection=await p.evaluate(()=>window.__midnightTest.compareSignal());console.log('reflection',z.reflection);assert.ok(z.reflection.changed>0&&z.reflection.off===0&&z.reflection.err===0,JSON.stringify(z.reflection));z.capture=await p.evaluate(()=>window.__midnightTest.capture());assert.ok(z.capture.w===520&&z.capture.h===391&&z.capture.alpha===255&&z.capture.paint>0&&z.capture.err===0,JSON.stringify(z.capture));assert.deepEqual(errors,[]);console.log(w,h,JSON.stringify(z));
 if(process.env.PREVIEW)await p.screenshot({path:process.env.PREVIEW+'-'+w+'.png'});
 await ctx.close()
}}finally{await b.close();srv.close()}
