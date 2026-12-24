import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,devices} from 'playwright';
const token='\n}\n</script>\n<script>/* inside the Android app';
const probe=`
const tracked206=[];
const step206=material206Contact;
material206Contact=(s,x,y)=>{
 const v=step206(s,x,y);
 if(stroke&&!demo)tracked206.push({x,y,s:s.id,v});
 return v;
};
window.__mat206={
 setup(id){
  window.__rlSel('eptm05',id);resetBoard();ensureStd();
  const b=BOTTLES.find(q=>q.id==='std-alcohol-violet');fillPen(pen,b,true);color=b.colors[0];
  Object.assign(pen,{sat:.68,mix:1,life:1,flow:1,capped:false,tipDry:0});tracked206.length=0;
  return material206Geometry(cur)?.z.find(z=>z[0]>30&&z[0]<W*.73&&z[3]-z[1]>38&&z[2]-z[0]>40);
 },
 take(x,y){
  compose();
  const P=dpr,change=(dx)=>{
   const a=Math.max(0,Math.round((x+dx)*P)),b=Math.round((y-6)*P),h=Math.round(12*P),
    A=dctx.getImageData(a,b,1,h).data,B=bg.x.getImageData(a,b,1,h).data;
   let top=0;for(let i=0;i<A.length;i+=4)top=Math.max(top,Math.abs(A[i]-B[i])+Math.abs(A[i+1]-B[i+1])+Math.abs(A[i+2]-B[i+2]));return top
  };
  return{rows:tracked206,pane:change(13),frame:change(-9),flag:cleanSeq(recList()).at(-1)?.material206}}
};`;
const pages=Object.fromEntries(['index.html','ipad.html'].map(n=>{
 const s=readFileSync(n,'utf8');assert.equal(s.split(token).length,2);return [n,s.replace(token,probe+token)];
}));
const srv=createServer((req,res)=>{
 const page=pages[req.url.slice(1)];if(!page){res.writeHead(404).end();return}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(page);
});
await new Promise(ok=>srv.listen(0,'127.0.0.1',ok));
const root='http://127.0.0.1:'+srv.address().port+'/';
let b;
try{
 b=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME,args:['--no-sandbox']}:{});
 for(const [file,device] of [['index.html','Pixel 7'],['ipad.html','iPad (gen 7) landscape']]){
  const c=await b.newContext({...devices[device],deviceScaleFactor:1}),p=await c.newPage(),err=[];
  p.on('pageerror',e=>err.push(e.message));
  await c.addInitScript(()=>{for(const k of ['rlGuide','mtbCoach','rlGetApp'])localStorage.setItem(k,'1')});
  await p.goto(root+file);
  for(let i=0;i<4;i++){
   await p.evaluate(()=>{for(const el of document.querySelectorAll('button'))if(/^(start writing|go tagging|got it|not now|done|skip guide)$/i.test(el.textContent.trim())&&el.offsetParent)el.click()});
   await p.waitForTimeout(120);
  }
  const r=await p.locator('#cv').boundingBox(),cdp=await c.newCDPSession(p);
  const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x+r.x,y:y+r.y,force:.57,id:1,radiusX:5,radiusY:5}]});
  for(const id of ['shop','reddoor']){
   const z=await p.evaluate(id=>window.__mat206.setup(id),id);assert(z,JSON.stringify({id,z,r}));
   const [x,t,_,bb]=z,y=Math.max(105,(t+bb)/2),span=32;
   await touch('touchStart',x+span,y);
   for(let i=1;i<=28;i++)await touch('touchMove',x+span-i*span*2/28,y);
   await touch('touchEnd');
   const {rows,flag,pane,frame}=await p.evaluate(([x,y])=>window.__mat206.take(x,y),[x,y]);
   const active=rows.filter(a=>a.v),peak=Math.max(...active.map(q=>q.v.scale));
   assert(flag===1&&peak>1.035&&rows.some(q=>q.x>x+12&&!q.v),JSON.stringify({file,id,z,flag,peak,n:rows.length}));
   assert(rows.every(q=>Math.abs(q.y-y)<(id==='shop'?1.5:6)),JSON.stringify({file,id,y,actual:rows.map(q=>q.y)}));
   assert(pane>12,JSON.stringify({file,id,pane,frame}));
   if(id==='shop')assert(active.every(q=>q.v.rough===0));
   else assert(active.some(q=>q.v.rough>.4&&q.v.coat<.95)&&frame>12,JSON.stringify({file,id,pane,frame}));
   console.log(file,id,{seal:peak,paintedFrame:active.some(q=>q.v.rough>.4),changed:active.length});
  }
  assert.deepEqual(err,[]);await c.close();
 }
}finally{if(b)await b.close();srv.close()}
