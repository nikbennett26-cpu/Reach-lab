import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const s=fs.readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8'),a=s.indexOf('const G=gli,rest=wingRest()'),f=s.slice(a,s.indexOf('G.b.length',a)>0?a+1800:a+1800);
test('water that is off the screen stays off between two pictures (903)',()=>{assert.ok(a>0);assert.match(f,/display=rest\|\|G\.out\?'none':'block'/);
 const o=f.indexOf('G.out=w<2||h<2');assert.ok(o>0);assert.match(f.slice(o,o+90),/display=G\.out\?'none':'block';if\(G\.out\)return/)});
