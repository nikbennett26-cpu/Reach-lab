import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const src=fs.readFileSync(new URL('../src/js/19-frame-loop-lighting.js',import.meta.url),'utf8');
test('only paints that form a mirror film reflect the room',()=>{assert.match(src,/pen\.ink==='oil'\|\|pen\.ink==='alcpaint'\|\|pen\.ink==='fluid'/);assert.doesNotMatch(src.slice(src.indexOf('function roomShine523'),src.indexOf('let rim171')),/alcohol|stain/)});
test('the reflection is tied to the curing shine layer',()=>assert.match(src,/wgOn2&&GLW\.paint523&&film523\?Math\.pow\(GLW\.fade/));
