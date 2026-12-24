import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,devices} from 'playwright';
// App HTML is unchanged on disk. Inject a probe only into the local QA page.
const token='\n}\n</script>\n<script>/* inside the Android app';
const probe=`
let silverSample190=null;
const realFinish190=silverGlassFinish190;
silverGlassFinish190=(ctx,box,s,kind)=>{
 const p=stroke.pts,k=(p.length>>2)&~1, x=p[k],y=p[k+1],D=dpr;
 const read=()=>Array.from(ctx.getImageData(Math.floor((x-3)*D),Math.floor((y-17)*D),Math.max(1,Math.round(7*D)),Math.round(35*D)).data);
 const before=read();
 realFinish190(ctx,box,s,kind);
 const after=read();let changed=0,outs=0,max=0;
 for(let n=0;n<before.length;n+=4){
  const d=Math.abs(before[n]-after[n])+Math.abs(before[n+1]-after[n+1])+Math.abs(before[n+2]-after[n+2]);
  if(d>4){changed++;max=Math.max(max,d);if(before[n+3]===0)outs++}
 }
 silverSample190={kind,changed,outs,max};
};
window.__silver190={
 setup(wall,mode,disabled,legacy=false){
  window.__rlSel('eptm05',wall);resetBoard();ensureStd();
  const fill=BOTTLES.find(b=>b.id===mode);
  if(!fill)throw new Error('QA bottle missing '+mode);
  fillPen(pen,fill,true);color=fill.colors[0];silverSample190=null;
  Object.assign(pen,{sat:.92,mix:1,life:1,flow:1,capped:false,tipDry:0,_silverDense192:legacy?0:1,_silverGlass190:disabled?0:1});
 },
 get(x,y){
  const col=curCol(),s=surfAt(x,y),d={type:pen.ink,fill:pen.fill,col,wall:cur.id};
  const ctx=ovl.x;ctx.save();
  applyInk(ctx,INK[pen.ink],s);d.alpha=ctx.globalAlpha;ctx.restore();
  d.at=v126InkAt(x,y);d.render=silverSample190;
  const log=cleanSeq(recList()).at(-1);d.flag=log?.silverGlass190;d.bodyFlag=log?.silverDense192;
  return d
 },
 read(x,y){
  const Z=dpr,px=Math.round(x*Z),py=Math.round(y*Z);
  const avg=d=>{let v=0,n=0;for(let i=0;i<d.length;i+=4){v+=(d[i]+d[i+1]+d[i+2])/3;n++}return v/n};
  return {paint:avg(baked.x.getImageData(px-2,py-2,5,5).data),wall:avg(bg.x.getImageData(px-2,py-2,5,5).data)};
 },
 dry(){wg.fill(0);fw.fill(0);drips.length=0},
 undo(){undoStep()}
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
  const results=[];
  const y=r.height*.35,x=r.width*.52;
  for(const [wall,mode,disabled] of [
   ['shop','std-paint-silver',false],['shop','std-oil-silver',false],['glass','std-paint-silver',false],
   ['shop','std-paint-silver',true],['shop','std-paint-white',false],['plastic','std-oil-silver',false]]){
   await p.evaluate(a=>window.__silver190.setup(...a),[wall,mode,disabled]);
   await touch('touchStart',x-36,y);
   for(let a=1;a<=15;a++)await touch('touchMove',x-36+a*5,y);
   await touch('touchEnd');await p.waitForTimeout(100);
   const q=await p.evaluate(a=>window.__silver190.get(...a),[x,y]);
   const active=!disabled&&mode.includes('silver')&&wall!=='plastic';
   assert(q.wall===wall&&q.fill===mode&&q.at>0&&q.flag===Number(active),JSON.stringify(q));
   if(active){
    const oil=mode==='std-oil-silver';
    assert(q.render?.kind===(oil?2:1)&&q.render.changed>15&&q.render.outs===0,JSON.stringify(q));
    assert(oil?q.alpha>.978:q.alpha>.95&&q.alpha<.992,JSON.stringify(q));
    assert.equal(q.bodyFlag,1);
   }else assert.equal(q.render,null);
   results.push(q);console.log(file,JSON.stringify(q))
  }
  assert(results[1].alpha>=results[0].alpha&&results[0].alpha>results[3].alpha+.06);
  const xy=[x,y],sample=(X,Y)=>p.evaluate(q=>window.__silver190.read(...q),[X,Y]);
  async function line(x0,y0,x1,y1){
   await touch('touchStart',x0,y0);
   for(let a=1;a<=22;a++)await touch('touchMove',x0+(x1-x0)*a/22,y0+(y1-y0)*a/22);
   await touch('touchEnd');await p.waitForTimeout(70)
  }
  for(const mode of ['std-paint-silver','std-oil-silver']){
   for(const dry of [false,true]){
    await p.evaluate(m=>window.__silver190.setup('shop',m,false),mode);
    await line(x,y-70,x,y+70);
    const first=await sample(...xy);
    if(dry)await p.evaluate(()=>window.__silver190.dry());
    await line(x-59,y,x+59,y);
    const cross=await sample(...xy),upper=await sample(x+35,y),stem=await sample(x,y-43);
    assert(Math.abs(cross.paint-upper.paint)<20,JSON.stringify({file,mode,dry,cross,upper,stem}));
    assert(stem.paint>stem.wall+25,JSON.stringify(stem));
    await p.evaluate(()=>window.__silver190.undo());
    const undo=await sample(...xy);assert(Math.abs(undo.paint-first.paint)<5,JSON.stringify({first,undo}));
    console.log(file,mode,dry?'dry':'wet',JSON.stringify({cross,upper}));
   }
  }
  assert.deepEqual(err,[]);await c.close();
 }
}finally{if(b)await b.close();srv.close()}
