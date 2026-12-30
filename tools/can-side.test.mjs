// 859: the side of a ridge that faces the can catches more
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const s=fs.readFileSync('docs/pieces/index.html','utf8');
test('it can be left out by a device that refuses it, and Fill, rollers and rubbing out skip it',()=>{const i=s.indexOf('/* where the can is (859)');assert.ok(i>0);assert.ok(s.slice(i-12,i).includes('#if CUT<1'));assert.match(s,/surfMap&&st&&!st\.er&&!st\.auto&&!st\.b\?\.roll\?Array\.isArray\(st\.lean\)/)});
test('walls differ: slats most, flush strips hardly',()=>{const t=new Function('return '+s.match(/SIDED=(\{[^}]*\})/)[1])();assert.ok(t.shutter>t.brick&&t.brick>t.panel&&t.panel<.2)});
test('runs know nothing of it',()=>assert.doesNotMatch(s.slice(s.indexOf('const drips=[]'),s.indexOf('/* ---------- loop ---------- */')),/SIDED/));
