const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium,devices}=require('playwright');
const mark='\n}\n</script>\n<script>/* inside the Android app';
const hook=`
window.ledge231={
 setup(){
  window.__rlSel('eptm05','plastic');resetBoard();gMode='down';ledgeOn=true;refreshLedge();cillReset();
  const q=window.__rlP();q.fillPen(q.pen,{id:'test-silver',ink:'oil',colors:['#f4f3ef'],label:'Ledge test'},false);
  Object.assign(q.pen,{sat:1.6,mix:1,life:1,capped:false,tipDry:0});return {y:LDG().y,h:LDG().h,W,H}
 },
 feed(x,vol){
  const c='#f4f3ef',d={vol,r:1.1,id:inkIdOf('oil'),ty:'oil',rh:rhFor('oil')};
  return ledgeHit(d,x,c,1.1)
 },
 step(n){
  let released=0,thread=0;
  for(let i=0;i<n;i++){runFalls(.024);runShelves(.024);released+=falls.length;thread+=spills.length}
  return {released,thread}
 },
 render(){
  const P=LPL;P.dirty=true;drawLplC();
  const a=lplC.getContext('2d').getImageData(0,0,lplC.width,lplC.height).data,d=LDG();
  let above=0,onRail=0,outline=0,top=100,mins=Infinity,maxs=0;
  for(let y=0;y<lplC.height;y++)for(let x=0;x<lplC.width;x++){
   const i=(y*lplC.width+x)*4,dy=y/dpr+P.top-P.y;
   if(a[i+3]<30||a[i]+a[i+1]+a[i+2]<330)continue;
   mins=Math.min(mins,x/dpr);maxs=Math.max(maxs,x/dpr);top=Math.min(top,dy);
   if(dy<-.9)above++;
   else if(dy<=4)onRail++;
   else if(dy<=d.h+8)outline++;
  }
  const stats={above,onRail,outline,top,span:maxs-mins,volume:P.v.reduce((s,x)=>s+x,0),active:P.v.filter(x=>x>.04).length,ink:lmAt(W*.45|0,H*.55|0)};
  dirty=true;compose();return stats
 },
 touchPool(){return !!LPL.v&&LPL.v.some(v=>v>.04)}
};`;
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'/tmp/chromium',args:['--no-sandbox']});
 try{
 for(const [file,dev] of [['index.html','Pixel 7'],['ipad.html','iPad (gen 7) landscape']]){
  const html=fs.readFileSync((process.env.BASELINE_DIR?process.env.BASELINE_DIR+'/':'')+file,'utf8');assert.equal(html.split(mark).length,2);
  const c=await b.newContext({...devices[dev],deviceScaleFactor:1});await c.addInitScript(()=>{for(const k of ['rlGuide','mtbCoach','rlGetApp'])localStorage.setItem(k,'1')});
  const p=await c.newPage(),session=await c.newCDPSession(p),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(/^FRAME|^shelves|^ledge pool/.test(m.text()))errors.push(m.text())});
  await p.route('https://ledge.test/**',r=>r.fulfill({body:html.replace(mark,hook+mark),contentType:'text/html'}));await p.goto('https://ledge.test/'+file);
  for(let i=0;i<6;i++){
   await p.evaluate(()=>{for(const b of document.querySelectorAll('button'))if(/^(start writing|go tagging|got it|not now|done|skip guide)$/i.test(b.textContent.trim())&&b.offsetParent)b.click()});
   if(await p.locator('#intro').isHidden())break;await p.waitForTimeout(140)
  }
  const g=await p.evaluate(()=>ledge231.setup()),rect=await p.locator('#cv').boundingBox();assert(rect);
  if(!process.env.BASELINE_DIR){
   const send=(type,x,y)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,force:.96,id:1,radiusX:5,radiusY:5}]});
   const ax=rect.x+g.W*.24,ay=rect.y+g.y-44;
   await send('touchStart',ax,ay);
   for(let i=1;i<=20;i++){await send('touchMove',ax+i*g.W*.019,ay+Math.sin(i/20*Math.PI)*9);await p.waitForTimeout(16)}
   await send('touchEnd');await p.waitForFunction(()=>ledge231.touchPool(),undefined,{timeout:14000});
  }
  const things=await p.evaluate(()=>{
   const g=ledge231.setup();
   for(const a of [.24,.44,.68]){for(let i=0;i<4;i++)ledge231.feed(g.W*a,.72+i*.25)}
   ledge231.step(90);
   const shallow=ledge231.render();
   for(let i=0;i<42;i++)ledge231.feed(g.W*.44,3.3);
   const overflow=ledge231.step(250),heavy=ledge231.render();
   return {g,shallow,heavy,overflow}
  });
  const {g:geom,shallow,heavy,overflow}=things;console.log(file,JSON.stringify(things));
  assert.equal(errors.join('\n'),'');
  assert(shallow.volume>10&&shallow.active>=3&&shallow.span>geom.W*.30&&shallow.onRail>8,JSON.stringify(shallow));
  assert(overflow.released+overflow.thread>0,JSON.stringify(overflow));
  if(!process.env.BASELINE_DIR)assert(shallow.above===0&&heavy.above===0&&shallow.top>=-1&&heavy.top>=-1,JSON.stringify(things));
  if(process.env.LEDGE_SHOT)await p.screenshot({path:'/tmp/ledge-'+(process.env.BASELINE_DIR?'before-':'after-')+file+'.png',clip:{x:0,y:Math.max(0,rect.y+geom.y-16),width:Math.min(rect.width,p.viewportSize().width),height:Math.min(60,p.viewportSize().height-Math.max(0,rect.y+geom.y-16))}});
  await c.close();
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
