const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium,devices}=require('playwright');
const mark='\n}\n</script>\n<script>/* inside the Android app';
const qa=`
window.qa228=(where,count)=>new Promise(resolve=>{
 window.__rlSel(null,where);gMode='down';const y=H*.25;
 const inject=()=>{
  QA.lvl=3;let now=performance.now(),alive=[];
  for(let i=0;i<count;i++){
   const x=W*(.25+.045*i);
   drip(x,y,1.35,{ty:'oil',col:'#18141e',r:1.75,force:1,rootVerified:true});
   const d=drips.at(-1);if(!d||alive.includes(d))continue;alive.push(d);
   Object.assign(d,{x,y,ox:x,oy:y-24,sy:y-24,sx:x,ex:x,ey:y-24,lx:x,ly:y,lre:1.24,lvis:1,r:1.75,em:1,_run:1,t0:0,gx:0,gy:1,
    spd:30,rh:null,thick:false,v126Checked:1,out:2,fq:.03,ph:1.2+i*.05})
  }
  let f=0,c=0,long=0,runs=0,snapshot=alive.map(o=>o.y),begin=now,prev=now;
  const frame=t=>{
   QA.lvl=3;QA.chk=t; const a=alive.map(o=>o.y),moved=a.some((k,i)=>Math.abs(k-snapshot[i])>.015);
   if(moved)c++;if(t-prev>34)long++;snapshot=a;prev=t;f++;runs=Math.max(runs,drips.length);
   if(t-begin<1300)requestAnimationFrame(frame);
   else{const result={frames:f,updates:c,long,maxRuns:runs,minTravel:Math.min(...a.map(v=>v-y))};drips.length=0;dirty=true;resolve(result)}
  };
  rlWake();requestAnimationFrame(frame)
 };
 setTimeout(inject,250)
});`;
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/tmp/chromium',args:['--no-sandbox']});
 try{
 for(const [file,dev] of [['index.html','Pixel 7'],['ipad.html','iPad (gen 7) landscape']]){
  if(process.env.PHONE&&file!=='index.html')continue;
  const r=process.env.BENCH_BASE||path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(r,file),'utf8');assert.equal(html.split(mark).length,2);
  const c=await b.newContext({...devices[dev],deviceScaleFactor:1});
  await c.addInitScript(()=>{for(const k of ['rlGuide','mtbCoach','rlGetApp'])localStorage.setItem(k,'1')});
  const p=await c.newPage();await p.route('https://handstyle.test/**',r=>r.fulfill({body:html.replace(mark,qa+mark),contentType:'text/html'}));
  await p.goto('https://handstyle.test/'+file);
  for(let i=0;i<5;i++){
   await p.evaluate(()=>{for(const b of document.querySelectorAll('button'))if(/^(start writing|go tagging|got it|not now|done|skip guide)$/i.test(b.textContent.trim())&&b.offsetParent)b.click()});
   if(await p.locator('#intro').isHidden())break;await p.waitForTimeout(140)
  }
  for(const [wall,num] of [['wplastic',3],['night',3],['wplastic',10]]){
   const q=await p.evaluate(([w,n])=>qa228(w,n),[wall,num]);console.log(file,wall,num,JSON.stringify(q));
   assert(q.maxRuns>=num&&q.minTravel>3);
   if(!process.env.BENCH_BASE&&num<=3)assert(q.updates/q.frames>.67,JSON.stringify(q));
  }
  await c.close()
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
