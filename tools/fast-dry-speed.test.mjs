import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=f=>fs.readFileSync(new URL('../src/js/'+f,import.meta.url),'utf8');
const src=read('19-frame-loop-lighting.js');
const plan=new Function(src.slice(src.indexOf('const FAST_DRY_RATE230'),src.indexOf('function advanceFastRuns209'))+';return fastDryPlan230')();
test('Dry moves runs eight times faster on a small wall and on a big one',()=>{
 for(const ms of [.4,1.5,4,9,20])for(const dt of [.008,.016,.033]){const p=plan(dt,ms);assert.ok(Math.abs(p.steps*p.step-dt*8)<1e-9);assert.ok(p.step<=.0501)}});
test('a dear step is taken longer rather than less often',()=>assert.ok(plan(.016,5).step>plan(.016,.5).step));
test('no run waits its turn while the wall is drying',()=>assert.match(read('14-rain-runs-ledge.js'),/DRIP_BUDGET=fastDry&&!down\?1e4/));

test('Dry is far quicker on an iPad, in steps no longer than usual',()=>{for(const ms of [.4,1.5,4])for(const dt of [.008,.016]){const p=plan(dt,ms,true);assert.ok(Math.abs(p.steps*p.step-dt*30)<1e-9);assert.ok(p.step<=.0501)}});
const flow=read('06-wet-ink-flow.js'),k=flow.indexOf('function padRoom621'),room=new Function('const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));'+flow.slice(k,flow.indexOf('function dripPress616'))+';return {padRoom621,padTaken621,padRooted621}')();
test('iPad runs bunch and leave bare stretches, and a finished run keeps its place',()=>{const v=[];for(let x=0;x<3000;x+=10)v.push(room.padRoom621(x,300,4));assert.ok(Math.min(...v)<.75&&Math.max(...v)>2.5);
 room.padRooted621(100,50,3);assert.ok(room.padTaken621(108,50,3,20));assert.ok(!room.padTaken621(140,50,3,20));assert.ok(!room.padTaken621(108,50,4,20));for(const f of ['33-replay-video.js','33d-backup.js'])assert.ok(read(f).includes('padRun621'))});
