import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const src=fs.readFileSync(new URL('../src/js/08-drawing.js',import.meta.url),'utf8');
const cut=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
const {now,old}=new Function('const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));'+cut('function pencilPress516','// 0 for a firm press')+';return {now:pencilPress230,old:pencilPress516}')();
test('normal iPad writing force opens the pen without leaning on it',()=>{assert.ok(now(.22)>old(.22)+.15);assert.ok(now(.33)>.72);assert.ok(now(.48)>.85)});
test('a feather touch stays a feather touch',()=>assert.ok(now(.03)<.13));
test('pushing harder always gives more, with no jumps',()=>{let p=0;for(let f=.01;f<=1;f+=.01){const v=now(f);assert.ok(v>p&&v-p<.045,String(f));p=v}});
