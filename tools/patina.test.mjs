import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const r=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8'),py=r('tools/walls/patina.py'),wild=r('src/js/30c-wild.js');
test('old stains only on walls where nothing green grows',()=>{const ids=py.match(/argv\[1:\] or \[([^\]]+)\]/)[1].split(',').map(s=>s.trim().replace(/'/g,''));assert.equal(ids.length,6);const W=wild.slice(wild.indexOf('const WILD753={'),wild.indexOf('function wildGrow753'));for(const id of ids){assert(!new RegExp('\\b'+id+':\\{').test(W),id);assert(py.includes('def '+id+'()'),id)}});
test('the stains are colour in the picture, never shape in the light map, and can be made again from the clean picture',()=>{assert(!/imwrite\([^)]*-map/.test(py));assert.match(py,/BEFORE='[0-9a-f]{7}'/);assert(py.includes("'show',f'{BEFORE}:docs/pieces/{f}'"))});
test('the strip round the flickering light stays clean: it has a second picture',()=>{const t=py.slice(py.indexOf('def tunnel()'),py.indexOf('def culvert()'));for(const m of t.matchAll(/w\.(?:poster|rust|water|runs|pigeon)\((\d+),(\d+)/g)){const x=+m[1];assert(x<320||x>=790,m[0])}});
