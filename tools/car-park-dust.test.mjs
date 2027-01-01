import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8'),a=s.indexOf('const carBeam='),b=s.slice(a,s.indexOf('function motesStep',a));
const beam=new Function('fx','cl','ROOMS','doc',b+';return carBeam()'),cl=(v,l,h)=>Math.min(h,Math.max(l,v)),at=(t,dir=1)=>beam({q:1,car:{t,T:4,dir}},cl,{parking:[783,262,540]},{surf:'parking'});
test('the headlights light the dust where they light the wall (906)',()=>{assert.equal(beam({q:1,car:null},cl,{},{}),null);let x=-9;for(let t=.2;t<4;t+=.2){const q=at(t);assert.ok(q.x>x);x=q.x;assert.ok(q.a>=0&&q.a<=1);assert.ok(Math.abs(at(t,-1).x+q.x-1)<1e-9,'the other way is its mirror')}assert.equal(at(0).a,0);assert.ok(at(4).a<1e-9)});
test('the car park has dust and keeps its moths, and a flash finds dust there',()=>{assert.match(s,/DUSTY=\{subway:1,parking:2\}/);assert.match(s,/DUSTAIR=\{[^}]*parking:\.6/)});
