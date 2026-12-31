import test from 'node:test';import assert from 'node:assert/strict';import{readFileSync}from'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const source=s.slice(s.indexOf('function warehouseDrops('),s.indexOf('function fxStep(dt)'));
test('warehouse water has one quiet impact per falling drop, bounded follow-ups and finite ages',()=>{
 let seed=42,heard=0,landed=0,max=0;
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),math=Object.assign(Object.create(Math),{random:rng});
 const step=new Function('Math','leakAt','ambR','hearDrip',source+';return warehouseDrops')(math,i=>i?[905,915]:[521,948],(a,b)=>a+(b-a)*rng(),(x,v)=>{assert.ok(Math.abs(x)<1&&v>0&&v<1);heard++});
 const f={at:[3,7],d:[]};
 for(let i=0;i<36000;i++){const pending=f.d.filter(d=>d.t<0);step(f,1/60,true);landed+=pending.filter(d=>d.t>=0).length;assert.ok(f.d.every(d=>Number.isFinite(d.a+d.seed+d.T+d.t+d.drift)&&d.t<2.55));max=Math.max(max,f.d.length)}
 assert.equal(heard,landed);assert.ok(max<=3&&heard>35);
 step({at:[1,2],d:[{t:-.01,a:1,x:511}]},.03,false);assert.equal(heard,landed);
});
test('water reflection is masked and uses two damped waves, mobile overlay uses same timing',()=>{assert.match(s,/float fast=packet/);assert.match(s,/float slow=packet/);assert.match(s,/texture\(Gl,P\+shift\)/);assert.match(s,/function ripStep\(\)/);assert.match(s,/\.274\*t/);assert.match(s,/night=doc\.light===2/);});
