import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,devices} from 'playwright';
const tail='\n}\n</script>\n<script>/* inside the Android app';
const marks=[
 ['if(clean&&wearFilm>.06){','if(clean&&wearFilm>.06){if(window.__pzCounts)window.__pzCounts.soft++;'],
 ['X.closePath();X.fill();k=i2','X.closePath();X.fill();if(window.__pzCounts)window.__pzCounts.chips++;k=i2'],
 ['if(dry>.05){const NL=', 'if(dry>.05){if(window.__pzCounts)window.__pzCounts.dry++;const NL='],
 ['if(Math.random()>=chance)return;\n S.spitT=', 'if(Math.random()>=chance&&!window.__pzCounts)return;\n if(window.__pzCounts)window.__pzCounts.spit++;S.spitT='],
 ['function splatBurst(x,y,s,k,impact=false){','function splatBurst(x,y,s,k,impact=false){if(window.__pzCounts)window.__pzCounts.slam++;'],
 ["Math.random()<.5){const sp=Math.min(5,Math.round((v-.95)*4))","(Math.random()<.5||window.__pzCounts)){if(window.__pzCounts)window.__pzCounts.flick++;const sp=Math.min(5,Math.round((v-.95)*4))"],
 ];
const hook=`
const oldMarker500=markerContact500;
markerContact500=(p,replaying)=>!window.__pzLegacy&&oldMarker500(p,replaying);
window.__pzSetup=(id,mode)=>{
 window.__rlSel(id,'plastic');resetBoard();ensureStd();
 const p=PENS.find(q=>q.id===id),b=BOTTLES.find(q=>q.id==='std-oil-white');
 if(id!=='bpm85'){fillPen(pen,b,true);color=b.colors[0]}else{color='#f4f3ee';applyColInk()}
 Object.assign(pen,{life:mode==='dry'?.29:1,flow:mode==='dry'?.2:1,sat:1.34,mix:1,capped:false,tipDry:0,
  fray:mode==='wear'?.85:0,round:mode==='wear'?.55:0,mush:0,drain:0,_wn:0,idle:0});
 window.__pzLegacy=mode==='legacy';window.__pzCounts={soft:0,chips:0,dry:0,spit:0,slam:0,flick:0};
};
window.__pzGet=()=>({id:pen.id,round:pen.round,fray:pen.fray,flag:cleanSeq(recList()).at(-1)?.markerContact500,...window.__pzCounts});
`;
const pages=Object.fromEntries(['index.html','ipad.html'].map(n=>{
 let s=readFileSync(n,'utf8');for(const [a,b] of marks){assert.equal(s.split(a).length,2,a);s=s.replace(a,b)}
 assert.equal(s.split(tail).length,2);return [n,s.replace(tail,hook+tail)]
}));
const s=createServer((q,r)=>{const b=pages[q.url.split('?')[0].slice(1)];return b?r.writeHead(200,{'Content-Type':'text/html'}).end(b):r.writeHead(404).end()});
await new Promise(ok=>s.listen(0,'127.0.0.1',ok));
const b=await chromium.launch({executablePath:process.env.CHROME||'/tmp/chromium',args:['--no-sandbox']});
try{
 for(const [page,dev] of [['index.html','Pixel 7'],['ipad.html','iPad (gen 7) landscape']]){
  const c=await b.newContext({...devices[dev],deviceScaleFactor:1}),p=await c.newPage(),er=[];
  p.on('pageerror',e=>er.push(e.message));await c.addInitScript(()=>{for(const k of ['rlGuide','mtbCoach','rlGetApp'])localStorage.setItem(k,'1')});
  await p.goto('http://127.0.0.1:'+s.address().port+'/'+page+'?app=android');
  await p.waitForFunction(()=>typeof window.__rlSel==='function');
  for(let i=0;i<4;i++){await p.evaluate(()=>{for(const e of document.querySelectorAll('button'))if(/^(start writing|go tagging|got it|not now|done|skip guide)$/i.test(e.textContent.trim())&&e.offsetParent)e.click()});await p.waitForTimeout(100)}
  const box=await p.locator('#cv').boundingBox(),cdp=await c.newCDPSession(p);
  const touch=(type,x,y,f=.82)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x+box.x,y:y+box.y,force:f,id:1,radiusX:3,radiusY:3}]});
  let legacy;
  for(const [id,mode] of [['bpm85','legacy'],['bpm85','fresh'],['bpm85','wear'],['bpm85','dry'],['eptbullet3','wear'],['eptchisel8','wear'],['eptm05','fresh']]){
   await p.evaluate(q=>window.__pzSetup(...q),[id,mode]); const len=Math.min(290,box.width*.68), sx=box.width*.14,sy=box.height*.36;
   await touch('touchStart',sx,sy);
   for(let j=1;j<=12;j++)await touch('touchMove',sx+len*j/12,sy+Math.sin(j/12*Math.PI)*8);
   await touch('touchEnd');await p.waitForTimeout(130);
   const stat=await p.evaluate(()=>window.__pzGet());console.log(page,id,mode,stat);
   assert.equal(stat.id,id);assert.equal(stat.flag,1);
   if(id==='bpm85'&&mode==='legacy'){legacy=stat;assert(stat.spit||stat.flick)}
   else if(id!=='eptm05'){assert.equal(stat.chips,0);assert.equal(stat.spit+stat.flick,0)}
   if(id==='bpm85'&&mode==='fresh'){assert(stat.round>0&&stat.round/legacy.round<.40);assert(stat.fray/legacy.fray<.48)}
   if(mode==='wear')assert(stat.soft>0);
   if(mode==='dry')assert(stat.dry>0);
   if(id==='eptm05')assert(stat.spit||stat.flick);
   if(mode==='fresh'&&['bpm85','eptm05'].includes(id)){
    await touch('touchStart',sx,sy+155,.96);await p.waitForTimeout(225);await touch('touchEnd');await p.waitForTimeout(120);
    const tap=await p.evaluate(()=>window.__pzGet());console.log(page,id,'loaded hold',tap.slam);assert.equal(tap.slam,id==='eptm05'?1:0);
   }
  }
  assert.deepEqual(er,[]);await c.close();
 }
}finally{await b.close();s.close()}
