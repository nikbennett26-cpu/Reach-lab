import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const s=fs.readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8'),i=s.indexOf('float yl=');
test('only the green street light lifts yellow and deep blue, and only a little (904)',()=>{assert.ok(i>0);assert.ok(s.slice(0,i).lastIndexOf('if(Gw>4.5){vec3 street')>s.slice(0,i).lastIndexOf('return'));
 const f=s.slice(i,i+520),r=+f.match(/vec3\((1\.\d+),/)[1],b=+f.match(/1\.\+(\.\d+)\*bl/)[1];assert.ok(r>1.03&&r<1.13);assert.ok(b>.08&&b<.25);assert.equal(s.split('float yl=').length,2)});
