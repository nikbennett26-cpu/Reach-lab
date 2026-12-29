import fs from 'node:fs';import test from 'node:test';import assert from 'node:assert/strict';
const src=fs.readFileSync(process.env.PIECES_INDEX||new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const start=src.indexOf('function movingDose('),end=src.indexOf('\n}',start)+2;assert(start>=0);
const dose=new Function('mix','cl',src.slice(start,end)+';return movingDose')((a,b,t)=>a+(b-a)*t,(v,a,b)=>Math.min(b,Math.max(a,v)));
const old=(len,v)=>Math.max(len/Math.max(v||1500,40),len/5200);
test('steady passes preserve original cap dose at normal, near-static and fast speeds',()=>{
 for(const v of [40,80,250,600,1200,5200,9000])for(const d of [.006,.018,.05]){
  const n=v*d;assert(Math.abs(dose(n,d,v)-old(n,v))<1e-10)
 }
});
test('local elapsed time corrects dose around fast strokes and slowing at corners',()=>{
 // measured 10ms after a slow stretch (estimate 40ms), then slow return (40ms after 10ms).
 assert(Math.abs(dose(12,.01,300)-.0184)<1e-10);
 assert(Math.abs(dose(12,.04,1200)-.0316)<1e-10);
 assert(Math.abs(dose(12,.01,300)-.01)<Math.abs(old(12,300)-.01)*.29);
 assert(Math.abs(dose(12,.04,1200)-.04)<Math.abs(old(12,1200)-.04)*.29);
});
test('retains bounded dose, zero-time trailing interpolation, catch-up and nonstandard modes',()=>{
 for(const v of [1,40,120,2500,9000])for(const d of [.001,.012,.05,1]){
  const n=12,k=dose(n,d,v);assert(k>=n/5200-1e-10);assert(k<=n/40+1e-10);
  assert.equal(dose(n,d,v,true),old(n,v));assert.equal(dose(n,0,v),old(n,v));
 }
 assert(src.includes('s.er||b.fl?Math.max(len/Math.max(s.v||1500,40),len/5200):movingDose'));
 assert(src.includes('if(b.roll)'));
});
test('all spray-cap distance/pressure responses remain finite and steady deposit is unchanged',()=>{
 const caps=src.slice(src.indexOf('const CAPS=['),src.indexOf('/* rollers sit at the end of the shelf'));
 const brush=src.slice(src.indexOf('function brush('),src.indexOf('const cssLine='));
 const {CAPS,brush:b}=new Function('cl','mix','PXCM',caps+brush+';return {CAPS,brush}')((v,a,z)=>Math.min(z,Math.max(a,v)),(a,b,t)=>a+(b-a)*t,()=>6.4);
 const spray=CAPS.filter(c=>!c.roll);assert.equal(spray.length,13);assert(!spray.some(c=>c.id==='superfat'));
 for(const c of spray)for(const press of [.15,.5,.85,1]){
  const near=b(c,3,press),far=b(c,40,press);assert(far.r>near.r,c.id);
  for(const dist of [3,6,12,20,30,40])for(const v of [40,120,400,1000,2500,5200,9000]){
   const r=b(c,dist,press),n=v*.02;assert(Number.isFinite(r.rate)&&r.rate>0&&r.r>0,c.id);
   const before=r.rate*old(n,v),after=r.rate*dose(n,.02,v);assert(Math.abs(before-after)<1e-8,c.id);
  }
 }
});
