import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const s=fs.readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
test('a saved piece stays solid across the see-through windows of the passing train (896)',()=>{
 const i=s.indexOf('for(const all of[true,false])'),c=s.slice(i,i+420);assert.ok(i>0);assert.match(c,/if\(all\)\{g\.rect\(0,0,p\.w,p\.h\);g\.globalCompositeOperation='source-atop'\}/);assert.match(c,/PASS_GLASS/);assert.match(c,/clip\('evenodd'\)/);
 assert.match(s,/const PASS_GLASS=\[\.\.\.TRACK_PANES,\[92,140\],\[2007,2049\]\]/);assert.ok(fs.existsSync(new URL('./walls/pass_glass.py',import.meta.url)))});
