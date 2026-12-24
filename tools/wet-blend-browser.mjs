// Controlled browser drawings in supported device orientations. The hooks
// only read/dry test samples on this local server; they are not shipped.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,devices} from 'playwright';
const token='\n}\n</script>\n<script>/* inside the Android app';
const probe=`
window.__blendQA208={
 fill(col){window.__rlSel('eptroller3','wplastic');fillPen(pen,{id:'test-paint',kind:'Paint',ink:'alcpaint',colors:[col],label:'Test paint',props:null},true);color=col;Object.assign(pen,{sat:.93,mix:1,life:1,flow:1,capped:false,tipDry:0});},
 box(x,y){
  const u=Math.round(x*dpr),v=Math.round(y*dpr);
  return [...baked.x.getImageData(u,v,1,1).data.slice(0,3)];
 },
 drying(){wg.fill(0);fw.fill(0);drips.length=0;},
 take(){
  const o=cleanSeq(recList()).at(-1);
  return {flag:o?.wetBlend208,hits:o?.wetBlendSites208||[],w:W,h:H};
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
  const runs=[];
  for(const dry of [false,true]){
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
    await p.evaluate(col=>window.__blendQA208.fill(col),col);
    await touch('touchStart',x0,y0);
    for(let i=1;i<=18;i++)await touch('touchMove',x0+(x1-x0)*i/18,y0+(y1-y0)*i/18);
    await touch('touchEnd');
   }
   await draw(x,y-65,x,y+65,'#bf171e');
   if(dry)await p.evaluate(()=>window.__blendQA208.drying());
   await draw(x-65,y,x+65,y,'#faf4e9');
   const q=await p.evaluate(()=>window.__blendQA208.take());
   assert(q.flag===1);
   if(dry)assert.equal(q.hits.length,0);
   else assert(q.hits.length>=1&&q.hits.length<=12&&q.hits.every(h=>Math.abs(h[0]*q.w-x)<12&&Math.abs(h[1]*q.h-y)<10&&h[5]==='#bf171e'),JSON.stringify({file,dry,q}));
   const sample=await p.evaluate(([x,y])=>{const out=[];for(let dy=-2;dy<=2;dy++)for(let dx=-3;dx<=13;dx++)out.push(window.__blendQA208.box(x+dx,y+dy));return out},[x,y]);
   const far=await p.evaluate(([x,y])=>window.__blendQA208.box(x+34,y),[x,y]);
   runs.push({sample,far});
   assert.deepEqual(errors,[]);await c.close();
  }
  const [wet,dry]=runs,red=([r,g,b])=>r-(g+b)*.5;
  const gains=wet.sample.map((p,i)=>red(p)-red(dry.sample[i]));
  assert(gains.filter(v=>v>4).length>=1&&Math.abs(red(wet.far)-red(dry.far))<5,JSON.stringify({file,gains,far:[wet.far,dry.far]}));
  console.log(file,'feathered pickup near a wet crossing; dry and distant controls unchanged',Math.max(...gains).toFixed(1));
 }
}finally{if(b)await b.close();s.close()}
