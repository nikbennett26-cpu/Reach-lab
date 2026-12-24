import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,devices} from 'playwright';
const token='\n}\n</script>\n<script>/* inside the Android app';
const hook=`
const baseApply=applyWetTurn501;
applyWetTurn501=()=>{
 const sites=stroke?.turns501||[];
 window.__turnStats={sites:sites.length,shoulder:!!stroke.turnShoulder511,gain:0,loss:0,changed:0,visible:0};
 if(!sites.length)return baseApply();
 const s=sites[0],r=Math.max(2,Math.min(26,R())),{X,Y,w,h}=wetTurnBox503(s,r,true),ctx=baked.x;
 const before=ctx.getImageData(X,Y,w,h),top=stk.x.getImageData(X,Y,w,h).data;
 const shoulder=stroke.turnShoulder511,feather=stroke.turnFeather512;
 stroke.turnFeather512=false;baseApply();
 const tab=ctx.getImageData(X,Y,w,h).data;
 ctx.putImageData(before,X,Y);
 stroke.turnShoulder511=false;baseApply();
 const legacy=ctx.getImageData(X,Y,w,h).data;
 ctx.putImageData(before,X,Y);stroke.turnShoulder511=shoulder;stroke.turnFeather512=feather;baseApply();
 const after=ctx.getImageData(X,Y,w,h).data;
 let gain=0,loss=0,changed=0,visible=0,wrong=0,peak=0,oldPeak=0,oldTabs=0,newTabs=0;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const k=(j*w+i)*4;
  if(top[k+3]>20)continue;
  const q=after[k]-legacy[k],z=Math.abs(tab[k]-legacy[k]),x=(X+i+.5)/dpr,y=(Y+j+.5)/dpr;
  peak=Math.max(peak,Math.abs(q));oldPeak=Math.max(oldPeak,z);
  if(z>=32)oldTabs++;
  if(Math.abs(q)>=32)newTabs++;
  if(Math.abs(q)>2){
   if(!v126Visible(x,y))wrong++;
   changed++;
   if(top[k+3]===0)visible++;
   if(q>0)gain+=q;else loss-=q;
  }
 }
 Object.assign(window.__turnStats,{gain,loss,changed,visible,wrong,peak,oldPeak,oldTabs,newTabs,feather,u:s[2],v:s[3],r});
};
window.__turnSetup=(wall,tip)=>{
 window.__rlSel(tip,wall);resetBoard();ensureStd();
 fillPen(pen,BOTTLES.find(b=>b.id==='std-paint-white'),true);
 Object.assign(pen,{life:1,mix:1,flow:1,capped:false,tipDry:0,fray:0,round:0,mush:0});
};
window.__turnWait=(sec)=>{
 const now=wetContactNow504();
 for(const stamp of wetContact504?.strokes?.values()||[])stamp.t=now-sec;
};
window.__turnRead=()=>({...window.__turnStats,mode:cleanSeq(recList()).at(-1)?.wetTurnMode503||0});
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
 for(const [name,seconds,direction,tip] of [['bullet-right',0,1,'otr4001e'],['bullet-left',3,-1,'otr4001e'],['bullet-down',2,1,'otr4001e'],['dry',55,-1,'otr4001e'],['chisel',1,1,'bpm85'],['oblique',1,1,'bpm85']]){
  await p.evaluate(t=>window.__turnSetup('plastic',t),tip);
  const X=box.width*.66,Y=box.height*.43,vertical=name==='bullet-down';
  if(vertical)await draw(X-66,Y,X+65,Y,12);else await draw(X,Y-100,X,Y+105,12);
  if(seconds)await p.evaluate(t=>window.__turnWait(t),seconds);
  if(vertical)await draw(X,Y-72,X,Y+80,12);else if(name==='oblique')await draw(X-84,Y+45,X+79,Y-42,13);else await draw(X-direction*79,Y,X+direction*79,Y,12);
  const z=await p.evaluate(()=>window.__turnRead());
  console.log(file,name,JSON.stringify(z));
  if(name==='dry')assert.equal(z.sites,0);
  else {
   assert(z.shoulder&&z.feather&&z.sites>0&&z.mode===5,JSON.stringify(z));
   assert((vertical?z.v:z.u)*direction>.86);
   assert(z.changed>2&&z.visible>0&&z.gain>4&&z.loss>4&&z.wrong===0,JSON.stringify(z));
   assert(z.peak<25&&z.newTabs===0,JSON.stringify(z));
   if(name==='oblique')assert(z.oldTabs>0&&z.peak<z.oldPeak*.5);
   if(process.env.CROSS_SHOTS&&name==='oblique')
    await p.screenshot({path:process.env.CROSS_SHOTS+'/'+file+'.png',clip:{x:box.x+X-83,y:box.y+Y-90,width:166,height:180}});

  }
 }
 assert.deepEqual(e,[]);await c.close();
}}finally{await b.close();srv.close()}
