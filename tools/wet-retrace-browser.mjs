import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,devices} from 'playwright';
const token='\n}\n</script>\n<script>/* inside the Android app';
const probe=`
let rtQA220=null;
const renderQA220=applyRetrace220;
applyRetrace220=()=>{
 const one=stroke?.retraceSpans220?.[0];
 if(!one){renderQA220();return}
 const j=Math.max(1,Math.floor((one.length-1)/4))*2-1,D=dpr,x=Math.floor(one[j]*W*D),y=Math.floor(one[j+1]*H*D),w=14*D;
 const z=ctx=>ctx.getImageData(x-w,y-w,w*2,w*2).data,mask=z(stk.x),before=z(baked.x);
 renderQA220();const after=z(baked.x);let n=0,escaped=0,change=0,positive=0,negative=0;
 for(let i=0;i<before.length;i+=4){const a=(after[i]+after[i+1]+after[i+2]-before[i]-before[i+1]-before[i+2])/3;
  if(Math.abs(a)>2){n++;change=Math.max(change,Math.abs(a));if(mask[i+3]===0)escaped++;if(a>0)positive++;else negative++;}
 }
 rtQA220={n,escaped,change,positive,negative};
};
window.__rtQA220={
 setup(wall,col){
  window.__rlSel('eptm05',wall);resetBoard();ensureStd();this.fill(col);rtQA220=null;
  gMode='down';upright=false;
 },
 fill(col){
  const b=BOTTLES.find(q=>q.id==='std-oil-'+col)||BOTTLES.find(q=>q.id==='std-paint-'+col);
  fillPen(pen,b,true);color=b.colors[0];Object.assign(pen,{sat:.84,mix:1,life:1,flow:1,capped:false,tipDry:0});
 },
 geom(){
  const m=material206Geometry(cur),z=m?.z?.map(p=>[Math.max(14,p[0]),Math.max(91,p[1]),Math.min(W-14,p[2]),Math.min(H-99,p[3])])
   .filter(p=>p[2]-p[0]>=132&&p[3]-p[1]>=122).sort((a,b)=>(b[2]-b[0])-(a[2]-a[0]))?.[0];
  return {x:z?(z[0]+z[2])*.5:W*.5,y:z?z[1]+(z[3]-z[1])*.52:H*.42,r:R()}
 },
 dry(){wg.fill(0);fw.fill(0);drips.length=0;},
 take(){
  const o=cleanSeq(recList()).at(-1);return {flag:o?.wetRetrace220,spans:o?.retraceSpans220?.length||0,px:rtQA220,wet:o?.wetBlendSites208?.length||0};
 }
};`;
const pages=Object.fromEntries(['index.html','ipad.html'].map(name=>{
 const src=readFileSync(name,'utf8');assert.equal(src.split(token).length,2);
 return [name,src.replace(token,probe+token)]
}));
const srv=createServer((req,res)=>{const a=pages[req.url.slice(1)];if(!a){res.writeHead(404).end();return}
 res.writeHead(200,{'Content-Type':'text/html'}).end(a)});
await new Promise(ok=>srv.listen(0,'127.0.0.1',ok));let b;
try{
 b=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME,args:['--no-sandbox']}:undefined);
 for(const [file,device] of [['index.html','Pixel 7'],['ipad.html','iPad (gen 7) landscape']]){
  const c=await b.newContext({...devices[device],deviceScaleFactor:1}),p=await c.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&m.text().startsWith('FRAME'))errors.push(m.text())});
  await c.addInitScript(()=>{for(const k of ['rlGuide','mtbCoach','rlGetApp'])localStorage.setItem(k,'1')});
  await p.goto('http://127.0.0.1:'+srv.address().port+'/'+file);
  for(let i=0;i<4;i++){await p.evaluate(()=>{for(const el of document.querySelectorAll('button'))if(/^(start writing|go tagging|got it|not now|done|skip guide)$/i.test(el.textContent.trim())&&el.offsetParent)el.click()});await p.waitForTimeout(100)}
  const r=await p.locator('#cv').boundingBox(),cdp=await c.newCDPSession(p);
  const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:r.x+x,y:r.y+y,force:.65,id:1,radiusX:4,radiusY:4}]});
  async function draw(x0,y0,x1,y1){
   await touch('touchStart',x0,y0);
   for(let j=1;j<=16;j++)await touch('touchMove',x0+(x1-x0)*j/16,y0+(y1-y0)*j/16);
   await touch('touchEnd',0,0);
  }
  for(const [mode,col] of [['wet','white'],['wet','black'],['dry','white'],['cross','white'],['different','black']]){
   await p.evaluate(col=>window.__rtQA220.setup('shop',col),col); await p.waitForTimeout(150);
   const {x,y}=await p.evaluate(()=>window.__rtQA220.geom());
   await draw(x-62,y,x+62,y);
   if(mode==='dry')await p.evaluate(()=>window.__rtQA220.dry());
   if(mode==='different')await p.evaluate(()=>window.__rtQA220.fill('white'));
   if(mode==='cross')await draw(x,y-48,x,y+50);
   else await draw(x+47,y+1,x-47,y+1);
   const q=await p.evaluate(()=>window.__rtQA220.take());
   console.log(file,mode,col,JSON.stringify(q));
   assert.equal(q.flag,1);
   if(mode==='wet')assert(q.spans>=1&&q.px?.n>=13&&q.px.change>=5&&q.px.change<=46&&q.px.escaped===0,JSON.stringify({file,mode,col,q}));
   else assert.equal(q.spans,0,JSON.stringify({file,mode,col,q}));
  }
  assert.deepEqual(errors,[]);await c.close();
 }
}finally{await b?.close();srv.close()}
