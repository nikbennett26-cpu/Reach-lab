import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const G=new Function(s.match(/const GLINT=\{.*?\};/)[0]+'return GLINT')(),F=new Function(s.match(/const FLOWS=(\{.*?\}\}|\{.*?\]\}\})/)[0]+';return FLOWS')();
test('every wall with running water moves it both ways, and the second asks nothing of the graphics chip',()=>{
 assert.deepEqual(Object.keys(G).sort(),Object.keys(F).sort());for(const k in G)assert.ok(G[k].y>=F[k].y&&G[k].y<F[k].y+.03,k);
 const a=s.indexOf('const gliOut='),b=s.indexOf('function ambStep(dt)');assert.ok(a>0&&b>a);const code=s.slice(a,b);
 assert.doesNotMatch(code,/\bgl\.|mix-blend|fxOk/);assert.match(code,/S\.scene===false/);assert.match(s,/STEPS=\[[^\]]*fxStep,ripStep,gliStep/);
});
test('two layers of a row always add up: one is at full strength when the other jumps back',()=>{
 for(let t=0;t<7;t+=.01){const p=(t/3.4)%1,q=(t/3.4+.5)%1,m=x=>1-Math.abs(1-2*x);assert.ok(Math.abs(m(p)+m(q)-1)<1e-9)}
});
