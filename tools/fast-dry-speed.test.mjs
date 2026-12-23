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
const flow=read('06-wet-ink-flow.js'),k=flow.indexOf('const padScale622'),rules=new Function('const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),screenPace610=()=>1.45,padRun621=()=>true;'+flow.slice(k,flow.indexOf('function dripPress616'))+';return {padScale622,padTaken621,padRooted621,padStub622,padLean622,padSplit622}')();
test('iPad runs follow the phone rules at about twice the size',()=>{assert.ok(rules.padScale622()>1.8&&rules.padScale622()<2.3);for(const f of ['33-replay-video.js','33d-backup.js'])assert.ok(read(f).includes('padRun621'))});
test('a finished run keeps its place, with a stub beside about half of them',()=>{rules.padRooted621(100,50,3);assert.ok(rules.padTaken621(108,50,3,20));assert.ok(!rules.padTaken621(140,50,3,20));assert.ok(!rules.padTaken621(108,50,4,20));
 let n=0;for(let x=0;x<9000;x+=9)if(rules.padStub622(x,400,7))n++;assert.ok(n>400&&n<700,String(n))});
test('runs are stubs or long ones, and a lean pen hangs few of mixed size',()=>{assert.ok(rules.padSplit622(.5)<.1&&rules.padSplit622(.9)>.9);const v=[];for(let x=0;x<3000;x+=17)v.push(rules.padLean622(x,300));assert.ok(Math.min(...v.map(a=>a.gap))>2);assert.ok(Math.min(...v.map(a=>a.size))<.25&&Math.max(...v.map(a=>a.size))>.85)});
