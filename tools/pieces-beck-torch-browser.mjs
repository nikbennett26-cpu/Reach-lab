import {createServer} from 'node:http';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const root=resolve('docs'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.mp3':'audio/mpeg','.png':'image/png','.woff2':'font/woff2'};
const raw=readFileSync(process.env.BECK_HTML||resolve(root,'pieces/index.html'),'utf8'),marker='\n}\n</script>\n</body>';
const hook=`
window.__beckQA={
 prep(id){create(0,id);doc.light=2;doc.bag=['#111111','#ffffff'];$('intro').hidden=true;$('shop').hidden=true;Object.assign(S,{room:false,music:false,snd:false,scene:false,drips:false});ui();nightTex()},
 ready(){return !!(surfPx&&NIGHTS[doc.surf])},
 fit(){view.s=Math.min(innerWidth/doc.W,innerHeight/doc.H)*.94;view.x=(innerWidth-doc.W*view.s)/2;view.y=(innerHeight-doc.H*view.s)/2;dirtyView=true},
 sample(tx){
  const l=L(),W=doc.W,H=doc.H;target(l.tex);gl.enable(gl.SCISSOR_TEST);
  gl.scissor(Math.round(.35*W),Math.round(.43*H),Math.round(.25*W),Math.round(.08*H));gl.clearColor(.94,.94,.85,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.disable(gl.SCISSOR_TEST);target(null);l.dirty=true;doc.used=['#ffffff'];
  torch={x:(tx-surfSc[0])/surfSc[2]*W,y:(.54-surfSc[1])/surfSc[3]*H};dirtyView=true;draw();gl.bindFramebuffer(gl.FRAMEBUFFER,null);const d=new Uint8Array(cv.width*cv.height*4);gl.readPixels(0,0,cv.width,cv.height,gl.RGBA,gl.UNSIGNED_BYTE,d);
  const pix=(x,y)=>{let sx=(view.x+(x-surfSc[0])/surfSc[2]*W*view.s)/innerWidth*cv.width,sy=(1-(view.y+(y-surfSc[1])/surfSc[3]*H*view.s)/innerHeight)*cv.height;let p=[0,0,0];for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const k=(Math.floor(sy+j)*cv.width+Math.floor(sx+i))*4;for(let l=0;l<3;l++)p[l]+=d[k+l]/25}return p.map(Math.round)};
  return {left:pix(.30,.55),right:pix(.70,.55),sky:pix(.50,.13),waterL:pix(.30,.83),waterR:pix(.70,.83),paint:pix(.48,.53),err:gl.getError(),view:[view.x,view.y,view.s,W,H],crop:surfSc};
 }
};`;
assert.ok(raw.includes(marker));
const srv=createServer((q,r)=>{const p=new URL(q.url,'http://localhost').pathname,f=resolve(root,'.'+p);if(p==='/pieces/index.html')return r.writeHead(200,{'content-type':'text/html'}).end(raw.replace(marker,hook+marker));if(!f.startsWith(root+'/')||!existsSync(f)||!statSync(f).isFile())return r.writeHead(404).end();r.writeHead(200,{'content-type':mime[extname(f)]||'application/octet-stream'}).end(readFileSync(f))}).listen(0,'127.0.0.1');
await new Promise(r=>srv.once('listening',r));const base='http://127.0.0.1:'+srv.address().port;
const browser=await chromium.launch({executablePath:process.env.CHROME||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const lum=p=>.2126*p[0]+.7152*p[1]+.0722*p[2];
try{for(const [w,h] of [[1080,810],[412,850]]){
 const c=await browser.newContext({viewport:{width:w,height:h},screen:{width:w,height:h},isMobile:true,hasTouch:true,serviceWorkers:'block'}),p=await c.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());await p.goto(base+'/pieces/index.html?from=start',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.PIECES?.doc&&window.__beckQA);await p.evaluate(()=>__beckQA.prep('beck'));await p.waitForFunction(()=>__beckQA.ready(),{},{timeout:90000});await p.evaluate(()=>__beckQA.fit());
 const a=await p.evaluate(()=>__beckQA.sample(.30));await p.screenshot({path:'/tmp/beck-'+(process.env.BECK_HTML?'old':'new')+'-'+w+'.png'});const b=await p.evaluate(()=>__beckQA.sample(.70));console.log(w,JSON.stringify({a,b,errors}));assert.equal(a.err,0);assert.equal(b.err,0);assert.deepEqual(errors,[]);
 if(!process.env.BECK_HTML){assert.ok(lum(a.left)>lum(b.left)*2.5);assert.ok(lum(b.right)>lum(a.right)*2.5);assert.deepEqual(a.sky,b.sky);assert.ok(lum(a.waterL)>lum(b.waterL));assert.ok(lum(b.waterR)>lum(a.waterR));}
 await c.close();
}}
finally{await browser.close();srv.close()}
