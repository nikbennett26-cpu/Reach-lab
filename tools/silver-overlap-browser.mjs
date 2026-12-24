import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,devices} from 'playwright';
const token='\n}\n</script>\n<script>/* inside the Android app';
const hook=`
window.__silverSetup516=()=>{
 window.__rlSel('bpm85','night');resetBoard();color='#c0c5ca';applyColInk();Object.assign(pen,{life:.78,mix:1,flow:1,capped:false,tipDry:0,fray:0,round:0,mush:0});
 tilt.x=0;tilt.y=0;
};
const sample516=(ctx,x,y)=>[...ctx.getImageData(Math.floor(x*dpr),Math.floor(y*dpr),1,1).data];
window.__silverRead516=([x,y])=>{
 const read=()=>{compose();return sample516(dctx,x,y)};
 const u=Math.cos(.62),v=Math.sin(.62);
 tilt.x=tilt.tx=((x*u+y*v)/(W*u+H*v)-.5)/.55;tilt.y=tilt.ty=0;shineDirty=true;shT.t=0;
 const pix=read(),m=sample516(metal.x,x,y),b=sample516(baked.x,x,y);
 const old=metalOn;metalOn=false;const clean=read();metalOn=old;
 return {pix,b,clean,sh:pix[1]-clean[1],mask:m[3],c:curCol(),wall:cur.id,tilt:[tilt.x,tilt.y],shine:sample516(gX,x/2,y/2)};
};
`;
const pages=Object.fromEntries(['index.html','ipad.html'].map(n=>{const s=readFileSync((process.env.PEN_COMPARE_DIR||'.')+'/'+n,'utf8'); assert.equal(s.split(token).length,2);return[n,s.replace(token,hook+token)]}));
const srv=createServer((q,r)=>{const page=pages[q.url.split('?')[0].slice(1)];return page?r.writeHead(200,{'Content-Type':'text/html'}).end(page):r.writeHead(404).end()});
await new Promise(ok=>srv.listen(0,'127.0.0.1',ok));
const b=await chromium.launch({executablePath:process.env.CHROME||'/tmp/chromium',args:['--no-sandbox']});
try{for(const [file,device] of [['index.html','Pixel 7'],['ipad.html','iPad (gen 7) landscape']]){
 const c=await b.newContext({...devices[device],deviceScaleFactor:file==='ipad.html'?2:1}),p=await c.newPage(),e=[],d=await c.newCDPSession(p);
 await c.addInitScript(()=>{for(const k of ['rlGuide','mtbCoach','rlGetApp'])localStorage.setItem(k,'1')});
 p.on('pageerror',q=>e.push(q.message));await p.goto('http://127.0.0.1:'+srv.address().port+'/'+file+'?app=android');
 await p.waitForFunction(()=>typeof window.__rlSel==='function');
 for(let i=0;i<4;i++){await p.evaluate(()=>{for(const b of document.querySelectorAll('button'))if(/^(start writing|go tagging|got it|not now|done|skip guide)$/i.test(b.textContent.trim())&&b.offsetParent)b.click()});await p.waitForTimeout(70)}
 const box=await p.locator('#cv').boundingBox();
 const touch=(type,x,y)=>d.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x+box.x,y:y+box.y,force:.52,id:1,radiusX:3,radiusY:3}]});
 const draw=async(x,y,X,Y,steps=15)=>{await touch('touchStart',x,y);for(let j=1;j<=steps;j++)await touch('touchMove',x+(X-x)*j/steps,y+(Y-y)*j/steps);await touch('touchEnd');await p.waitForTimeout(85)};
 await p.evaluate(()=>window.__silverSetup516());
 const X=box.width*.68,Y=box.height*.73;
 await draw(X-29,Y-86,X+29,Y+86,13);
 await p.waitForTimeout(350);
 const once=await p.evaluate(p=>window.__silverRead516(p),[X,Y]);
 await draw(X-90,Y+40,X+77,Y-35,13);
 await p.waitForTimeout(340);
 const twice=await p.evaluate(p=>window.__silverRead516(p),[X,Y]);
 await draw(X-65,Y-59,X+63,Y+58,12);
 await p.waitForTimeout(350);
 const thrice=await p.evaluate(p=>window.__silverRead516(p),[X,Y]);
 await draw(X-79,Y,X+79,Y,14);
 await p.waitForTimeout(350);
 const fourth=await p.evaluate(p=>window.__silverRead516(p),[X,Y]);
 console.log(file,JSON.stringify({once,twice,thrice,fourth}));
 if(!process.env.SILVER_BASE){
  assert(once.wall==='night'&&once.mask>=155&&once.mask<=172);
  assert(twice.mask<=once.mask+2&&thrice.mask<=once.mask+2&&fourth.mask<=once.mask+2);
  assert(once.sh>1&&twice.sh<=once.sh+3&&thrice.sh<=once.sh+3&&fourth.sh<=once.sh+3);
  assert(thrice.pix[1]<=once.pix[1]+6&&twice.pix[1]<=once.pix[1]+6);
 }
 assert.deepEqual(e,[]);await c.close();
}}finally{await b.close();srv.close()}
