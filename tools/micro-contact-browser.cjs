// Browser checks use unmodified production input/renderer. Probes are only in local test HTML.
const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium,devices}=require('playwright');
const mark='\n}\n</script>\n<script>/* inside the Android app';
const probe=`
window.mc230={
 setup(id){
  window.__rlSel('eptm05',id);resetBoard();ensureStd();gMode='down';
  const q=window.__rlP(),b={id:'test-dye',ink:'alcohol',colors:['#43218f'],label:'Material test',props:null};fillPen(q.pen,b,false);
  Object.assign(q.pen,{sat:1.20,mix:1,life:1,capped:false,tipDry:0});
 },
 measure(){
  const f=v120Field,m=f?.micro230;if(!m)return null;
  const points={fibres:0,pores:0,ridge:0,oil:0,pits:0,poreSat:0,poreN:0,maxPor:0,sealSat:0,sealN:0,ink:0};
  for(let y=2;y<f.h-2;y++)for(let x=2;x<f.w-2;x++){
   const i=y*f.w+x,p=m.por[i],mob=m.mob[i],dep=m.dep[i];
   points.maxPor=Math.max(points.maxPor,p);points.fibres+=+(m.grain[i]>55);points.pores+=+(p>75);
   points.ridge+=+(m.gap[i]>65);points.oil+=+(m.oil[i]>70);points.pits+=+(m.pool[i]>70);
   if(p>43){points.poreN++;points.poreSat+=mob}
   if(p>=14&&p<=30&&Math.abs(m.height[i])<.08){points.sealN++;points.sealSat+=mob}
   points.ink+=+!!v126InkAt(x/f.sx,y/f.sy);
  }
  return {...points,wall:f.id}
 },
 dry(){document.querySelector('#dryNow').click();}
};`;
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'/tmp/hs-sign-chromium',args:['--no-sandbox']});
 try{
 for(const [file,dev] of [['index.html','Pixel 7'],['ipad.html','iPad (gen 7) landscape']]){
  const html=fs.readFileSync(file,'utf8');assert.equal(html.split(mark).length,2);
  const c=await b.newContext({...devices[dev],deviceScaleFactor:1});await c.addInitScript(()=>{for(const k of ['rlGuide','mtbCoach','rlGetApp'])localStorage.setItem(k,'1')});
  const p=await c.newPage(),cdp=await c.newCDPSession(p),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(/^FRAME/.test(m.text()))errors.push(m.text())});
  await p.route('https://material.test/**',r=>r.fulfill({body:html.replace(mark,probe+mark),contentType:'text/html'}));
  await p.goto('https://material.test/'+file);
  for(let i=0;i<6;i++){await p.evaluate(()=>{for(const b of document.querySelectorAll('button'))if(/^(start writing|go tagging|got it|not now|done|skip guide)$/i.test(b.textContent.trim())&&b.offsetParent)b.click()});if(await p.locator('#intro').isHidden())break;await p.waitForTimeout(140)}
  for(const id of ['night','unit','reddoor','gbox']){
   await p.evaluate(x=>mc230.setup(x),id);await p.waitForFunction(x=>mc230.measure()?.wall===x,id,{timeout:10000});
   const rect=await p.locator('#cv').boundingBox();assert(rect);
   const send=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,force:.75,id:1,radiusX:5,radiusY:5}]});
   const x=rect.x+rect.width*.16,y=rect.y+rect.height*.38,w=rect.width*.69;
   await send('touchStart',x,y);
   for(let i=1;i<=23;i++){await send('touchMove',x+w*i/23,y+rect.height*.20*i/23);await p.waitForTimeout(9)}
   await send('touchEnd');await p.waitForTimeout(300);
   const q=await p.evaluate(()=>mc230.measure());console.log(file,id,q);
   assert(q.ink>150&&q.sealN>3000,JSON.stringify(q));
   if(id==='night'||id==='gbox'||id==='unit'&&file==='ipad.html')assert(q.poreN>0&&q.poreSat/q.poreN<q.sealSat/q.sealN,JSON.stringify(q));
   if(['night','unit'].includes(id))assert(q.ridge>10&&q.oil>5,JSON.stringify(q));
   if(id==='night'&&file==='index.html')assert(q.fibres>10,JSON.stringify(q));
   await p.evaluate(()=>mc230.dry());await p.waitForTimeout(400);
  }
  assert.equal(errors.join('\n'),'');await c.close();
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
