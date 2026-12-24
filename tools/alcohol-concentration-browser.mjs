import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,devices} from 'playwright';
// App HTML is unchanged on disk. Inject a probe only into the local QA page.
const buffQA=process.env.HS_BUFF_QA==='1',ghostQA=process.env.HS_GHOST_QA==='1';
const token='\n}\n</script>\n<script>/* inside the Android app';
const probe=`
let captured197=[],p197=[];
const realSites197=concentrationSites197;
concentrationSites197=(s,r)=>{p197=(s.pts||[]).slice();captured197=realSites197(s,r);return captured197};
window.__conc197={
 setup(id){
  window.__rlSel('eptm05','${process.env.HS_CONC_WALL||'passage'}');resetBoard();ensureStd();
  const b=BOTTLES.find(q=>q.id===id);fillPen(pen,b,true);color=b.colors[0];
  Object.assign(pen,{sat:.90,mix:1,life:1,flow:1,capped:false,tipDry:0});
  captured197=[];p197=[];
 },
 sites(){
  const pool=captured197[0];if(!pool)return null;
  let standard=null,score=-1;
  for(let k=6;k<p197.length-5;k+=2){
   const x=p197[k],y=p197[k+1],min=Math.min(...captured197.map(q=>Math.hypot(q[0]-x,q[1]-y)-q[2]));
   if(min>score){standard=[x,y];score=min}
  }
  return {pool:pool.slice(0,2),standard,dist:score,flag:cleanSeq(recList()).at(-1)?.dyePool197,layers:bleedL.filter(l=>l.concentration197).length};
 },
 sample(x,y){
  const P=dpr,X=Math.round(x*P),Y=Math.round(y*P);
  const rgba=g=>[...g.getImageData(X,Y,1,1).data];
  const bm=buffMapAt(x,y,5);
  return {ink:rgba(baked.x),wall:rgba(bg.x),ghost:rgba(ghostC.x),lift:bm?.lift,hold:bm?.hold,
    type:pen.ink,smear:rgba(smearC.x),rendered:rgba(dctx)};
 },
 dry(){flushBleed(true);drips.length=0;wg.fill(0);fw.fill(0)},
 measure(){return buffOf(pen.ink,pen.props)},
 inkColour(){return _curCol0()},
 showDryGhost(){water.fill(0);waterOn=false;gRet=2.6;compose()},
 dripGhost(){
  const x=Math.round(W*.6),y=Math.round(H*.68),P=dpr,dy=5;
  const d={bp:buffOf('stain',null),ty:'stain',col:'#570c7e'};
  const s=surfAt(x,y);
  for(let j=0;j<10;j++)stampDripBuff(d,x,y+j*dy,x,y+(j+1)*dy,1.8,s);
  const a=ghostC.x.getImageData(Math.round(x*P),Math.round((y+3)*P),1,Math.round(43*P)).data;
  return Array.from(a).filter((_,i)=>i%4===3);
 }
};`;
const pages=Object.fromEntries(['index.html','ipad.html'].map(n=>{
 const s=readFileSync((process.env.HS_CONC_ROOT||'.')+'/'+n,'utf8');assert.equal(s.split(token).length,2);return [n,s.replace(token,probe+token)]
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
  async function line(x0,y0,x1,y1){
   await touch('touchStart',x0,y0);
   for(let a=1;a<=16;a++)await touch('touchMove',x0+(x1-x0)*a/16,y0+(y1-y0)*a/16);
   await touch('touchEnd');await p.waitForTimeout(100)
  }
  const lum=([r,g,b])=>.2126*r+.7152*g+.0722*b;
  for(const [id,channel] of [['std-alcohol-navy',2],['std-alcohol-red',0],['std-alcohol-violet',2]]){
   await p.evaluate(id=>window.__conc197.setup(id),id);
   const y=r.height*.44,x=r.width*.49;
   await touch('touchStart',x-87,y);
   const tForce=(type,x,y,force)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x+r.x,y:y+r.y,force,id:1,radiusX:5,radiusY:5}]});
   for(let j=1;j<=13;j++)await tForce('touchMove',x-87+j*6.3,y,.66);
   for(let j=1;j<=6;j++)await tForce('touchMove',x-5+j*2,y+j*2.4,.86);
   for(let j=1;j<=12;j++)await tForce('touchMove',x+7+j*2.6,y+14+j*3.2,.72);
   await touch('touchEnd');await p.waitForTimeout(120);
   const q=await p.evaluate(()=>window.__conc197.sites());assert(q&&q.dist>8&&q.flag===1&&q.layers===1,JSON.stringify({file,id,q}));
   const sample=(s)=>p.evaluate(z=>window.__conc197.sample(...z),s);
   const fresh=await sample(q.pool);
   await p.evaluate(()=>window.__conc197.dry());
   const pool=await sample(q.pool),plain=await sample(q.standard);
   assert(pool.ghost[3]>plain.ghost[3]+11,JSON.stringify({file,id,q,pool,plain}));
   assert(pool.lift<=.50&&plain.lift<=.50&&pool.hold>.71&&plain.hold>.71,JSON.stringify({pool,plain}));
   assert(lum(pool.ink)<lum(fresh.ink)-4&&pool.ink[channel]>pool.ink[1]+5,JSON.stringify({file,id, q,fresh,pool,plain}));
   await p.locator('[data-tool=buff]').evaluate(b=>b.click());
   await line(x-67,y-5,x+58,y+22);
   const ghostP=await sample(q.pool),ghostO=await sample(q.standard);
   assert(ghostP.ghost[3]>ghostO.ghost[3]+6,JSON.stringify({file,id,ghostP,ghostO}));
   if(ghostQA){
    await p.waitForTimeout(130);
    const first=await sample(q.pool);
    for(let j=0;j<7;j++)await line(x-72,y-5,x+61,y+22);
    await p.waitForTimeout(270);
    await p.evaluate(()=>window.__conc197.showDryGhost());
    const late=await sample(q.pool);
    const colour=await p.evaluate(()=>window.__conc197.inkColour());
    const dist=(a,b)=>Math.hypot(...a.slice(0,3).map((v,i)=>v-b[i]));
    console.log('ghost render',file,id,{colour,first:first.rendered,late:late.rendered,wall:late.wall,ghost:late.ghost});
    assert(dist(late.rendered,late.wall)<dist(first.rendered,first.wall)*.56,JSON.stringify({file,id,first,late}));
    assert(late.ghost[3]<first.ghost[3]*.63,JSON.stringify({file,id,first,late}));
   }
   if(buffQA){
    const washPos=[x-24,y-19];
    const firstWash=(await sample(washPos)).smear;
    for(let j=0;j<5;j++)await line(x-72,y-5,x+61,y+22);
    const lateWash=(await sample(washPos)).smear,late=await sample(q.pool);
    const strongHue=([r,g,b,a])=>a>5&&(id.endsWith('-red')?r>g+8:b>g+8);
    assert(strongHue(firstWash),JSON.stringify({file,id,firstWash}));
    assert(lateWash[3]+12<firstWash[3]&&late.ghost[3]>20,JSON.stringify({file,id,firstWash,lateWash,late}));
    assert(lum(late.ink)>lum(ghostP.ink)+12,JSON.stringify({file,id,firstInk:ghostP.ink,late}));
    console.log('progressive wipe',file,id,{firstWash,lateWash,firstInk:ghostP.ink,lateInk:late.ink,lateGhost:late.ghost[3]});
   }
   await p.locator('[data-tool=draw]').evaluate(b=>b.click());
   console.log(file,id,{pool:pool.ink,plain:plain.ink,buffLift:plain.lift,poolGhost:ghostP.ghost[3],plainGhost:ghostO.ghost[3]});
  }
  if(ghostQA){
   const a=await p.evaluate(()=>window.__conc197.dripGhost());
   assert(Math.min(...a)>1&&Math.max(...a)-Math.min(...a)<10,JSON.stringify({file,a}));
  }
  assert.deepEqual(err,[]);await c.close();
 }
}finally{if(b)await b.close();srv.close()}
