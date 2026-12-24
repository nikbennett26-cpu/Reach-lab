import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,devices} from 'playwright';
const token='\n}\n</script>\n<script>/* inside the Android app';
const hook=`
const wtApply=applyWetTurn501;
applyWetTurn501=()=>{
 const pts=stroke?.turns501||[];
 window.__turnStats={sites:pts,changed:0,footprint:0};
 if(!pts.length)return wtApply();
 const r=R(),D=dpr,[x,y]=pts[0];
 const px=Math.floor(x*W*D),py=Math.floor(y*H*D),n=Math.ceil(r*4*D),X=Math.max(0,px-n),Y=Math.max(0,py-n),
 w=Math.min(baked.c.width-X,n*2+1),h=Math.min(baked.c.height-Y,n*2+1);
 const old=baked.x.getImageData(X,Y,w,h);
 wtApply();
 const now=baked.x.getImageData(X,Y,w,h);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const a=(j*w+i)*4,dist=Math.min(...pts.map(([x,y,u,v])=>Math.abs(-(X+i-x*W*D)/D*v+(Y+j-y*H*D)/D*u)));
  if(Math.max(...[0,1,2].map(k=>Math.abs(now.data[a+k]-old.data[a+k])))>3){window.__turnStats.changed++;if(Math.abs(dist)>r*1.70+1)window.__turnStats.footprint++}
 }
};
window.__turnSetup=(wall,tip,fill)=>{
 window.__rlSel(tip,wall);resetBoard();ensureStd();if(fill)fillPen(pen,BOTTLES.find(b=>b.id===fill),true);color=fill?pen.colors[0]:'#f4f3ee';applyColInk();
 Object.assign(pen,{life:1,mix:1,flow:1,capped:false,tipDry:0,fray:0,round:0,mush:0});
};
window.__ageFirst=(seconds)=>{
 const v=[...(wetContact504?.strokes.values()||[])][0];
 if(v)v.t=wetContactNow504()-seconds;
};
window.__turnCell=(x,y)=>{const i=inkCell(x,y);return {wet:wg[i],tau:wt[i],owner:v126InkAt(x,y),type:pen.ink,mobile:typeof wetContactAt504==='function'?wetContactAt504(v126InkAt(x,y),wetContactNow504()):null}};
window.__turnDryNow=()=>{dryNow()};
window.__turnSettled=()=>!fastDry&&!wg.some(v=>v>.02);
window.__turnRead=()=>({...window.__turnStats,record:cleanSeq(recList()).at(-1)?.wetTurn501?.length||0,mode:cleanSeq(recList()).at(-1)?.wetTurnMode503||0,flag:cleanSeq(recList()).at(-1)?.wetOpen514||0});
`;
const pages=Object.fromEntries((process.env.WET_PAGE?[process.env.WET_PAGE]:['index.html','ipad.html']).map(n=>{const s=readFileSync((process.env.WET_CONTACT_BASE||'.')+'/'+n,'utf8'); assert.equal(s.split(token).length,2);return[n,s.replace(token,hook+token)]}));
const srv=createServer((q,r)=>{const page=pages[q.url.split('?')[0].slice(1)];return page?r.writeHead(200,{'Content-Type':'text/html'}).end(page):r.writeHead(404).end()});
await new Promise(ok=>srv.listen(0,'127.0.0.1',ok));
const b=await chromium.launch({executablePath:process.env.CHROME||'/tmp/chromium',args:['--no-sandbox']});
try{for(const [file,device] of [['index.html','Pixel 7'],['ipad.html','iPad (gen 7) landscape']]){
 if(!pages[file])continue;
 const c=await b.newContext({...devices[device],deviceScaleFactor:file==='ipad.html'?2:1}),p=await c.newPage(),e=[],d=await c.newCDPSession(p);
 await c.addInitScript(()=>{for(const k of ['rlGuide','mtbCoach','rlGetApp'])localStorage.setItem(k,'1')});
 p.on('pageerror',q=>e.push(q.message));await p.goto('http://127.0.0.1:'+srv.address().port+'/'+file+'?app=android');
 await p.waitForFunction(()=>typeof window.__rlSel==='function');
 for(let i=0;i<4;i++){await p.evaluate(()=>{for(const b of document.querySelectorAll('button'))if(/^(start writing|go tagging|got it|not now|done|skip guide)$/i.test(b.textContent.trim())&&b.offsetParent)b.click()});await p.waitForTimeout(70)}
 const box=await p.locator('#cv').boundingBox();
 const touch=(type,x,y)=>d.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x+box.x,y:y+box.y,force:.52,id:1,radiusX:3,radiusY:3}]});
 const draw=async(x,y,X,Y,steps=15)=>{await touch('touchStart',x,y);for(let j=1;j<=steps;j++)await touch('touchMove',x+(X-x)*j/steps,y+(Y-y)*j/steps);await touch('touchEnd');await p.waitForTimeout(85)};
 const cases=[
  ['oil-full-tag','night','bpm85',null,24,false],
  ['paint-full-tag','plastic','otr4001e','std-paint-white',26,false],
  ['alcohol-full-tag','wplastic','otr4001e','std-alcohol-red',24,false],
  ['naturalDry','night','bpm85',null,55,false],
  ['fastDry','plastic','otr4001e','std-paint-white',0,true]
 ];
 if(process.env.WET_REAL_WAIT&&file==='index.html')cases.unshift(['real-time','night','bpm85',null,0,false]);
 for(const [caseName,wall,tip,fill,age,fast] of (process.env.WET_CASE?cases.filter(q=>q[0]===process.env.WET_CASE):cases)){
  await p.evaluate(([wall,tip,fill])=>window.__turnSetup(wall,tip,fill),[wall,tip,fill]);
  const X=box.width*.61,Y=box.height*.48;
  await draw(X,Y-95,X,Y+97);
  const before=await p.evaluate(([x,y])=>window.__turnCell(x,y),[X,Y]);
  if(age)await p.evaluate(sec=>window.__ageFirst(sec),age);
  if(caseName.includes('full-tag')){
   const x=box.width*.18;
   await draw(x,Y-85,x,Y-24,7);
   await draw(x,Y-24,x+30,Y-50,7);
   await draw(x+30,Y-50,x+34,Y+17,7);
  }
  if(caseName==='real-time')await p.waitForTimeout(18000);
  if(fast){
   await p.evaluate(()=>window.__turnDryNow());
   await p.waitForFunction(()=>window.__turnSettled(),{},{timeout:22000});
  }
  const at=await p.evaluate(([x,y])=>window.__turnCell(x,y),[X,Y]);
  await draw(X-92,Y,X+93,Y,9);
  const z=await p.evaluate(()=>window.__turnRead());
  console.log(JSON.stringify({file,caseName,before,at,...z,sites:z.sites.length}));
  if(!process.env.WET_CONTACT_BASE){
   assert.equal(z.flag,1);
   if(fast||caseName==='naturalDry'){assert.equal(z.sites.length,0);assert.equal(at.mobile,0)}
   else assert(before.owner&&at.mobile>.27&&z.sites.length>=1&&z.changed>2&&z.footprint===0,JSON.stringify({caseName,z,at}));
  }
 }
 assert.deepEqual(e,[]);await c.close();
}}finally{await b.close();srv.close()}
