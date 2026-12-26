import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync,statSync} from 'node:fs';
const s=readFileSync('docs/pieces/index.html','utf8');
test('the concrete walls use the measured surface, and only those',()=>{
 const w=s.slice(s.indexOf('const WALLS={'));const line=w.slice(0,w.indexOf('\n'));
 assert.match(line,/beck:\{[^}]*scan:1/);assert.match(line,/tracks:\{scan:\.42/);assert.equal(line.match(/scan:/g).length,2);
});
test('without the scan a wall falls back to the old pits',()=>{
 assert.ok(s.includes('Sz.x>0.?sf.r*1.87:.12+1.750*smoothstep('));assert.ok(s.includes('.catch(()=>{scanAsk=null})'));
});
test('the picture stays small and is kept on the device',()=>{
 assert.ok(statSync('docs/pieces/scan-concrete.webp').size<1.1e6);assert.ok(readFileSync('docs/pieces/sw.js','utf8').includes('scan-concrete.webp'));
});
