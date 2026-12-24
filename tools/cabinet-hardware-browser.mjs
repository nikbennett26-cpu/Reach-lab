import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,devices} from 'playwright';
const token='\n}\n</script>\n<script>/* inside the Android app';
const hook=`
const pos515=(u,v)=>{const b=bands[0],im=phFor(b.s.id),q=photoRect(b.s.id,im,b.w,b.h);return [b.x+q.x+q.w*u/im.width,b.y+q.y+q.h*v/im.height]};
const sample515=(g,p)=>[...g.getImageData(Math.floor(p[0]*dpr),Math.floor(p[1]*dpr),1,1).data];
window.__cabinetSetup=(tip='otr4001e')=>{
 window.__rlSel(tip,'rbox');resetBoard();ensureStd();if(tip==='otr4001e')fillPen(pen,BOTTLES.find(b=>b.id==='std-paint-silver'),true);
 color=pen.colors[0];applyColInk();Object.assign(pen,{life:1,mix:1,flow:1,capped:false,tipDry:0,fray:0,round:0,mush:0});
 const points={face:[878,764],key:[889.6,764.1],slotLip:[915.5,764],barrel:[924,764],upper:[898,287],upperKnuckle:[932,287],
  bottom:[897,1207],bottomKnuckle:[932,1207],gap:[925,627],wall:[846,764]};
 const entries=Object.entries(points).map(([k,[x,y]])=>[k,pos515(x,y)]).filter(([_,p])=>p[0]>4&&p[0]<W-4&&p[1]>26&&p[1]<H-26);
 compose();
 window.__cabinetRef=Object.fromEntries(entries.map(([k,p])=>[k,{p,rgba:sample515(dctx,p),blocked:coverHit(...p)}]));
 window.__cabinetDim={w:W,h:H};
 return Object.fromEntries(entries);
};
window.__cabinetSample=()=>{
 compose();return Object.fromEntries(Object.entries(window.__cabinetRef).map(([k,{p,rgba,blocked}])=>{
  const v=sample515(dctx,p);return [k,{diff:v.slice(0,3).reduce((c,x,i)=>c+Math.abs(x-rgba[i]),0),blocked}]
 }));
};
window.__cabinetDrop=(type)=>{
 const h=hardware173.filter(h=>h.cabinet515===type&&h.y>18&&h.v<H-20).at(0);
 if(!h)return null;
 const x=h.a+(h.z-h.a)*.23,y=h.y-12;
 gMode='down';
 drip(x,y,1.7,{ty:'oil',col:'#bec2c7',force:1,r:1.6,rootVerified:true});
 const d=drips.at(-1);if(!d)return null;
 Object.assign(d,{x,y,ox:x,oy:y,sy:y,sx:x,ex:x,ey:y,lx:x,ly:y,r:1.6,em:1,_run:1,t0:0,gx:0,gy:1,spd:43,rh:null,thick:false,v126Checked:1,out:2,fq:.03,ph:1.7});
 let impact=null,release=null;
 const p=[x,(h.y+h.v)*.5],old=sample515(baked.x,p);
 for(let j=0;j<220&&!d.dead;j++){
  runDrips(.016);
  if(d.fit180?.h===h)impact=d.fit180.x;
  if(impact!==null&&!d.fit180&&d.y>h.v&&!d.dead){release={x:d.x,y:d.y};break}
 }
 const wet=sample515(baked.x,p);
 for(let j=0;j<130&&release&&d.y<release.y+11&&!d.dead;j++)runDrips(.016);
 const dx=release?Math.abs(release.x-impact):null,continued=release&&d.y>=release.y+10;
 return {type,impact,release,dx,continued,face:wet.slice(0,3).reduce((s,n,i)=>s+Math.abs(n-old[i]),0)};
};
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
 const pos=await p.evaluate(()=>window.__cabinetSetup());
 for(const k of ['key','upper','bottom','gap']){
  if(!pos[k])continue;
  const [x,y]=pos[k];
  await draw(Math.max(8,x-46),y,Math.min(box.width-5,x+54),y,12);
 }
 const q=await p.evaluate(()=>window.__cabinetSample());
 console.log(file,q);
 assert(q.face?.diff>55&&!q.face.blocked&&q.key?.diff<25&&q.key.blocked&&q.slotLip?.diff<80&&q.slotLip.blocked,JSON.stringify(q));
 assert(q.barrel?.diff>45&&!q.barrel.blocked&&q.wall?.diff>60&&q.gap?.diff<70,JSON.stringify(q));
 if(q.upper)assert(q.upper.diff>65&&q.upperKnuckle.diff>45&&!q.upperKnuckle.blocked,JSON.stringify(q));
 if(q.bottom)assert(q.bottom.diff>65&&q.bottomKnuckle.diff>45&&!q.bottomKnuckle.blocked,JSON.stringify(q));
 if(process.env.CABINET_SHOTS)await p.screenshot({path:process.env.CABINET_SHOTS+'/'+file+'.png'});
 const ch=await p.evaluate(()=>window.__cabinetSetup('bpm85'));
 const [cx,cy]=ch.key;await draw(cx-42,cy,Math.min(box.width-6,cx+55),cy,13);
 const chisel=await p.evaluate(()=>window.__cabinetSample());
 assert(chisel.face.diff>40&&chisel.barrel.diff>40&&chisel.key.diff<25,JSON.stringify(chisel));
 for(const type of ['recess','hinge']){
  await p.evaluate(()=>window.__cabinetSetup());
  const q=await p.evaluate(k=>window.__cabinetDrop(k),type);console.log(file,q);
  if(q)assert(q.impact!==null&&q.release&&q.dx<3.05&&q.face>50&&q.continued,JSON.stringify(q));
 }
 assert.deepEqual(e,[]);await c.close();
}}finally{await b.close();srv.close()}
