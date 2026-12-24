import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,devices} from 'playwright';
const token='\n}\n</script>\n<script>/* inside the Android app';
const hook=`
let fixture=null;
const paint506=finishOverlap506,warp506=applyWetTurn501,
 flat507=typeof flattenOverlap507==='function'?flattenOverlap507:null;
const recordFlush=flushStreaks;
flushStreaks=(cur,all)=>{
 if(window.__measureGrooves)window.__queuedGrooves=(window.__queuedGrooves||0)+(stroke?.sq?.length||0);
 return recordFlush(cur,all);
};
const average=(a,b)=>b?a/b:0;
function tile506(){
 const {x,y,r}=fixture,D=dpr,S=Math.round(r*2.6*D),X=Math.round(x*D)-S,Y=Math.round(y*D)-S,w=2*S+1,h=w;
 return {D,X,Y,w,h};
}
applyWetTurn501=()=>{
 if(!fixture)return warp506();
 const {D,X,Y,w,h}=tile506(),old=baked.x.getImageData(X,Y,w,h).data,top=stk.x.getImageData(X,Y,w,h).data;
 warp506();
 const pix=baked.x.getImageData(X,Y,w,h).data;
 let moved=0,moveSpill=0,dx=0,sum=0;
 for(let k=0;k<w*h;k++){
  const i=k*4,change=pix[i]-old[i];
  if(Math.abs(change)<5)continue;
  moved++;if(top[i+3]===0)moveSpill++;
  if(Math.abs(Y+Math.floor(k/w)-fixture.y*D)<fixture.r*.65*D){
   dx+=(X+k%w-fixture.x*D)/D*change;sum+=Math.abs(change)
  }
 }
 Object.assign(fixture,{moved,moveSpill,drag:average(dx,sum)});
};
const paintTest=(ctx,fn)=>{
 if(!fixture)return fn(ctx);
 const {D,X,Y,w,h}=tile506(),old=baked.x.getImageData(X,Y,w,h).data,top=stk.x.getImageData(X,Y,w,h).data,
 lower=idm.x.getImageData(X,Y,w,h).data,newSites=stroke.overlap506;
 fn(ctx);
 const pix=baked.x.getImageData(X,Y,w,h).data;
 let covered=0,spill=0,gain=0,n=0,a=0,b=0,nb=0,aa=0,bb=0,nnb=0,outA=0,outB=0,no=0;
 for(let k=0;k<w*h;k++){
  const i=k*4,change=pix[i]-old[i];
  if(change){covered++;if(!top[i+3]||!lower[i+3])spill++}
  const x=(X+k%w+.5)/D-fixture.x,y=(Y+Math.floor(k/w)+.5)/D-fixture.y;
  if(Math.abs(y)<fixture.r*.29&&Math.abs(x)>fixture.r*1.65&&Math.abs(x)<fixture.r*2.15&&top[i+3]>220){outA+=old[i];outB+=pix[i];no++}
  if(Math.abs(y)>fixture.r*.42||top[i+3]<128||lower[i+3]<128)continue;
  if(Math.abs(x)<1){gain+=change;n++;a+=old[i];b+=pix[i];nb++}
  if(x>fixture.r*.23&&x<fixture.r*.47){aa+=old[i];bb+=pix[i];nnb++}
 }
 Object.assign(fixture,{sites:newSites?.length||0,covered,spill,signal:average(gain,n),beforeContrast:average(aa,nnb)-average(a,nb),afterContrast:average(bb,nnb)-average(b,nb),patchBefore:average(aa,nnb)-average(outA,no),patchAfter:average(bb,nnb)-average(outB,no)});
};
finishOverlap506=ctx=>paintTest(ctx,paint506);
if(flat507)flattenOverlap507=ctx=>paintTest(ctx,flat507);
window.__overSetup=(wall,dark,silver)=>{
 fixture=null;window.__rlSel('bpm85',wall);resetBoard();ensureStd();color=dark?'#171717':silver?'#c0c5ca':'#f4f3ee';applyColInk();
 Object.assign(pen,{life:1,mix:1,flow:1,capped:false,tipDry:0,fray:0,round:0,mush:0});
};
window.__overLower=(x,y,wet,dark,silver)=>{
 const r=R();fixture={x,y,r};if(!wet)clearWet();
 // A controlled fibre lane in the real lower stroke, to measure how much of
 // it survives the upper pass independently of the pen's seeded fray.
 if(!dark){
  const b=baked.x;b.save();b.globalCompositeOperation='source-over';b.globalAlpha=.46;b.fillStyle='#333333';b.fillRect(x-.95,y-2.6*r,1.9,5.2*r);b.restore();
 }
 color=silver?'#c0c5ca':'#f4f3ee';applyColInk();
};
window.__testingFelt=()=>{window.__overSetup('plastic',false,false);window.__measureGrooves=true;window.__queuedGrooves=0;Object.assign(pen,{life:.25,flow:.51,tipDry:.62,fray:.49})};
window.__overRead=()=>({...fixture,flat:!!flat507,saved:cleanSeq(recList()).at(-1)?.overlap506?.length||0});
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
 for(const [wall,wet,reverse,dark,silver=false] of [
  ['plastic',false,false,false],['plastic',false,true,false,true],
  ['night',true,false,false],['night',true,true,false],['night',false,true,true]
 ]){
  await p.evaluate(([wall,dark,silver])=>window.__overSetup(wall,dark,silver),[wall,dark,silver]);
  const X=box.width*.68,Y=box.height*.40;
  await draw(X,Y-100,X,Y+101);
  await p.evaluate(([X,Y,wet,dark,silver])=>window.__overLower(X,Y,wet,dark,silver),[X,Y,wet,dark,silver]);
  if(reverse)await draw(X+94,Y,X-93,Y);else await draw(X-93,Y,X+94,Y);
  const z=await p.evaluate(()=>window.__overRead());console.log(file,wall,wet,reverse,dark,silver,z);
  assert.equal(z.sites,1);assert.equal(z.saved,1);assert.equal(z.spill,0);
  if(z.flat){
   if(!dark){assert(z.covered>=18);assert(z.patchAfter<=z.patchBefore+.3);assert(z.patchAfter<7,'overlap does not leave a bright patch')}
   else assert.equal(z.covered,0,'different paint keeps normal compositing');
  }else{
   assert(z.covered>=18);assert(z.signal>0||silver&&Math.abs(z.afterContrast)<3);
  }
  if(wet){assert(z.moved>10);assert.equal(z.moveSpill,0);assert(z.drag*(reverse?-1:1)>.3,'pigment travels with the new stroke')}
  else assert.equal(z.moved,0,'dry pigment is not transported');
  if(process.env.HS506_VISUAL)await p.screenshot({path:process.env.HS506_VISUAL+'/'+[file,wall,wet,reverse,dark].join('-')+'.png'});
 }
 if(!process.env.PEN_COMPARE_DIR){
  await p.evaluate(()=>window.__testingFelt());
  await draw(box.width*.21,box.height*.46,box.width*.76,box.height*.46,10);
  assert.equal(await p.evaluate(()=>window.__queuedGrooves),0,'starved felt paint uses soft nib texture, not full cut channels');
 }
 assert.deepEqual(e,[]);await c.close();
}}finally{await b.close();srv.close()}
