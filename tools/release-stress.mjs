// Browser integration test: repeated drawing, buffing, export and reload.
// CHROME may point to a locally installed Chromium. ROUNDS controls workload.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {chromium,devices} from 'playwright';
const pages={phone:readFileSync('index.html'),ipad:readFileSync('ipad.html')};
const server=createServer((req,res)=>{
 const html=pages[req.url.slice(1)];
 if(!html){res.writeHead(404).end();return}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end(html)
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const url='http://127.0.0.1:'+server.address().port+'/';
const rounds=Math.max(1,Math.min(100,Number(process.env.ROUNDS)||10));
const profiles={phone:{...devices['Pixel 7'],deviceScaleFactor:1},ipad:{...devices['iPad (gen 7) landscape'],deviceScaleFactor:1}};
let browser;
try{
 browser=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME,args:['--no-sandbox']}:undefined);
 for(const [key,profile] of Object.entries(profiles)){
  if(process.env.PROFILE&&process.env.PROFILE!==key)continue;
  const c=await browser.newContext({...profile,acceptDownloads:true});
  await c.addInitScript(()=>{
   for(const k of ['rlGuide','mtbCoach','rlGetApp'])localStorage.setItem(k,'1');
   // Keep repeated test downloads in memory; browser multi-download prompts
   // must not interfere with checking the exact bytes the app exports.
   window.__testExports=[];
   const click=HTMLAnchorElement.prototype.click;
   HTMLAnchorElement.prototype.click=function(){
    if(this.download&&this.href.startsWith('blob:')){
     fetch(this.href).then(r=>r.arrayBuffer()).then(a=>{
      const bytes=new Uint8Array(a);window.__testExports.push([a.byteLength,bytes[0],bytes[1]]);
     });
     return
    }
    return click.call(this)
   };
  });
  const p=await c.newPage(),cdp=await c.newCDPSession(p),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(/^FRAME|^autosave|^restore/.test(m.text())&&['error','warning'].includes(m.type()))errors.push(m.text())});
  async function onboarding(){
   for(let n=0;n<5;n++){await p.evaluate(()=>{for(const b of document.querySelectorAll('button'))if(/^(start writing|go tagging|got it|not now|done|skip guide)$/i.test(b.textContent.trim())&&b.offsetParent)b.click()});await p.waitForTimeout(170)}
   await p.locator('#intro').waitFor({state:'hidden',timeout:5000});
  }
  const preset=async()=>p.evaluate(()=>{window.__rlSel('eptroller3','wplastic');const q=window.__rlP();q.fillPen(q.pen,{id:'std-paint-black',kind:'Paint',ink:'alcpaint',colors:['#202040'],label:'Stress test',props:null},false);Object.assign(q.pen,{life:1,mix:1,capped:false,sat:1.75})});
  const dispatch=(type,x,y,force=.7)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,force,id:1,radiusX:5,radiusY:5}]});
  const horizontal=async(x,y,w,force=.7)=>{
   await dispatch('touchStart',x,y,force);
   for(let n=1;n<=16;n++){await p.waitForTimeout(8);await dispatch('touchMove',x+w*n/16,y,force)}
   await dispatch('touchEnd');
  };
  const t=Date.now();await p.goto(url+key);await onboarding();await preset();
  const rect=await p.locator('#cv').boundingBox();assert(rect);
  const x=rect.x+rect.width*.23,w=rect.width*.47,mid=rect.y+rect.height*.45;
  let maxDrips=0,exports=0;
  async function exportJpeg(){
   await p.evaluate(()=>document.querySelector('#v125Export').click());
   await p.locator('#shareView').waitFor({state:'visible',timeout:5000});
   const count=await p.evaluate(()=>window.__testExports.length);
   await p.locator('#shareDl').click();
   await p.waitForFunction(n=>window.__testExports.length>n,count,{timeout:10000});
   const [size,b0,b1]=await p.evaluate(n=>window.__testExports[n],count);assert(size>2000&&b0===255&&b1===216);
   await p.locator('#shareClose').click();exports++;
  }
  for(let n=0;n<rounds;n++){
   await horizontal(x,mid+(n%5)*18,w,.98);
   maxDrips=Math.max(maxDrips,await p.evaluate(()=>window.__rlD().drips));
   if(n%3===2){
    await p.evaluate(()=>document.querySelector('[data-tool=buff]').click());
    await horizontal(x,mid+18,w,.64);
    await p.evaluate(()=>document.querySelector('[data-tool=draw]').click());
   }
   if(n%4===3)await exportJpeg();
  }
  if(!exports)await exportJpeg();
  assert(maxDrips>0,key+' failed to generate wet runs');
  // Save and reload after the final stroke has dried, keeping both viewport and surface fixed.
  await p.evaluate(()=>document.querySelector('#dryNow').click());
  const readSave=()=>p.evaluate(()=>new Promise(ok=>{
   const o=indexedDB.open('reachlab',1);
   o.onerror=()=>ok(null);
   o.onsuccess=()=>{
    const d=o.result;
    if(!d.objectStoreNames.contains('wall')){d.close();ok(null);return}
    const r=d.transaction('wall').objectStore('wall').get('cur');
    r.onerror=()=>{d.close();ok(null)};
    r.onsuccess=()=>{const z=r.result;ok(z?.layers?.baked&&{surf:z.surf,w:z.W,h:z.H,dpr:z.dpr,png:z.layers.baked.size});d.close()}
   };
  }));
  let saved=null;
  for(let n=0;n<72&&!saved;n++){await p.waitForTimeout(250);saved=await readSave()}
  assert(saved?.png>0,key+' did not write a wall snapshot: '+JSON.stringify(await p.evaluate(()=>window.__rlD())));
  await p.reload();await onboarding();await p.waitForTimeout(1200);
  // Restored image should have dark ink. A live export must also work after reload.
  const range=await p.locator('#cv').evaluate(canvas=>{
   const r=canvas.getContext('2d').getImageData(Math.floor(canvas.width*.2),Math.floor(canvas.height*.43),Math.floor(canvas.width*.52),Math.floor(canvas.height*.15)).data;
   let dark=0;for(let i=0;i<r.length;i+=4)if(r[i]+r[i+1]+r[i+2]<330)dark++;
   return dark;
  });
  assert(range>20,key+' did not restore visible ink: '+JSON.stringify({saved,range,wall:await p.locator('#sName').getAttribute('aria-label'),errors}));await exportJpeg();
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({profile:key,strokes:rounds,buffs:Math.floor(rounds/3),exports,maxDrips,restoredDarkPixels:range,elapsedMs:Date.now()-t}));
  await c.close();
 }
}finally{if(browser)await browser.close();server.close()}
