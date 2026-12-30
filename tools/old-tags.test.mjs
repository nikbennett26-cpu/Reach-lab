// 860: one solid coat lets an old tag show faintly
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const s=fs.readFileSync('docs/pieces/index.html','utf8');
const src=s.match(/const ghost=(\(b,c\)=>\{.*\});/)[1];
const g=(b,c,o={})=>new Function('erase','st','METAL','S','oldTake','cl','mix','weak','PXCM','return '+src)(!!o.er,{tar:!!o.tar},['#c0c0c0'],{col:o.col||'#ffffff'},()=>o.old!==false,(v,a,b)=>Math.min(b,Math.max(a,v)),(a,b,t)=>a+(b-a)*t,()=>o.weak||0,()=>10)(b,c);
const W=[1,1,1],K=[.05,.05,.05],roll={roll:1,r:50},thin={r:8},fat={r:40};
test('a roller in white shows it most, black hardly',()=>assert.ok(g(roll,W)>.2&&g(roll,K)<g(roll,W)*.4));
test('a thin line stays clean',()=>assert.ok(g(thin,W)<=g(fat,W)*.26));
test('nothing with chrome, tar, rubbing out or a clean wall',()=>{assert.equal(g(roll,W,{col:'#c0c0c0'}),0);assert.equal(g(roll,W,{tar:1}),0);assert.equal(g(roll,W,{er:1}),0);assert.equal(g(roll,W,{old:false}),0)});
