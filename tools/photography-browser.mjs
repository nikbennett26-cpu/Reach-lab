import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,devices} from 'playwright';
const pages=Object.fromEntries(['index.html','ipad.html'].map(n=>[n,readFileSync(n)]));
const srv=createServer((req,res)=>{const page=pages[req.url.slice(1)];if(page)res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(page);else res.writeHead(404).end()});
await new Promise(ok=>srv.listen(0,'127.0.0.1',ok));
const host='http://127.0.0.1:'+srv.address().port+'/';
let browser;
try{
 browser=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME,args:['--no-sandbox']}:undefined);
 for(const [file,device,name,viewport] of [
  ['index.html','Pixel 7','phone',{width:412,height:692}],
  ['index.html','Pixel 7','short',{width:360,height:570}],
  ['ipad.html','iPad (gen 7) landscape','ipad',null]
 ]){
  const c=await browser.newContext({...devices[device],deviceScaleFactor:1,...(viewport?{viewport}:{}),acceptDownloads:true});
  const p=await c.newPage(),error=[];p.on('pageerror',e=>error.push(e.message));
  await c.addInitScript(()=>{for(const k of ['rlGuide','mtbCoach','rlGetApp'])localStorage.setItem(k,'1')});
  await p.goto(host+file);
  for(let i=0;i<5;i++){
   await p.evaluate(()=>{for(const b of document.querySelectorAll('button'))if(/^(start writing|go tagging|got it|not now|done|skip guide)$/i.test(b.textContent.trim())&&b.offsetParent)b.click()});
   await p.waitForTimeout(100);
  }
  await p.locator('#intro').waitFor({state:'hidden',timeout:5000});
  await p.evaluate(()=>{
   window.__rlSel?.('eptm05','reddoor');
   const q=window.__rlP();q.fillPen(q.pen,{id:'std-oil-white',kind:'Paint',ink:'oil',colors:['#f8f6f2'],label:'White oil-based paint',props:null},false);
   Object.assign(q.pen,{life:1,mix:1,capped:false,sat:.85});
  });
  await p.waitForTimeout(250);
  const wall=await p.locator('#cv').boundingBox();
  assert(wall);
  const cdp=await c.newCDPSession(p);
  const touch=async(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:wall.x+x*wall.width,y:wall.y+y*wall.height,force:.78,id:1,radiusX:4,radiusY:4}]});
  await touch('touchStart',.38,.35);
  for(let i=1;i<=12;i++)await touch('touchMove',.38+i*.018,.35+Math.sin(i*.64)*.065);
  await touch('touchEnd',0,0);
  await p.locator('#moreBtn').tap();
  await p.locator('summary').filter({hasText:'Save & export'}).tap();
  await p.locator('#photo159').tap();
  await p.waitForFunction(()=>!document.querySelector('#save159').disabled);
  const box=()=>p.evaluate(()=>{
   const c=document.querySelector('#shot159'),r=c.getBoundingClientRect(),b=document.querySelector('#save159').getBoundingClientRect(),v=visualViewport,at=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);
   return {w:v.width,h:v.height,stage:r.height,image:c.height*Math.min(r.height/c.height,r.width/c.width),save:b.y+b.height,tap:at?.id,head:document.querySelector('#head159').getBoundingClientRect().height};
  });
  const a=await box();assert(a.tap==='save159'&&a.save<=a.h&&a.stage>a.h*(name==='short'?.45:.54)&&a.head<=64,JSON.stringify({name,a}));
  await p.locator('#mono159').tap();
  assert.equal(await p.locator('#mono159').getAttribute('aria-pressed'),'true');
  await p.locator('#colour159').tap();
  assert.equal(await p.locator('#mono159').getAttribute('aria-pressed'),'false');
  if(process.env.PHOTO_QA&&name!=='short')await p.screenshot({path:'/tmp/photography-'+name+'-looks.png'});
  assert.equal(await p.locator('#look159').count(),0);
  assert.equal(await p.locator('#adjustPanel159').isVisible(),true);
  for(const [selector,value] of [['#angle159',-23],['#flash159',62],['#sharp159',62],['#real159',60],['#grain159',0]])
   await p.locator(selector).evaluate((el,n)=>{el.value=n;el.dispatchEvent(new Event('input',{bubbles:true}))},value);
  assert.equal(await p.locator('#degree159').textContent(),'-23°');
  const sc=await p.locator('#deskScroll159').evaluate(e=>{
   const range=e.scrollHeight-e.clientHeight;e.scrollTop=253;
   return {range,scrolled:e.scrollTop};
  });
  const b=await box();
  if(name!=='ipad')assert(sc.range>0&&sc.scrolled>0,JSON.stringify({name,sc}));
  assert(b.tap==='save159'&&b.save<=b.h,JSON.stringify({name,b}));
  await p.locator('#deskScroll159').evaluate(e=>{e.scrollTop=0});
  await p.waitForFunction(()=>!document.querySelector('#save159').disabled);
  if(process.env.PHOTO_QA&&name!=='short')await p.screenshot({path:'/tmp/photography-'+name+'-adjust.png'});
  await p.locator('#shot159').tap();
  await p.locator('#desk159').waitFor({state:'hidden',timeout:4500});
  const clean=await box();assert(clean.stage>b.stage||clean.image>b.image,JSON.stringify({name,b,clean}));
  assert(clean.tap==='save159'&&clean.save<=clean.h);
  await p.locator('#time159').tap();
  assert.equal(await p.locator('#years159').isVisible(),true);
  await p.evaluate(()=>{const e=document.querySelector('#ageR159');e.value=3;e.dispatchEvent(new Event('input',{bubbles:true}))});await p.waitForFunction(()=>!document.querySelector('#save159').disabled);
  await p.waitForFunction(()=>!document.querySelector('#save159').disabled);
  assert.equal(await p.locator('#ageO159').textContent(),'1 month');
  await p.locator('#lens159').tap();
  assert.equal(await p.locator('#adjustPanel159').isVisible(),true);
  await p.locator('#reset159').tap();assert.equal(await p.locator('#degree159').textContent(),'0°');
  assert.equal(await p.locator('#ageO159').textContent(),'Now');
  assert.equal(await p.locator('#real159').inputValue(),'60');
  await p.locator('#size159').tap();
  assert.equal(await p.locator('#size159').getAttribute('aria-pressed'),'true');
  const dimensions=(await p.locator('#message159').innerText()).match(/(\d+) × (\d+)/)?.slice(1).map(Number);
  assert(dimensions?.[0]>wall.width);
  const [dl]=await Promise.all([p.waitForEvent('download',{timeout:15000}),p.locator('#save159').tap()]);
  assert(dl.suggestedFilename().endsWith('.png'));
  const png=readFileSync(await dl.path());
  assert.equal(png.subarray(1,4).toString(),'PNG');assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],dimensions);
  await p.locator('#exit159').focus();await p.keyboard.press('Shift+Tab');
  assert.equal(await p.evaluate(()=>document.activeElement?.id),'save159');
  await p.keyboard.press('Escape');
  assert.equal(await p.locator('#studio159').isHidden(),true);
  assert.deepEqual(error,[]);
  console.log(name,JSON.stringify({looks:a,adjust:b,clean,sc,dimensions,bytes:png.length}));
  await c.close();
 }
}finally{await browser?.close();srv.close()}
