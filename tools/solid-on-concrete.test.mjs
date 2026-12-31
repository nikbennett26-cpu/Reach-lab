import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const s=fs.readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
test('a solid fill shows what it lies on, wall by wall (895)',()=>{for(const w of ['warehouse','carpark','tracks','culvert','water','gate','panel','luton'])assert.match(s,new RegExp(`[,/{]${w}:\\{(?:(?!n:').)*(?:n:'(?:(?!n:').)*)?joint:[\\d.]+`),w)});
test('smooth enamel and bare concrete part ways, and white closes up more than any colour',()=>{assert.match(s,/slk=1\.-smoothstep\(\.05,\.15,Mt\.y\)/);assert.match(s,/q=mix\(q,mix\(1\.,q,\.35\+\.45\*smoothstep\(\.12,\.40,1\.-q\)\),ivory\)/);assert.ok(s.indexOf('slk=0.')<s.indexOf('vec4 gloss(vec4 t)'))});
test('the Underpass keeps its lettering out of the paint',()=>{const m=s.match(/[,/{]under:\{[^}]*\}/);assert.ok(m&&!/joint:/.test(m[0]))});
