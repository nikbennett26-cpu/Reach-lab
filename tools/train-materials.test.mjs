import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const s=fs.readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
test('glass, rubber and steel on the trains each take paint their own way (894)',()=>{
 assert.ok(s.indexOf('float lamp0=0.,rub=0.')<s.indexOf('vec4 gloss(vec4 t)'),'gloss() needs them declared above it');
 assert.match(s,/skin\*=\(1\.-\.88\*lamp0\)/);assert.match(s,/if\(rub>0\.\)\{a\*=/);assert.match(s,/\*\(1\+\.5\*paneAt\(k\)\)/)});
test('glass only changes how long paint shines, never when a drip starts',()=>{
 const uses=[...s.matchAll(/paneAt\(/g)].length;assert.equal(uses,2,'once made, once used, in shineUp');
 const a=s.indexOf('function shineUp()'),b=s.indexOf('\n',s.indexOf('shineAny=any;shineAt=now',a));assert.ok(s.lastIndexOf('paneAt(k)')>a&&s.lastIndexOf('paneAt(k)')<b)});
