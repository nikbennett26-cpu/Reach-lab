import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const r=f=>readFileSync(new URL('../src/'+f,import.meta.url),'utf8');
test('an iPad uses the phone rules for its runs; the enlarged ones are only for old recordings',()=>{
 const s=r('js/06-wet-ink-flow.js'),f=(on,pen)=>new Function('padRun621','playOn','pen',s.match(/function padBig651\(\)\{.*\}/)[0]+'return padBig651()')(()=>true,on,pen);
 assert.equal(!!f(false,{}),false);assert.equal(!!f(true,{_padPhone651:1}),false);assert.equal(!!f(true,{}),true);
 for(const x of ['33-replay-video.js','33d-backup.js'])assert.ok(r('js/'+x).includes('padPhone651'));
 assert.match(r('js/19-frame-loop-lighting.js'),/runAcc=Math\.min\(\.12,t\/PADSPEED621\);break/);
});
test('with the pens open on an iPad the wall stands still and nothing jumps after',()=>{
 const s=r('js/19-frame-loop-lighting.js').match(/function restsBehind651[^\n]*/)[0],run=(o={})=>{const e={down:false,playOn:false,playTail:false,WIDE:{matches:true},document:{getElementById:()=>({classList:{contains:()=>true}})},...o};return new Function(...Object.keys(e),'let prev=0;'+s+';return [restsBehind651(500),prev]')(...Object.values(e))};
 assert.deepEqual(run(),[true,500]);assert.equal(run({WIDE:{matches:false}})[0],false,'phones as before');assert.equal(run({down:true})[0],false);
});
test('picking a pen does not change the softness of the others on an iPad',()=>{assert.match(r('js/23d-rack-light.js'),/WIDE\.matches\?\(box\.id==='rack'\?'\.6px':'\.4px'\)/)});
