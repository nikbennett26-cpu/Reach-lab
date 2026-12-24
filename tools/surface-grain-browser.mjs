import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,devices} from 'playwright';
const token='\n}\n</script>\n<script>/* inside the Android app';
const hook=`
const applyGrain=carryWallGrain508;
carryWallGrain508=()=>{
 const {x0,y0,x1,y1}=stroke,D=dpr,w0=stk.c.width,h0=stk.c.height;
 const x=Math.max(0,Math.floor(x0*D)-5),y=Math.max(0,Math.floor(y0*D)-5);
 const w=Math.min(w0,Math.ceil(x1*D)+5)-x,h=Math.min(h0,Math.ceil(y1*D)+5)-y;
 const old=stk.x.getImageData(x,y,w,h).data,start=performance.now();
 applyGrain();
 const dt=performance.now()-start,newP=stk.x.getImageData(x,y,w,h).data;
 let changed=0,alpha=0,outside=0,max=0,sum=0,core=0;
 for(let i=0;i<old.length;i+=4){
  const d=newP[i]-old[i];
  if(newP[i+3]!==old[i+3])alpha++;
  if(old[i+3]>220)core++;
  if(d){changed++;if(old[i+3]===0)outside++;max=Math.max(max,Math.abs(d));sum+=d}
 }
 window.__grainStats={changed,alpha,outside,max,mean:sum/Math.max(1,changed),core,dt};
};
window.__grainSetup=(wall)=>{
 window.__rlSel('bpm85',wall);resetBoard();ensureStd();color='#f4f3ee';applyColInk();
 Object.assign(pen,{life:1,mix:1,flow:1,capped:false,tipDry:0,fray:0,round:0,mush:0});
};
window.__grainRead=()=>({...window.__grainStats,saved:cleanSeq(recList()).at(-1)?.wallGrain508||0});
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
 for(const wall of ['plastic','night','glass']){
  await p.evaluate(wall=>window.__grainSetup(wall),wall);
  const X=box.width*.68,Y=box.height*.42;
  await draw(X,Y-83,X,Y+77);
  const under=await p.evaluate(()=>window.__grainRead());
  await draw(X-88,Y+16,X+85,Y-26);
  const cross=await p.evaluate(()=>window.__grainRead());
  console.log(file,wall,{under,cross});
  for(const z of [under,cross]){
   assert.equal(z.saved,1);assert.equal(z.alpha,0);assert.equal(z.outside,0);
   if(wall==='glass')assert.equal(z.changed,0);
   else {
    assert(z.core>100&&z.changed>80,'visible surface grain reaches the painted area');
    assert(Math.abs(z.mean)<2&&z.max<=15,'grain stays texture rather than a light patch');
   }
  }
 }
 assert.deepEqual(e,[]);await c.close();
}}finally{await b.close();srv.close()}
