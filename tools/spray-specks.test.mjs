import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
/* the two small sums the graphics chip does for every point of a mist, run here as plain script */
const src=s.slice(s.indexOf('float spot('),s.indexOf('`;\n/* one puff of spray')),js=src.replace(/float (\w+)\(([^)]*)\)\{/g,(m,n,a)=>`function ${n}(${a.replace(/float /g,'')}){`).replace(/float /g,'let ');
const cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,v)=>{const t=cl((v-a)/(b-a),0,1);return t*t*(3-2*t)},haze=+s.match(/#define HAZE ([\d.]+)/)[1];
const make=(sharp,fine=haze,hard=0,quiet=1)=>new Function('clamp','mix','smoothstep','exp','min','Gk','gH','gR','gQ',`let gT=.5,gT2=.5,rL=0,rZ=0;${js};return(th,a,b)=>{gT=a;gT2=b;return drops(th)}`)(cl,mix,ss,Math.exp,Math.min,{x:sharp,y:sharp},fine,hard,quiet);
/* wide: how far apart the readings of the grain are. All of 0 to 1 close up; from far off the picture is read small and they lie near the middle */
const N=60,look=(f,th,wide=1)=>{const g=i=>.5+((i+.5)/N-.5)*wide;let m=0,v=0;for(let i=0;i<N;i++){let q=0;for(let j=0;j<N;j++)q+=f(th,g(i),g(j))/N;/* the fine mist runs together in the eye, the big specks don't */m+=q;v+=q*q}m/=N;return{m,sd:Math.sqrt(Math.max(0,v/N-m*m))}};
test('a mist is as light or dark as the paint in it, close up and from far off',()=>{
 for(const sharp of[0,1])for(const th of[.05,.2,.5,1,1.6,2.4]){const a=1-Math.exp(-th),q=look(make(sharp),th,sharp?1:.4);assert(Math.abs(q.m-a)<.035,`sharp ${sharp}, ${a.toFixed(2)} of the wall covered, shows ${q.m.toFixed(3)}`)}});
test('solid paint has no pin holes, and bare wall no paint',()=>{const f=make(1);for(let i=0;i<=20;i++)for(let j=0;j<=20;j++){assert(f(5.4,i/20,j/20)>.999);assert.equal(f(0,i/20,j/20),0)}});
test('half of it is fine mist: softer than all specks, still not smooth',()=>{const th=-Math.log(.5),both=look(make(1),th).sd,specks=look(make(1,-1.2),th).sd;assert(both<specks*.75&&both>specks*.3,`${both.toFixed(2)} against ${specks.toFixed(2)}`)});
test('down in a dark groove it is a dull film, and a run keeps a clean edge',()=>{assert(look(make(1,haze,0,0),.7).sd<.01);const f=make(1,haze,1);assert.equal(f(.35,.1,.1),0);assert.equal(f(1.6,.9,.9),1)});
test('specks are worked out as the wall is drawn, never kept in the layer as squares',()=>{assert(!/\bdots\(/.test(s));assert(s.includes('GRAIN=(()=>{'));assert(s.includes('grainU(u,px)'));
 /* sizes and slopes are asked for before anything is left out, or a tablet's chip gets them wrong beside bare wall */const m=s.slice(s.indexOf('float steep='),s.indexOf('float steep=')+900);assert(m.indexOf('dFdx(c0)')<m.indexOf('if(t.a<=0.)'));assert(!/texture\(Gr/.test(s),'the grain is always read at a size worked out beforehand')});
test('a layer with nothing on it is not drawn, and anything that lands on it counts',()=>{assert(s.includes('if(!live&&blank.has(l.tex))return;'));assert(/const target=\(o\)=>\{if\(o\)\{blank\.delete\(o\)/.test(s));assert(/const blit=\([^)]*\)=>\{real\(a\);real\(b\);blank\.delete\(b\)/.test(s));assert(s.includes("newLayer('Reference');blank.delete(l.tex)"))});
test('dust round a line shows where paint and what is under it are far apart, and flares and rollers have none of it',()=>{assert.match(s,/float dusty\(float k\)/);assert.match(s,/n\.a=dusty\(n\.a\)/);assert(s.includes('if(!erase&&!b.roll&&!st.b.fl){underTake()'),'only plain spray');assert(s.includes('surf,wetTex,undT,shineTex'),'its picture is not thrown away');
const g=(a,b)=>{const d=a-b;return ss(.32,.78,Math.abs(d))*(d>0?1:.6)};assert(g(.95,.09)>.95);assert(g(.05,.93)>.5);assert(g(.05,.47)<.1);assert(g(.95,.27)>g(.95,.44)*1.5)});

test('mist in the air never lands, stays out of saved pictures and has chance of its own',()=>{const a=s.slice(s.indexOf('const airB='),s.indexOf('function airDraw(M)'));assert(!a.includes('Math.random'));assert(!/\bpuff\(|\bwet\(/.test(a));assert(s.includes('if(calm.matches||!(dt>0))return;const u=airU(),x0=s.ax'));const r=s.slice(s.indexOf('function render(w,h'),s.indexOf('function render(w,h')+2600);assert(!r.includes('airDraw'));assert(s.includes("if(s.live&&!s.er&&!s.auto&&!inkOff){const R=swing()?fSize(s.F||0)[1]:b.r;airPuff("))});
test('a little overspray settles round every line, almost none from the sharpest caps',()=>{assert(s.includes('g=max(g,Hz*'));assert(s.includes('q?st.hz:0'));assert(s.includes('st.hz=.34*mix(.2,1,'))});
