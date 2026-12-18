import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
const INK={alcohol:{},stain:{},bleed:{},flow:{},oil:{},alcpaint:{},chrome:{}};
const pen={fill:'std-alcohol-navy'};
const hex=c=>c.slice(1).match(/../g).map(v=>parseInt(v,16));
const codes=readFileSync(new URL('../src/js/15i-alcohol-glass.js',import.meta.url),'utf8');
const {alcoholGlassActive192:active,alcoholGlassPal192:pal}=vm.runInNewContext(codes+
 ';({alcoholGlassActive192,alcoholGlassPal192})',{pen,INK,METAL:{'#b9bdc2':'silver'},hex,clamp:(v,a=0,b=1)=>Math.min(b,Math.max(a,v))});
test('standard alcohol colors use the glass film even when sold in a stain or bleed recipe',()=>{
 for(const id of ['std-alcohol-navy','std-alcohol-red','std-alcohol-violet','std-black']){
  pen.fill=id;
  assert(active({id:'shop'},INK.stain,'#1c0ab8'));assert(active({id:'glass'},INK.alcohol,'#af1329'));
  assert(!active({id:'glass',wet:true},INK.alcohol,'#af1329'));assert(!active({id:'plastic'},INK.alcohol,'#af1329'));
  for(const ink of [INK.oil,INK.alcpaint,INK.chrome])assert(!active({id:'glass'},ink,'#af1329'));
 }
 assert(!active({id:'glass'},INK.alcohol,'#b9bdc2'));
 pen._alcoholGlass192=0;assert(!active({id:'glass'},INK.alcohol,'#af1329'));
});
test('glass still transmits the pigment hue and the pooled version absorbs more',()=>{
 for(const raw of ['#1c0ab8','#aa0606','#4f0478','#151618']){
  const rgb=hex(raw),f=pal(raw),filter=hex(f.filter),pool=hex(f.pool);
  assert.equal(filter.indexOf(Math.max(...filter)),rgb.indexOf(Math.max(...rgb)));
  assert(pool.every((c,i)=>c<filter[i]));
 }
});
