import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,devices} from 'playwright';
const token='\n}\n</script>\n<script>/* inside the Android app';
const hook=`
const even513=finishEvenFilm513;
finishEvenFilm513=(ctx,q)=>{
 const {X,Y,w,h,col,old}=q,D=dpr,lay=stroke.v129Alpha;
 const upper=stk.x.getImageData(X,Y,w,h).data,lower=idm.x.getImageData(X,Y,w,h).data,
  wall=bg.x.getImageData(X,Y,w,h).data,base=ctx.getImageData(X,Y,w,h).data;
 even513(ctx,q);
 const out=ctx.getImageData(X,Y,w,h).data;
 let changed=0,spill=0,n=0,pre=0,post=0,up=0,runMin=Infinity,runMax=0;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const k=(j*w+i)*4,x=(X+i+.5)/D,y=(Y+j+.5)/D;
  if(out[k]!==base[k]){
   changed++;runMin=Math.min(runMin,x);runMax=Math.max(runMax,x);
   if(upper[k+3]<25||lower[k+3]<64||colG[inkCell(x,y)]!==col||!v126Visible(x,y))spill++;
   if(out[k]>base[k])up++;
  }
  if(upper[k+3]<238||lower[k+3]<238||colG[inkCell(x,y)]!==col||!v126Visible(x,y))continue;
  const c=(c,k)=>.22*c[k]+.71*c[k+1]+.07*c[k+2],
   t=Math.max(c(old,k),c(wall,k)*(1-upper[k+3]*lay/255)+c(upper,k)*upper[k+3]*lay/255);
  n++;pre+=Math.max(0,c(base,k)-t);post+=Math.max(0,c(out,k)-t);
 }
 window.__film513={changed,spill,n,pre,post,up,span:runMax-runMin,sites:stroke.overlap506?.length||0};
};
window.__filmSetup=()=>{
 window.__rlSel('bpm85','night');resetBoard();ensureStd();color='#f4f3ee';applyColInk();
 Object.assign(pen,{life:1,mix:1,flow:1,capped:false,tipDry:0,fray:0,round:0,mush:0});
 window.__film513=null;
};
window.__filmDifferent=()=>{color='#171717';applyColInk()};
window.__filmRead=()=>({z:window.__film513,saved:cleanSeq(recList()).at(-1)?.evenFilm513});
`;
const pages=Object.fromEntries(['index.html','ipad.html'].map(n=>{const s=readFileSync((process.env.PEN_COMPARE_DIR||'.')+'/'+n,'utf8'); assert.equal(s.split(token).length,2);return[n,s.replace(token,hook+token)]}));
const srv=createServer((q,r)=>{const page=pages[q.url.split('?')[0].slice(1)];return page?r.writeHead(200,{'Content-Type':'text/html'}).end(page):r.writeHead(404).end()});
await new Promise(ok=>srv.listen(0,'127.0.0.1',ok));
const b=await chromium.launch({executablePath:process.env.CHROME||'/tmp/chromium',args:['--no-sandbox']});
try{for(const [file,device] of [['index.html','Pixel 7'],['ipad.html','iPad (gen 7) landscape']]){
 const c=await b.newContext({...devices[device],deviceScaleFactor:file==='ipad.html'?2:1}),p=await c.newPage(),e=[],d=await c.newCDPSession(p);
 await c.addInitScript(()=>{for(const k of ['rlGuide','mtbCoach','rlGetApp'])localStorage.setItem(k,'1')});
 p.on('pageerror',q=>e.push(q.message));await p.goto('http://127.0.0.1:'+srv.address().port+'/'+file+'?app=android');
 await p.waitForFunction(()=>typeof window.__rlSel==='function');
 for(let i=0;i<4;i++){await p.evaluate(()=>{for(const b of document.querySelectorAll('button'))if(/^(start writing|go tagging|got it|not now|done|skip guide)$/i.test(b.textContent.trim())&&b.offsetParent)b.click()});await p.waitForTimeout(70)}
 const box=await p.locator('#cv').boundingBox();
 const touch=(type,x,y)=>d.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x+box.x,y:y+box.y,force:.52,id:1,radiusX:3,radiusY:3}]});
 const draw=async(x,y,X,Y,steps=15)=>{await touch('touchStart',x,y);for(let j=1;j<=steps;j++)await touch('touchMove',x+(X-x)*j/steps,y+(Y-y)*j/steps);await touch('touchEnd');await p.waitForTimeout(85)};
 for(const mode of ['single','cross','long','different']){
  await p.evaluate(()=>window.__filmSetup());
  const X=box.width*.67,Y=box.height*.47;
  const parallel=mode==='long';
  if(mode!=='single'){
   if(parallel)await draw(X-97,Y-8,X+95,Y-3);
   else await draw(X-28,Y-85,X+22,Y+89);
  }
  if(mode==='different')await p.evaluate(()=>window.__filmDifferent());
  if(parallel)await draw(X-90,Y+5,X+93,Y+14);
  else await draw(X-88,Y+39,X+85,Y-43);
  const {z,saved}=await p.evaluate(()=>window.__filmRead());
  console.log(file,mode,z);
  assert.equal(saved,1);
  if(mode==='single'||mode==='different')assert.equal(z,null);
  else {
   assert(z.n>35&&z.changed>35&&z.spill===0&&z.up===0);
   assert(z.pre>70&&z.post<z.pre*.5);
   if(parallel)assert(z.span>95);
  }
 }
 assert.deepEqual(e,[]);await c.close();
}}finally{await b.close();srv.close()}
