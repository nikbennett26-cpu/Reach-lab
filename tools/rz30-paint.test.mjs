import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=f=>fs.readFileSync(new URL('../src/js/'+f,import.meta.url),'utf8');
const src=read('15q-rz30-paint.js'),dye=read('15j-dye-concentration.js');
const cut=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const make=(playOn=false)=>new Function('playOn','demo','clamp',cut(dye,'function noise522','// How thin the coat is')+cut(src,'function solid530','function rzFinish530')+';return {solid530,rzWear530,rzCover530,rzFibre530}')(playOn,false,(v,a=0,b=1)=>Math.max(a,Math.min(b,v)));
const k=make();
const mean=(w,key)=>{let t=0,n=0;for(let u=-12;u<12;u+=.31)for(let r=0;r<300;r+=7){t+=k.rzFibre530(u,r,w,77)[key];n++}return t/n};
test('only the RZ30 gets this paint, and old recordings keep their look',()=>{
 assert.ok(k.solid530({id:'bpm85'}));assert.ok(!k.solid530({id:'eptm05'}));
 assert.ok(!make(true).solid530({id:'bpm85'}));assert.ok(make(true).solid530({id:'bpm85',_rzPaint530:1}))});
test('a primed RZ30 covers the wall',()=>assert.ok(k.rzCover530(1)>.98&&k.rzCover530(.3)<.92));
test('a fresh nib leaves no gaps and only faint lines',()=>{assert.equal(k.rzWear530({fray:0,round:0,mush:0}),0);assert.equal(mean(0,'gap'),0);assert.ok(mean(0,'shade')<.04)});
test('a worn nib shows its fibres but still mostly covers',()=>{assert.ok(mean(1,'shade')>mean(0,'shade')*2);const g=mean(1,'gap');assert.ok(g>.002&&g<.15,String(g))});
test('light walls no longer turn RZ30 silver into thin white paint',()=>assert.match(dye,/lightPaintDrain522\(s,ink\)\{\n if\(demo\|\|!stroke\|\|!upright\|\|solid530\(pen\)/));
