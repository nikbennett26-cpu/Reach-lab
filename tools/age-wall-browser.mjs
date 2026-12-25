// Fixed pigment samples make the two actual responsive layouts comparable.
// Only the test server inserts probes; the real Age wall & tag input is used.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,devices} from 'playwright';
const marker='\n}\n</script>\n<script>/* inside the Android app';
const probe=`
window.ageUI216={
 start(){
  window.__rlSel('eptm05','reddoor');resetBoard();
  const col='#f3e8cb';fillPen(pen,{id:'age-ui-test',kind:'Oil Based Paint',ink:'oil',colors:[col],label:'Cream oil',props:null},true);
  color=col;Object.assign(pen,{sat:.90,mix:1,life:1,flow:1,capped:false,tipDry:0});
 },
 settle(){clearWet();drips.length=0;dirty=true}
};
window.ageQA216=(mode,kind)=>{
 const pigment='#293fbc',t=.29*H;
 const z=v216Pane(cur)[0],l=kind==='glass'&&z?Math.max(z[0]+22,W*.30):W*.26;
 const r=kind==='glass'&&z?Math.min(z[2]-22,W*.76):W*.70;
 const rects=[[l,t,r-l,44,.95],[l,t+72,r-l,9,.56]];
 if(mode==='paint'){
  ageDrop();resetBoard();
  const ii=Object.keys(INK).indexOf(kind==='glass'?'alcohol':'oil')+1;
  for(const [x,y,w,h,body] of rects){
   baked.x.fillStyle=pigment;baked.x.fillRect(x,y,w,h);
   idm.x.save();idm.x.globalAlpha=body;idm.x.fillStyle='#280000';idm.x.fillRect(x,y,w,h);idm.x.restore();
   for(let yy=y;yy<y+h;yy+=3)for(let xx=x;xx<x+w;xx+=3){
     const ci=inkCell(xx,yy);inkG[ci]=ii;colG[ci]=pigment;
   }
  }
  dirty=true;compose();
 }
 const w=baked.c.width,h=baked.c.height,a=baked.x.getImageData(0,0,w,h).data,b=bgPix(0,0,w,h);let hash=2166136261;
 for(let i=0;i<a.length;i++)hash=Math.imul(hash^a[i],16777619);
 const mag=(xx,yy)=>{const i=(Math.round(yy*dpr)*w+Math.round(xx*dpr))*4,aa=a[i+3]/255;
  return aa*Math.hypot(a[i]-b[i],a[i+1]-b[i+1],a[i+2]-b[i+2]);
 };
 const mean=(y0,y1)=>{let n=0,s=0;for(let y=y0;y<y1;y++)for(let x=l+3;x<r-4;x+=2){s+=mag(x,y);n++}return s/n};
 return {hash,core:mean(t+12,t+34),thin:mean(t+74,t+79),last:v120AgeLast,tag:$('#ageV').textContent};
};
`;
const pages=Object.fromEntries(['index.html','ipad.html'].map(name=>{
 const html=readFileSync(name,'utf8');assert.equal(html.split(marker).length,2);
 return [name,html.replace(marker,probe+marker)];
}));
const server=createServer((req,res)=>{const html=pages[req.url.slice(1)];if(!html){res.writeHead(404).end();return}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(html)});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const b=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME,args:['--no-sandbox']}:undefined);
try{
 for(const [file,device] of [['index.html','Pixel 7'],['ipad.html','iPad (gen 7) landscape']]){
  const c=await b.newContext({...devices[device],deviceScaleFactor:1}),p=await c.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await c.addInitScript(()=>{for(const k of ['rlGuide','mtbCoach','rlGetApp'])localStorage.setItem(k,'1')});
  await p.goto('http://127.0.0.1:'+server.address().port+'/'+file);
  for(let n=0;n<4;n++){
   await p.evaluate(()=>{for(const el of document.querySelectorAll('button'))if(/^(start writing|go tagging|got it|not now|done|skip guide)$/i.test(el.textContent.trim())&&el.offsetParent)el.click()});
   await p.waitForTimeout(100);
  }
  for(const [wall,kind] of [['night','paint'],['shop','glass']]){
   await p.evaluate(wall=>window.__rlSel(null,wall),wall);await p.waitForTimeout(260);
   const get=mode=>p.evaluate(([mode,kind])=>window.ageQA216(mode,kind),[mode,kind]);
   const prev=await get('paint');
   if(process.env.AGE_SHOTS)await p.screenshot({path:'/tmp/weather216-'+file+'-'+wall+'-fresh.png'});
   const set=async n=>{
    await p.locator('#ageR').evaluate((e,n)=>{e.value=n;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))},n);
    await p.waitForFunction(n=>window.ageQA216('read','paint').last===n,n);
   };
   await set(46);const middle=await get('read');
   await set(100);const aged=await get('read');
   if(process.env.AGE_SHOTS)await p.screenshot({path:'/tmp/weather216-'+file+'-'+wall+'-aged.png'});
   assert.equal(aged.tag,'5 years');assert.notEqual(aged.hash,middle.hash);assert.notEqual(aged.hash,prev.hash);
   const m=middle.core/prev.core,body=aged.core/prev.core,edge=aged.thin/prev.thin;
   assert(body>.56&&body<m&&m<1.01,JSON.stringify({file,wall,body,m,prev,aged}));
   assert(edge<body-.016,JSON.stringify({file,wall,edge,body}));
   await set(35);await set(100);
   assert.equal((await get('read')).hash,aged.hash,'same age rendered from same source');
   await set(0);const back=await get('read');assert.equal(back.hash,prev.hash,'Fresh must restore exact source');
   assert.equal(back.tag,'fresh');
   console.log(file,wall,{m,body,edge,exactFresh:back.hash===prev.hash});
  }
  if(process.env.AGE_SHOTS){
   await p.evaluate(()=>window.ageUI216.start());await p.waitForTimeout(330);
   const v=await p.locator('#cv').boundingBox(),cdp=await c.newCDPSession(p);
   const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:v.x+x*v.width,y:v.y+y*v.height,force:.67,id:1,radiusX:5,radiusY:5}]});
   for(const points of [[[.23,.43],[.29,.34],[.32,.27],[.39,.42],[.44,.52]],[[.26,.43],[.35,.41],[.43,.39],[.53,.39]],
      [[.50,.49],[.55,.34],[.62,.31],[.67,.43],[.72,.51]],[[.29,.56],[.46,.53],[.64,.52],[.76,.49]]]){
    await touch('touchStart',...points[0]);for(let k=1;k<points.length;k++){
     const [a,b]=points[k-1],[x,y]=points[k];for(let i=1;i<=5;i++)await touch('touchMove',a+(x-a)*i/5,b+(y-b)*i/5)
    }await touch('touchEnd')
   }
   await p.waitForTimeout(950); await p.evaluate(()=>window.ageUI216.settle());
   await p.screenshot({path:'/tmp/weather216-'+file+'-tag-fresh.png'});
   await p.locator('#ageR').evaluate(e=>{e.value=100;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))});
   await p.waitForTimeout(420);
   await p.screenshot({path:'/tmp/weather216-'+file+'-tag-aged.png'});
  }
  assert.deepEqual(errors,[]);
  await c.close();
 }
}finally{await b.close();server.close()}
