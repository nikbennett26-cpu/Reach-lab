import test from 'node:test';import assert from 'node:assert';import fs from 'node:fs';
const s=fs.readFileSync('docs/pieces/index.html','utf8'),fn=n=>{const i=s.indexOf(n);assert.ok(i>0,n);return s.slice(i,s.indexOf('\n',i+5))};
test('a join swells only on a tag, close to the wall (957)',()=>{const c=fn('const can957=');for(const k of ['s.b.fl','s.b.roll','s.run','S.dist>15','piece938()','s.tar'])assert.ok(c.includes(k),k)});
test('it uses the stamp of the line itself and brings no wetness',()=>{const l=fn('function lump957(');assert.ok(l.includes('s.calm=1e4')&&l.includes('s.calm=was'));assert.ok(l.includes('buf[j+7]=1'));assert.ok(!l.includes('buf[j+7]=6'))});
test('the list of old lines stays short',()=>{assert.ok(fn('function ends957(').includes('met957.splice'))});
