import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const s=fs.readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8'),a=s.indexOf('const lowCan='),src=s.slice(a,s.indexOf('const cssLine=',a));
const {lowCan,drain}=new Function('cl','mix','S',src+';return{lowCan,drain}')((v,a,b)=>Math.max(a,Math.min(b,v)),(a,b,t)=>a+(b-a)*t,{dist:12});
const b={r:4,rate:10,grain:.3,halo:.05,edge:4,sp:.6,spit:.2,ring:.5};
test('a drained can is the bottom of Press only, and above it nothing changes (898)',()=>{
 for(const p of[.34,.5,.85,1]){assert.equal(lowCan({},p),0);assert.equal(drain(b,lowCan({},p),6,12),b)}
 assert.equal(lowCan({},.15),1);assert.equal(lowCan({firm:1},.15),0,'the caps that do not feel pressure stay fixed');assert.equal(lowCan({roll:1},.15),0)});
test('it is thinner and quiet, marks well right up to the wall and only lays a veil from further back',()=>{
 const near=drain(b,1,6,3),far=drain(b,1,6,14);assert.ok(near.r<b.r&&near.grain<b.grain*.2&&near.halo<b.halo&&near.ring===0);assert.ok(near.rate>b.rate&&far.rate<b.rate*.6);
 assert.match(s,/lc=S\.fl\|\|erase\?0:lowCan/);assert.match(s,/if\(b\.lc&&dt>0\)/);assert.match(s,/lowCan\(cap\(\),S\.press\)>\.5\?'Low'/)});
