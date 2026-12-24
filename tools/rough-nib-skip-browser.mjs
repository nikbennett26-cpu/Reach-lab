import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,devices} from 'playwright';
const baseline=process.env.HS_BASELINE_DIR;
const token='\n}\n</script>\n<script>/* inside the Android app';
const probe=`
let skipQA215,seenQA215=0;
const roughNibPolishBaseQA215=roughNibPolish215;
roughNibPolish215=st=>{
 const read=()=>{const [X,Y,w,h]=sBox();return stk.x.getImageData(X,Y,w,h).data};
 const mask=st.roughNib215?.marks||[];
 const before=mask.length?read():null;
 roughNibPolishBaseQA215(st);
 let dots=0,strong=0,added=0,ink=0;
 if(before){const after=read();for(let i=3;i<before.length;i+=4){
  const n=before[i]-after[i];if(before[i]>70)ink++;if(n>18)dots++;if(n>55)strong++;if(n<0)added++;
 }}
 skipQA215={n:mask.length,dots,strong,added,ink};
};
const baseSampleQA215=roughNibSample215;
roughNibSample215=(st,s,ink,x,y,spd,f,r,rel)=>{
 seenQA215=Math.max(seenQA215,roughNibDrive215(spd,f,pressNow,pen.sat??0,pen.squeeze));
 return baseSampleQA215(st,s,ink,x,y,spd,f,r,rel);
};
window.__skipQA215={
 setup(wall,sat,tip){
  window.__rlSel(tip,wall);resetBoard();ensureStd();
  const b=BOTTLES.find(q=>q.id==='std-oil-white');fillPen(pen,b,true);color=b.colors[0];
  Object.assign(pen,{sat,mix:1,life:1,flow:1,capped:false,tipDry:0});
  seenQA215=0;skipQA215=null;
 },
 reload(sat){pen.sat=sat;seenQA215=0},
 get(){return {...skipQA215,drive:seenQA215,record:cleanSeq(recList()).at(-1)?.roughSkip215}},
 ready(){return v120Field?.id===cur.id&&stroke===null}
};`;
const pages=Object.fromEntries(['index.html','ipad.html'].map(n=>{
 const s=readFileSync(baseline?baseline+'/'+n:n,'utf8');assert.equal(s.split(token).length,2);return [n,s.replace(token,probe+token)]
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
  p.on('pageerror',e=>err.push(e.message));p.on('console',m=>{if(m.type()==='error'&&m.text().startsWith('FRAME'))err.push(m.text())});
  await c.addInitScript(()=>{for(const k of ['rlGuide','mtbCoach','rlGetApp'])localStorage.setItem(k,'1')});
  await p.goto(root+file);
  for(let i=0;i<4;i++){await p.evaluate(()=>{for(const el of document.querySelectorAll('button'))if(/^(start writing|go tagging|got it|not now|done|skip guide)$/i.test(el.textContent.trim())&&el.offsetParent)el.click()});await p.waitForTimeout(100)}
  const r=await p.locator('#cv').boundingBox(),cdp=await c.newCDPSession(p);
  const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x+r.x,y:y+r.y,force:.46,id:1,radiusX:4,radiusY:4}]});
  for(const [wall,mode,limit,tip] of [['night','flick',4,'eptbullet3'],['night','marker-fast',3,'eptm05'],['night','slow',1,'eptbullet3'],['night','flood',1,'eptm05'],['unit','flick',2,'eptbullet3'],['shop','flick',1,'eptbullet3']]){
   const sat=mode==='flood'?1.25:.73;
   await p.evaluate(([wall,sat,tip])=>window.__skipQA215.setup(wall,sat,tip),[wall,sat,tip]);
   if(wall==='night')await p.waitForFunction(()=>window.__skipQA215.ready());else await p.waitForTimeout(190);
   let count=0,n=0,strong=0;
   for(let j=0;j<limit;j++){
    const x=r.width*.25,y=r.height*(.33+j*.08),step=mode==='slow'?3:file==='ipad.html'?42:32,steps=mode==='slow'?23:7;
    await p.evaluate(s=>window.__skipQA215.reload(s),sat);
    await touch('touchStart',x,y);
    for(let i=1;i<=steps;i++)await touch('touchMove',x+i*step,y+Math.sin(i/steps*Math.PI)*9);
    await touch('touchEnd');await p.waitForTimeout(85);
    const q=await p.evaluate(()=>window.__skipQA215.get());console.log(file,wall,mode,q);
    assert.equal(q.record,baseline&&['night','unit'].includes(wall)?1:0);
    if(q.n){count++;n+=q.n;strong+=q.strong;assert(q.dots>0&&q.added===0&&q.dots/q.ink<.14,JSON.stringify(q))}
   }
   if(baseline&&wall==='night'&&mode==='flick')assert(count>=1&&strong>0,JSON.stringify({file,count,n,strong}));
   if(!baseline||mode==='slow'||mode==='flood'||wall==='shop')assert.equal(count,0);
  }
  assert.deepEqual(err,[]);await c.close();
 }
}finally{if(b)await b.close();srv.close()}
