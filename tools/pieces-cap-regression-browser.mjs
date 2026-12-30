import {createServer} from 'node:http';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const root=resolve('docs'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.mp3':'audio/mpeg','.png':'image/png','.woff2':'font/woff2'};
const raw=readFileSync(resolve(root,'pieces/index.html'),'utf8'),baseline=process.env.BASELINE?readFileSync(process.env.BASELINE,'utf8'):null;
const marker='\n}\n</script>\n</body>';assert.ok(raw.includes(marker));
const hook=`
let ringHits=[];
const oldBlast=blast;blast=(...args)=>{ringHits.push(args.slice(0,6));return oldBlast(...args)};
window.__capQA={
 prepare(id){create(0,id);doc.bag=['#111111','#ffffff'];$('intro').hidden=true;$('shop').hidden=true;Object.assign(S,{room:false,music:false,snd:false,drips:false,clog:false,wet:false,flare:true,fl:false,cap:'astro',press:.4,dist:40,col:'#111111',pen:false,steady:0});ui();},
 select(id,dist,press,fl=false){S.cap=id;S.dist=dist;S.press=press;S.fl=fl;ui();ringHits=[];},
 reset(){settle();close();let l=L();target(l.tex);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);blank.add(l.tex);l.dirty=true;dirtyView=true;target(null);},
 test(id,dist,press,fl=false){
  this.reset();this.select(id,dist,press,fl);
  let n=37,t=performance.now(),x=doc.W*.35,y=doc.H*.55;
  startStroke(x,y,false,t);st.sd=21;
  const sr=st.b.r, step=Math.min(sr*.50,doc.W*.006),dt=fl?.006:(id==='astro'&&press<.5?.004:.012);
  let X=x,Y=y;
  for(let i=0;i<n;i++){let x1=X+step,y1=Y;lay(X,Y,(X+x1)*.5,y,x1,y1,dt);X=x1;Y=y1;st.v0.push([X,Y,t+i*dt*1000]);if(i%6===0)flush()}
  st.x=st.mx=st.px=st.fx=X;st.y=st.my=st.py=st.fy=Y;st.rx=performance.now();st.mT=st.rx;st.t=t+n*dt*1000;endStroke(false);settle();close();
  const W=doc.W,H=doc.H,p=render(600,450,{wall:false}),alpha=(X,Y)=>p.data[4*(Math.max(0,Math.min(449,Math.floor(Y/H*450)))*600+Math.max(0,Math.min(599,Math.floor(X/W*600))))+3];
  let vals=[],nearVals=[];for(let i=6;i<n-7;i++){const q=x+i*step;vals.push(alpha(q,y));nearVals.push(alpha(q,y+sr*.25));}
  let avg=v=>v.reduce((a,b)=>a+b,0)/v.length;
  return {cap:id,dist,press,fl,r:sr,ring:st.b.ring,rate:st.b.rate,ringHits:ringHits.length,body:avg(vals),min:Math.min(...vals),edge:avg(nearVals),err:gl.getError(),history:hist.length,small,zoom:view.s};
 },
 pointRing(id,dist,press){
  this.reset();this.select(id,dist,press);const x=doc.W*.45,y=doc.H*.58,t=performance.now();startStroke(x,y,false,t);st.sd=7;const r=st.b.r;st.cu=0;for(let i=0;i<5;i++)blast(x,y,r,0,.23,0);flush();let o=strokeT,k=Math.ceil(r*2),X=Math.round(x),Y=Math.round(y),sum=[0,0,0],count=[0,0,0],pix=new Float32Array(4);gl.bindFramebuffer(gl.FRAMEBUFFER,o.fb);
  // Read rendered layer after committing so this works on fallback RGBA8 and R16F alike.
  st.x=st.mx=st.px=st.fx=x;st.y=st.my=st.py=st.fy=y;st.len=1;st.rx=performance.now();st.mT=st.rx;endStroke(false);settle();close();const im=render(800,600,{wall:false});
  for(let j=-k;j<=k;j+=Math.max(1,Math.round(r/30)))for(let i=-k;i<=k;i+=Math.max(1,Math.round(r/30))){const d=Math.hypot(i,j)/r,idx=d<.18?0:d>.42&&d<.56?1:d>.79&&d<1.02?2:-1;if(idx<0)continue;const ix=Math.floor((X+i)/doc.W*800),iy=Math.floor((Y+j)/doc.H*600);if(ix>=0&&iy>=0&&ix<800&&iy<600){sum[idx]+=im.data[(iy*800+ix)*4+3];count[idx]++}}
  return {cap:id,center:sum[0]/count[0],gap:sum[1]/count[1],rim:sum[2]/count[2],err:gl.getError()}
 },
 dropFixture(){this.reset();this.select('fat',35,1);const l=L(),W=doc.W,H=doc.H;target(l.tex);gl.enable(gl.SCISSOR_TEST);gl.clearColor(.06,.06,.06,1);const X0=Math.round(W*.46),X1=Math.round(W*.66),Y0=Math.round(H*.57),Y1=Math.round(H*.81),k=Math.max(7,Math.round(W*.004));for(const [x,y,w,h] of [[X0,Y0,X1-X0,k],[X0,Y1-k,X1-X0,k],[X0,Y0,k,Y1-Y0],[X1-k,Y0,k,Y1-Y0]]){gl.scissor(x,y,w,h);gl.clear(gl.COLOR_BUFFER_BIT)}gl.disable(gl.SCISSOR_TEST);target(null);const n=layers.length;dropFill('#ffffff',W*.57,H*.65);const started=!!auto,material=!!st?.medium;settle();close();return{started,material,layer:layers.some(z=>z.fill),errors:gl.getError(),before:n,after:layers.length}},
 state(){return{history:hist.length,err:gl.getError(),ringHits:ringHits.length}}
};
`;
const server=createServer((q,r)=>{const u=new URL(q.url,'http://localhost'),p=u.pathname,path=resolve(root,'.'+p);if(p==='/pieces/index.html'){const h=u.searchParams.has('baseline')?baseline:raw;return r.writeHead(200,{'content-type':'text/html'}).end(h.replace(marker,hook+marker))}if(!path.startsWith(root+'/')||!existsSync(path)||!statSync(path).isFile())return r.writeHead(404).end();r.writeHead(200,{'content-type':mime[extname(path)]||'application/octet-stream'}).end(readFileSync(path))}).listen(0,'127.0.0.1');
await new Promise(r=>server.once('listening',r));const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 for(const [w,h] of [[412,850],[1080,810]]){
 const ctx=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:true,hasTouch:true,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 for(const old of (baseline?[true,false]:[false])){
 await p.goto(base+'/pieces/index.html?from=start'+(old?'&baseline=1':''),{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.PIECES?.doc&&window.__capQA);await p.evaluate(()=>window.__capQA.prepare('shops'));await p.waitForFunction(()=>PIECES.surfPx&&PIECES.doc.surf==='shops',{timeout:60000});
 const result=[];if(process.env.FILL_ONLY){const fill=await p.evaluate(()=>window.__capQA.dropFixture());console.log('drop-fill',w,JSON.stringify(fill));assert.ok(fill.started&&fill.material&&fill.layer&&fill.errors===0,JSON.stringify(fill));continue}
 for(const args of [['astro',40,.4,false],['astro',35,1,false],['fat',35,1,false],['fat',35,1,true]]){const q=await p.evaluate(x=>window.__capQA.test(...x),args);assert.equal(q.err,0);result.push(q);if(process.env.PREVIEW)await p.screenshot({path:process.env.PREVIEW+'-'+w+'-'+args.join('-')+(old?'-before':'-after')+'.png'})}
 for(const id of ['fat','astro','mega']){const q=await p.evaluate(id=>window.__capQA.pointRing(id,35,1),id);assert.equal(q.err,0);result.push(q)}
 console.log(w,h,old?'before':'after',JSON.stringify(result));
 if(!old){assert.ok(result[2].ringHits>0&&result[3].ringHits>0,JSON.stringify(result));for(const q of result.slice(4))assert.ok(q.rim>q.gap+12,JSON.stringify(q));const fill=await p.evaluate(()=>window.__capQA.dropFixture());console.log('drop-fill',w,JSON.stringify(fill));assert.ok(fill.started&&fill.material&&fill.layer&&fill.errors===0,JSON.stringify(fill))}
 }
 assert.deepEqual(errors,[]);await ctx.close()
 }
}finally{await browser.close();server.close()}
