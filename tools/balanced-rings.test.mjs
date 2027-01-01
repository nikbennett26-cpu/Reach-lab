// 926: every stop of a fat cap held back leaves the same ring, however long the finger rests. The owner: "The rings didn't feel balanced on ours".
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const h=fs.readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const src=h.slice(h.indexOf('const RD='),h.indexOf('function ordinaryEndRing('));
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
function K(cap={line:{},ring:1,rings:12},dist=14){const out=[],buf=new Float32Array(8);const puff=(x,y,a,r)=>out.push({x,y,a,r});
 const f=new Function('cl','mix','cap','S','puff','buf','bn','thinB','thinN','view','fScale',src+';return{RD,ringLine,rest926,leave926,corner926,end926}')(cl,mix,()=>cap,{dist},puff,buf,1,{set(){}},0,{s:1},()=>.001);
 return{...f,out,sum:(x,y)=>out.filter(p=>Math.hypot(p.x-x,p.y-y)<1).reduce((n,p)=>n+p.a,0)}}
const S=()=>({b:{r:10,ring:1},sf:1,len:0,startX:0,startY:0,x:200,y:0,v:0});
test('a line has the same ring at its start whether the finger rested there or not',()=>{for(const n of[0,2,8,24]){const k=K(),s=S();for(let i=0;i<n;i++)k.rest926(s,0,0,1/60,.01);k.leave926(s,0,0);if(n!==1)assert.ok(Math.abs(k.sum(0,0)-k.RD)<.01,n+' '+k.sum(0,0))}});
test('a slow lift leaves as much at the end as at the start, a fast one a paler ring',()=>{const k=K(),s=S();s.len=200;k.end926(s,0);assert.ok(Math.abs(k.sum(200,0)-k.RD)<.01);const q=K(),f=S();f.len=200;f.v=2000;q.end926(f,0);assert.ok(q.sum(200,0)<k.RD*.7&&q.sum(200,0)>k.RD*.5)});
test('a sharp corner gets one ring, a round bend none',()=>{const go=P=>{const k=K(),s=S();s.rg7=-99;let o=P[0];for(const p of P.slice(1)){k.corner926(s,...p,Math.hypot(p[0]-o[0],p[1]-o[1]));o=p}return k.out};const V=[];for(let i=0;i<30;i++)V.push([i*2,i*3]);for(let i=1;i<30;i++)V.push([58+i*2.6,87-i*2.4]);const c=go(V);assert.ok(c.length>0);assert.ok(c.every(p=>Math.hypot(p.x-58,p.y-87)<4));const O=[];for(let i=0;i<60;i++)O.push([40*Math.cos(i/9),40*Math.sin(i/9)]);assert.equal(go(O).length,0)});
test('only the fat caps, held back, and never in Flare',()=>{assert.equal(K().ringLine(S()),true);assert.equal(K(undefined,8).ringLine(S()),false);assert.equal(K({ring:0}).ringLine(S()),false);const f=S();f.b.fl=1;assert.equal(K().ringLine(f),false)});
