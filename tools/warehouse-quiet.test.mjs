import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const source=s.slice(s.indexOf('function warehouseDrops('),s.indexOf('function fxStep(dt)'));
test('quiet warehouse has single non-overlapping drops and audio matches impacts',()=>{
 let seed=42,heard=0,landed=0,max=0;
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),math=Object.assign(Object.create(Math),{random:rng});
 const step=new Function('Math','warehouseWetLeak','ambR','hearDrip',source+';return warehouseDrops')(math,i=>i?[905,915]:[521,948],(a,b)=>a+(b-a)*rng(),(x,v)=>{assert.ok(Math.abs(x)<1&&v>0&&v<1);heard++});
 const f={d:[]};let last=-99;
 for(let i=0;i<36000;i++){const pending=f.d.filter(d=>d.t<0);step(f,1/60,true);if(pending.some(d=>d.t>=0)){landed++;assert.ok(i/60-last>=14.9);last=i/60}assert.ok(f.d.every(d=>Number.isFinite(d.a+d.seed+d.T+d.t+d.drift)&&d.t<1.42));max=Math.max(max,f.d.length)}
 assert.equal(heard,landed);assert.equal(max,1);assert.ok(heard>=14&&heard<=40);console.log('10 minutes:',heard,'impacts');
 const p={d:[],leakWait:4};for(let i=0;i<600;i++)step(p,1/60,false);assert.equal(p.leakWait,4);assert.equal(p.d.length,0);
 step({d:[{t:-.01,a:1,x:511}]},.03,false);assert.equal(heard,landed);
});
test('water only refracts lit composite with no painted decorative rings',()=>{
 assert.match(s,/vec3 c=scr\(target\)\.rgb;/);assert.match(s,/texture\(Gl,P\+shift\)/);assert.match(s,/function warehouseRipFallback/);
 const r=s.slice(s.indexOf('function ripStep()'),s.indexOf('/* Midnight Shutters:',s.indexOf('function ripStep()')));
 assert.doesNotMatch(r,/const ring=|fill\('evenodd'\)/);assert.match(r,/ctx\.drawImage\(cv/);assert.match(r,/wet\(Px\+sx,Py\+sy\)/);
});
