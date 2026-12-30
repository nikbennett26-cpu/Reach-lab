import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const src=fs.readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const a=src.indexOf('function turnRing('),b=src.indexOf('/* flick off the wall while still moving',a);
const make=new Function('blast','fSize','wallAt','S','cl','const PRS=()=>S.press,cap=()=>({roll:1});'+src.slice(a,b)+';return turnRing');
/* paints a path and gives back where rings landed */
function run(P,R=10){const hits=[];const f=make((x,y)=>hits.push([x,y]),F=>[2,2+(R-2)*F],()=>true,{press:.7},(v,l,h)=>Math.max(l,Math.min(h,v)));const s={b:{rg:1,ring:1,den:1,r:R},cu:0};let [x,y]=P[0];for(const[X,Y]of P.slice(1)){const d=Math.hypot(X-x,Y-y),n=Math.ceil(d/2),x0=x,y0=y;for(let i=1;i<=n;i++){x=x0+(X-x0)*i/n;y=y0+(Y-y0)*i/n;f(s,x,y,d/n,1)}}return hits.filter((h,i)=>i%6===0)}
test('back and forth leaves a ring at every turn',()=>{const P=[];for(let i=0;i<8;i++)P.push([i%2?200:0,i*9]);const h=run(P);assert.equal(h.length,6);h.forEach((q,i)=>assert.ok(Math.abs(q[0]-(i%2?0:200))<8,`ring ${i} sits at the turn`))});
test('upright fills too',()=>{const P=[];for(let i=0;i<8;i++)P.push([i*9,i%2?200:0]);assert.equal(run(P).length,6)});
test('letters keep clean corners and bends',()=>{assert.equal(run([[0,0],[30,100],[60,10],[90,100],[120,0]]).length,0,'W');assert.equal(run([[0,0],[200,0],[200,200],[0,200]]).length,0,'square corner');const O=[];for(let i=0;i<=80;i++)O.push([60*Math.cos(i/10),60*Math.sin(i/10)]);assert.equal(run(O).length,0,'O')});
test('a fill turns on lines of their own, a letter never does (813)',()=>{const zt=P=>{const f=make(()=>{},F=>[2,2+8*F],()=>true,{press:.7},(v,l,h)=>Math.max(l,Math.min(h,v)));const s={b:{rg:1,ring:1,den:1,r:10},cu:0};let[x,y]=P[0];for(const[X,Y]of P.slice(1)){const n=Math.ceil(Math.hypot(X-x,Y-y)/2),a=x,b=y;for(let i=1;i<=n;i++){x=a+(X-a)*i/n;y=b+(Y-b)*i/n;f(s,x,y,2,1)}}return!!s.zt};
 assert.ok(zt([[0,0],[200,9],[0,18]]));assert.ok(!zt([[0,0],[30,100],[60,10],[90,100],[120,0]]));
 const FB=+src.match(/const FB=([\d.]+)/)[1];assert.ok(FB>.4&&FB<.8,'the middle of a pass is see-through, its edges make the mark')});
