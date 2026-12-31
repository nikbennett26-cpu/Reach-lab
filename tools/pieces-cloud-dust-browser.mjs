import {createServer} from 'node:http';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const root=resolve('docs'),raw=readFileSync(resolve(root,'pieces/index.html'),'utf8'),marker='\n}\n</script>\n</body>';
const hook=`
window.airTest={
 prepare(s,l=0){create(0,s);doc.light=l;$('intro').hidden=true;$('shop').hidden=true;Object.assign(S,{room:false,music:false,snd:false,drips:false,scene:true});ui();},
 cloud(){cloudShadeStep(0);cloudAir.wait=0;cloudAir.span=72;cloudAir.t=36;cloudAir.dir=1;cloudAir.strength=.15;cloudAir.clock=1;cloudShadeStep(.1);return this.state()},
 dust(){warehouseDustStep(0);dustAir.wait=0;warehouseDustStep(.15);return this.state()},
 off(){S.scene=false;motesStep(.1);return this.state()},
 busy(){const old=move;move=true;const t=cloudAir?.t;cloudShadeStep(.2);warehouseDustStep(.2);const x=this.state();move=old;return {...x,paused:t===cloudAir?.t}},
 pan(){const old=view.x;view.x=-doc.W*view.s-10;motesStep(.1);view.x=old;return this.state()},
 state(){const cl=$('cloudShade'),du=$('warehouseDust');return{cloud:!!cl,dust:!!du,cloudStyle:cl?.style.cssText||'',dustSize:du?[du.width,du.height]:null,dustInk:du?du.getContext('2d').getImageData(0,0,du.width,du.height).data.some((a,i)=>i%4===3&&a>0):false,trouble:PIECES.trouble}}
};`;
assert.ok(raw.includes(marker));const html=raw.replace(marker,hook+marker);
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.mp3':'audio/mpeg','.mp4':'video/mp4','.woff2':'font/woff2','.jpg':'image/jpeg'};
const srv=createServer((q,r)=>{const p=new URL(q.url,'http://localhost').pathname,path=resolve(root,'.'+p);if(p==='/pieces/index.html')return r.writeHead(200,{'content-type':'text/html'}).end(html);if(!path.startsWith(root+'/')||!existsSync(path)||!statSync(path).isFile())return r.writeHead(404).end();r.writeHead(200,{'content-type':mime[extname(path)]||'application/octet-stream'}).end(readFileSync(path))}).listen(0,'127.0.0.1');
await new Promise(r=>srv.once('listening',r));const base='http://127.0.0.1:'+srv.address().port;
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{for(const [w,h] of [[412,850],[1080,810]]){
const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:true,hasTouch:true,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
await p.goto(base+'/pieces/index.html?from=start',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.PIECES&&window.airTest,{timeout:60000});
await p.evaluate(()=>airTest.prepare('shops'));await p.waitForFunction(()=>PIECES.surfPx&&PIECES.doc.surf==='shops',{timeout:60000});await p.waitForTimeout(800);
let z=await p.evaluate(()=>airTest.cloud());assert.ok(z.cloud&&z.cloudStyle.includes('linear-gradient')&&!z.dust,JSON.stringify(z));assert.equal(z.trouble,'');
await p.screenshot({path:'/tmp/cloud-'+w+'.png'});
z=await p.evaluate(()=>airTest.busy());assert.equal(z.paused,true);
z=await p.evaluate(()=>airTest.off());assert.ok(!z.cloud&&!z.dust);
await p.screenshot({path:'/tmp/cloud-off-'+w+'.png'});
await p.evaluate(()=>airTest.prepare('warehouse',2));await p.waitForFunction(()=>PIECES.surfPx&&PIECES.doc.surf==='warehouse',{timeout:60000});await p.waitForTimeout(1800);
z=await p.evaluate(()=>airTest.dust());assert.ok(!z.cloud&&z.dust&&z.dustInk,JSON.stringify(z));await p.screenshot({path:'/tmp/dust-'+w+'.png'});
z=await p.evaluate(()=>airTest.busy());assert.ok(!z.dust);z=await p.evaluate(()=>airTest.off());assert.ok(!z.dust);
assert.deepEqual(errors,[]);console.log(w,JSON.stringify(z),'passed');await ctx.close();
}}finally{await b.close();srv.close()}
