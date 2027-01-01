import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync,statSync} from 'node:fs';
const s=readFileSync('docs/pieces/index.html','utf8');
test('these walls use a measured surface, and only those',()=>{
 const w=s.slice(s.indexOf('const WALLS={'));const line=w.slice(0,w.indexOf('\n'));
 assert.match(line,/beck:\{[^}]*scan:\['concrete',1\]/);assert.match(line,/tracks:\{scan:\['plaster',/);assert.match(line,/gate:\{scan:\['metal',/);assert.match(line,/tunnel:\{hide:1.{0,120}?scan:\['tiles',/);assert.match(line,/water:\{[^}]*scan:\['cast',/);assert.match(line,/shutter:\{[^}]*scan:\['shutter',/);assert.match(line,/warehouse:\{[^}]*scan:\['block',/);assert.match(line,/culvert:\{glow:4,scan:\['board',/);assert.match(line,/carpark:\{hide:1.{0,110}?scan:\['stone',/);assert.match(line,/hopper:\{[^}]*scan:\['rust',/);assert.match(line,/under:\{glow:4,scan:\['concrete',/);assert.equal(line.match(/scan:/g).length,14);assert.match(line,/brick:\{glow:4,scan:\['brick',/);
});
test('without the scan a wall falls back to the old pits',()=>{
 assert.ok(s.includes('sc1?sf.r*1.87:.12+1.750*smoothstep(')&&s.includes('bool sc1=Sz.x>0.&&!gls&&(Rs<.5||isDoor(inDoor(w)));'));assert.ok(s.includes('.catch(()=>{delete scanAsk[n]})'));
});
test('the pictures stay small and are kept on the device',()=>{for(const n of['concrete','metal','rust','tiles','cast','stone','plaster','shutter','block','board','brick']){
 assert.ok(statSync(`docs/pieces/scan-${n}.webp`).size<1.1e6);assert.ok(readFileSync('docs/pieces/sw.js','utf8').includes(`scan-${n}.webp`));}
});
