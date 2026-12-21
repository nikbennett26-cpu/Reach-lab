import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=f=>fs.readFileSync(new URL('../src/js/'+f,import.meta.url),'utf8');
const s=read('15n-wet-streak-turn.js'),i=s.indexOf('function combPaint518'),body=s.slice(i);
test('a later pass clears the ridges under it before laying its own',()=>{const a=body.indexOf('g.clearRect'),b=body.indexOf('g.drawImage(T');assert.ok(a>0&&b>a)});
test('ridges stay inside the painted line and skip dyes, metal tips and wet walls',()=>{assert.match(body,/'source-atop'/);assert.match(body,/s\.wet\|\|!overlapPaint506\(ink\)\|\|pen\.metal/)});
test('older recordings are not given ridges',()=>{assert.match(body,/playOn&&pen\._combPaint518!==1/);assert.match(read('33-replay-video.js'),/pen\._combPaint518=s\.combPaint518===1\?1:0/);assert.match(read('33d-backup.js'),/o\.combPaint518=s\.tool==='draw'&&s\.combPaint518===1\?1:0/)});
