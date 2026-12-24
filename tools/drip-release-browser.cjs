const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium,devices}=require('playwright');
const mark='\n}\n</script>\n<script>/* inside the Android app';
const hook=`
window.gatherQA229=()=>{
 gMode='down';let records=new Map(),samples=0;
 const original=dripGather229;
 dripGather229=(d,t)=>{
  const b=original(d,t);
  if(b&&!down){
   const v=records.get(d)||{min:Infinity,max:0,first:t,rooted:true};
   v.min=Math.min(v.min,b.depth);v.max=Math.max(v.max,b.depth);
   v.rooted&&=v126Own(b.x,b.y,d.sid,false);records.set(d,v);samples++;
  }
  return b
 };
 return ()=>{
  const rows=[...records].map(([d,r])=>({...r,moved:d.em&&Math.hypot(d.x-d.ox,d.y-d.y0s)>4}));
  return {count:rows.length,samples,stretch:rows.filter(r=>r.max>r.min*1.35).length,rooted:rows.every(r=>r.rooted),continued:rows.filter(r=>r.moved).length}
 }
};`;
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'/tmp/chromium',args:['--no-sandbox']});
 try{
 for(const [file,dev,surface] of [['index.html','Pixel 7','wplastic'],['ipad.html','iPad (gen 7) landscape','night']]){
  const html=fs.readFileSync(file,'utf8');assert.equal(html.split(mark).length,2);
  const c=await b.newContext({...devices[dev],deviceScaleFactor:1});await c.addInitScript(()=>{for(const k of ['rlGuide','mtbCoach','rlGetApp'])localStorage.setItem(k,'1')});
  const p=await c.newPage(),cdp=await c.newCDPSession(p),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(/^FRAME/.test(m.text()))errors.push(m.text())});
  await p.route('https://handstyle.test/**',r=>r.fulfill({body:html.replace(mark,hook+mark),contentType:'text/html'}));
  await p.goto('https://handstyle.test/'+file);
  for(let i=0;i<5;i++){await p.evaluate(()=>{for(const b of document.querySelectorAll('button'))if(/^(start writing|go tagging|got it|not now|done|skip guide)$/i.test(b.textContent.trim())&&b.offsetParent)b.click()});if(await p.locator('#intro').isHidden())break;await p.waitForTimeout(140)}
  await p.evaluate(surface=>{
   window.__rlSel('eptroller3',surface);
   const q=window.__rlP();q.fillPen(q.pen,{id:'std-paint-black',kind:'Paint',ink:'alcpaint',colors:['#202040'],label:'Release test',props:null},false);
   Object.assign(q.pen,{life:1,mix:1,capped:false,sat:1.75});
   window.readGather229=gatherQA229()
  },surface);
  const rect=await p.locator('#cv').boundingBox();assert(rect);
  const send=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,force:.98,id:1,radiusX:5,radiusY:5}]});
  const x=rect.x+rect.width*.24,y=rect.y+rect.height*.44,w=rect.width*.40;
  for(let j=0;j<3;j++){
   await send('touchStart',x,y+j*28);
   for(let i=1;i<=18;i++){await send('touchMove',x+w*i/18,y+j*28+18*Math.sin(Math.PI*i/18));await p.waitForTimeout(10)}
   await send('touchEnd');await p.waitForTimeout(720);
  }
  await p.waitForTimeout(2000);
  const stat=await p.evaluate(()=>readGather229());console.log(file,surface,stat);
  assert.equal(errors.join('\n'),'');assert(stat.count>0&&stat.stretch>0&&stat.continued>0&&stat.rooted,JSON.stringify(stat));
  await c.close();
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
