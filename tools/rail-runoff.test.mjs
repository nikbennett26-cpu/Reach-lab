import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
const s=readFileSync(new URL('../src/js/05d-carriage-rail.js',import.meta.url),'utf8');
const functions=vm.runInNewContext(s+';({carriageRailHit182,carriageRailPlan182,shutterSlat175})',{runOverHere:({x})=>x>=10&&x<=60,padRun621:()=>false,padBig651:()=>false});
test('swept contact requires an actual horizontal carriage rail',()=>{
 const g={a:'h',x0:20,x1:70,y0:21,y1:29};
 const hit=functions.carriageRailHit182([g],30,18,36,24,0);
 assert(hit&&hit.x===33);
 assert.equal(functions.carriageRailHit182([g],9,18,9,24,0),null);
 assert.equal(functions.carriageRailHit182([g],30,18,36,24,1),null);
 const q=functions.carriageRailPlan182({r:1.7,vol:1,gx:1},hit);
 assert(q.hold>=.09&&q.hold<=.21&&q.spent>0&&q.spent<.3&&q.shift>0&&q.shift<=3.25);
});
test('one shutter slat leaves only a small residue without teleporting the head',()=>{
 const d={x:24,y:13,lipY:9,slatX175:20,r:1.5,vol:.69,spd:45,gy:1,em:1};
 functions.shutterSlat175(d,[10,20],.016);
 assert(d.wq&&d.wq.x===21&&d.wq.L<=2.8);
 assert(d.vol>.60&&d.vol<.69&&d.x===24&&d.y===13&&d.slatHold175.left<=.09);
 const old=d.vol;functions.shutterSlat175(d,[10,20],.12);
 assert(d.r<1.5&&d.r>=.8&&d.vol===old);
 d.y=9;functions.shutterSlat175(d,[10,20],.016);
 d.y=13;functions.shutterSlat175(d,[10,20],.016);
 assert.equal(d.vol,old);
});
test('on an iPad a slat is only a small catch, so runs can cross many of them',()=>{
 const g=vm.runInNewContext(s+';({shutterSlat175})',{runOverHere:()=>true,padRun621:()=>true,padBig651:()=>false}),d={x:24,y:13,lipY:9,slatX175:20,r:1.5,vol:.69,spd:45,gy:1,em:1};
 g.shutterSlat175(d,[10],.016);assert(d.vol>.67&&d.spd>30);g.shutterSlat175(d,[10],.12);assert(d.r>1.4);
});
test('wet and out-of-zone slats do not capture',()=>{
 for(const [x,wet] of [[4,false],[24,true]]){
  const d={x,y:13,lipY:9,r:1.5,vol:.69,spd:45,gy:1,em:1,wet};
  functions.shutterSlat175(d,[10,20],.016);assert.equal(d.vol,.69);assert.equal(d.wq,undefined);
 }
});
