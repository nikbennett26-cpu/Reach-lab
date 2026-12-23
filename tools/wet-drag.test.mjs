import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=f=>fs.readFileSync(new URL('../src/js/'+f,import.meta.url),'utf8');
const turn=read('15n-wet-streak-turn.js'),look=read('15b-stroke-wet-look.js'),cross=read('15f-roller-crossings.js');
test('wet drag is for big screens only and replays opt in',()=>{const i=turn.indexOf('function wetDrag615'),src=turn.slice(i,turn.indexOf('\n',i));const run=(calm,playOn,flag)=>new Function('calm612','playOn','pen',src+';return wetDrag615()')(()=>calm,playOn,{_wetDrag615:flag});
 assert.equal(run(true,false),true);assert.equal(run(false,false),false);assert.equal(run(true,true,0),false);assert.equal(run(true,true,1),true)});
test('recordings keep the flag',()=>{for(const f of ['33-replay-video.js','33d-backup.js'])assert.ok(read(f).includes('wetDrag615'))});
test('wet crossings never rely on a blur Safari lacks, nor on square patches',()=>{assert.match(look,/function wetMaskC[\s\S]{0,900}softDraw615/);const c=cross.slice(cross.indexOf('function prepareWetCover187'));assert.ok(!c.includes('.filter='));assert.match(c,/coverMask615/)});
