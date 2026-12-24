import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,devices} from 'playwright';
// App HTML is unchanged on disk. Inject a probe only into the local QA page.
const token='\n}\n</script>\n<script>/* inside the Android app';
const probe=`
let qa195=null,chosen195=[];
const oldP195=streakPatches191,oldF195=chromeDragFilm189;
streakPatches191=(...args)=>{chosen195=oldP195(...args);return chosen195};
chromeDragFilm189=()=>{
 chosen195=[];
 const [x,y,w,h]=sBox(),a=Math.min(w,stk.c.width-x),b=Math.min(h,stk.c.height-y);
 const grab=()=>a>0&&b>0?stk.x.getImageData(x,y,a,b).data:[];
 const before=grab(),P=stroke.pts||[];let px=0,dist=0,peak=0;
 for(let i=2;i<P.length;i+=2)dist+=Math.hypot(P[i]-P[i-2],P[i+1]-P[i-1]);
 oldF195();
 if(chosen195.length){
  const after=grab();
  for(let i=3;i<before.length;i+=4){const z=before[i]-after[i];if(z>=6){px++;peak=Math.max(peak,z)}}
 }
 qa195={marked:chosen195.length,dist,px,peak,compact:compactStreak195()};
};
window.__compact195={
 setup(id,legacy){
  window.__rlSel('eptm05','night');resetBoard();ensureStd();
  const b=BOTTLES.find(q=>q.id===id);fillPen(pen,b,true);color=b.colors[0];
  Object.assign(pen,{sat:.62,mix:1,life:1,flow:1,capped:false,tipDry:0,_glassGlide196:0,_compactStreak195:legacy?false:undefined});
 },
 reload(){Object.assign(pen,{sat:.63,mix:1,life:1,flow:1,capped:false,tipDry:0})},
 get(){return {...qa195,flag:cleanSeq(recList()).at(-1)?.compactStreak195}}
};`;
const pages=Object.fromEntries(['index.html','ipad.html'].map(n=>{
 const s=readFileSync(n,'utf8');assert.equal(s.split(token).length,2);return [n,s.replace(token,probe+token)]
}));
const srv=createServer((req,res)=>{
 const page=pages[req.url.slice(1)];if(!page){res.writeHead(404).end();return}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(page)
});
await new Promise(ok=>srv.listen(0,'127.0.0.1',ok));
const root='http://127.0.0.1:'+srv.address().port+'/';let b;
try{
 b=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME,args:['--no-sandbox']}:undefined);
 for(const [file,device] of [['index.html','Pixel 7'],['ipad.html','iPad (gen 7) landscape']]){
  const c=await b.newContext({...devices[device],deviceScaleFactor:1}),p=await c.newPage(),err=[];
  p.on('pageerror',e=>err.push(e.message));
  await c.addInitScript(()=>{for(const k of ['rlGuide','mtbCoach','rlGetApp'])localStorage.setItem(k,'1')});
  await p.goto(root+file);
  for(let i=0;i<4;i++){
   await p.evaluate(()=>{for(const el of document.querySelectorAll('button'))if(/^(start writing|go tagging|got it|not now|done|skip guide)$/i.test(el.textContent.trim())&&el.offsetParent)el.click()});
   await p.waitForTimeout(150);
  }
  const r=await p.locator('#cv').boundingBox(),cdp=await c.newCDPSession(p);
  const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x+r.x,y:y+r.y,force:.65,id:1,radiusX:5,radiusY:5}]});
  const isPhone=file==='index.html';
  for(const paint of ['silver','white']){
   const stats=[];
   for(const legacy of (isPhone?[true,false]:[false])){
    await p.evaluate(a=>window.__compact195.setup(...a),['std-oil-'+paint,legacy]);
    let streaked=0,visible=0,mu=0;
    for(let j=0;j<10;j++){
     const x=r.width*.41+j%4*6,y=r.height*(.27+j*.039);
     await p.evaluate(()=>window.__compact195.reload());
     await touch('touchStart',x-17,y+9);
     const path=[[-12,6],[-6,1],[0,-4],[6,-5],[10,0],[12,6],[14,12],[15,18]];
     for(const [dx,dy] of path)await touch('touchMove',x+dx,y+dy);
     await touch('touchEnd');await p.waitForTimeout(45);
     const q=await p.evaluate(()=>window.__compact195.get());
     assert.equal(q.compact,isPhone&&!legacy,JSON.stringify(q));
     assert.equal(q.flag,Number(isPhone&&!legacy),JSON.stringify(q));
     if(q.marked)streaked++;
     if(q.px>=4)visible++;
     mu+=q.dist;
    }
    stats.push({legacy,streaked,visible,meanLength:mu/10});
   }
   if(isPhone)assert(stats[1].visible>=2&&stats[1].visible>stats[0].visible&&stats[1].meanLength<62,JSON.stringify({file,paint,stats}));
   console.log(file,paint,JSON.stringify(stats));
  }
  assert.deepEqual(err,[]);await c.close();
 }
}finally{if(b)await b.close();srv.close()}
