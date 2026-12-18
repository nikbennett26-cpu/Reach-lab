import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
const read=f=>readFileSync(new URL('../src/js/'+f,import.meta.url),'utf8');
const clamp=(v,l=0,h=1)=>Math.max(l,Math.min(h,v)),hex=h=>h.match(/\w{2}/g).map(n=>parseInt(n,16));
const s=read('08-drawing.js'),a=s.indexOf('function rollerSqueeze179('),b=s.indexOf('function flowNow(e)',a);
const model=vm.runInNewContext(s.slice(a,b)+';rollerSqueeze179',{clamp});
const step=vm.runInNewContext(read('15f-roller-crossings.js')+';rollerCrossStep186',{clamp,hex});
test('fast squeeze surges, hold settles, and easing leaves a smaller carry',()=>{
 assert.equal(model(.96,.34,1),1.17);
 assert.equal(model(.96,.96,1),1);
 assert.equal(model(.25,.74,1),1.09);
 assert.equal(model(.25,.25,1),1);
 assert.equal(model(.95,.35,.05),1);
 for(let i=0;i<10;i++)for(let j=0;j<10;j++)assert(model(i/10,j/10,.75)>=1);
});
test('dry and same-colour crossings cannot pick up old colour',()=>{
 assert.equal(step({},2,3,'#ffffff','#111111',.1,1,4).mix,0);
 assert.equal(step({},3,3,'#ffffff','#111111',.8,1,4).cross,false);
 assert.equal(step({},2,3,'#333334','#333333',.8,1,4).cross,false);
});
test('wet crossing preserves the upper colour and leaves a fading trace after exit',()=>{
 const state={load:0};
 const under=step(state,2,3,'#ffffff','#111111',.93,1.5,4);
 const after=step(state,0,3,'','#111111',0,1.5,4);
 const farther=step(state,0,3,'','#111111',0,18,4);
 assert(under.cross&&under.mix<.10&&under.mix>0);
 assert(!after.cross&&after.mix>under.mix&&after.mix<=.23&&after.pigment==='#ffffff');
 assert(farther.mix<after.mix*.1);
});
