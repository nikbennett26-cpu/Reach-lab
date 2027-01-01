// 940: quick lines finish in different ways, and quick bends throw a little dust off their outer edge. Runs the page's own code.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const h=fs.readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const cut=(a,b)=>{const i=h.indexOf(a),j=h.indexOf(b,i);assert(i>0&&j>i,a);return h.slice(i,j)};
const luck=h.match(/^const luck852=.*$/m)[0],patch=h.match(/^const patch866=.*$/m)[0],cl=(v,x,y)=>Math.min(y,Math.max(x,v));
const pick=()=>new Function(luck+';'+cut('const ENDS940=','function end940(')+';return pick940')();
test('never the same ending twice running, and all five turn up',()=>{for(const k of[.1,.5,1]){const f=pick(),n={};let last='';for(let i=0;i<300;i++){const e=f({sd:.031+i*.137},k,.3,false);assert.notEqual(e,last);last=e;n[e]=(n[e]||0)+1}assert.equal(Object.keys(n).length,5);assert(Math.max(...Object.values(n))<130,JSON.stringify(n))}});
test('the fork is one of many now',()=>{const f=pick();let n=0;for(let i=0;i<300;i++)n+=f({sd:.031+i*.137},.8,.2,false)==='fork';assert(n<80,n)});
test('a line that is already worn through never ends in a fork or a cone',()=>{const f=pick();for(let i=0;i<200;i++)assert(!['fork','cone'].includes(f({sd:.02+i*.171},.9,.2,true)))});
const bend=(o={})=>{const out=[],f=new Function('cap','cl','PRS','pace938','haze852',patch+';'+cut('function bendDust940(','function drop938(')+';return bendDust940')(()=>({os:.5}),cl,()=>.9,()=>o.pace??1,(...q)=>out.push(q));const s={og941:o.dry??1,dk9:o.dk??.3,len:200,sd:.4,b:{vl:0},run:o.run,tar:o.tar,rv9:o.rv9};for(let i=0;i<40;i++){s.len+=5;f(s,i*5,0,i*5+5,0,5,10)}return out};
test('dust on the outside of a quick bend only',()=>{const a=bend(),b=bend({dk:-.3});assert(a.length>20);assert(a.every(q=>q[2]<0)&&b.every(q=>q[2]>0));assert(Math.max(...a.map(q=>Math.abs(q[2])))<24,'stays near the line')});
test('none on a straight, for a slow hand, in a fill or with tar',()=>{for(const o of[{dk:.02},{pace:0},{run:2},{rv9:2},{tar:1}])assert.equal(bend(o).length,0)});
test('solid paint keeps a clean edge: dust only where the line has gone dry (941)',()=>{assert.equal(bend({dry:0}).length,0);const sum=o=>bend(o).reduce((n,a)=>n+a[4],0);assert(sum({dry:.3})<sum({dry:.9})*.6);assert(/const w=M\*dry\*/.test(h))});
test('dust under a fast line stays on one side of it (941)',()=>{const c=cut('function underDust(','const ENDS940=');assert(c.includes('nx=-dy/l*sd,ny=dx/l*sd'))});
test('no ending narrows to a point (943)',()=>{const c=cut('function end940(','function awayLift(');assert(!c.includes("'edge'")&&!h.match(/ENDS940=\[[^\]]*edge/));assert(c.includes('G=.94+.40*l(2)')&&c.includes('mix(.94,1.06,l(2))'));const fl=cut('function flare()','function endStroke(');assert(fl.includes('op9=vy<.28?.10:'))});
test('the lines that go fat, thin and fat again come as often as in 941 (943)',()=>{const c=cut('function drop938(','/* ENDS OPEN OUT (937)');for(const a of['l:8+9*L(1)','p.a+=p.l+2+8*L(','p.l=8+11*L(','br=L(o+4)>.38?'])assert(c.includes(a),a)});
