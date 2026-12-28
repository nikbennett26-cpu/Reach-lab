import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const src=fs.readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const cut=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
const {closedAt,inside}=new Function(cut('function boxMax(','const flip=')+cut('function closedAt(','/* dragging a lid')+cut('function inside(','/* ---------- drop a colour')+';return{closedAt,inside}')();
const W=160,H=120,wall=new Uint8Array(W*H).fill(1),ring=(cx,cy,r,gap=0)=>{const m=new Uint8Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const d=Math.hypot(x-cx,y-cy),a=Math.atan2(y-cy,x-cx);if(Math.abs(d-r)<2&&Math.abs(a)>gap)m[y*W+x]=1}return m};
test('a colour dropped in a closed letter fills that letter and nothing else (815)',()=>{const m=ring(45,60,30),n=ring(115,60,30);for(let i=0;i<m.length;i++)if(n[i])m[i]=1;const h=closedAt(m,wall,W,H,45,60);assert.ok(h);const p=h.parts[0].m;assert.ok(p[60*W+45]&&p[60*W+70]);assert.ok(!p[60*W+115]&&!p[5*W+80])});
test('a small gap in the line is bridged, an open letter is not filled',()=>{assert.ok(closedAt(ring(80,60,40,.06),wall,W,H,80,60));assert.equal(closedAt(ring(80,60,40,1),wall,W,H,80,60),null);assert.equal(closedAt(ring(45,60,30),wall,W,H,120,60),null)});
test('distance inside a shape',()=>{const m=new Uint8Array(W*H);for(let y=20;y<61;y++)for(let x=20;x<101;x++)m[y*W+x]=1;const D=inside(m,W,H,2);assert.equal(D[40*W+60],42);assert.equal(D[10*W+10],0)});
test('Quick fill sprays with the picked cap at the set distance',()=>{assert.match(src,/<h2>Quick fill<\/h2>/);assert.doesNotMatch(src,/Street fill/);const l=cut('function layFill(','function autoStep');assert.match(l,/B=brush\(c,S\.dist,S\.press\)/)});
