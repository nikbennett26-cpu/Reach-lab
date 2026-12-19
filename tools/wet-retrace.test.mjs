import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../src/js/15b-stroke-wet-look.js',import.meta.url),'utf8');
const range=s.slice(s.indexOf('function retraceSites220'),s.indexOf('function primeRetrace220'));
const fn=vm.runInNewContext(range+'\n;retraceSites220');
const stroke=(x0,y0,x1,y1)=>Array.from({length:25},(_,i)=>[x0+i*(x1-x0)/24,y0+i*(y1-y0)/24]).flat();
const wet=(x,y)=>x>10&&x<136&&Math.abs(y-60)<9?{sid:15,w:.79}:null;
test('a same-line contact span is found in either direction',()=>{
 for(const p of [stroke(18,61,126,61),stroke(126,61,18,61)]){
  const q=fn(p,9,wet);assert.equal(q.length,1);assert(q[0].pts.length<=21&&q[0].pts.length>6);
  assert(q[0].pts.every(([x,y])=>wet(x,y)&&y===61));
 }
});
test('a crossing, dry surface and skim along the outer edge leave no retrace track',()=>{
 assert.equal(fn(stroke(65,30,65,90),9,wet).length,0);
 assert.equal(fn(stroke(18,67,126,67),9,wet).length,0);
 assert.equal(fn(stroke(18,61,126,61),9,()=>null).length,0);
});
