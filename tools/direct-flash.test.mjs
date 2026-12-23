import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const s=readFileSync(new URL('../src/js/30-brew-lab-card.js',import.meta.url),'utf8');
const {beam,spec,diffuse}=vm.runInNewContext(s.slice(s.indexOf('let lut230=null;'),s.indexOf('function shade230'))+s.slice(s.indexOf('function flashBeam221'),s.indexOf('function camera159b'))+';({beam:flashBeam221,spec:flashSpec221,diffuse:flashDiffuse221})');
test('flash separates white paint from glass without flattening paint texture',()=>{
 const lit=beam(.51,.45),edge=beam(.07,.88);
 const glass=diffuse(.47,1,lit,true,0,1,1.3,true),paint=diffuse(.89,1,lit,true,1,1,1.3,true);
 assert(paint>.9&&glass<.2);
 assert(paint-diffuse(.76,1,lit,true,1,1,1.3,true)>.03);
 assert(paint-diffuse(.89,1,edge,true,1,1,1.3,true)>.13);
});
test('one flash lights wall and paint alike, by how pale each one is',()=>{
 const wall=diffuse(.5,1,1,false,0,1,1.2,true),paint=diffuse(.5,1,1,false,1,1,1.2,true);
 assert.equal(wall,paint);assert(diffuse(.5,1,1,false,0,.5,1.2,true)>wall,'a wall in shadow is still lit by the lamp');
});
test('black paint has a tight specular return, not diffuse grey filling the stroke',()=>{
 const peak=spec(.57,.465,.52,1,.86,.06,0,.75,0);
 assert(peak>.72);
 assert(spec(.57,.465,.52,0,.86,.06,0,.75,0)===0);
 assert(spec(.57,.465,.52,1,.86,.06,0,.75,0)>spec(.57,.465,.52,1,.86,.06,0,.25,0));
 assert(spec(.57,.66,.52,1,.86,.06,0,.75,0)<peak*.05);
 assert(diffuse(.06,1,1,false,1,1,1.3,true)<.1);
});
// Source extraction in these tests deliberately excludes live canvas/ink.
const {black,tracks}=vm.runInNewContext(s.slice(s.indexOf('function flashBlack224'),s.indexOf('function camera159b'))+';({black:flashBlack224,tracks:flashTracks222})',{clamp:(v)=>Math.max(0,Math.min(1,v)),sm:v=>v*v*(3-2*v)});
test('black flash has one smooth hotspot, an unlit body, and no bright rims',()=>{
 const ret=(u,v,ink=1,inner=1)=>black(u,v,1,ink,.8,.06,1,inner,0);
 assert(ret(.56,.465)>1.1);
 let prev=ret(.56,.465);
 for(let i=1;i<32;i++){
  const z=ret(.56+i*.006,.465);
  assert(z<=prev);prev=z;
 }
 assert.equal(ret(.20,.71),0);
 assert.equal(ret(.56,.465,0,1),0);
 assert(ret(.56,.465,.76,.35)<ret(.56,.465));
 assert.equal(black(.56,.465,1,1,.8,.80,1,1,0),0);
});
test('existing pale nib lanes are distinguished from specks and exposed background',()=>{
 const w=60,h=36,p=new Uint8ClampedArray(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4,v=(y>7&&y<29)?(y===17&&x>8&&x<50?231:(y===23&&x===34?228:247)):28;
  p.fill(v,i,i+4)
 }
 const out=tracks(p,w,h,1);
 assert(out[17*w+22]>=14);
 assert.equal(out[23*w+34],0);
 assert.equal(out[8*w+22],0);
 assert.equal(out[7*w+22],0);
});
const flash=vm.runInNewContext(s.slice(s.indexOf('function flashFilm617'),s.indexOf('let peel225=null;'))+';({film:flashFilm617,glint:wetGlint617})');
test('a flash photo warms the bright parts and leaves a warm charcoal, never green',()=>{
 const hi=flash.film([.9,.9,.9],1),lo=flash.film([.02,.02,.02],1);
 assert(hi[0]>hi[2]+.04);assert(lo[0]>=lo[1]&&lo[1]>lo[2]);assert(lo[1]>.08&&lo[1]<.17);
 const none=flash.film([.4,.5,.6],0);assert(Math.abs(none[0]-.4)+Math.abs(none[1]-.5)+Math.abs(none[2]-.6)<1e-9);
});
test('wet paint glints on the side facing the flash, never on flat paint',()=>{
 assert(flash.glint(.3,0,-.09,0,.4)>flash.glint(.3,0,.09,0,.4)*4);assert.equal(flash.glint(.3,0,0,0,.4),0);
});
test('the flash drops away to dark corners',()=>assert(beam(.02,.02)<beam(.5,.47)*.12));
test('the HD video worker carries the film flash',()=>assert.match(s,/flashFilm617,filmGrain617,wetGlint617,flashDiffuse221/));
