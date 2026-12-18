import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const src=readFileSync(new URL('../src/js/15g-chrome-drag.js',import.meta.url),'utf8');
const pen={squeeze:1,tip:'round',metal:false};
const testAPI=vm.runInNewContext(src+';({chromeDragWeight189,chromeDragEnabled189})',{
 pen,silverFinishActive:()=>false,clamp:n=>Math.max(0,Math.min(n,1))
});
test('chrome fibres are strongest in a fast drag and a lean feed',()=>{
 const w=testAPI.chromeDragWeight189;
 assert(w(2,.98)>w(.3,.98)*3);
 assert(w(2,.5)>w(2,.98));
 assert(w(0,.5)>.03&&w(0,.5)<.11);
 assert(w(9,0)<=1);
});
test('round chrome squeezers only, with a replay compatibility gate',()=>{
 assert(testAPI.chromeDragEnabled189({chrome:1}));
 assert(!testAPI.chromeDragEnabled189({chrome:0}));
 pen._chromeDrag189=0;assert(!testAPI.chromeDragEnabled189({chrome:1}));
 delete pen._chromeDrag189;pen.tip='roller';assert(!testAPI.chromeDragEnabled189({chrome:1}));
});
