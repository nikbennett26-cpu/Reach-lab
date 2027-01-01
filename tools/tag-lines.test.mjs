// 925: a letter is not a fill. The owner's tag had fine dark lines in its letters, dust along a bar and a speckled end on every stroke.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const h=fs.readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const cut=n=>{const i=h.indexOf('function '+n+'(');assert.ok(i>0,n);return h.slice(i,h.indexOf('\n',i))};
const {sweepAgain,longRun}=new Function('cl',cut('sweepAgain')+cut('longRun')+'return{sweepAgain,longRun}')((v,a,b)=>Math.max(a,Math.min(b,v)));
const S=()=>({b:{r:10},startX:0,startY:0});
test('the corners of letters are not a fill',()=>{const v=S();sweepAgain(v,40,200);assert.equal(v.run,0);const w=S();for(const p of[[40,200],[90,20],[130,200]]){sweepAgain(w,...p);assert.equal(w.run,0)}});
test('back and forth is',()=>{const s=S();let n=0;for(let i=1;i<8;i++){sweepAgain(s,i%2?200:0,i*15);if(s.run)n++}assert.equal(n,6);assert.ok(s.run>1)});
const line=(dx,dy,L)=>{const k=[];for(let i=0;i<=L;i+=5)k.push([dx*i,dy*i,i]);return{b:{r:10},tk:k}};
test('only a long flat line gets the messy finish',()=>{assert.equal(longRun(line(1,0,320)),1);assert.equal(longRun(line(1,0,100)),0);assert.equal(longRun(line(0,1,260)),0)});
