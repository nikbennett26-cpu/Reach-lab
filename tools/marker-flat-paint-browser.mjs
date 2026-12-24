import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,devices} from 'playwright';
const token='\n}\n</script>\n<script>/* inside the Android app';
const hook=`
let layers505=[],appearance505=null;
const thickOriginal505=thickLook;
thickLook=function(col){
 const before=liftJob;
 const st=stroke;
 appearance505={type:pen.ink,silver:silverFinishActive(),old:st?.sid};
 liftJob=(job)=>before(()=>{
  const n=bleedL.length;
  job();
  for(const L of bleedL.slice(n))layers505.push(L);
 });
 try{return thickOriginal505(col)}finally{liftJob=before}
};
window.__shadowSetup505=(metal=true)=>{
 window.__rlSel('bpm85','plastic');resetBoard();ensureStd();color=metal?'#c0c5ca':'#f4f3ee';applyColInk();
 Object.assign(pen,{life:1,mix:1,flow:1,capped:false,tipDry:0,fray:0,round:0,mush:0});
 layers505=[];appearance505=null
};
window.__shadowRead505=()=>{
 while(liftQ.length)runLiftJob();
 let outside=0,meanAl=0;
 for(const L of layers505){
  if(!L.c?.width||!L.c?.height)continue;
  const w=L.c.width,h=L.c.height,a=L.c.getContext('2d').getImageData(0,0,w,h).data,
   mask=idm.x.getImageData(L.x,L.y,w,h).data;
  for(let i=3;i<a.length;i+=4)if(mask[i]<2&&a[i]*L.a>3){outside++;meanAl+=a[i]*L.a}
 }
 const midX=Math.round(W*.49*dpr),midY=Math.round(H*.41*dpr);
 const bc=baked.x.getImageData(midX-7,midY-20,15,41).data,mt=metal.x.getImageData(midX-7,midY-20,15,41).data;
 let inside=0,sheen=0;
 for(let i=0;i<bc.length;i+=4){if(bc[i]>115)inside++;if(mt[i+3]>35)sheen++}
 return {outside,meanAl,inside,sheen,layers:layers505.length,...appearance505}
};
`;
const pages=Object.fromEntries(['index.html','ipad.html'].map(n=>{const s=readFileSync((process.env.FLAT_PAINT_BASE||'.')+'/'+n,'utf8'); assert.equal(s.split(token).length,2);return[n,s.replace(token,hook+token)]}));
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
 for(const silver of [true,false]){
  await p.evaluate(silver=>window.__shadowSetup505(silver),silver);
  const X=box.width*.49,Y=box.height*.41;
  await draw(X-115,Y,X+121,Y);
  const z=await p.evaluate(()=>window.__shadowRead505());
  console.log(file,silver?'Silver':'White',JSON.stringify(z));
  assert(z.inside>100&&z.old>0,JSON.stringify(z));
  if(silver)assert(z.silver&&z.sheen>100,JSON.stringify(z));
  if(process.env.FLAT_PAINT_BASE)assert(z.outside>80,JSON.stringify(z));else assert(z.outside<4,JSON.stringify(z));
 }
 assert.deepEqual(e,[]);await c.close();
}}finally{await b.close();srv.close()}
