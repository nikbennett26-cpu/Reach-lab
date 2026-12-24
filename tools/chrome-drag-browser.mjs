import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,devices} from 'playwright';
// App HTML is unchanged on disk. Inject a probe only into the local QA page.
const token='\n}\n</script>\n<script>/* inside the Android app';
const probe=`
const oldChrome189=chromeDragFilm189;
let result189=null;
chromeDragFilm189=()=>{
 const b=sBox(),X=b[0],Y=b[1],w=Math.min(stk.c.width-X,b[2]),h=Math.min(stk.c.height-Y,b[3]);
 const old=stk.x.getImageData(X,Y,w,h).data;
 const track=stroke.drag189,pts=stroke.pts,n=pts.length;
 oldChrome189();
 const next=stk.x.getImageData(X,Y,w,h).data;
 let inside=0,nx=0,ny=0,corner=0,outside=0,cut=0;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const n0=(j*w+i)*4+3,loss=old[n0]-next[n0];
  if(loss<(stroke.ink.chrome?8:5))continue;
  if(old[n0]<80)outside++;
  else {inside++;cut=Math.max(cut,loss);
   const y=(j+Y)/dpr,x=(i+X)/dpr,first=[pts[0],pts[1]],last=[pts[n-2],pts[n-1]];
   if(x<last[0]-54&&Math.abs(y-first[1])<29)nx++;
   if(y>first[1]+48&&Math.abs(x-last[0])<29)ny++;
   if(y>first[1]+4&&y<first[1]+46&&x>last[0]-55&&x<last[0]+30)corner++;
  }
 }
 result189={inside,nx,ny,corner,outside,cut,points:n,track:track?.length||0};
};
window.__chromeTest189={
 setup(mode){
  window.__rlSel('eptm05','plastic');resetBoard();
  const fill=mode==='chrome'?{id:'testchrome',kind:'Chrome',ink:'chrome',colors:['#b9bdc2']}:
   {id:'testoil',kind:'Oil-based paint',ink:'oil',colors:[mode==='silver'?'#b9bdc2':'#f4f3ec']};
  fill.label=fill.id;
  fillPen(pen,fill,true);color=fill.colors[0];
  Object.assign(pen,{sat:.90,_nibStreak191:0,mix:1,life:1,flow:1,capped:false,tipDry:0});
 },
 get(){return {...result189,log:cleanSeq(recList()).at(-1)?.chromeDrag189,ink:pen.ink,chromes:chromes.length}}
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
  for(const [i,key] of ['chrome','silver','white'].entries()){
   const y=r.height*(.26+i*.166),x=r.width*.27;
   await p.evaluate(k=>window.__chromeTest189.setup(k),key);
   await touch('touchStart',x,y);
   for(let a=1;a<=11;a++)await touch('touchMove',x+a*10,y);
   for(let a=1;a<=9;a++){
    const t=a*Math.PI/18;await touch('touchMove',x+110+34*Math.sin(t),y+34*(1-Math.cos(t)))
   }
   for(let a=1;a<=9;a++)await touch('touchMove',x+144,y+34+a*10);
   await touch('touchEnd');await p.waitForTimeout(120);
   const q=await p.evaluate(()=>window.__chromeTest189.get());
   if(key==='white')assert(q.inside===0&&q.log===0&&!q.track,JSON.stringify(q));
   else assert(q.track===q.points&&q.nx>10&&q.ny>4&&q.corner>6&&q.log===1&&q.outside<q.inside*.18,JSON.stringify(q));
   if(key==='chrome')assert(q.ink==='chrome'&&q.chromes>=1,JSON.stringify(q));
   console.log(file,key,JSON.stringify(q));
  }
  assert.deepEqual(err,[]);await c.close();
 }
}finally{if(b)await b.close();srv.close()}
