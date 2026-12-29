import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=f=>fs.readFileSync(new URL('../src/js/'+f,import.meta.url),'utf8');
const pick=(src,name)=>{const i=src.indexOf('function '+name+'(');assert.ok(i>=0,name);let d=0,j=src.indexOf('{',i);for(let k=j;k<src.length;k++){if(src[k]==='{')d++;else if(src[k]==='}'&&!--d)return src.slice(i,k+1)}};
const start=read('15a-stroke-start.js'),draw=read('08-drawing.js');
const box=()=>{const c={clamp:(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),playOn:false,DRY524:0,pen:{},leanSet:0,leanSen:0,leanNow:0,stylusTilt:100};vm.createContext(c);vm.runInContext(pick(start,'nibBody515')+pick(start,'nibDry515')+pick(draw,'stylusCalTilt')+pick(draw,'stylusReadTilt')+pick(draw,'readLean'),c);return c};
test('new strokes use the shared nib shape; untagged recordings do not',()=>{
 const c=box();assert.equal(c.nibBody515(),true);c.playOn=true;assert.equal(c.nibBody515(),false);
 c.pen._nibBody515=1;assert.equal(c.nibBody515(),true)});
test('a leaning Pencil lands leaning, without lean left from the last stroke',()=>{
 const c=box(),at=(deg,type)=>c.readLean({type,pointerType:'pen',altitudeAngle:(90-deg)*Math.PI/180});
 at(80,'pointerdown');assert.ok(Math.abs(c.leanNow-1)<1e-6);at(20,'pointerdown');assert.equal(c.leanNow,0);
 at(80,'pointermove');assert.ok(c.leanNow>.25&&c.leanNow<.35)});
test('only a starved nib counts as dry',()=>{
 const c=box();assert.equal(c.nibDry515({life:1,flow:1,valve:1}),0);
 assert.ok(c.nibDry515({life:.1,flow:1})>.7);assert.ok(c.nibDry515({life:1,flow:.1,valve:1})>.9)});
test('the recording marker survives record, replay and backup',()=>{
 const r=read('33-replay-video.js'),b=read('33d-backup.js');
 assert.match(r,/nibBody515:tool==='draw'\?1:0/);assert.match(r,/pen\._nibBody515=s\.nibBody515===1\?1:0/);assert.match(b,/o\.nibBody515=s\.tool==='draw'&&s\.nibBody515===1\?1:0/)});
