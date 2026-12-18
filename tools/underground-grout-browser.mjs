// Run in Chromium against the phone and iPad builds. Instrumentation is injected by the
// local test server only; source/test hooks are never written to a built page.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,devices} from 'playwright';
const mark='\n}\n</script>\n<script>/* inside the Android app';
const check=`
window.__testTile181=(tone)=>{
 const oldMode=gMode;
 gMode='down';
 const X=W*.52,Y=H*.52,j=joint142(X,Y);
 const x=[X,X+12,X-12,X+23].find(z=>Math.abs(joint142(z,j.yj-7).dx)>8)??X,y=j.yj-12;
 const start=baked.x.getImageData(Math.floor(x*dpr),Math.floor(j.yj*dpr),1,1).data;
 let d;
 try{
  drip(x,y,1.15,{ty:'alcpaint',col:tone,r:1.7,force:1,rootVerified:true});
  d=drips[drips.length-1];if(!d)return null;
  Object.assign(d,{x,y,ox:x,oy:y,sy:y,sx:x,ex:x,ey:y,lx:x,ly:y,r:1.7,em:1,_run:1,t0:0,gx:0,gy:1,spd:48,rh:null,thick:false,v126Checked:1,out:2,fq:.03,ph:4.2});
  let result=null;
  for(let i=0;i<180;i++){
   runDrips(.016);
   if(!result&&d.grout181){
    const v=d.grout181;
    const blade=baked.x.getImageData(Math.floor(x*dpr),Math.floor(v.seam*dpr),1,1).data;
    result={wall:cur.id,nearGloss:tileGroutGloss181(d,x,v.seam),glazeGloss:tileGroutGloss181(d,x,v.seam+15),
     narrow:tileGroutNeck181(d,x,v.seam+v.half),recover:tileGroutNeck181(d,x,v.seam+28),
     painted:Math.abs(blade[0]-start[0])+Math.abs(blade[1]-start[1])+Math.abs(blade[2]-start[2]),dye:d.ty,below:false};
   }
   if(result&&d.y>j.yj+5){result.below=true;break}
   if(d.pool142){d.pool142.until=0;d.stl=0} // advance the brief pause on the synthetic test clock
   if(d.dead)break
  }
  return result
 }finally{
  gMode=oldMode;const k=drips.indexOf(d);if(k>=0)drips.splice(k,1)
 }
};
`;
const pages=Object.fromEntries(['index.html','ipad.html'].map(n=>{
 const raw=readFileSync(n,'utf8');assert.equal(raw.split(mark).length,2);return [n,raw.replace(mark,check+mark)]
}));
const server=createServer((req,res)=>{const html=pages[req.url.slice(1)];if(!html){res.writeHead(404).end();return}res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(html)});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const url='http://127.0.0.1:'+server.address().port+'/';let b;
try{
 b=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME,args:['--no-sandbox']}:undefined);
 for(const [file,device] of [['index.html','Pixel 7'],['ipad.html','iPad (gen 7) landscape']]){
  const c=await b.newContext({...devices[device],deviceScaleFactor:1}),p=await c.newPage(),errs=[];
  p.on('pageerror',e=>errs.push(e.message));
  await p.goto(url+file);
  await p.waitForFunction(()=>typeof window.__testTile181==='function');
  for(const tone of ['#141414','#fff9eb']){
   await p.evaluate(()=>{window.__rlSel(null,'wplastic');window.__rlSel(null,'passage')});
   await p.waitForTimeout(250);
   const q=await p.evaluate(col=>window.__testTile181(col),tone);
   assert(q?.wall==='passage'&&q.nearGloss<.2&&q.glazeGloss===1&&q.narrow<.9&&q.recover===1,JSON.stringify(q));
   assert(q.below&&q.painted>8,JSON.stringify(q));
   console.log(file,tone,JSON.stringify(q));
  }
  assert.deepEqual(errs,[]);await c.close();
 }
}finally{if(b)await b.close();server.close()}
