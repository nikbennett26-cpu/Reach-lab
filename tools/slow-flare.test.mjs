import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const src=fs.readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
test('flares open at a hand speed that can be steered (814)',()=>{const m=src.match(/const FO=([\d.]+),FW=([\d.]+);/);const per=1/(119*412**.35),o=px=>{const a=Math.min(1,Math.max(0,(px*per-m[1])/m[2]));return a*a*(3-2*a)};
 assert.equal(o(120),0,'a slow hand stays thin');assert.ok(o(250)<.25,'careful writing stays close to thin');assert.ok(o(400)>.5,'an easy sweep opens it');assert.ok(o(560)>.98,'and it is fully open well before a rush')});
