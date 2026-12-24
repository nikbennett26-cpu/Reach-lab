// Draw through actual touchscreen input. The local test server logs contact
// without writing test hooks to the phone or tablet deliverables.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {chromium,devices} from 'playwright';

const anchor='stroke.cs={x,y,hw,ht,rr,c,n,lift,sx:q?.sx,sy:q?.sy};';
const instrument=anchor+'if(Array.isArray(window.__test206))window.__test206.push({x,y,lift,k:q?.k||0,sx:q?.sx,sy:q?.sy});';
const tailMark='\n}\n</script>\n<script>/* inside the Android app';
const hooks=`
window.__test206Meta=()=>({flag:recList().at(-1)?.chiselCorner206,active:playOn,
 unknown:cleanSeq([{tool:'draw',chiselCorner206:'1',pts:[[.2,.3,0]]}])[0]?.chiselCorner206,
 numeric:cleanSeq([{tool:'draw',chiselCorner206:1,pts:[[.2,.3,0]]}])[0]?.chiselCorner206});
window.__test206Stop=()=>stopPlayback(false);
window.__test206Replay=legacy=>{
 const s={...recList().at(-1)};
 if(legacy)delete s.chiselCorner206;
 window.__test206=[];runPlaybackSeq([s],null)
};
`;
const pages=Object.fromEntries(['index.html','ipad.html'].map(name=>{
 const html=readFileSync(name,'utf8');
 assert.equal(html.split(anchor).length,2);assert.equal(html.split(tailMark).length,2);
 return [name,html.replace(anchor,instrument).replace(tailMark,hooks+tailMark)];
}));
const server=createServer((req,res)=>{
 const html=pages[new URL(req.url,'http://localhost').pathname.slice(1)];
 return html?res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(html):res.writeHead(404).end();
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
let b;
try{
 b=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME,args:['--no-sandbox']}:undefined);
 for(const [file,device,pen] of [['index.html','Pixel 7','eptchisel8'],['ipad.html','iPad (gen 7) landscape','eptchisel15']]){
  const c=await b.newContext({...devices[device],deviceScaleFactor:1});
  await c.addInitScript(()=>{for(const k of ['rlGuide','mtbCoach','rlGetApp'])localStorage.setItem(k,'1')});
  const p=await c.newPage(),cdp=await c.newCDPSession(p),errs=[];
  p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://127.0.0.1:'+server.address().port+'/'+file+'?app=android');
  await p.waitForFunction(()=>typeof window.__rlSel==='function');
  for(let i=0;i<4;i++){await p.evaluate(()=>{for(const b of document.querySelectorAll('button'))if(/^(start writing|go tagging|got it|not now|done|skip guide)$/i.test(b.textContent.trim())&&b.offsetParent)b.click()});await p.waitForTimeout(160)}
  await p.evaluate(pen=>{
   window.__test206=[];window.__rlSel(pen,'wplastic');const P=window.__rlP();
   P.fillPen(P.pen,{id:'t',ink:'alcohol',colors:['#202a70'],label:'T',props:null},false);
   Object.assign(P.pen,{life:1,mix:1,flow:1,capped:false,fray:0,round:0,mush:0,tipDry:0});
   const a=document.querySelector('#angle');a.value=25;a.dispatchEvent(new Event('input',{bubbles:true}));
   document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));
  },pen);
  const send=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,force:.5,id:31}]});
  await send('touchStart',84,205);
  for(let x=90;x<=228;x+=6){await send('touchMove',x,205);await p.waitForTimeout(9)}
  for(let y=211;y<=535;y+=6){await send('touchMove',228,y);await p.waitForTimeout(9)}
  await send('touchEnd',228,535);
  await p.waitForTimeout(700);
  const q=await p.evaluate(()=>window.__test206);
  const near=q.filter(p=>p.x>215&&p.y<275),tail=q.filter(p=>p.y>400);
  assert(q.length>50&&near.length>3&&tail.length>10,JSON.stringify({file,count:q.length,near:near.length,tail:tail.length}));
  assert(q.filter(p=>p.x<194).every(p=>p.lift===0),'straight stroke lifted');
  const peak=Math.max(...near.map(p=>p.lift)),tailPeak=Math.max(...tail.map(p=>p.lift));
  assert(peak>.12&&peak<=1.45&&tailPeak===0,JSON.stringify({file,peak,tailPeak}));
  const meta=await p.evaluate(()=>window.__test206Meta());
  assert.equal(meta.flag,1);assert.equal(meta.unknown,0);assert.equal(meta.numeric,1);
  for(const legacy of [false,true]){
   await p.evaluate(legacy=>window.__test206Replay(legacy),legacy);
   await p.waitForFunction(()=>window.__test206.length>50&&window.__test206.some(p=>p.y>465),undefined,{timeout:15_000});
   const reproduced=await p.evaluate(()=>Math.max(...window.__test206.map(p=>p.lift)));
   if(legacy)assert.equal(reproduced,0);else assert(reproduced>.12&&reproduced<=1.45,String(reproduced));
   await p.evaluate(()=>window.__test206Stop());
   console.log(file,legacy?'legacy replay remains unchanged':'new replay retains corner lift',reproduced.toFixed(2),'CSS px');
  }
  assert.deepEqual(errs,[]);
  console.log(file, 'touch corner peak/recovered',peak.toFixed(2),tailPeak,'CSS px from',q.length,'stamps');
  await c.close();
 }
}finally{if(b)await b.close();server.close()}
