import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,devices} from 'playwright';
const token='\n}\n</script>\n<script>/* inside the Android app';
const hook=`
window.__streakProof198=()=>{
 const c=document.createElement('canvas');c.width=1;c.height=1;const x=c.getContext('2d');
 const pixel=(alpha,on,comp)=>{
  x.globalCompositeOperation='copy';x.globalAlpha=1;x.fillStyle='#e7e7e7';x.fillRect(0,0,1,1);
  x.globalCompositeOperation=comp;x.globalAlpha=streakContrast198(alpha,on);
  x.fillStyle='#647487';x.fillRect(0,0,1,1);
  return Array.from(x.getImageData(0,0,1,1).data)
 };
 return {plain:[.26,.47,.73,.87].map(a=>streakContrast198(a,false)),
  gain:[.26,.47,.73,.87].map(a=>streakContrast198(a,true)),
  shade:[pixel(.37,false,'source-atop'),pixel(.37,true,'source-atop')],
  film:[pixel(.32,false,'destination-out'),pixel(.32,true,'destination-out')]};
};`;
const pages=Object.fromEntries(['index.html','ipad.html'].map(n=>{
 const h=readFileSync(n,'utf8');assert.equal(h.split(token).length,2);return [n,h.replace(token,hook+token)]
}));
const srv=createServer((q,s)=>{const p=pages[q.url.slice(1)];if(!p){s.writeHead(404).end();return}s.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(p)});
await new Promise(ok=>srv.listen(0,'127.0.0.1',ok));
let b;
try{
 b=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME,args:['--no-sandbox']}:undefined);
 for(const [file,device] of [['index.html','Pixel 7'],['ipad.html','iPad (gen 7) landscape']]){
  const ctx=await b.newContext(devices[device]),p=await ctx.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto('http://127.0.0.1:'+srv.address().port+'/'+file);
  const r=await p.evaluate(()=>window.__streakProof198());
  r.gain.forEach((v,i)=>assert(Math.abs(v/r.plain[i]-1.10)<1e-10));
  assert(r.shade[1][0]<r.shade[0][0]&&r.shade.every(x=>x[3]===255));
  assert(r.film[1][3]<r.film[0][3]);
  assert.deepEqual(errors,[]);
  console.log(file,'+10% tint and film-removal strength verified');
  await ctx.close();
 }
}finally{if(b)await b.close();srv.close()}
