import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,devices} from 'playwright';
// App HTML is unchanged on disk. Inject a probe only into the local QA page.
const token='\n}\n</script>\n<script>/* inside the Android app';
const probe=`
let sample191=null,chosen191=[];
const patchesOrig191=streakPatches191,filmOrig191=chromeDragFilm189;
streakPatches191=(kind,pts,track,sqz,dist,r,key)=>{
 chosen191=patchesOrig191(kind,pts,track,sqz,dist,r,key).map(([d,r])=>[d/dist,r/dist]);
 return chosen191
};
chromeDragFilm189=()=>{
 chosen191=[];
 filmOrig191();
 sample191={kind:stroke.dragKind191||0,patches:chosen191};
};
window.__nib191={
 setup(wall,id){
  window.__rlSel('eptm05',wall);resetBoard();ensureStd();
  const b=BOTTLES.find(q=>q.id===id);fillPen(pen,b,true);color=b.colors[0];
  Object.assign(pen,{sat:.84,_glassGlide196:0,_panelStreak193:1,mix:1,life:1,flow:1,capped:false,tipDry:0});
 },
 reload(){pen.sat=.70},
 get(){return {...sample191,flag:cleanSeq(recList()).at(-1)?.panelStreak193}}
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
  for(const [wall,paint,kind,num] of [
   ['night','silver',4,10],['night','white',7,10],['wplastic','silver',5,10],
   ['wplastic','white',6,10],['wplastic','yellow',0,2]]){
   await p.evaluate(([wall,paint])=>window.__nib191.setup(wall,'std-oil-'+paint),[wall,paint]);
   let marked=0;
   for(let j=0;j<num;j++){
    const x=r.width*.42+(j%5)*8,y=r.height*.265+j*r.height*.043;
    await p.evaluate(()=>window.__nib191.reload());
    await touch('touchStart',x-56,y);
    for(let a=1;a<=9;a++)await touch('touchMove',x-56+a*15,y+Math.sin(a/9*Math.PI)*16);
    await touch('touchEnd');await p.waitForTimeout(30);
    const q=await p.evaluate(()=>window.__nib191.get());
    assert(q.kind===kind&&q.flag===1,JSON.stringify({wall,paint,q}));
    if(q.patches.length)marked++;
    for(const [d,span] of q.patches)assert(d-span>=-1e-7&&d+span<=1+1e-7);
   }
   if(kind)assert(marked>0&&marked<num,JSON.stringify({file,wall,paint,marked,num}));
   else assert.equal(marked,0);
   console.log(file,wall,paint,{marked,num});
  }
  assert.deepEqual(err,[]);await c.close();
 }
}finally{if(b)await b.close();srv.close()}
