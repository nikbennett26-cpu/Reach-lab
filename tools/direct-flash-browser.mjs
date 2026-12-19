import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,devices} from 'playwright';
const pages=Object.fromEntries(['index.html','ipad.html'].map(n=>{
 const s=readFileSync(n,'utf8');
 // Compare the previous renderer on the same frozen shot; this hook is QA-server-only.
 const old221='window.__oldFlash221',old223='window.__oldFlash223';
 const oldReflection=`// A black film absorbs the diffuse return. Its narrow specular peaks are
// independent of that body colour; a highlight is reflected light, not grey ink.
function flashBlack223(u,v,aspect,ink,gloss,lum,fine,edge,angle,beam){
 const dark=1-sm(clamp((lum-.16)/.23));
 if(dark<.001||ink<.53)return 0;
 const x=(u-.56+.10*Math.sin(angle))*aspect,y=v-.465,r=x*x+y*y*.82;
 const core=Math.max(0,1-r/.0116)**4;
 // Intermittent glints along the light-facing paint relief. They must have a
 // real coverage gradient and sit inside the ink, not trace the full edge.
 const phase=.53*Math.sin(92*u+53*v)+.31*Math.sin(171*u-83*v)+.16*Math.sin(320*u+207*v);
 const patch=sm(clamp((phase-.17)/.54));
 const mask=sm(clamp((ink-.55)/.43));
 const relief=sm(clamp((edge-.055)/.44));
 const spark=mask*gloss*dark*(1.93*core*(.56+.44*fine)+
   2.45*patch*relief*(.35+.65*beam)*(.71+.29*fine));
 return Math.min(1.40,spark);
}
function flashReturn223(u,v,aspect,ink,sheen,lum,delta,fine,edge,angle,beam){
 const strength=sm(clamp((.39-lum)/.23));
 const normal=.86*flashSpec221(u,v,aspect,ink,sheen,lum,delta,fine,angle);
 if(!strength)return normal;
 const black=flashBlack223(u,v,aspect,ink,sheen,lum,fine,edge,angle,beam);
 return normal*(1-strength)+black*strength;
}
`;
 const page=s.replace('function flashBlack224(',oldReflection+'function flashBlack224(')
  .replace('if(flash&&mask){\n  const cached=scene.track222;',`if(flash&&mask&&!${old221}){\n  const cached=scene.track222;`)
  .replace('let ink=0,gloss=0,inner=0;', 'let ink=0,gloss=0,inner=0,edge=0;')
  .replace('     gloss=inkGloss[ii-1]??.36;',`     gloss=inkGloss[ii-1]??.36;
     if(${old223}&&ink>.54&&Math.max(rgb[0],rgb[1],rgb[2])<125){
      const step=Math.max(1,Math.round((scene.p||1)*1.6)),dx0=theta<-.2?step:-step;
      const bx=Math.max(0,Math.min(sw-1,mx+dx0)),by=Math.max(0,my-step);
      const qx=mask[(my*sw+bx)*4+3]/255,qy=mask[(by*sw+mx)*4+3]/255;
      const qd=mask[(by*sw+bx)*4+3]/255;
      edge=Math.max(.88*(ink-qx),.75*(ink-qy),.96*(ink-qd));
     }
  `)
  .replace('flash*flashReturn224(u0,v0,aspect,ink,sheen,lum,delta,fine,inner,theta)',`
   flash*(${old223}?flashReturn223(u0,v0,aspect,ink,sheen,lum,delta,fine,edge,theta,beam):
     ${old221}?.86*flashSpec221(u0,v0,aspect,ink,sheen,lum,delta,fine,theta):flashReturn224(u0,v0,aspect,ink,sheen,lum,delta,fine,inner,theta))`);
 assert.notEqual(s,page);
 return [n,page];
}));
const srv=createServer((req,res)=>{const page=pages[req.url.slice(1)];if(page)res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(page);else res.writeHead(404).end()});
await new Promise(ok=>srv.listen(0,'127.0.0.1',ok));
const host='http://127.0.0.1:'+srv.address().port+'/';
let browser;
try{
 browser=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME,args:['--no-sandbox']}:undefined);
 for(const [file,device,name,surface,ink,hex] of [
  ['index.html','Pixel 7','phone-glass','shop','oil','#faf9f7'],
  ['index.html','Pixel 7','phone-black','gbox','flow','#080808'],
  ['ipad.html','iPad (gen 7) landscape','ipad-glass','shop','oil','#faf9f7'],
  ['ipad.html','iPad (gen 7) landscape','ipad-black','gbox','oil','#080808']
 ]){
  const c=await browser.newContext({...devices[device],deviceScaleFactor:1,acceptDownloads:true});
  const p=await c.newPage(),error=[];p.on('pageerror',e=>error.push(e.message));
  await p.addInitScript(()=>{for(const k of ['rlGuide','mtbCoach','rlGetApp'])localStorage.setItem(k,'1')});
  await p.goto(host+file);
  for(let i=0;i<5;i++){
   await p.evaluate(()=>{for(const b of document.querySelectorAll('button'))if(/^(start writing|got it|not now|done|skip guide)$/i.test(b.textContent.trim())&&b.offsetParent)b.click()});
   await p.waitForTimeout(100);
  }
  await p.locator('#intro').waitFor({state:'hidden',timeout:5000});
  await p.evaluate(({surface,ink,hex})=>{
   window.__rlSel('eptm05',surface);
   const q=window.__rlP();q.fillPen(q.pen,{id:('std-'+ink+'-')+(hex==='#080808'?'black':'white'),kind:'Paint',ink,colors:[hex],label:'Oil-based paint',props:null},false);
   Object.assign(q.pen,{life:1,mix:1,capped:false,sat:hex==='#080808'?.84:.62});
  },{surface,ink,hex});
  await p.waitForTimeout(450);
  const wall=await p.locator('#cv').boundingBox();
  const cdp=await c.newCDPSession(p);
  const touch=async(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:wall.x+x*wall.width,y:wall.y+y*wall.height,force:.78,id:1,radiusX:4,radiusY:4}]});
  for(const path of [
   [[.29,.58],[.28,.34],[.39,.27],[.53,.39],[.57,.465],[.61,.64],[.58,.70],[.43,.68],[.34,.57],[.31,.45]],
   [[.27,.53],[.37,.46],[.49,.465],[.57,.465],[.75,.465],[.79,.54],[.73,.63],[.66,.68]]
  ,[[.22,.31],[.35,.265],[.55,.235],[.73,.27],[.78,.31]],
   [[.70,.41],[.67,.51],[.64,.63],[.41,.7],[.22,.76]],
   [[.26,.80],[.43,.78],[.60,.765],[.76,.78]]
  ]){
   await touch('touchStart',...path[0]);
   for(let i=1;i<path.length;i++)for(let j=1;j<=6;j++){const a=path[i-1],b=path[i];await touch('touchMove',a[0]+(b[0]-a[0])*j/6,a[1]+(b[1]-a[1])*j/6)}
   await touch('touchEnd',0,0);
  }
  await p.locator('#moreBtn').tap();
  await p.locator('summary').filter({hasText:'Save & export'}).tap();
  await p.locator('#photo159').tap();
  const ready=()=>p.waitForFunction(()=>!document.querySelector('#save159').disabled);
  await ready();
  await p.locator('#adjustTab159').tap();
  const set=async(id,n)=>{await p.locator('#'+id+'159').evaluate((el,n)=>{el.value=n;el.dispatchEvent(new Event('input',{bubbles:true}))},n);await ready()};
  const shot=async label=>{
   await ready();
   const data=await p.locator('#shot159').evaluate(c=>c.toDataURL());
   if(process.env.PHOTO_QA)writeFileSync('/tmp/hs224-'+name+'-'+label+'.png',Buffer.from(data.split(',')[1],'base64'));
   return data;
  };
  await p.locator('#mono159').evaluate(b=>b.click());await ready();
  const power=surface==='gbox'?71:100;await set('angle',23);await set('flash',0);const off=await shot('ambient');
  await p.evaluate(black=>{if(black)window.__oldFlash223=true;else window.__oldFlash221=true},surface==='gbox');
  await set('flash',power);const old=await shot('old');
  await p.evaluate(()=>{window.__oldFlash221=window.__oldFlash223=false});
  await set('flash',power);const on=await shot('flash');
  assert.notEqual(on,off);assert.notEqual(on,old);
  const delta=await p.evaluate(async ({old,black})=>{
   const shot=document.querySelector('#shot159'),w=shot.width,h=shot.height,a=shot.getContext('2d').getImageData(0,0,w,h).data;
   const pic=new Image();pic.src=old;await pic.decode();const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.drawImage(pic,0,0);
   const b=x.getImageData(0,0,w,h).data;
   let px=0,max=0,edgeRemoved=0,outerBright=0,peak=0;
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=(y*w+x)*4,d=black?a[i]-b[i]:b[i]-a[i];
    if(d>max)max=d;
    if(black){
     if(d>=18)px++;
     const outside=Math.abs(x/w-.54)>.18||Math.abs(y/h-.47)>.143;
     if(outside&&d<-25)edgeRemoved++;
     if(outside&&d>32)outerBright++;
     if(!outside&&d>9)peak=Math.max(peak,a[i]);
    }else if(d>=8&&b[i]>165)px++;
   }
   return {px,max,edgeRemoved,outerBright,peak};
  },{old,black:surface==='gbox'});
  assert(surface==='gbox'?delta.edgeRemoved>=12&&delta.outerBright<=12&&delta.peak>=127:delta.px>=25&&delta.max>=12,JSON.stringify({name,delta}));
  await set('flash',0);assert.equal(await shot('reset'),off);
  await set('flash',power);assert.equal(await shot('again'),on);
  const [dl]=await Promise.all([p.waitForEvent('download',{timeout:15000}),p.locator('#save159').tap()]);
  const png=readFileSync(await dl.path());
  assert.equal(png.subarray(1,4).toString(),'PNG');
  const same=await p.evaluate(async bytes=>{
   const shot=document.querySelector('#shot159'),g=shot.getContext('2d'),a=g.getImageData(0,0,shot.width,shot.height).data;
   const pic=new Image();pic.src=bytes;await pic.decode();const c=document.createElement('canvas');c.width=shot.width;c.height=shot.height;const x=c.getContext('2d');x.drawImage(pic,0,0,c.width,c.height);
   const b=x.getImageData(0,0,c.width,c.height).data;
   let err=0,maxChroma=0;
   for(let i=0;i<a.length;i+=4){err+=Math.abs(a[i]-b[i]);maxChroma=Math.max(maxChroma,Math.abs(a[i]-a[i+1]),Math.abs(a[i]-a[i+2]))}
   return [err/(a.length/4),maxChroma]
  },'data:image/png;base64,'+png.toString('base64'));
  assert(same[0]<2&&same[1]===0,JSON.stringify({name,same}));
  await set('angle',-23);assert.notEqual(await shot('angled'),on);
  assert.deepEqual(error,[]);
  console.log(name,JSON.stringify({delta,same,bytes:png.length}));
  await c.close();
 }
}finally{await browser?.close();srv.close()}
