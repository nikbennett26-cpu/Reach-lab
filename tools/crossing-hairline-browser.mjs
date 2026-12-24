import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,devices} from 'playwright';
const token='\n}\n</script>\n<script>/* inside the Android app';
const hook=`
const flatten=flattenOverlap507;
flattenOverlap507=ctx=>{
 const saved=stroke?.edgeBase510?.find(q=>q);
 if(!saved)return flatten(ctx);
 const {box:{X,Y,w,h},pixels}=saved;
 const orig=ctx.getImageData(X,Y,w,h),top=stk.x.getImageData(X,Y,w,h).data,lower=idm.x.getImageData(X,Y,w,h).data;
 const mock=window.__injectHairline;
 if(mock){
  const copy=ctx.getImageData(X,Y,w,h),c=copy.data;
  for(let i=0;i<c.length;i+=4)if(top[i+3]>=74&&top[i+3]<=168&&lower[i+3]>233)
   for(let k=0;k<3;k++)c[i+k]=Math.max(0,pixels[i+k]-12);
  ctx.putImageData(copy,X,Y);
 }
 const start=ctx.getImageData(X,Y,w,h),capture=stroke.edgeBase510;
 stroke.edgeBase510=null;flatten(ctx);
 const control=ctx.getImageData(X,Y,w,h).data;
 ctx.putImageData(start,X,Y);stroke.edgeBase510=capture;flatten(ctx);
 const fixed=ctx.getImageData(X,Y,w,h).data;
 let seen=0,nA=0,nB=0,defA=0,defB=0,changed=0,outside=0,patch=0,wrong=0;
 for(let k=0;k<fixed.length;k+=4){
  const a=top[k+3],b=lower[k+3],ref=pixels[k];
  if(fixed[k]!==control[k]){
   changed++;
   if(a<14||b<145)outside++;
   if(a>245)wrong++;
   patch=Math.max(patch,fixed[k]-Math.max(ref,control[k]))
  }
  if(a>=74&&a<=168&&b>233&&ref>130){
   seen++;
   const A=Math.max(0,ref-control[k]),B=Math.max(0,ref-fixed[k]);
   defA+=A;defB+=B;if(A>5)nA++;if(B>5)nB++;
  }
 }
 window.__seamStats={seen,nA,nB,defA,defB,changed,outside,patch,wrong};
};
window.__seamSetup=mock=>{
 window.__rlSel('bpm85','plastic');resetBoard();ensureStd();color='#f4f3ee';applyColInk();
 Object.assign(pen,{life:1,mix:1,flow:1,capped:false,tipDry:0,fray:0,round:0,mush:0});
 window.__injectHairline=mock;window.__seamStats=null;
};
window.__seamRead=()=>({...window.__seamStats,saved:cleanSeq(recList()).at(-1)?.seamGuard510||0});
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
 for(const inject of [false,true]){
  await p.evaluate(inject=>window.__seamSetup(inject),inject);
  const X=box.width*.68,Y=box.height*.42;
  await draw(X-26,Y-83,X+26,Y+77);
  await draw(X-88,Y+39,X+85,Y-43);
  const z=await p.evaluate(()=>window.__seamRead());
  console.log(file,{inject,z});
  assert.equal(z.saved,1);assert(z.seen>4);assert.equal(z.outside,0);assert.equal(z.wrong,0);assert(z.patch<=1);
  assert(z.defB<=z.defA&&z.nB<=z.nA);
  if(inject)assert(z.nA>4&&z.nB<z.nA*.24&&z.defB<z.defA*.25,'the same-colour join keeps paint under the feather');
 }
 assert.deepEqual(e,[]);await c.close();
}}finally{await b.close();srv.close()}
