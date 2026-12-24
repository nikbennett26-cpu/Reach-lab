// Controlled browser drawings in supported device orientations. The hooks
// only read/dry test samples on this local server; they are not shipped.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,devices} from 'playwright';
const token='\n}\n</script>\n<script>/* inside the Android app';
const probe=`
let filmTypeQA215='alcpaint';
let railPixelsQA215=null;
const applyRailQA215=applyRailCross215;
applyRailCross215=()=>{
 const one=stroke?.railSites215?.[0];
 if(!one){applyRailQA215();return}
 const [x,y]=one,rx=Math.floor(x*W*dpr),ry=Math.floor(y*H*dpr),D=Math.round(dpr*8);
 const get=()=>stk.x.getImageData(rx-D,ry-D,2*D,2*D).data;
 const before=get();applyRailQA215();const after=get();
 let delta=0,escaped=0,n=0,alphaFloor=1;
 for(let i=3;i<before.length;i+=4){
  const z=before[i]-after[i];if(z>3){n++;delta=Math.max(delta,z);if(!before[i])escaped++;if(before[i]>70)alphaFloor=Math.min(alphaFloor,after[i]/before[i]);}
 }
 railPixelsQA215={n,delta,escaped,alphaFloor};
};
window.__railQA215={
 fill(col){window.__rlSel('eptm05','wplastic');fillPen(pen,{id:'test-paint',kind:'Paint',ink:filmTypeQA215,colors:[col],label:'Test paint',props:null},true);color=col;Object.assign(pen,{sat:.93,mix:1,life:1,flow:1,capped:false,tipDry:0});},
 ink(s){filmTypeQA215=s},
 drying(){wg.fill(0);fw.fill(0);drips.length=0;},
 take(){
  const o=cleanSeq(recList()).at(-1);
  return {flag:o?.railCross215,hits:o?.railSites215||[],wet:o?.wetBlendSites208||[],w:W,h:H,pix:railPixelsQA215};
 }
};`;
const pages=Object.fromEntries(['index.html','ipad.html'].map(name=>{
 const src=readFileSync(name,'utf8');assert.equal(src.split(token).length,2);
 return [name,src.replace(token,probe+token)]
}));
const s=createServer((req,res)=>{const html=pages[req.url.slice(1)];if(!html){res.writeHead(404).end();return}res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(html)});
await new Promise(resolve=>s.listen(0,'127.0.0.1',resolve));
const host='http://127.0.0.1:'+s.address().port+'/';let b;
try{
 b=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME,args:['--no-sandbox']}:undefined);
 for(const [file,device] of [['index.html','Pixel 7'],['ipad.html','iPad (gen 7) landscape']]){
  for(const mode of ['wet','dry','dye','parallel']){
   const c=await b.newContext({...devices[device],deviceScaleFactor:1}),p=await c.newPage(),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await c.addInitScript(()=>{for(const k of ['rlGuide','mtbCoach','rlGetApp'])localStorage.setItem(k,'1')});
   await p.goto(host+file);
   for(let i=0;i<4;i++){
    await p.evaluate(()=>{for(const el of document.querySelectorAll('button'))if(/^(start writing|go tagging|got it|not now|done|skip guide)$/i.test(el.textContent.trim())&&el.offsetParent)el.click()});
    await p.waitForTimeout(125);
   }
   const r=await p.locator('#cv').boundingBox(),x=Math.round(r.width*.44),y=Math.round(r.height*.46);
   const cdp=await c.newCDPSession(p);
   const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x+r.x,y:y+r.y,force:.65,id:1,radiusX:5,radiusY:5}]});
   async function draw(x0,y0,x1,y1,col){
    await p.evaluate(col=>window.__railQA215.fill(col),col);
    await touch('touchStart',x0,y0);
    for(let i=1;i<=18;i++)await touch('touchMove',x0+(x1-x0)*i/18,y0+(y1-y0)*i/18);
    await touch('touchEnd');
   }
   if(mode==='dye')await p.evaluate(()=>window.__railQA215.ink('alcohol'));
   await draw(x,y-65,x,y+65,'#bf171e');
   if(mode!=='wet')await p.evaluate(()=>window.__railQA215.drying());
   await p.evaluate(()=>window.__railQA215.ink('alcpaint'));
   if(mode==='parallel')await draw(x+1,y-55,x+1,y+55,'#faf4e9');
   else await draw(x-65,y,x+65,y,'#faf4e9');
   const q=await p.evaluate(()=>window.__railQA215.take());
   console.log(file,mode,JSON.stringify(q));
   assert.equal(q.flag,1);
   if(mode==='dry'){
    assert.equal(q.hits.length,1);
    assert(Math.abs(q.hits[0][0]*q.w-x)<26&&q.hits[0][0]*q.w<x&&Math.abs(q.hits[0][1]*q.h-y)<3&&q.hits[0][2]>.9);
    assert(q.pix.n>=3&&q.pix.delta>=13&&q.pix.delta<69&&q.pix.alphaFloor>=.74&&q.pix.escaped===0);
   }else assert.equal(q.hits.length,0);
   if(mode==='wet')assert(q.wet.length>0);
   assert.deepEqual(errors,[]);await c.close();
  }
 }
}finally{if(b)await b.close();s.close()}
