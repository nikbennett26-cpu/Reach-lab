import test from 'node:test';import assert from 'node:assert';import fs from 'node:fs';
const s=fs.readFileSync('docs/pieces/index.html','utf8'),fn=n=>{const i=s.indexOf('function '+n+'(');assert.ok(i>0,n);return s.slice(i,s.indexOf('\nfunction ',i+5))};
test('flares start in different ways (953)',()=>{const f=new Function('mix',fn('feet953')+';return feet953')((a,b,t)=>a+(b-a)*t);const n=[0,0,0,0];for(let i=0;i<1000;i++)n[f(()=>i/1000).ft]++;for(const k of n)assert.ok(k>150,String(n));assert.ok(f(()=>.1).z===undefined)});
test('a foot is laid once, for a fat cap in Flare, never in a fill, and brings no flood',()=>{const t=fn('foot953');assert.match(t,/s\.ft953\|\|s\.zf\|\|s\.er\|\|s\.auto/);assert.match(t,/s\.calm=60/);assert.match(t,/s\.calm=was/);assert.match(t,/wallAt\(X,Y\)/)});
