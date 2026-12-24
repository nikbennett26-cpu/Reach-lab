import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,devices} from 'playwright';
const token='\n}\n</script>\n<script>/* inside the Android app';
const probe=`
const dampRawQA210=dampFinish210;
function probeTail212(L){
 const w=L.c.width,h=L.c.height,a=L.c.getContext('2d').getImageData(0,0,w,h).data;
 let n=0,peak=0,low=0,cols=new Set();
 for(let i=0;i<w;i++){
  // The Industrial Unit photo has a masked rail above the viewport edge.
  for(let y=Math.max(0,Math.floor(H*.89*dpr-L.y));y<h;y++){
   const k=a[4*(y*w+i)+3];if(k<4)continue;const yy=(L.y+y)/dpr;
   n++;peak=Math.max(peak,k);low=Math.max(low,yy/H);cols.add(i)
  }
 }
 return {n,peak,low,cols:cols.size}
}

window.__dampQA210={
 select(id){window.__rlSel('eptm05',id);resetBoard()},
 fill(ty,col){
  ensureStd();const b=BOTTLES.find(q=>q.id===(ty==='oil'?'std-oil-white':col==='#4f0478'?'std-alcohol-violet':'std-alcohol-navy'))||BOTTLES.find(q=>q.id==='std-alcohol-violet');
  if(!b)throw Error('Missing standard ink');fillPen(pen,b,true);renderTop();renderColors();
  color=col;Object.assign(pen,{sat:.83,mix:1,life:1,flow:1,capped:false,tipDry:0});gMode='down';this.result=null;
 },
 wash(){const L=bleedL.find(q=>q.dampWash211);if(!L)return null;
  const {width:w,height:h}=L.c, a=L.c.getContext('2d').getImageData(0,0,w,h).data;let max=-1,n=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(a[4*(y*w+x)+3]>=20){const yy=(L.y+y)/dpr;if(yy>H*.47+19)n++;max=Math.max(max,yy)}}
  return {below:max-H*.47,n,cap:L.dur,long:L.longCount212||0}
 },
 bakedBelow(){const X=Math.floor(.32*W*dpr),Y=Math.floor((H*.47+39)*dpr),w=Math.floor(W*.38*dpr),h=Math.floor(H*.125*dpr);
  const a=baked.x.getImageData(X,Y,w,h).data;let n=0;for(let i=3;i<a.length;i+=4)if(a[i]>=18)n++;return n}, dry(){return fastDry},
 lower(){
  const L=bleedL.find(q=>q.dampWash211);if(!L)return null;
  const data=L.c.getContext('2d').getImageData(0,0,L.c.width,L.c.height).data;let low=-1,tail=0,peak=0;
  for(let y=0;y<L.c.height;y++)for(let x=0;x<L.c.width;x++){const a=data[4*(y*L.c.width+x)+3],yy=(L.y+y)/dpr;if(a>=5)low=Math.max(low,yy);if(yy>=H-15&&a>=5){tail++;peak=Math.max(peak,a)}}
  return {low,tail,peak,H,long:L.longCount212||0}
 },
 bottomBaked(){
  const P=dpr,y=Math.floor((H-14)*P),h=Math.floor(10*P),w=baked.c.width,A=baked.x.getImageData(0,y,w,h).data;let trace=0;
  for(let i=3;i<A.length;i+=4)if(A[i]>=4&&A[i]<=72)trace++;return trace
 },
 bg(){const f=(u,v)=>[...bg.x.getImageData(Math.round(W*u*dpr),Math.round(H*v*dpr),1,1).data];return [f(.56,.47),f(.96,.47)]},
 state(){let cover=0;for(let j=0;j<20;j++)for(let i=0;i<20;i++)if(dampAt210(W*(i+.5)/20,H*(j+.5)/20)>.16)cover++;return {on:dampMode210(),a:dampAt210(W*.56,H*.47),l:dampAt210(W*.12,H*.47),r:dampAt210(W*.94,H*.47),cover:cover/400}},
 startReplay(){const s=cleanSeq(recList()).at(-1);runPlaybackSeq([s],null)},
 stopReplay(){stopPlayback(false)},
 replay(){const s=cleanSeq(recList()).at(-1);return {flag:s?.damp210,wash:s?.dampWash211,long:s?.dampLong212,legacy:cleanSeq([{...s,dampWash211:undefined}])[0]?.dampWash211}},
 sample(S){
  const y=Math.round(H*.47*dpr),f=(lo,hi)=>{
   const w=Math.round(W*(hi-lo)*dpr),h=Math.round(42*dpr),x=Math.round(lo*W*dpr),top=y-Math.round(21*dpr);
   const v=stk.x.getImageData(x,top,w,h).data;
   return Array.from({length:w*h},(_,i)=>v[4*i+3])
  };
  return [f(.115,.145),f(.51,.62),f(.916,.940)];
 }
};
dampFinish210=function(S,ink){
 const a=window.__dampQA210.sample(S);
 dampRawQA210(S,ink);window.__dampQA210.startWash=window.__dampQA210.wash();
 if(cur.id==='unit'){
  const L=bleedL.find(q=>q.longCount212);
  if(L){const draw=L.upd;L.upd=function(t){draw.call(this,t);if(t>=this.t0+this.dur)window.__dampQA210.finalTail=probeTail212(this)}}
 }
 const b=window.__dampQA210.sample(S);
 window.__dampQA210.result=b.map((v,i)=>{
  let out=0,edge=0,body=0,body0=0,loss=0;
  v.forEach((p,j)=>{if(p!==a[i][j])out++;if(a[i][j]<=5&&p>=9)edge++;
   if(a[i][j]>=225){body0++;if(p>=160)body++;loss+=a[i][j]-p}});
  return {out,edge,hold:body0?body/body0:0,loss:body0?loss/body0:0}
 });
};`;
const pages=Object.fromEntries(['index.html','ipad.html'].map(name=>{
 const src=readFileSync(name,'utf8');assert.equal(src.split(token).length,2);
 return [name,src.replace(token,probe+token)]
}));
const srv=createServer((req,res)=>{const page=pages[req.url.slice(1)];if(!page){res.writeHead(404).end();return}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(page)});
await new Promise(ok=>srv.listen(0,'127.0.0.1',ok));
const host='http://127.0.0.1:'+srv.address().port+'/';
let b;
try{
 b=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME,args:['--no-sandbox']}:undefined);
 for(const [file,device] of [['index.html','Pixel 7'],['ipad.html','iPad (gen 7) landscape']]){
  const c=await b.newContext({...devices[device],deviceScaleFactor:1}),p=await c.newPage(),error=[];
  p.on('pageerror',e=>error.push(e.message));
  await c.addInitScript(()=>{for(const k of ['rlGuide','mtbCoach','rlGetApp'])localStorage.setItem(k,'1')});
  await p.goto(host+file);
  for(let i=0;i<4;i++){await p.evaluate(()=>{for(const el of document.querySelectorAll('button'))if(/^(start writing|go tagging|got it|not now|done|skip guide)$/i.test(el.textContent.trim())&&el.offsetParent)el.click()});await p.waitForTimeout(100)}
  const state=()=>p.evaluate(()=>window.__dampQA210.state());
  const select=id=>p.evaluate(id=>window.__dampQA210.select(id),id);
  await select('shop');await p.waitForTimeout(250);
  const old=await p.evaluate(()=>window.__dampQA210.bg());
  assert.equal((await state()).on,false);
  const toggle=async()=>{await p.locator('#sName').evaluate(e=>e.click());const el=p.locator('#damp210');await el.waitFor({state:'visible'});await el.click();await p.waitForTimeout(380)};
  await toggle();
  const next=await p.evaluate(()=>window.__dampQA210.bg());
  const st=await state();
  assert(st.on&&st.a>.60&&st.l===0&&st.r===0&&st.cover>.29,JSON.stringify({file,st}));
  assert.notDeepEqual(old[0],next[0]);assert.deepEqual(old[1],next[1]);
  const cdp=await c.newCDPSession(p);
  const r=await p.locator('#cv').boundingBox();
  const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:r.x+x,y:r.y+y,force:.48,id:1,radiusX:4,radiusY:4}]});
  const draw=async(ty,col)=>{
   await p.evaluate(([t,c])=>window.__dampQA210.fill(t,c),[ty,col]);
   const y=r.height*.47,x=r.width*.115,len=r.width*.815;
   await touch('touchStart',x,y);
   for(let i=1;i<=29;i++)await touch('touchMove',x+len*i/29,y);
   await touch('touchEnd',x+len,y);
   await p.waitForFunction(()=>window.__dampQA210.result!==null,undefined,{timeout:2500});
   return p.evaluate(()=>window.__dampQA210.result)
  };
  const dye=await draw('alcohol','#1725c3');
  assert(dye?.[1].edge>18&&dye[0].out===0&&dye[2].out===0,JSON.stringify({file,dye}));
  assert.deepEqual(await p.evaluate(()=>window.__dampQA210.replay()),{flag:1,wash:1,long:1,legacy:0});
  const start=await p.evaluate(()=>window.__dampQA210.startWash);
  assert(start&&start.n===0,JSON.stringify({file,start}));
  await p.waitForFunction(()=>window.__dampQA210.wash()?.below>52,undefined,{timeout:3500});
  const run=await p.evaluate(()=>window.__dampQA210.wash());
  assert(run.n>65,JSON.stringify({file,run}));
  await p.locator('#dryNow').evaluate(e=>e.click());
  await p.waitForFunction(()=>!window.__dampQA210.dry(),undefined,{timeout:16000});
  assert(await p.evaluate(()=>window.__dampQA210.bakedBelow())>100,'Fast Dry must retain the settled wash');
  if(process.env.DAMP_QA_SHOTS)await p.screenshot({path:'/tmp/damp-shop-'+file+'.png'});
  await toggle();
  await p.evaluate(()=>window.__dampQA210.startReplay());
  assert.equal((await state()).on,true,'replay uses the recorded damp condition');
  await p.evaluate(()=>window.__dampQA210.stopReplay());
  assert.equal((await state()).on,false,'replay does not alter the wall preference');
  await toggle();
  await select('night');assert.equal((await state()).on,false);await toggle();
  const paint=await draw('oil','#f6f1e4');
  assert(paint?.[1].out>20&&paint[1].hold>.98&&paint[0].loss<2&&paint[0].edge===0&&paint[2].loss<2&&paint[2].edge===0&&dye[1].edge>paint[1].edge,JSON.stringify({file,paint}));
  if(process.env.DAMP_QA_SHOTS)await p.screenshot({path:'/tmp/damp-night-'+file+'.png'});
  const cached=await p.evaluate(()=>JSON.parse(localStorage.getItem('hsDamp210')));assert.deepEqual(cached,['shop','night']);
  await select('wplastic');assert.equal((await state()).on,false);assert.equal(await p.locator('#damp210').getAttribute('hidden'),'');
  await select('shop');assert.equal((await state()).on,true);await toggle();assert.equal((await state()).on,false);
  const dry=await draw('alcohol','#1725c3');assert(dry?.every(z=>z.out===0),JSON.stringify({file,dry}));
  for(const id of ['glass','plastic','gbox','rbox','unit','reddoor']){
   await select(id);assert.equal((await state()).on,false);await toggle();
   const wall=await state();assert(wall.a>.6&&wall.cover>.30&&wall.cover<.70,JSON.stringify({id,wall}));
   if(id==='unit'){
    const purple=await draw('alcohol','#4f0478');assert(purple[1].edge>30);
    await p.waitForFunction(()=>window.__dampQA210.wash()?.below>45,undefined,{timeout:3500});
    const seen=await p.evaluate(()=>window.__dampQA210.lower());
    assert(seen.long>=1&&seen.long<=3,JSON.stringify({file,seen}));
    await p.locator('#dryNow').evaluate(e=>e.click());
    await p.waitForFunction(()=>!window.__dampQA210.dry(),undefined,{timeout:16000});
    const floor=await p.evaluate(()=>window.__dampQA210.finalTail);
    assert(floor?.n>=4&&floor.peak<73&&floor.cols<26&&floor.low>.91,JSON.stringify({file,seen,floor}));
    console.log(file,'faint bottom runoff',JSON.stringify({seen,floor}));
    if(process.env.DAMP_QA_SHOTS)await p.screenshot({path:'/tmp/damp-unit-'+file+'.png'});
   }
  }
  await select('tube');assert.equal(await p.locator('#damp210').getAttribute('hidden'),'');
  assert.deepEqual(error,[]);
  console.log(file,JSON.stringify({dye,paint,run,coverage:st.cover,bg:[old[0],next[0]],dry}));
  await c.close();
 }
}finally{if(b)await b.close();srv.close()}
