import {createServer} from 'node:http';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const root=resolve('docs'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.mp3':'audio/mpeg','.png':'image/png','.woff2':'font/woff2'};
const raw=readFileSync(resolve(root,'pieces/index.html'),'utf8'),baseline=process.env.BASELINE?readFileSync(process.env.BASELINE,'utf8'):null;
const hook=`
window.__filmTest={
 prepare(id){create(0,id);doc.bag=['#111111','#ffffff'];$('intro').hidden=true;$('shop').hidden=true;Object.assign(S,{room:false,music:false,snd:false,drips:false,cap:'fat',press:1,dist:12,col:'#111111'});ui()},
 fixture(){settle();close();const l=L(),W=doc.W,H=doc.H;target(l.tex);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.SCISSOR_TEST);
  for(let j=0;j<5;j++)for(let i=0;i<2;i++){
   const a=[.12,.45,.65,.85,1][j],v=i?1:.065,
   x0=i?.58:.32,x1=i?.75:.49,y0=.455+j*.058,y1=y0+.049;
   gl.scissor(Math.round(x0*W),Math.round(y0*H),Math.round((x1-x0)*W),Math.round((y1-y0)*H));gl.clearColor(v*a,v*a,v*a,a);gl.clear(gl.COLOR_BUFFER_BIT)
  }gl.disable(gl.SCISSOR_TEST);l.dirty=true;dirtyView=true;target(null);
  const mask=render(600,450,{wall:false}),pic=render(600,450,{wall:true}),output=[];
  for(let j=0;j<5;j++)for(let i=0;i<2;i++){let n=0,r=0,g=0,b=0,a=0,ys={};const x0=i?.61:.35,x1=i?.72:.46,y0=.467+j*.058,y1=y0+.022;for(let y=Math.round(y0*450);y<y1*450;y++)for(let x=Math.round(x0*600);x<x1*600;x++){const k=4*(y*600+x);a+=mask.data[k+3];r+=pic.data[k];g+=pic.data[k+1];b+=pic.data[k+2];const v=pic.data[k]*.21+pic.data[k+1]*.72+pic.data[k+2]*.07;ys[y]=(ys[y]||0)+v;n++}const rows=Object.values(ys).map(v=>v/(Math.round(x1*600)-Math.round(x0*600)));output.push({dose:[.12,.45,.65,.85,1][j],white:!!i,alpha:a/n,r:r/n,g:g/n,b:b/n,relief:Math.max(...rows)-Math.min(...rows)})}
  return {output,error:gl.getError(),sc:surfSc.slice(),size:[W,H]};
 },
 state(){return {history:hist.length,error:gl.getError()}},
 use(){S.col='#ffffff';S.cap='skinny';S.dist=12;S.press=1;ui()},
 finish(){settle();close()}
};
`;
const marker='\n}\n</script>\n</body>';assert.ok(raw.includes(marker));
const server=createServer((q,r)=>{const u=new URL(q.url,'http://localhost'),p=u.pathname,path=resolve(root,'.'+p);if(p==='/pieces/index.html'){const h=u.searchParams.has('baseline')?baseline:raw;return r.writeHead(200,{'content-type':'text/html'}).end(h.replace(marker,hook+marker))}if(!path.startsWith(root+'/')||!existsSync(path)||!statSync(path).isFile())return r.writeHead(404).end();r.writeHead(200,{'content-type':mime[extname(path)]||'application/octet-stream'}).end(readFileSync(path))}).listen(0,'127.0.0.1');
await new Promise(r=>server.once('listening',r));const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 for(const [w,h] of [[412,850],[1080,810]]){
  const ctx=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:true,hasTouch:true,serviceWorkers:'block'}),page=await ctx.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  for(const id of ['midnight','shops']){
   let original=null;
   for(const old of (baseline?[true,false]:[false])){
    await page.goto(base+'/pieces/index.html?from=start'+(old?'&baseline=1':''),{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.PIECES?.doc&&window.__filmTest);
    await page.evaluate(id=>window.__filmTest.prepare(id),id);
    await page.waitForFunction(id=>PIECES.surfPx&&PIECES.doc.surf===id,id,{timeout:60000});
    const data=await page.evaluate(()=>window.__filmTest.fixture());
    console.log(w,h,id,old?'before':'after',JSON.stringify(data));assert.equal(data.error,0);
    if(old)original=data.output;else{const u=data.output;assert.ok(u[0].alpha<50&&u[1].alpha<50);assert.ok(u[4].alpha>220&&u[5].alpha>190&&u[6].alpha>230/* a real fill lets a little wall through (851) */&&u[7].alpha>230,JSON.stringify(u));assert.ok(u[4].relief>3&&u[5].relief>3);if(original){for(const i of [0,1])assert.ok(Math.abs(u[i].alpha-original[i].alpha)<1);for(const i of [4,5])assert.ok(u[i].alpha>original[i].alpha+30)}}
    if(process.env.PREVIEW)await page.screenshot({path:process.env.PREVIEW+'-'+w+'-'+id+(old?'-before':'-after')+'.png'});
    if(!old){const previous=await page.evaluate(()=>window.__filmTest.state());await page.evaluate(()=>window.__filmTest.use());await page.mouse.move(w*.40,h*.49);await page.mouse.down();for(let j=1;j<=8;j++)await page.mouse.move(w*(.4+j*.025),h*.49);await page.mouse.up();await page.evaluate(()=>window.__filmTest.finish());const next=await page.evaluate(()=>window.__filmTest.state());assert.equal(next.error,0);assert.ok(next.history>previous.history);}
   }
  }
  assert.deepEqual(errors,[]);await ctx.close();
 }
}finally{await browser.close();server.close()}
