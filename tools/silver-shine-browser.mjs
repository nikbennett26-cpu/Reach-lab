import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,devices} from 'playwright';
const token='\n}\n</script>\n<script>/* inside the Android app';
const probe=`
const drawSilverBeadQA213=silverBeadGlint213;
let silverLiveQA213=0;
silverBeadGlint213=(x,cx,cy,r,live)=>{if(live)silverLiveQA213++;drawSilverBeadQA213(x,cx,cy,r,live)};
window.__silverQA213={
 select(id='std-oil-silver',surf='shop'){
  window.__rlSel('eptm05',surf);resetBoard();ensureStd();const b=BOTTLES.find(k=>k.id===id);if(!b)throw Error('Missing standard ink '+id);
  fillPen(pen,b,true);color=pen.colors[0];renderTop();renderColors();
  Object.assign(pen,{sat:.96,mix:1,life:1,flow:1,capped:false,tipDry:0});gMode='down';silverLiveQA213=0;
  return {surface:cur.id,bottle:pen.fill,colour:color,ink:pen.ink,selected:silverGlassPen190(cur,INK[pen.ink]),light:lightOn};
 },
 layers(){
  const p=silverWet213.at(-1);
  if(!p)return null;
  const count=c=>{const a=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<a.length;i+=4)if(a[i]>31)n++;return n};
  const b=baked.x.getImageData(p.x,p.y,p.film.width,p.film.height).data;
  const f=p.film.getContext('2d').getImageData(0,0,p.film.width,p.film.height).data;
  let marks=0,outside=0,painted=0;
  for(let i=3;i<f.length;i+=4){if(b[i]>170)painted++;if(f[i]>31){marks++;if(b[i]<10)outside++}}
  return {film:marks,pool:count(p.pool),outside,painted,age:p.age,quick:p.quick,slow:p.slow}
 },
 rendered(){
  const p=silverWet213.at(-1);if(!p)return null;
  compose();
  const a=dctx.getImageData(p.x,p.y,p.film.width,p.film.height).data;
  const s=silverWet213.splice(0);compose();
  const b=dctx.getImageData(p.x,p.y,p.film.width,p.film.height).data;
  silverWet213.push(...s);compose();
  const mask=p.film.getContext('2d').getImageData(0,0,p.film.width,p.film.height).data;
  const samples=[];
  for(let i=0;i<a.length;i+=4){if(mask[i+3]<32)continue;const d=(a[i]+a[i+1]+a[i+2]-b[i]-b[i+1]-b[i+2])/3;if(d>4)samples.push(d)}
  samples.sort((a,b)=>a-b);
  return {n:samples.length,peak:samples[Math.floor((samples.length-1)*.92)]??0}
 },
 get live(){return silverLiveQA213},get fast(){return fastDry},get moves(){return drips.filter(d=>d.lvis).length},
 launch(){
  const p=silverWet213.at(-1),x=(p.x+p.film.width*.54)/dpr,y=(p.y+p.film.height*.50)/dpr;
  drip(x,y,9,{ty:'oil',col:color,force:true,src:1,r:2,w:8});
  return drips.length
 },
 get replay(){return recList().at(-1)?.silverWet213},
 reset(){resetBoard()}
};`;
const pages=Object.fromEntries(['index.html','ipad.html'].map(name=>{
 const src=readFileSync(name,'utf8');assert.equal(src.split(token).length,2);
 return [name,src.replace(token,probe+token)]
}));
const srv=createServer((req,res)=>{const page=pages[req.url.slice(1)];if(!page){res.writeHead(404).end();return}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(page)});
await new Promise(ok=>srv.listen(0,'127.0.0.1',ok));
const host='http://127.0.0.1:'+srv.address().port+'/';
let browser;
try{
 browser=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME,args:['--no-sandbox']}:undefined);
 for(const [file,device] of [['index.html','Pixel 7'],['ipad.html','iPad (gen 7) landscape']]){
  const c=await browser.newContext({...devices[device],deviceScaleFactor:1}),p=await c.newPage(),error=[];
  p.on('pageerror',e=>error.push(e.message));p.on('console',m=>{if(m.type()==='error'&&m.text().startsWith('FRAME'))error.push(m.text())});
  await c.addInitScript(()=>{for(const k of ['rlGuide','mtbCoach','rlGetApp'])localStorage.setItem(k,'1')});
  await p.goto(host+file);
  for(let i=0;i<4;i++){await p.evaluate(()=>{for(const el of document.querySelectorAll('button'))if(/^(start writing|go tagging|got it|not now|done|skip guide)$/i.test(el.textContent.trim())&&el.offsetParent)el.click()});await p.waitForTimeout(100)}
  const select=(id,surf)=>p.evaluate(([id,surf])=>window.__silverQA213.select(id,surf),[id,surf]);
  const st=await select();
  assert.equal(st.surface,'shop',JSON.stringify(st));assert.equal(st.selected,2,JSON.stringify(st));assert(st.light);
  const cdp=await c.newCDPSession(p);
  const r=await p.locator('#cv').boundingBox();
  const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:r.x+x,y:r.y+y,force:.78,id:1,radiusX:4,radiusY:4}]});
  const draw=async()=>{
   const y=r.height*.39,x=r.width*.20,len=r.width*.52;
   await touch('touchStart',x,y);
   for(let i=1;i<=27;i++){await touch('touchMove',x+len*i/27,y+17*Math.sin(i/27*Math.PI));if(i===21)await p.waitForTimeout(350)}
   await touch('touchEnd',x+len,y);
  };
  await draw();
  const state=()=>p.evaluate(()=>window.__silverQA213.layers());
  await p.waitForFunction(()=>window.__silverQA213.layers()?.film>28,undefined,{timeout:3500});
  const film=await state(),seen=await p.evaluate(()=>window.__silverQA213.rendered());
  console.log(file,st,film,seen);
  assert(film.pool>=10&&film.slow>film.quick*2&&film.outside===0&&film.film<film.painted*.37,JSON.stringify({file,film}));
  assert(seen.n>=40&&seen.peak>=10&&seen.peak<91,JSON.stringify({file,seen}));
  if(process.env.SHINE_QA_SHOTS)await p.screenshot({path:'/tmp/silver-wet-'+file+'.png'});
  assert.equal(await p.evaluate(()=>window.__silverQA213.replay),1);
  assert(await p.evaluate(()=>window.__silverQA213.launch())>0);
  await p.waitForFunction(()=>window.__silverQA213.live>0,undefined,{timeout:5000,polling:150});
  await p.waitForFunction(()=>{const a=window.__silverQA213.layers();return a&&a.age>a.quick},undefined,{timeout:4800,polling:180});
  const later=await p.evaluate(()=>window.__silverQA213.rendered());
  assert(later.n>1&&later.n<seen.n,JSON.stringify({file,later,seen}));
  await p.locator('#dryNow').evaluate(e=>e.click());
  await p.waitForFunction(()=>!window.__silverQA213.layers(),undefined,{timeout:6500});
  await select('std-oil-white');
  await draw();assert.equal(await state(),null);
  await select('std-oil-silver','night');
  await draw();assert.equal(await state(),null);
  assert.deepEqual(error,[]);
  console.log(file,'faint pool survives first, moving bead verified and Fast Dry clears shine:',later);
  await c.close();
 }
}finally{await browser?.close();srv.close()}
