import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,devices} from 'playwright';
const token='\n}\n</script>\n<script>/* inside the Android app';
const hook=`
const prep517=finishEvenFilm513,apply517=applyWetTurn501,level517=paintLevel517,lean517=leanNeedle517;
let film517=null,drag517=null;
finishEvenFilm513=(ctx,q)=>{
 let mean=0,peak=0,count=0;
 paintLevel517=(...a)=>{const n=level517(...a);if(n>.01){mean+=n;count++;peak=Math.max(peak,n)}return n};
 prep517(ctx,q);paintLevel517=level517;
 film517={count,mean:count?mean/count:0,peak,load:penLowK(),owners:!!q.owners};
};
applyWetTurn501=()=>{
 const t=stroke.turns501?.[0],r=Math.max(2,Math.min(26,R())),b=baked.x,k=lean517();
 drag517={sites:stroke.turns501?.length||0,needle:k,detail:0,r,dir:t?.slice(2,4)};
 if(!t||k<.12)return apply517();
 const box=wetTurnBox503(t,r,stroke.turnShoulder511);if(!box)return apply517();
 const {X,Y,w,h}=box,old=b.getImageData(X,Y,w,h);
 leanNeedle517=()=>0;try{apply517()}finally{leanNeedle517=lean517}
 const legacy=b.getImageData(X,Y,w,h).data;
 b.putImageData(old,X,Y);apply517();
 const d=b.getImageData(X,Y,w,h).data;
 for(let i=0;i<d.length;i+=4)if(Math.abs(d[i]-legacy[i])>=2)drag517.detail++;
};
window.__mergeSetup517=(tip)=>{
 window.__rlSel(tip,'plastic');resetBoard();ensureStd();
 if(tip==='otr8001')fillPen(pen,BOTTLES.find(b=>b.id==='std-paint-white'),true);
 if(tip==='otr4001e')fillPen(pen,BOTTLES.find(b=>b.id==='std-alcohol-red'),true);
 color=tip==='bpm85'?'#f4f3ee':pen.colors[0];applyColInk();
 Object.assign(pen,{life:1,mix:1,flow:1,sat:1.13,capped:false,tipDry:0,fray:0,round:0,mush:0});
 film517=null;drag517=null;
};
window.__mergeStage517=(v)=>{
 film517=null;drag517=null;
 if(v==='low')Object.assign(pen,{life:.15,flow:.48,sat:.34,tipDry:.19});
 if(v==='dry')clearWet();
 if(v==='different'){color='#171717';applyColInk()}
};
window.__mergeRead517=()=>({film:film517,drag:drag517,flag:cleanSeq(recList()).at(-1)?.paintMerge517||0});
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
 for(const [tip,mode] of [['bpm85','wet'],['tippex','wet'],['tippex','low'],['otr8001','wet'],['otr8001','low'],['tippex','dry'],['otr4001e','wet'],['bpm85','different']]){
  await p.evaluate(t=>window.__mergeSetup517(t),tip);
  const X=box.width*.67,Y=box.height*.46,reverse=mode==='low';
  await draw(X,Y-58,X,Y+59,16);
  await p.evaluate(m=>window.__mergeStage517(m),mode);
  await draw(X+(reverse?60:-60),Y,X+(reverse?-62:62),Y,16);
  const z=await p.evaluate(()=>window.__mergeRead517());console.log(file,tip,mode,z);
  assert.equal(z.flag,1);
  if(mode==='different'){assert.equal(z.film,null);continue}
  if(mode==='dry'){assert(z.drag.sites===0&&z.film?.count===0);continue}
  assert(z.drag.sites>=1);
  if(tip==='otr4001e'){assert.equal(z.film,null);continue}
  assert(z.film?.owners&&z.film.count>=1,JSON.stringify(z));
  if(mode==='wet')assert(z.film.peak>.36,JSON.stringify(z));
  else assert(z.drag.needle>.3&&z.drag.detail>=1&&z.drag.dir[0]<-.9&&z.film.peak<.65,JSON.stringify(z));
 }
 assert.deepEqual(e,[]);await c.close();
}}finally{await b.close();srv.close()}
