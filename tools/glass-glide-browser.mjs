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
 const before=grab(),P=stroke.pts||[];let px=0,dist=0,peak=0,alphaLoss=0,outs=0;
 for(let i=2;i<P.length;i+=2)dist+=Math.hypot(P[i]-P[i-2],P[i+1]-P[i-1]);
 oldF195();
 if(chosen195.length){
  const after=grab();
  for(let i=3;i<before.length;i+=4){
   const loss=before[i]-after[i],tone=Math.abs(before[i-3]-after[i-3])+Math.abs(before[i-2]-after[i-2])+Math.abs(before[i-1]-after[i-1]);
   alphaLoss=Math.max(alphaLoss,loss);
   if(loss>=6||tone>=18){px++;peak=Math.max(peak,loss,tone);if(!before[i]&&after[i])outs++}
  }
 }
 qa195={kind:stroke.dragKind191,marked:chosen195.length,span:chosen195[0]?.[1]||0,dist,px,peak,alphaLoss,outs};
};
window.__compact195={
 setup(id,wall,legacy){
  window.__rlSel('eptm05',wall);resetBoard();ensureStd();
  const b=BOTTLES.find(q=>q.id===id);fillPen(pen,b,true);color=b.colors[0];
  Object.assign(pen,{sat:.62,mix:1,life:1,flow:1,capped:false,tipDry:0,_glassGlide196:legacy?0:1});
 },
 reload(){Object.assign(pen,{sat:.63,mix:1,life:1,flow:1,capped:false,tipDry:0})},
 get(){return {...qa195,flag:cleanSeq(recList()).at(-1)?.glassGlide196}}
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
  for(const [paint,wall,mode] of [['silver','shop',8],['white','glass',9],['silver','night',4]]){
   const stats=[];
   for(const legacy of [false]){
    await p.evaluate(a=>window.__compact195.setup(...a),[wall==='shop'&&paint==='silver'?'std-paint-silver':'std-oil-'+paint,wall,legacy]);
    let visible=0,marked=0,alpha=0,pixels=0,maxSpan=0;
    for(let j=0;j<10;j++){
     const x=r.width*.54+(j%3)*7,y=r.height*(.28+j*.041);
     await p.evaluate(()=>window.__compact195.reload());
     const v=isPhone?1:1.55;
     await touch('touchStart',x-23*v,y+10);
     const path=[[-16,5],[-8,0],[0,-6],[7,-7],[13,-3],[16,3],[19,11],[21,18]];
     for(const [dx,dy] of path)await touch('touchMove',x+dx*v,y+dy*v);
     await touch('touchEnd');await p.waitForTimeout(45);
     const q=await p.evaluate(()=>window.__compact195.get());
     assert(q.kind===mode&&q.flag===1&&!q.outs,JSON.stringify({wall,paint,q}));
     if(q.marked)marked++;
     if(q.px>=4)visible++;
     pixels+=q.px;alpha=Math.max(alpha,q.alphaLoss);maxSpan=Math.max(maxSpan,q.span);
    }
    stats.push({marked,visible,pixels,alpha,maxSpan});
    assert(visible>=1&&marked<10,JSON.stringify({file,wall,paint,stats}));
    if(mode>=8)assert(alpha<=1&&maxSpan>=12,JSON.stringify({file,wall,paint,stats}));
   }
   console.log(file,wall,paint,JSON.stringify(stats));
  }
  assert.deepEqual(err,[]);await c.close();
 }
}finally{if(b)await b.close();srv.close()}
