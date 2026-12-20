import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const load=n=>readFileSync(new URL('../src/js/'+n,import.meta.url),'utf8');
test('already-formed held beads release after a short, staggered rest',()=>{
 const s=load('09-drips.js'),a=s.indexOf('function heldRunDelay228'),b=s.indexOf('let _dHold=',a);
 const {delay,release}=vm.runInNewContext(s.slice(a,b)+';({delay:heldRunDelay228,release:releaseHeldRun228})',{demo:false,fastDry:false,clamp:(v)=>Math.max(0,Math.min(1,v))});
 const thick={ty:'oil',vol:.23,tc:980,hs:{dl:120}},full={ty:'oil',vol:2.5,tc:580,hs:{dl:120}};
 assert(delay(full,1000,'wplastic',false)<delay(thick,1000,'wplastic',false));
 assert(delay(full,1000,'wplastic',false)>=105);
 assert(delay({...full,hs:{dl:500}},1000,'wplastic',false)>delay(full,1000,'wplastic',false)+300);
 assert.equal(delay(full,1000,'wplastic',true),1120);
 assert.equal(delay(full,1000,'night',true),600);
 const t=1000+delay(full,1000,'wplastic',false);release(full,1000,'wplastic',false);
 assert.equal(full.t0,t);assert.equal(full.hs,null);
});
test('cadence protects a small number of moving heads without enabling heavy floods or replays',()=>{
 const s=load('14-rain-runs-ledge.js'),a=s.indexOf('function liveRunCadence228'),b=s.indexOf('function runDrips(',a);
 const scope={down:false,playOn:false,playTail:false,fastDry:false,QA:{work:7,period:16.7},falls:[],
  drips:Array.from({length:11},()=>({_run:1,t0:0}))};
 const fn=vm.runInNewContext(s.slice(a,b)+';liveRunCadence228',scope);
 assert.equal(fn(10),true);
 scope.drips.push({_run:1,t0:0});assert.equal(fn(10),false);
 scope.drips.pop();scope.QA.work=36;assert.equal(fn(10),false);
 scope.drips.length=3;assert.equal(fn(10),true);
 scope.playOn=true;assert.equal(fn(10),false);
 scope.playOn=false;scope.down=true;assert.equal(fn(10),false);
 scope.down=false;scope.fastDry=true;assert.equal(fn(10),false);
});
