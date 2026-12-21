import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const code=readFileSync(new URL('../src/js/15m-rough-nib-skip.js',import.meta.url),'utf8');
const env=(rel=()=>.31,over={})=>vm.runInNewContext(code+';({roughNibSurface215,roughNibDrive215,roughNibSample215})',{
 demo:false,playOn:true,pen:{tip:'round',squeeze:true,sat:.67,_roughSkip215:1},v120Field:{id:'night'},
 v120Relief:rel,pressNow:.41,...over
});
const hoard={id:'night',rough:.16};
test('only rough faces can skip, and slow, empty and flooded marks do not',()=>{
 const {roughNibSurface215,roughNibDrive215}=env();
 assert(roughNibSurface215(hoard));
 for(const s of [{id:'shop'},{id:'tile'},{id:'night',glassZone:true},{id:'night',wet:true}])
  assert(!roughNibSurface215(s));
 const d=(spd,f=.65,p=.46,sat=.72)=>roughNibDrive215(spd,f,p,sat,true);
 assert(d(2.2)>.65);
 assert.equal(d(.4),0);assert.equal(d(2.4,.15),0);assert.equal(d(2.4,1.3),0);
 assert.equal(d(2.4,.96,.46,1),0);
 assert.equal(d(2.4,.65,.95),0);
});
test('photo peaks pick spaced asymmetrical patches and missing/flat fields make none',()=>{
 const trial=(over,rel,peak)=>{
  const {roughNibSample215}=env(rel,over),s={};
  for(let x=0;x<160;x++)roughNibSample215(s,hoard,{},x,20,2.1,.71,6,peak);
  return s.roughNib215?.marks||[];
 };
 const cuts=trial({},(_s,_x,y)=>y<20?.4:.01,.11);
 assert(cuts.length>=2&&cuts.length<=5);
 assert(cuts.every(q=>q[0]>13&&q[4]===-1&&q[6]>1.5&&q[6]<5));
 assert(cuts.every((q,i)=>!i||q[0]-cuts[i-1][0]>26));
 assert.equal(trial({v120Field:null},()=>.5,.5).length,0);
 assert.equal(trial({},()=>.006,.011).length,0);
 assert.equal(trial({playOn:false},()=>.5,.5).length,0);
 assert.equal(trial({pen:{tip:'bullet',sat:.67,_roughSkip215:0}},()=>.5,.5).length,0);
});
