const assert=require('node:assert/strict'), fs=require('node:fs'),path=require('node:path');
const {chromium,devices}=require('playwright');
const token='\n}\n</script>\n<script>/* inside the Android app';
const probe=`
window.stickerProbe={
 setup(mode){
  window.__rlSel('eptm05','reddoor');resetBoard();ensureStd();
  const b=BOTTLES.find(x=>x.id===mode);if(!b)throw Error('bottle '+mode);
  fillPen(pen,b,true);color=b.colors[0];Object.assign(pen,{sat:1.28,mix:1,life:1,flow:1,capped:false,tipDry:0});
 },
 pt(x,y){
  const b=bands[0],im=phFor('reddoor');if(!im)return null;
  const q=photoRect('reddoor',im,b.w,b.h);
  return {x:b.x+q.x+x/im.width*q.w,y:b.y+q.y+y/im.height*q.h}
 },
 measure(u,v){
  const p=this.pt(u,v),q=this.pt(u+10,v+8),X=Math.round(p.x*dpr),Y=Math.round(p.y*dpr);
  const w=Math.max(1,Math.round(q.x*dpr)-X),h=Math.max(1,Math.round(q.y*dpr)-Y);
  function values(c){const a=c.getImageData(X,Y,w,h).data;let z=0;for(let i=0;i<a.length;i+=4)z+=a[i]*.3+a[i+1]*.59+a[i+2]*.11;return z/(w*h)}
  return {baked:values(baked.x),wall:values(bg.x),screen:values(dctx),print:typeof doorPrint230==='function'?doorPrint230(doorPrintMap230(cur),p.x,p.y):0,hit:lmAt(p.x|0,p.y|0)}
 },
 nudge(){DTX.upT=performance.now()-2500;dtxTick();dirty=true;rlWake();},
};
`;
const pages=[['old',process.env.BENCH_BASE||'../../hs229release/HandstyleStudio-Source/index.html','Pixel 7'],['new','index.html','Pixel 7'],['ipad','ipad.html','iPad (gen 7) landscape']];
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/tmp/chromium',args:['--no-sandbox']});
try{
 for(const [label,file,device] of pages){
  const h=fs.readFileSync(file,'utf8');assert.equal(h.split(token).length,2);
  const c=await b.newContext({...devices[device],deviceScaleFactor:1});
  await c.addInitScript(()=>{for(const k of ['rlGuide','mtbCoach','rlGetApp'])localStorage.setItem(k,'1')});
  const p=await c.newPage(),cdp=await c.newCDPSession(p),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(/^FRAME/.test(m.text()))errors.push(m.text())});
  await p.route('https://door.test/**',r=>r.fulfill({body:h.replace(token,probe+token),contentType:'text/html'}));
  await p.goto('https://door.test/'+label);
  for(let i=0;i<5;i++){await p.evaluate(()=>{for(const t of document.querySelectorAll('button'))if(/^(start writing|go tagging|got it|not now|done|skip guide)$/i.test(t.textContent.trim())&&t.offsetParent)t.click()});if(await p.locator('#intro').isHidden())break;await p.waitForTimeout(140)}
  await p.evaluate(()=>stickerProbe.setup('std-paint-silver'));await p.waitForFunction(()=>stickerProbe.pt(750,760));await p.waitForTimeout(500);
  const rect=await p.locator('#cv').boundingBox();
  const s=async(x,y)=>{const a=await p.evaluate(([u,v])=>stickerProbe.pt(u,v),[x,y]);return {x:rect.x+a.x,y:rect.y+a.y}};
  const touch=(type,a)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{...a,force:.95,id:1,radiusX:5,radiusY:5}]});
  if(label==='ipad'){
   const q=await p.evaluate(()=>stickerProbe.measure(1030,637));assert.equal(q.print,0);await c.close();continue
  }
  for(const [u,v] of [[746,760]]){
   const a=await s(u-98,v),z=await s(u+51,v);await touch('touchStart',a);
   for(let i=1;i<=24;i++){await touch('touchMove',{x:a.x+(z.x-a.x)*i/24,y:a.y});await p.waitForTimeout(8)}
   await touch('touchEnd');await p.waitForTimeout(250)
  }
  await p.waitForTimeout(2700);await p.evaluate(()=>stickerProbe.nudge());await p.waitForTimeout(3600);
  const rows=await p.evaluate(()=>[736,744,752,760,768,776,784,792].map(x=>stickerProbe.measure(x,757)));
  const untouched=await p.evaluate(()=>[736,744,752,760,768,776,784,792].map(x=>stickerProbe.measure(x,670)));
  assert.equal(errors.join('\n'),'');
  if(label==='new'){assert(rows.filter(r=>r.print>.7&&r.hit>0).length>=5);assert(untouched.some(r=>r.print>.7&&r.hit===0))}
  function spread(a,k){return Math.max(...a.map(q=>q[k]))-Math.min(...a.map(q=>q[k]))}
  console.log(label,JSON.stringify({spread:[spread(rows,'baked'),spread(rows,'wall'),spread(rows,'screen')],rows,untouched}));
  await p.screenshot({path:'/tmp/hs230-door-'+label+'.png'});await c.close();
 }
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
