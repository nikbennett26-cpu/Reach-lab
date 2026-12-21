import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const src=readFileSync(new URL('../src/js/15n-wet-streak-turn.js',import.meta.url),'utf8');
const {wetTurnSites501:sites,wetTurnOffset501:shift}=runInNewContext(src+';({wetTurnSites501,wetTurnOffset501})');
const read=(x,y)=>Math.abs(x-62)<8&&y>12&&y<104?{sid:1,w:.78}:null;
test('same paint is found on a complete wet crossing, in both directions',()=>{
 for(const [a,b,u] of [[25,100,1],[100,25,-1]]){
  const q=sites([a,60,(a+b)*.5,60,b,60],10,read);
  assert.equal(q.length,1);assert(Math.abs(q[0][0]-62)<2.5);assert.equal(q[0][2],u);assert.equal(q[0][3],0);
 }
});
test('dry, long retrace and incomplete crossings do not drag',()=>{
 assert.equal(sites([25,60,100,60],10,()=>null).length,0);
 assert.equal(sites([62,0,62,120],10,read).length,0);
 assert.equal(sites([60,40,100,40],10,read).length,0);
 assert.equal(sites([25,40,60,40],10,read).length,0);
});
test('displacement follows forward direction and fades through the nib margin',()=>{
 const a=shift(0,0,10,9,.9),b=shift(0,7,10,9,.9);
 assert(a[0]>4&&a[0]<10&&a[1]>.7);assert(b[0]<a[0]);
 assert.equal(shift(0,11,10,9,.9)[0],0);
 assert.equal(shift(40,0,10,9,.9)[0],0);
});
