import {createServer} from 'node:http';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const root=resolve('docs'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.mp3':'audio/mpeg','.woff2':'font/woff2','.jpg':'image/jpeg','.json':'application/json','.webmanifest':'application/manifest+json'};
const server=createServer((q,r)=>{let path=resolve(root,'.'+new URL(q.url,'http://localhost').pathname);if(path.startsWith(root+'/')&&existsSync(path)&&statSync(path).isDirectory())path=resolve(path,'index.html');if(!path.startsWith(root+'/')||!existsSync(path)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mime[extname(path)]||'application/octet-stream'});let body=readFileSync(path);if(/\/app\/(?:index|ipad)\.html$/.test(path)){const token='\n}\n</script>\n<script>/* inside the Android app';const html=body.toString();assert.equal(html.split(token).length,2);body=html.replace(token,'\nwindow.__gestureTest=()=>({undo:UND.length,redo:RED.length,hide:document.body.classList.contains("fs"),pts:ptrs.size,down,stroke:!!stroke});'+token)}if(/\/pieces\/index\.html$/.test(path)){const token='\n}\n</script>\n</body>';const html=body.toString();assert.ok(html.includes(token));body=html.replace(token,'\nwindow.__gestureTest=()=>({undo:hist.length,redo:redo.length,hide:document.body.classList.contains("clean"),pts:pts.size,down:!!stroking(),view:{...view}});window.__finishGestureStroke=()=>{settle();close()};'+token)}r.end(body)}).listen(0,'127.0.0.1');
await new Promise(r=>server.once('listening',r));
const base='http://127.0.0.1:'+server.address().port;
const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const pause=ms=>new Promise(r=>setTimeout(r,ms));
let page;try{
 for(const [app,w,h] of [['tag',412,850],['tag',1080,810],['pieces',412,850],['pieces',1080,810]].filter(([a])=>!process.env.APP||a===process.env.APP)){
  const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:1,serviceWorkers:'block'});
  await ctx.addInitScript(()=>{for(const k of ['rlGuide','mtbCoach','rlGetApp','rlUndoHint'])localStorage.setItem(k,'1')});
  page=await ctx.newPage();const errs=[];page.on('pageerror',e=>errs.push(e.message));page.on('console',m=>{if(/^FRAME/.test(m.text()))errs.push(m.text())});
  await page.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());await page.goto(base+(app==='tag'?'/app/'+(w>h?'ipad.html':'index.html'):' /pieces/index.html'.trim())+'?from=start',{waitUntil:'domcontentloaded'});
  const cdp=await ctx.newCDPSession(page);
  await pause(1700);
  if(app==='tag'){
   for(let k=0;k<4;k++){await page.evaluate(()=>{for(const b of document.querySelectorAll('button'))if(/^(start writing|go tagging|got it|not now|done|skip guide)$/i.test(b.textContent.trim())&&b.offsetParent)b.click()});await pause(100)}
   await page.waitForFunction(()=>window.__rlSel&&window.__rlP);
   await page.evaluate(()=>{window.__rlSel('eptm05','wplastic');const P=window.__rlP();P.fillPen(P.pen,{id:'t',ink:'alcohol',colors:['#202a70'],label:'T',props:null},false);Object.assign(P.pen,{life:1,mix:1,capped:false,sat:1.2});document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));closeSheets();penSetTo669(false)});
  }else{
   await page.waitForFunction(()=>window.PIECES&&window.PIECES.doc);
   await page.evaluate(()=>{const i=document.querySelector('#introGo');if(i&&i.offsetParent)i.click();const cell=document.querySelector('#cellsM [data-c],#cells [data-c]');if(!document.querySelector('#shop').hidden){cell?.click();document.querySelector('#go').click()}Object.assign(PIECES.S,{drips:false,pen:false,snd:false,room:false,music:false})});
  }
  await pause(500);
  const state=()=>page.evaluate(()=>window.__gestureTest());
  const point=(id,x,y)=>({id,x,y,radiusX:6,radiusY:6,force:.65});
  let touchTime=Date.now()/1000;const send=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints,timestamp:touchTime+=.035});
  const line=async()=>{let x=w*.35,y=h*.40;await send('touchStart',[point(1,x,y)]);for(let i=1;i<=9;i++)await send('touchMove',[point(1,x+i*7,y+i*3)]);await send('touchEnd',[]);await pause(300);if(app==='pieces')await page.evaluate(()=>window.__finishGestureStroke())};
  const chord=async n=>{let a=Array.from({length:n},(_,i)=>point(i+1,w*.32+i*35,h*.55));await send('touchStart',a);await send('touchEnd',[]);await pause(250)};
  await line();const initial=await state(); assert.ok(initial.undo>=1,JSON.stringify({app,w,initial,errs}));assert.ok(!initial.down);
  await chord(2);const undo=await state();assert.equal(undo.undo,initial.undo-1,JSON.stringify({app,w,initial,undo,errs}));assert.equal(undo.redo,initial.redo+1);
  await chord(3);const redo=await state();assert.equal(redo.undo,initial.undo,JSON.stringify({app,w,redo}));assert.equal(redo.redo,initial.redo);
  await chord(4);const hide=await state();assert.equal(hide.hide,true,JSON.stringify({app,w,hide}));assert.equal(hide.undo,initial.undo);assert.equal(hide.pts,0);
  await chord(4);assert.equal((await state()).hide,false);
  if(app==='pieces'){
   const p1=point(1,w*.35,h*.45),p2=point(2,w*.65,h*.45);
   const v=(await state()).view;await send('touchStart',[p1,p2]);await send('touchMove',[point(1,p1.x-25,p1.y),point(2,p2.x+25,p2.y)]);await send('touchMove',[point(1,p1.x-50,p1.y),point(2,p2.x+50,p2.y)]);await send('touchEnd',[]);await pause(150);assert.ok((await state()).view.s>v.s,JSON.stringify({app,w,view:v,after:await state()}))
  }
  assert.deepEqual(errs,[],JSON.stringify({app,w,errs}));console.log(app,w,h,'undo/redo/hide/show',initial.undo,undo.undo,redo.undo,'no errors');await ctx.close();
 }
}finally{await b.close();server.close()}
