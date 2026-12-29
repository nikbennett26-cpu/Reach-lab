import fs from 'node:fs';import test from 'node:test';import assert from 'node:assert/strict';
const s=fs.readFileSync(process.env.PIECES_INDEX||new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const code=s.slice(s.indexOf('const SPRAY_REF_PX='),s.indexOf('const flow=()=>',s.indexOf('const SPRAY_REF_PX=')));
const fn=PHONE=>new Function('PHONE','cl',code+';return {SPRAY_REF_PX,sprayZoomDose}')(PHONE,(x,a,b)=>Math.min(b,Math.max(a,x)));
const old=v=>Math.min(2.6,Math.max(.3,(.46/v)**.8));
test('matched physical zoom normalizes dose with bounded correction on extreme texture densities',()=>{
 for(const phone of [true,false]){
  const{SPRAY_REF_PX:r,sprayZoomDose:f}=fn(phone);
  for(const cm of [1.5,3,5,10,20]){
   const z=f(cm/r,r,true);
   for(const px of [r*.76,r*.85,r,r*1.1,r*1.3])assert(Math.abs(f(cm/px,px,true)-z)<1e-12);
   for(const px of [4,5.577,7.617,8.29,8.79,11,14]){const oldDose=old(cm/px),q=f(cm/px,px,true);assert(q<=oldDose*1.4+1e-12&&q>=oldDose*.75-1e-12)}
  }
  // Phone observed exact steel panels: same 3 px/cm but old shutter got ~44% more.
  assert(old(.34115)/old(.53789)>1.4);
  const a=f(.34115,3/.34115,true),b=f(.53789,3/.53789,true);if(phone)assert(Math.abs(a-b)<1e-12);else assert(a/b<1.2&&a/b>1);
 }
});
test('Underpass anchor and practice/eraser/custom-flare branch preserve original zoom dose',()=>{
 for(const phone of [true,false]){
  const{SPRAY_REF_PX:r,sprayZoomDose:f}=fn(phone);
  for(const z of [.05,.1,.2,.46,.65,1,2,4]){
   assert.equal(f(z,r,true),old(z));for(const px of [4,8,12])assert.equal(f(z,px,false),old(z));
  }
 }
 assert(s.includes('sprayZoomDose(view.s,PXCM(),!!doc.surf&&!s.er&&!b.fl)'));
 assert(s.includes('f=flow()*b.rate*sprayZoomDose(view.s,PXCM(),!!doc.surf)*(L/n)'));
 assert(s.includes('movingDose(len,dt,s.v,s.cat)'));
});
