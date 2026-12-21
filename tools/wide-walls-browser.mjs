import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,devices} from 'playwright';
const mark='\n}\n</script>\n<script>/* inside the Android app';
const endpoints={};
for(const file of ['ipad.html','index.html']){
 const raw=readFileSync(file,'utf8');assert.equal(raw.split(mark).length,2);
 endpoints['/'+file]=raw.replace(mark,`
 window.__wall502=(id)=>{
  const b=bands[0];if(b.s.id!==id)return;
  const im=phFor(id);if(!im)return;
  const wide=typeof ipadWalls502!=='undefined'&&ipadWalls502[id];
  const q=photoRect(id,im,b.w,b.h),k=q.h/im.height;
  if(id==='night'){
   const Y=b.y+q.y, X=b.x+q.x;
   return {wide:wide?.width||0,W,H,q,
    rails:[.08,.25,.50,.75,.92].map(f=>coverHit(W*f,Y+q.h*.945)),
    faces:[.08,.25,.50,.75,.92].map(f=>coverHit(W*f,Y+q.h*.60)),
    sign: notice230(X+q.w*.85,Y+q.h*.11),signPaintable:!coverHit(X+q.w*.85,Y+q.h*.11)};
  }
  joint142(W*.5,b.y+q.y+q.h*.45);
  const matches=grid142.xs.slice(2,10).map((x,i)=>{
   const y=b.y+q.y+(beds142[i+1]+beds142[i+2])/2*k;
   const candidates=x.filter(z=>z>4&&z<W-4);
   return {gaps:candidates.slice(1).map((z,j)=>(z-candidates[j])/k),
     contact:candidates.every(z=>Math.abs(joint142(z,y).dx)<.0001)};
  });
  const edges=grid142.xs.map((xs)=>{
   const inner=xs.filter(z=>z>1&&z<W-1);
   return [inner[0],W-inner.at(-1)];
  });
  return {wide:wide?.width||0,q,matches,edges,W}
 };
 window.__wallPNG502=()=>bg.c.toDataURL('image/png');
 `+mark);
}
const server=createServer((req,res)=>{if(!endpoints[req.url])return res.writeHead(404).end();res.writeHead(200,{'Content-Type':'text/html'});res.end(endpoints[req.url])});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
let b;
try{
 b=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME,args:['--no-sandbox']}:undefined);
 for(const [file,name,fit] of [['ipad.html','iPad (gen 7) landscape'],['ipad.html','iPad (gen 7) landscape',{width:1194,height:834}],['ipad.html','iPad (gen 7) landscape',{width:1366,height:1024}],['index.html','Pixel 7']]){
  const c=await b.newContext({...devices[name],...(fit?{viewport:fit,screen:fit}:{}),deviceScaleFactor:1});const p=await c.newPage(),errs=[];
  p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://127.0.0.1:'+server.address().port+'/'+file);
  await p.waitForFunction(()=>typeof window.__wall502==='function');
  for(const id of ['night','passage']){
   await p.evaluate(v=>window.__rlSel(null,v),id);
   const isIPad=file==='ipad.html';
   await p.waitForFunction(([v,wide])=>{const q=window.__wall502(v);return q&&(!wide||q.wide)},[id,isIPad]);
   const q=await p.evaluate(v=>window.__wall502(v),id);
   assert.equal(!!q.wide,isIPad);
   if(id==='night'){
    assert(q.sign&&q.signPaintable,JSON.stringify(q));
    assert(q.faces.every(v=>!v),JSON.stringify(q));
    assert(q.rails.every(Boolean),JSON.stringify(q));
   }else{
    assert(q.matches.every(({gaps,contact})=>contact&&gaps.every(v=>v>=282&&v<=290)),JSON.stringify(q));
    if(isIPad){
     const min=Math.min(...q.edges.flat()),halfTile=(q.W/q.q.tileModules)/2;
     assert(min>=halfTile-1.1,JSON.stringify(q));
     console.log('Smallest visible edge piece:',Math.round(min),'px (at least half a tile)');
    }
   }
   if(process.env.SWALLS_OUT){
    const {writeFileSync}=await import('node:fs');
    const png=await p.evaluate(()=>window.__wallPNG502());
    writeFileSync(process.env.SWALLS_OUT+'/'+(isIPad?(fit?'ipad'+fit.width:'ipad'):'phone')+'-'+id+'.png',Buffer.from(png.split(',')[1],'base64'));
   }
   console.log(file,id,'continuous layout with aligned '+(id==='night'?'rails and sign':'tile grout'));
  }
  assert.deepEqual(errs,[]);await c.close()
 }
}finally{if(b)await b.close();server.close()}
