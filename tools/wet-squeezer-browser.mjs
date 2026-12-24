// Controlled browser drawings in supported device orientations. The hooks
// only read/dry test samples on this local server; they are not shipped.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,devices} from 'playwright';
const token='\n}\n</script>\n<script>/* inside the Android app';
const probe=`
const testOld187=prepareWetCover187;let testCount187=0;prepareWetCover187=(ctx)=>{const hit=testOld187(ctx);if(hit)testCount187++;return hit};
window.__crossTest186={
 fill(col,disabled){window.__rlSel('eptm05','${process.env.HS_WET_WALL||'plastic'}');fillPen(pen,{id:'test-paint',kind:'Oil-based paint',ink:'oil',colors:[col],label:'Test paint',props:null},true);color=col;Object.assign(pen,{sat:1,_wetOrder194:0,mix:1,life:1,flow:1,capped:false,tipDry:0,_wetCover187:disabled?0:1});},
 count(){return testCount187},
 replayFlag(){return cleanSeq(recList()).at(-1)},
 read(x,y){const pix=baked.x.getImageData(Math.round(x*dpr),Math.round(y*dpr),1,1).data;const rgb=[...pix.slice(0,3)];const bgp=[...bg.x.getImageData(Math.round(x*dpr),Math.round(y*dpr),1,1).data];return {rgb,alpha:pix[3],bg:bgp,wet:wg[inkCell(x,y)]||0,id:v126InkAt(x,y)}},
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
  for(const [dry,disabled] of [[false,false],[true,false],[false,true]]){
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
    await p.evaluate(([col,disabled])=>window.__crossTest186.fill(col,disabled),[c,disabled]);
    await touch('touchStart',x0,y0);
    for(let i=1;i<=22;i++){await p.waitForTimeout(8);await touch('touchMove',x0+(x1-x0)*i/22,y0+(y1-y0)*i/22)}
    await touch('touchEnd');await p.waitForTimeout(150);
   }
   const sample=(X,Y)=>p.evaluate(([x,y])=>window.__crossTest186.read(x,y),[X,Y]);
   const value=o=>(o.rgb.reduce((a,b)=>a+b,0)/3*o.alpha+o.bg.slice(0,3).reduce((a,b)=>a+b,0)/3*(255-o.alpha))/255;
   await draw(x,y-75,x,y+75,'#f4f3ec');
   const first=await sample(x,y);
   if(dry)await p.evaluate(()=>window.__crossTest186.dry());
   const pre=await sample(x,y);assert(first.id>0&&value(first)>160,JSON.stringify(first));
   assert(dry?pre.wet===0:pre.wet>.29,JSON.stringify(pre));
   await draw(x-73,y,x+73,y,'#f4f3ec');
   const mid=await sample(x,y),stem=await sample(x,y-24),free=await sample(x+43,y);
   assert(mid.id>first.id&&value(mid)>150&&value(stem)>160&&value(free)>150,JSON.stringify({mid,stem,free}));
   const count=await p.evaluate(()=>window.__crossTest186.count());assert.equal(count,dry||disabled?0:1);
   const flag=await p.evaluate(()=>window.__crossTest186.replayFlag());assert.equal(flag?.wetCover187,disabled?0:1);assert.equal(!!flag?.wetSites187?.length,!dry&&!disabled);
   await p.evaluate(()=>window.__crossTest186.undo());
   const undo=await sample(x,y),gone=await sample(x+43,y);
   assert(Math.abs(value(undo)-value(first))<5&&gone.id===0&&Math.abs(value(gone)-gone.bg.slice(0,3).reduce((a,b)=>a+b,0)/3)<6,JSON.stringify({undo,first,gone}));
   assert.deepEqual(errors,[]);
   runs.push({dry,disabled,centre:+value(mid).toFixed(1),free:+value(free).toFixed(1)});
   await c.close();
  }
  // A matched white crossing no longer reads as a much brighter patch.
  const delta=o=>Math.abs(o.centre-o.free);
  assert(delta(runs[0])<7,JSON.stringify(runs));
  // On uniform dark plastic, quantify the retained under-film and the
  // reduced overlap brightness. On photographed cladding, native photo
  // pixels vary across samples: verify the local tone without that ratio.
  if(!process.env.HS_WET_WALL||process.env.HS_WET_WALL==='plastic'){
   assert(delta(runs[0])+3<delta(runs[2]),JSON.stringify(runs));
   assert(runs[0].centre>runs[0].free+.35,JSON.stringify(runs));
  }
  console.log(file,JSON.stringify(runs));
 }
}finally{if(b)await b.close();s.close()}
