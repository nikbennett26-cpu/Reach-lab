// Controlled browser drawings in supported device orientations. The hooks
// only read/dry test samples on this local server; they are not shipped.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,devices} from 'playwright';
const token='\n}\n</script>\n<script>/* inside the Android app';
const probe=`
// Regression for the saved legacy roller behaviour.
wetBlendModern208=()=>false;
window.__crossTest186={
 fill(col){window.__rlSel('eptroller3','wplastic');fillPen(pen,{id:'test-paint',kind:'Paint',ink:'alcpaint',colors:[col],label:'Test paint',props:null},true);color=col;Object.assign(pen,{sat:.86,mix:1,life:1,flow:1,capped:false,tipDry:0});},
 read(x,y){const rgb=[...baked.x.getImageData(Math.round(x*dpr),Math.round(y*dpr),1,1).data.slice(0,3)];return {rgb,wet:wg[inkCell(x,y)]||0,id:v126InkAt(x,y)}},
 dry(){wg.fill(0);fw.fill(0);drips.length=0;},
 undo(){undoStep()},
 };
`;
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
  for(const [dry,reverse] of [[false,false],[true,false],[true,true]]){
   const c=await b.newContext({...devices[device],deviceScaleFactor:1}),p=await c.newPage(),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await c.addInitScript(()=>{for(const k of ['rlGuide','mtbCoach','rlGetApp'])localStorage.setItem(k,'1')});
   await p.goto(host+file);
   for(let i=0;i<5;i++){
    await p.evaluate(()=>{for(const el of document.querySelectorAll('button'))if(/^(start writing|go tagging|got it|not now|done|skip guide)$/i.test(el.textContent.trim())&&el.offsetParent)el.click()});
    await p.waitForTimeout(175)
   }
   const r=await p.locator('#cv').boundingBox();const x=Math.round(r.width*.44),y=Math.round(r.height*.46);
   const cdp=await c.newCDPSession(p);
   const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x+r.x,y:y+r.y,force:.55,id:1,radiusX:5,radiusY:5}]});
   async function draw(x0,y0,x1,y1,c){
    await p.evaluate(col=>window.__crossTest186.fill(col),c);
    await touch('touchStart',x0,y0);
    for(let i=1;i<=22;i++){await p.waitForTimeout(8);await touch('touchMove',x0+(x1-x0)*i/22,y0+(y1-y0)*i/22)}
    await touch('touchEnd');await p.waitForTimeout(150);
   }
   const sample=(X,Y)=>p.evaluate(([x,y])=>window.__crossTest186.read(x,y),[X,Y]);
   const value=o=>o.rgb.reduce((a,b)=>a+b,0)/3;
   await draw(x,y-75,x,y+75,reverse?'#141619':'#fff8e4');
   const first=await sample(x,y);
   if(dry)await p.evaluate(()=>window.__crossTest186.dry());
   const pre=await sample(x,y);assert(first.id>0&&(reverse?value(first)<85:value(first)>170),JSON.stringify(first));
   assert(dry?pre.wet===0:pre.wet>.26,JSON.stringify(pre));
   await draw(x-73,y,x+73,y,reverse?'#fff8e4':'#141619');
   const mid=await sample(x,y),stem=await sample(x,y+20);
   assert(mid.id>first.id&&(reverse?value(mid)>170&&value(stem)<85:value(mid)<85&&value(stem)>175),JSON.stringify({mid,stem}));
   const tail=[];for(let k=9;k<=19;k+=2)tail.push(value(await sample(x+k,y)));
   const baseline=value(await sample(x+43,y));
   await p.evaluate(()=>window.__crossTest186.undo());
   const undo=await sample(x,y);assert(reverse?value(undo)<85:value(undo)>170,JSON.stringify(undo));
   assert.deepEqual(errors,[]);
   runs.push({dry,reverse,centre:+value(mid).toFixed(1),tail:+Math.max(...tail).toFixed(1),baseline:+baseline.toFixed(1)});
   await c.close();
  }
  assert(runs[0].tail-runs[0].baseline>runs[1].tail-runs[1].baseline+2,JSON.stringify(runs));
  console.log(file,JSON.stringify(runs));
 }
}finally{if(b)await b.close();s.close()}
