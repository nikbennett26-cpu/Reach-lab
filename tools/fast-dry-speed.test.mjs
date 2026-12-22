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
