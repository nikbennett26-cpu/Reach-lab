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
const gain=vm.runInNewContext(body+';buffGain215',{clamp:(v,a=0,b=1)=>Math.max(a,Math.min(v,b))});
test('surface-dependent removal waits until after the first cloth pass',()=>{
 const ordinary={hold:.12,bite:.03},stubborn={hold:.75,bite:.6};
 assert.equal(gain(1.38,ordinary).glass,0);
 assert(gain(4,ordinary).glass>gain(2,ordinary).glass);
 assert(gain(4,stubborn).glass<gain(4,ordinary).glass*.55);
});
test('the violet stainer keeps its purple ghost through many passes',()=>{
 const stain={hold:.99,bite:.8},dye={hold:.74,bite:.30};
 let left=1,plain=1;for(let pass=1;pass<=12;pass++){left*=1-ghostLift(pass,stain,true,1);plain*=1-ghostLift(pass,dye,true,1)}
 assert(left>.85,'stain left '+left);assert(plain<left*.6);
});
