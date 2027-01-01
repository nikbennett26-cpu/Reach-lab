// 943: a drip starts inside paint that is really there, and a few start where a line begins or ends. Runs the page's own code.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const h=fs.readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const src=h.slice(h.indexOf('const COV943='),h.indexOf('function edgeMove('));
const make=(stamps,d)=>{const buf=new Float32Array(stamps.length*8);stamps.forEach((s,i)=>buf.set(s,i*8));return new Function('buf','bn','doc','PXCM','st','inkOff','cl','d',src+';covLay943();const ok=hangs943(d);return{ok,d}')(buf,stamps.length,{W:400,H:400},()=>6.4,{b:{}},false,(v,a,b)=>Math.min(b,Math.max(a,v)),d)};
const line=(m,z=-1)=>Array.from({length:30},(_,i)=>[200,60+i*4,12,m,1,0,z,1]);
test('under a solid line it hangs, a little to the side it moves in',()=>{const a=make(line(.3),{x0:200,x:200,E:186});assert(a.ok);assert(a.d.E<190);const b=make(line(.3),{x0:213,x:213,E:150});if(b.ok)assert(b.d.x0<212)});
test('in the air, far below, or off dust there is no drip',()=>{assert(!make(line(.3),{x0:240,x:240,E:150}).ok);assert(!make(line(.3),{x0:200,x:200,E:260}).ok);assert(!make(line(.3).map(s=>[...s.slice(0,7),3]),{x0:200,x:200,E:170}).ok);assert(!make(line(.0005),{x0:200,x:200,E:170}).ok)});
test('tags only: not from far back, not filling, not on a piece with a fill',()=>{const e=h.slice(h.indexOf('function endDrips943('),h.indexOf('const L943='));for(const w of['!S.drips','s.er','s.auto','b.roll','b.fl','s.run','S.dist>20','piece938()'])assert(e.includes(w),w);assert(e.includes('runLim(c,sm)'))});
