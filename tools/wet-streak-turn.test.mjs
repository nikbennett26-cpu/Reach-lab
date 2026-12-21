import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const src=readFileSync(new URL('../src/js/15n-wet-streak-turn.js',import.meta.url),'utf8');
const {wetTurnSites501:sites,wetTurnOffset501:shift}=runInNewContext(src+';({wetTurnSites501,wetTurnOffset501})',{INK:{water:{},etch:{etch:true},solid:{solid:true}}});
const read=(x,y)=>Math.abs(x-62)<8&&y>12&&y<104?{sid:1,w:.78}:null;
test('same paint is found on a complete wet crossing, in both directions',()=>{
 for(const [a,b,u] of [[25,100,1],[100,25,-1]]){
  const q=sites([a,60,(a+b)*.5,60,b,60],10,read);
  assert.equal(q.length,1);assert(Math.abs(q[0][0]-62)<2.5);assert.equal(q[0][2],u);assert.equal(q[0][3],0);
 }
});
test('dry, long retrace and incomplete crossings do not drag',()=>{
 assert.equal(sites([25,60,100,60],10,()=>null).length,0);
 assert.equal(sites([62,0,62,120],10,read).length,0);
 assert.equal(sites([60,40,100,40],10,read).length,0);
 assert.equal(sites([25,40,60,40],10,read).length,0);
});
test('displacement follows forward direction and fades through the nib margin',()=>{
 const a=shift(0,0,10,9,.9),b=shift(0,7,10,9,.9);
 assert(a[0]>4&&a[0]<10&&a[1]>.7);assert(b[0]<a[0]);
 assert.equal(shift(0,11,10,9,.9)[0],0);
 assert.equal(shift(40,0,10,9,.9)[0],0);
});
test('fine fast diagonal contacts and separated crossings register',()=>{
 const fine=(x,y)=>Math.abs(x-60)<1.1?{sid:1,w:.66}:null;
 assert.equal(sites([20,20,105,78],8,fine,true).length,1);
 const q=sites([20,30,100,36,100,55,20,58,20,78,100,83],8,read,true);
 assert.equal(q.length,3);
 assert(q[0][2]>.9&&q[1][2]<-.9&&q[2][2]>.9);
});
test('wet starts and lifts can pull pigment without falsely moving a stationary tap',()=>{
 assert.equal(sites([62,61,106,70],10,read,true).length,1);
 assert.equal(sites([38,61,62,68],10,read,true).length,1);
 assert.equal(sites([60,61,64,62],10,read,true).length,0);
 assert.equal(sites([62,0,62,120],10,read,true).length,0);
});
test('enhanced pull moves more pigment without extending outside the contact',()=>{
 const old=shift(0,0,10,9,.9),enhanced=shift(0,0,10,9,.9,true);
 assert(enhanced[0]>old[0]*1.2&&enhanced[1]>old[1]);
 assert.equal(shift(0,10,10,9,.9,true)[0],0);
});

test('substrate detail ignores broad lighting gradients and hard panel seams',()=>{
 const {wallGrainValue508:f,wallGrainStrength508:g}=runInNewContext(src+';({wallGrainValue508,wallGrainStrength508})');
 assert.equal(f(64,60,66,68,62),0);
 assert.equal(f(80,10,80,80,80),0);
 assert.equal(f(70,67,67,67,67),3);
 assert.equal(f(60,63,63,63,63),-3);
 assert.equal(g({id:'glass',rough:1}),0);
 assert(g({id:'plastic',rough:.02})>g({id:'night',rough:.16}));
});

test('the oil lip is a small inboard accent on well-fed high-build oil only',()=>{
 const oil={},water={};
 const {oilLoad509:load,oilLipValue509:lip}=runInNewContext(src+';({oilLoad509,oilLipValue509})',{INK:{oil}});
 const pen={squeeze:true,life:1,sat:1.1};
 assert(load(oil,pen,1)>.9);
 assert.equal(load(oil,{...pen,sat:.55},1),0);
 assert.equal(load(oil,{life:1},1),0);
 assert.equal(load(water,pen,1),0);
 assert.equal(lip(0,255,0,0,1),0); // bare wall
 assert.equal(lip(255,255,0,220,1),0); // narrow internal streak
 assert.equal(lip(255,255,255,255,1),0); // flat interior
 assert(lip(255,255,28,0,1)>3&&lip(255,255,28,0,1)<6);
 assert(lip(255,255,28,0,-1)<0);
});

test('the hairline guard preserves covered underpaint only at a soft incoming edge',()=>{
 const {edgeGuard510:guard}=runInNewContext(src+';({edgeGuard510})');
 assert.equal(guard(0,1),0);
 assert.equal(guard(.4,0),0);
 assert.equal(guard(.4,.52),0);
 assert.equal(guard(1,1),0);
 assert.equal(guard(.4,1),1);
 assert(guard(.86,1)>0&&guard(.86,1)<.6);
});

test('fresh pigment follows the nib shoulder without changing the opaque centre',()=>{
 const {wetTurnShoulder511:f}=runInNewContext(src+';({wetTurnShoulder511})');
 const [shift,mix]=f(0,12,12,11,.83,.67,1,0);
 assert(shift>3&&shift<7&&mix>.25&&mix<.6);
 assert.equal(f(0,12,12,11,.83,.67,1,1)[1],0);
 assert.equal(f(0,12,12,11,.83,0,0,0)[1],0);
 assert.equal(f(0,22,12,11,.83,.67,1,0)[1],0);
 assert.equal(f(60,12,12,11,.83,.67,1,0)[1],0);
 assert(f(0,12,12,11,.17,.67,1,0)[1]<mix*.4);
});

test('the exposed shoulder feathers toward bare wall and caps its contrast',()=>{
 const {featherWetShoulder512:f,softenWetDelta512:s}=runInNewContext(src+';({featherWetShoulder512,softenWetDelta512})');
 const at=(near,inner)=>f(0,12,12,11,.9,near,inner,0);
 const [shift,mix]=at(.45,1),[farShift,farMix]=at(.1,.45);
 assert(shift>farShift&&mix>farMix&&farMix>0);
 assert.equal(at(0,0)[1],0);
 assert.equal(f(0,24,12,11,.9,.5,1,0)[1],0);
 assert(s(60,0)<22&&s(-60,0)>-22&&s(60,1)>s(60,0));
});

test('a matching full-bodied light pass does not stack to double coverage',()=>{
 const {capFilm513:f}=runInNewContext(src+';({capFilm513})');
 assert(f(.84,.83,1)<.855);
 assert(f(.84,.83,.24)>.97);
 assert(f(.89,.37,1)>=.89);
 assert.equal(f(.89,.0,1),.89);
});

test('liquid ink stays movable during a tag, dries monotonically and has a definite end',()=>{
 const {wetContactOpen514:f}=runInNewContext(src+';({wetContactOpen514})');
 for(const tau of [2,3.5,6,9.5]){
  assert.equal(f(0,tau),1);
  assert.equal(f(12,tau),1);
  assert(f(23,tau)>.48);
  assert(f(28,tau)>0&&f(28,tau)<f(19,tau));
  assert.equal(f(50,tau),0);
 }
 assert(f(26,8)>f(26,2));
});

test('matching silver passes do not stack reflective coverage to chrome levels',()=>{
 const {silverCoverage516:f}=runInNewContext(src+';({silverCoverage516})');
 assert.equal(Math.round(f(0,255)),168);
 assert.equal(Math.round(f(168,255)),168);
 assert.equal(f(167,77),167);
 assert(Math.abs(f(70,155)-102.3)<1e-8);
 assert.equal(f(246,155),168);
});

test('a loaded paint pen levels its wet join more than a starved one',()=>{
 const {paintLevel517:f}=runInNewContext(src+';({paintLevel517})');
 assert(f(1,1,.9,0)>.8);
 assert(f(1,1,.9,.85)<.22);
 assert.equal(f(1,1,.08,0),0);
 assert.equal(f(1,.09,1,0),0);
 assert.equal(f(.12,1,1,0),0);
});
