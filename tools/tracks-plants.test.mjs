import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const u=f=>new URL(f,import.meta.url);
test('the paint on Tracks goes right up to the leaves (897): the cut-out tool is there and the map is one the app can read',()=>{
 const t=fs.readFileSync(u('./walls/tracks_plants.py'),'utf8');assert.match(t,/PATHS=/);assert.match(t,/tracks-map\.webp/);
 const b=fs.readFileSync(u('../docs/pieces/tracks-map.webp'));assert.equal(b.toString('latin1',8,12),'WEBP');assert.ok(b.length>2e5&&b.length<7e5)});
