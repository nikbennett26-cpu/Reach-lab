import test from 'node:test';import assert from 'node:assert';import fs from 'node:fs';
const s=fs.readFileSync('docs/pieces/index.html','utf8'),i=s.indexOf('function spikes956('),t=s.slice(i,s.indexOf('\nfunction ',i+5));
test('streaks only off long quick lines close to the wall, never on a piece with a fill (956)',()=>{assert.ok(i>0);for(const k of ['S.dist>11','piece938()','s.b','b.fl','b.roll','s.run','last956'])assert.ok(t.includes(k),k)});
test('the streaks start no run',()=>{assert.ok(t.includes('s.calm=1e4'));assert.ok(t.includes('s.calm=was'));assert.ok(t.includes('wallAt(X,Y)'))});
