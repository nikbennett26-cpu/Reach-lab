import {createServer} from 'node:http';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const root=resolve('docs'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.mp3':'audio/mpeg','.mp4':'video/mp4','.woff2':'font/woff2','.jpg':'image/jpeg'};
const raw=readFileSync(resolve(root,'pieces/index.html'),'utf8'),marker='\n}\n</script>\n</body>';
const hook=`
window.__pigmentTest={
 prepare(id){create(0,id);doc.bag=['#ffffff','#111111'];$('intro').hidden=true;$('shop').hidden=true;Object.assign(S,{room:false,music:false,snd:false,drips:false,wet:true,cap:'fat',press:.86,dist:10,col:'#ffffff',pen:false});ui();},
 state(x,y){const [X,Y]=D(x,y),q=new Uint8Array(4),p=new Uint8Array(4),g=Math.max(0,Math.min(GW-1,Math.floor(X/8))),h=Math.max(0,Math.min(GH-1,Math.floor(Y/8)));if(sealOn){gl.bindFramebuffer(gl.FRAMEBUFFER,sealT.fb);gl.readPixels(g,h,1,1,gl.RGBA,gl.UNSIGNED_BYTE,q);gl.readPixels(g,GH-1-h,1,1,gl.RGBA,gl.UNSIGNED_BYTE,p)}return{surf:doc.surf,medium:st?.medium,seal:sealOn?Math.min(q[2],p[2]):null,wet:!!st?.wet,down:!!stroking(),hist:hist.length,error:gl.getError(),mask:wallAt(X,Y)}},
 layer(i,hide=false){settle();close();if(hide)for(let k=0;k<i;k++)layers[k].vis=false;act=i;S.col=i===2?'#111111':'#ffffff';ui()},
 finish(){settle();close()},
};
`;
assert.ok(raw.includes(marker));const html=raw.replace(marker,hook+marker);
const srv=createServer((q,r)=>{const p=new URL(q.url,'http://localhost').pathname,path=resolve(root,'.'+p);if(p==='/pieces/index.html')return r.writeHead(200,{'content-type':'text/html'}).end(html);if(!path.startsWith(root+'/')||!existsSync(path)||!statSync(path).isFile())return r.writeHead(404).end();r.writeHead(200,{'content-type':mime[extname(path)]||'application/octet-stream'});r.end(readFileSync(path))}).listen(0,'127.0.0.1');
await new Promise(r=>srv.once('listening',r));const base='http://127.0.0.1:'+srv.address().port;
const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{for(const [w,h,other] of [[412,850,'shutter'],[1080,810,'subway']]){
 const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:true,hasTouch:true,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());await p.goto(base+'/pieces/index.html?from=start',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.PIECES?.doc&&window.__pigmentTest);
 const prepare=async id=>{await p.evaluate(id=>window.__pigmentTest.prepare(id),id);await p.waitForFunction(id=>PIECES.surfPx&&PIECES.doc.surf===id,id,{timeout:60000})};
 await prepare('tracks');
 const y=h*.53,xa=w*.42,xb=w*.62,x=w*.5,read=()=>p.evaluate(([x,y])=>window.__pigmentTest.state(x,y),[x,y]);
 const touch=async()=>{await p.mouse.move(xa,y);await p.mouse.down();const a=await read();for(let j=1;j<=12;j++)await p.mouse.move(xa+(xb-xa)*j/12,y);await p.mouse.up();await p.evaluate(()=>window.__pigmentTest.finish());return a};
 const a=await touch();assert.ok(a.down&&a.medium.pore>.5&&a.seal===255&&a.mask>.5&&a.error===0,JSON.stringify(a));
 await p.evaluate(()=>window.__pigmentTest.layer(2));const s=await touch();assert.ok(s.down&&s.seal<240&&s.error===0,JSON.stringify(s));
 await p.evaluate(()=>window.__pigmentTest.layer(3,true));const hidden=await touch();assert.ok(hidden.down&&hidden.seal===255&&!hidden.wet&&hidden.error===0,JSON.stringify(hidden));
 await prepare(other);
 // Center of either shutter or station tile wall.
 const z=await touch();assert.ok(z.down&&z.medium&&z.medium.pore<a.medium.pore&&z.error===0,JSON.stringify(z));
 if(other==='subway')assert.ok(z.medium.joint>.7&&z.medium.slick>.8);
 if(other==='shutter')assert.ok(z.medium.slick>a.medium.slick);
 assert.deepEqual(errors,[]);console.log(w,h,JSON.stringify({bare:a,sealed:s,hidden,other:z,errors}));await ctx.close();
}}finally{await b.close();srv.close()}
