import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const s=fs.readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8'),a=s.indexOf('const frames={was:0'),src=s.slice(a,s.indexOf('let slowClock=0;function tick',a));
const make=()=>{const w={hand:false};const f=new Function('w','stroking','performance',`let pinch=null,glide=null,move=null,penDown=false,penAt=0;const pts=new Map();${src};return{framePass,frames}`)(w,()=>w.hand,{now:()=>0});let t=1000;return{w,frames:f.frames,run(sec,gap){let n=0,T=0,i=0;while(T<sec*1000){const g=typeof gap==='function'?gap(i++):gap;t+=g;T+=g;if(f.framePass(t)){n++;f.frames.run=t}}return n/sec}}};
test('a fast screen gets 60 even pictures when no hand is on the wall, and all of them while painting (901)',()=>{
 const m=make();m.run(2,1000/120);assert.ok(Math.abs(m.run(4,1000/120)-60)<2);m.w.hand=true;assert.ok(m.run(6,1000/120)>118)});
test('screens of 60 and 90 are left as they are',()=>{for(const hz of[60,90]){const m=make();assert.ok(m.run(4,1000/hz)>hz-1.5);m.w.hand=true;assert.ok(m.run(6,1000/hz)>hz-1.5)}});
test('a device that cannot keep up 120 while painting settles at 60, and goes back when that is not steadier',()=>{
 let m=make();m.run(3,1000/120);m.w.hand=true;m.run(2.6,i=>i%2?8.3:16.6);assert.ok(m.frames.even>0);assert.ok(Math.abs(m.run(3,1000/120)-60)<2);
 m=make();m.run(3,1000/120);m.w.hand=true;m.run(14,i=>i%2?8.3:16.6);assert.equal(m.frames.even,-1)});
test('the strong chip is not asked for, and water a device does not show is not drawn',()=>{assert.ok(!/powerPreference:'high-performance'/.test(s));assert.match(s,/!\(fxMv===0&&gli\?\.b\)/)});
