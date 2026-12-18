import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
const code=readFileSync(new URL('../src/js/13-buff-rag.js',import.meta.url),'utf8');
const body=code.slice(code.indexOf('function ghostLift202'),code.indexOf('function buffAt'));
const ghostLift=vm.runInNewContext(body+';ghostLift202',{clamp:(v,a=0,b=1)=>Math.max(a,Math.min(v,b))});
test('multiple passes lift progressively without making hard dyes as easy to erase as paint',()=>{
 const paint={hold:.08,bite:.02},dye={hold:.74,bite:.30};
 for(const material of [paint,dye]){
  const levels=[1,2,3,4,5,8,12].map(pass=>ghostLift(pass,material,true,1));
  assert(levels.every((v,i)=>!i||v>=levels[i-1]));
  assert(levels[0]<.04&&levels[4]>levels[0]*3);
 }
 assert(ghostLift(6,paint,true,1)>ghostLift(6,dye,true,1));
});
