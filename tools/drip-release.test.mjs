import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read=n=>readFileSync(new URL('../src/js/'+n,import.meta.url),'utf8');
const clamp=x=>Math.max(0,Math.min(1,x));
const sim={clamp,sm:t=>t*t*(3-2*t),demo:false,fastDry:false,playOn:false,playTail:false,gDir:()=>({x:0,y:1}),v126Own:(x,y,id)=>id===1&&y<=100,v126Visible:()=>true,v126Find:(x,y,w,g,hit)=>hit(x,y)?[x,y]:null};
const f=read('09-drips.js'),b=read('21-drip-beads.js');
const {arm,shape,gather}=vm.runInNewContext(f.slice(f.indexOf('function armDripGather229'),f.indexOf('let _dHold='))+b.slice(0,b.indexOf('function drawLiveDrips'))+';({arm:armDripGather229,shape:dripGatherShape229,gather:dripGather229})',sim);
test('only a normal run gathers, and a heavier one reaches release sooner',()=>{
 const base={vol:.27,t0:0,thick:true};
 const light={...base},heavy={...base,vol:2.2};
 arm(light,1000,true);arm(heavy,1000,true);
 assert(heavy.t0<light.t0);assert(heavy.gather229&&light.gather229);
 assert.equal(heavy.vol,2.2);
 for(const k of ['soft','wash','et','led','flickSource','pigRun','fit180','rail182','pickUp','frc']){
  const d={...base,[k]:true};arm(d,1000,true);assert.equal(d.t0,0,k);assert.equal(d.gather229,undefined,k);
 }
 const delayed={...base,t0:2200};arm(delayed,1000,true);
 assert.equal(delayed.t0,2200);assert.equal(delayed.gather229.start,1780);
});
test('bead stretches downhill and neck narrows while its attachment stays on the stroke',()=>{
 const light={x:20,y:97,sid:1,vol:.25,w:14,r:2,t0:1200};
 const heavy={...light,vol:2.4};
 arm(heavy,1000,false);
 const early=gather(heavy,1020),late=gather(heavy,1195);
 assert.equal(early.y,100);assert.equal(late.y,early.y);
 assert(late.depth>early.depth*2.5);assert(late.neck<early.neck);
 assert(late.depth>shape(light,.975).depth);
 assert(gather(heavy,1250),'queued head must stay attached until admitted');
 assert.equal(gather({...heavy,lvis:1},1250),null);
 assert.equal(gather({...heavy,_run:1},1500),null);
 assert.equal(gather({...heavy,sid:2},1140),null);
 sim.fastDry=true;assert.equal(gather(heavy,1140),null);sim.fastDry=false;
 sim.playOn=true;assert.equal(gather(heavy,1140),null);sim.playOn=false;
});
test('runs along a flooded edge claim uneven room, never one per grid cell',()=>{
 const src=readFileSync(new URL('../src/js/05-photo-surfaces.js',import.meta.url),'utf8');
 const f=vm.runInNewContext(src.slice(src.indexOf('function runRoom512'),src.indexOf('function v124Gap'))+';runRoom512',{C:8});
 const q=Array.from({length:60},(_,i)=>f(i*8,120,5,14)),r=q.map(v=>v.room);
 assert(Math.min(...r)>8);assert(Math.max(...r)>Math.min(...r)*2);
 assert(q.every(v=>Math.abs(v.shift)<4));assert.deepEqual(f(40,120,5,14),f(40,120,5,14));
});
