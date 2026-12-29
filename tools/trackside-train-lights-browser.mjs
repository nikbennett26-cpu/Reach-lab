import {createServer} from 'node:http';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const root=resolve('docs'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.mp3':'audio/mpeg','.woff2':'font/woff2','.jpg':'image/jpeg'};
const raw=readFileSync(resolve(root,'pieces/index.html'),'utf8'),marker='\n}\n</script>\n</body>';
assert.ok(raw.includes(marker));
const fixture=`
window.__tracksTest={
 prepare(){create(0,'tracks');doc.bag=['#1277c8','#fff'];$('intro').hidden=true;$('shop').hidden=true;Object.assign(S,{room:false,music:false,snd:false});ui();},
 light(n){$('bWall').click();$('lseg').querySelector('[data-l="'+n+'"]').click()},
 start(){passStep(.016);passAt=0;passGet=0;quiet=-99;},
 read(){if(!pass)return null;const g=pass.cs[0].getContext('2d'),at=(x,y)=>[...g.getImageData(x,y,1,1).data];return {body:at(800,252),window:at(600,155),tube:at(600,121),left:at(67,221),right:at(2078,221),dir:pass.dir,filter:$('street').style.filter}},
 visible(){if(!pass)return false;pass.wait=0;pass.snd=null;const p=PASS.tracks,left=surfSc[0]*surfPx.W,right=left+surfSc[2]*surfPx.W,L=p.w*p.k;
  pass.d=(right-left+L)*.48;passStep(.016);return pass.cs[0].style.visibility==='visible'},
};
`;
const html=raw.replace(marker,fixture+marker);
const srv=createServer((q,r)=>{const p=new URL(q.url,'http://localhost').pathname,path=resolve(root,'.'+p);if(p==='/pieces/index.html')return r.writeHead(200,{'content-type':'text/html'}).end(html);if(!path.startsWith(root+'/')||!existsSync(path)||!statSync(path).isFile())return r.writeHead(404).end();r.writeHead(200,{'content-type':mime[extname(path)]||'application/octet-stream'});r.end(readFileSync(path))}).listen(0,'127.0.0.1');
await new Promise(r=>srv.once('listening',r));const base='http://127.0.0.1:'+srv.address().port;
const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const l=v=>(v[0]+v[1]+v[2])/3;
try{
 for(const [w,h] of [[1080,810],[412,850]]){
  const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  await p.goto(base+'/pieces/index.html?from=start',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.PIECES?.doc&&window.__tracksTest);
  await p.evaluate(()=>window.__tracksTest.prepare());await p.waitForFunction(()=>PIECES.surfPx&&PIECES.doc.surf==='tracks');
  const sample=async night=>{await p.evaluate(n=>{window.__tracksTest.light(n);window.__tracksTest.start()},night);await p.waitForFunction(()=>PIECES.pass?.cs?.length,{timeout:30000});return p.evaluate(()=>window.__tracksTest.read())};
  const day=await sample(0),night=await sample(2);
  assert.equal(day.filter,'');assert.equal(night.filter,'');assert.ok(l(night.body)<l(day.body)*.35,JSON.stringify({day,night}));
  assert.ok(l(night.window)>l(night.body)*2.5,JSON.stringify({day,night}));
  assert.ok(l(night.tube)>l(night.window),JSON.stringify({day,night}));
  const lead=night.dir>0?night.right:night.left,tail=night.dir>0?night.left:night.right;
  assert.ok(lead[1]>tail[1]*1.7&&tail[0]>tail[1]*1.8,JSON.stringify({lead,tail}));
  assert.ok(await p.evaluate(()=>window.__tracksTest.visible()));
  if(process.env.PREVIEW)await p.screenshot({path:process.env.PREVIEW+'-'+w+'.png'});
  await p.mouse.move(w*.5,h*.56);await p.mouse.down();await p.mouse.move(w*.53,h*.57);await p.mouse.up();
  await p.waitForFunction(()=>!PIECES.pass,{timeout:10000});assert.deepEqual(errors,[]);
  console.log(w,h,JSON.stringify({day,night,clearedOnPaint:true,errors}));await ctx.close();
 }
}finally{await b.close();srv.close()}
