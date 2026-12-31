import {createServer} from 'node:http';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const root=resolve('docs'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.mp3':'audio/mpeg','.png':'image/png','.woff2':'font/woff2'};
const raw=readFileSync(resolve(root,'pieces/index.html'),'utf8'),marker='\n}\n</script>\n</body>';
const hook=`
window.__streetQA={
 prep(id){create(0,id);doc.light=2;doc.bag=['#111111','#ffffff'];$('intro').hidden=true;$('shop').hidden=true;Object.assign(S,{room:false,music:false,snd:false,scene:true,drips:false});ui();nightTex()},
 ready(){return !!(surfPx&&NIGHTS[doc.surf]&&road?.tex)},
 sample(){
  const l=L(),W=doc.W,H=doc.H;target(l.tex);gl.enable(gl.SCISSOR_TEST);
  for(let i=0;i<2;i++){gl.scissor(Math.round((.37+i*.17)*W),Math.round(.66*H),Math.round(.15*W),Math.round(.12*H));gl.clearColor(i,i,i,1);gl.clear(gl.COLOR_BUFFER_BIT)}gl.disable(gl.SCISSOR_TEST);target(null);l.dirty=true;doc.used=['#111111','#ffffff'];dirtyView=true;
  const take=()=>{draw();const d=new Uint8Array(cv.width*cv.height*4);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.readPixels(0,0,cv.width,cv.height,gl.RGBA,gl.UNSIGNED_BYTE,d);return d};
  const r=road,save={...r};r.car=null;r.dip=null;r.come=null;r.v=[0,-9,-9,0];r.on=false;const a=take();
  r.v=[0,.50,-9,1];r.on=true;const b=take();
  let changed=0,upper=0,sum=0;for(let y=0;y<cv.height;y++)for(let x=0;x<cv.width;x++){const k=(y*cv.width+x)*4,d=Math.abs(b[k]-a[k])+Math.abs(b[k+1]-a[k+1])+Math.abs(b[k+2]-a[k+2]);if(d>5){changed++;sum+=d;const p=surfSc[1]+(((1-y/cv.height)*innerHeight-view.y)/view.s)/doc.H*surfSc[3];if(p<.32)upper++}}
  const one=render(260,195,{wall:true,lit:true}),paint=render(260,195,{wall:false});r.on=false;r.v=[0,-9,-9,0];const two=render(260,195,{wall:true,lit:true}),paint2=render(260,195,{wall:false});
  const savedDiff=one.data.reduce((n,v,i)=>n+(v!==two.data[i]),0),paintDiff=paint.data.reduce((n,v,i)=>n+(v!==paint2.data[i]),0);
  Object.assign(r,save);r.carAt=-1;r.q=1;r.dipAt=-1;roadStep(.05);const started=!!(r.car||r.come),dip=!!r.dip;doc.light=0;roadStep(.02);return {changed,upper,sum,savedDiff,paintDiff,started,dip,nightOnly:!road,err:gl.getError()}
 }
};`;
assert.ok(raw.includes(marker));
const srv=createServer((q,r)=>{const p=new URL(q.url,'http://localhost').pathname,f=resolve(root,'.'+p);if(p==='/pieces/index.html')return r.writeHead(200,{'content-type':'text/html'}).end(raw.replace(marker,hook+marker));if(!f.startsWith(root+'/')||!existsSync(f)||!statSync(f).isFile())return r.writeHead(404).end();r.writeHead(200,{'content-type':mime[extname(f)]||'application/octet-stream'}).end(readFileSync(f))}).listen(0,'127.0.0.1');
await new Promise(r=>srv.once('listening',r));const base='http://127.0.0.1:'+srv.address().port;
const browser=await chromium.launch({executablePath:process.env.CHROME||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 for(const [w,h,id] of [[412,850,'brick'],[1080,810,'shops']]){
 const c=await browser.newContext({viewport:{width:w,height:h},screen:{width:w,height:h},isMobile:true,hasTouch:true,serviceWorkers:'block'}),p=await c.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());await p.goto(base+'/pieces/index.html?from=start',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.PIECES?.doc&&window.__streetQA);await p.evaluate(id=>__streetQA.prep(id),id);await p.waitForFunction(()=>__streetQA.ready(),{},{timeout:90000});
 const x=await p.evaluate(()=>__streetQA.sample());console.log(w,id,JSON.stringify(x));assert.ok(x.changed>100&&x.sum>1000,JSON.stringify(x));assert.ok(x.upper<x.changed*.05,JSON.stringify(x));assert.equal(x.savedDiff,0);assert.equal(x.paintDiff,0);assert.ok(x.started&&!x.dip&&x.nightOnly);assert.equal(x.err,0);assert.deepEqual(errors,[]);await c.close();
 }
}finally{await browser.close();srv.close()}
