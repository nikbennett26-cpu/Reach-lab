import test from 'node:test';import assert from 'node:assert';import fs from 'node:fs';
const s=fs.readFileSync('docs/pieces/index.html','utf8');
test('a lifted flare ends in a scoop, every time (955)',()=>{const m=s.match(/function scoop954\(s\)\{[^}]*\}/);assert.ok(m);const f=new Function('luck852',m[0]+';return scoop954')((q)=>q.u);assert.ok(f({u:.3}));assert.ok(f({u:.9}),'every lift, since 955');assert.ok(!f({u:.3,hb:1}),'a stop keeps its whole ring');assert.ok(!f({u:.3,zf:.5}),'not in a fill')});
test('only bloom turns the scoop on: at a corner it stuck out of the letter',()=>{assert.equal(s.split('s.sc954=scoop954(s)').length,2);assert.ok(s.includes('s.sc954=false}'));assert.ok(!/blast\([^)]*\)\{[^}]*scoop954/.test(s))});
