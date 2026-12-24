const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium,devices}=require('playwright');
const mark='\n}\n</script>\n<script>/* inside the Android app';
const hook=`
window.noticeQA230=(f,row=.63)=>{
 const b=_notice230;if(!b)return null;
 const x=b.x0+(b.x1-b.x0)*f,y=b.y0+(b.y1-b.y0)*row;
 const rr=cv.getBoundingClientRect(),q=photoRect('night',phFor('night'),bands[0].w,bands[0].h),s=zoneSurf(cur,x,y);
 const pixel=(g)=>Array.from(g.getImageData(Math.floor(x*dpr),Math.floor(y*dpr),1,1).data.slice(0,3));
 return {x:rr.x+x/W*rr.width,y:rr.y+y/H*rr.height,smooth:SMOOTH(s)&&!!s.notice230,
  cover:coverHit(x,y),top:coverHit(x,Math.max(0,bands[0].y+q.y+q.h*.050)),lip:lipSegs()?.some(t=>Math.abs(t.y-b.y1)<2),
  relief:v120Relief(s,x,y),pixel:pixel(cv.getContext('2d')),base:pixel(bg.x),ink:idm.x.getImageData(Math.floor(x*dpr),Math.floor(y*dpr),1,1).data[3]};
};`;
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'/tmp/chromium',args:['--no-sandbox']});
 try{
 for(const [file,device] of [['index.html','Pixel 7'],['ipad.html','iPad (gen 7) landscape']]){
  const c=await b.newContext({...devices[device],deviceScaleFactor:1});
  await c.addInitScript(()=>{for(const k of ['rlGuide','mtbCoach','rlGetApp'])localStorage.setItem(k,'1')});
  const p=await c.newPage(),cdp=await c.newCDPSession(p);
  const h=fs.readFileSync(file,'utf8');assert.equal(h.split(mark).length,2);
  await p.route('https://handstyle.test/**',r=>r.fulfill({contentType:'text/html',body:h.replace(mark,hook+mark)}));
  await p.goto('https://handstyle.test/'+file);
  for(let i=0;i<6;i++){
   await p.evaluate(()=>{for(const b of document.querySelectorAll('button'))if(/^(start writing|go tagging|got it|not now|done|skip guide)$/i.test(b.textContent.trim())&&b.offsetParent)b.click()});
   if(await p.locator('#intro').isHidden())break;await p.waitForTimeout(150)
  }
  await p.evaluate(()=>{
   window.__rlSel('eptroller3','night');const q=window.__rlP();
   q.fillPen(q.pen,{id:'std-paint-black',kind:'Paint',ink:'alcpaint',colors:['#deedff'],label:'Sign test',props:null},false);
   Object.assign(q.pen,{life:1,mix:1,capped:false,sat:1.35})
  });
  await p.waitForFunction(()=>window.noticeQA230(.5)?.smooth);
  await p.waitForTimeout(450);

  for(const [kind,row] of [['alcpaint',.63],['alcohol',.35]]){
   if(kind==='alcohol')await p.evaluate(()=>{
    const q=window.__rlP();
    q.fillPen(q.pen,{id:'test-dye',ink:'alcohol',colors:['#2244bd'],label:'Sign dye test',props:null},false);
    Object.assign(q.pen,{life:1,mix:1,capped:false,sat:1.1})
   });
   const get=()=>p.evaluate(row=>[.17,.5,.83].map(f=>noticeQA230(f,row)),row),before=await get();
   for(const q of before){assert(q.smooth&&q.top&&q.lip&&!q.cover&&q.relief===0);assert(q.x>=0&&q.y>=0)}
   const [a,,z]=before,send=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,force:.84,id:1,radiusX:5,radiusY:5}]});
   await send('touchStart',a.x,a.y);for(let i=1;i<=20;i++){await send('touchMove',a.x+i*(z.x-a.x)/20,a.y);await p.waitForTimeout(13)}await send('touchEnd');
   await p.waitForTimeout(850);const after=await get();const changed=after.filter((q,i)=>q.ink>80&&q.pixel.reduce((sum,v,k)=>sum+Math.abs(v-before[i].pixel[k]),0)>25);
   console.log(file,kind,JSON.stringify({before,after,painted:changed.length}));assert(changed.length>=2,'ink must remain visible on the sign and inside its committed ink layer');
  }
  await c.close()
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
