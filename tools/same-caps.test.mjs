import test from 'node:test';import assert from 'node:assert/strict';import{readFileSync}from'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
test('every long wall is 200 cm high like the others, so a cap is the same size on all of them',()=>{const w=s.match(/^const WALLS=.*$/m)[0],L=[...w.matchAll(/(\w+):\{[^{}]*?wide:([\d.]+)[^{}]*?cw:([\d.]+)/g)];assert(L.length>=4);for(const [,k,a,c] of L)assert(Math.abs(c/a-200)<2,`${k} is ${(c/a).toFixed(0)} cm high`)});
test('older long pieces come over to the same scale when they are opened',()=>assert(s.includes('meta.cw/meta.W*meta.H>215)meta.cw=meta.W/meta.H*200')));
