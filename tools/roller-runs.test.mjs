import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8'),cut=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t;
/* a flooded edge two metres long, 10 dots to the centimetre */
function edge(seed,passes=3){let q=seed;const M={};M.random=()=>{q=(Math.imul(q,1103515245)+12345)&0x7fffffff;return q/0x7fffffff};for(const k of Object.getOwnPropertyNames(Math))if(k!=='random')M[k]=Math[k];const drips=[],l={};
 const f=new Function('Math','drips','PXCM','L','mat','st','cl',cut('const bunch=','/* where a roller')+';return pour')(M,drips,()=>10,()=>l,()=>({run:1}),{c:[.1,.3,.3]},cl);for(let p=0;p<passes;p++)for(let x=0;x<2000;x+=6)f(x,900,.25,0);return drips}
test('emulsion lets go in a few bunches, with most of the edge clean: never a comb',()=>{for(const seed of [3,17,99,1234]){const d=edge(seed);assert(d.length>=3&&d.length<=34,'runs '+d.length);const x=d.map(v=>v.x0).sort((a,b)=>a-b);let far=0;for(let i=1;i<x.length;i++)far=Math.max(far,x[i]-x[i-1]);assert(far>120,'widest clean stretch '+far);const w=d.map(v=>v.w*2);assert(Math.max(...w)>4.2&&Math.max(...w)<8,'fattest, mm: '+Math.max(...w));assert(Math.max(...w)/Math.min(...w)>1.8,'fat and thin together')}});
test('a run gets thinner on its way and has no flat top',()=>{const runW=new Function('PXCM','cl',cut('function runW(','\n')+';return runW')(()=>10,cl),d={flat:1,w:2.6,fun:2.6,lim:300,ph:0};assert(runW(d,-5,0)<=runW(d,-2,0));assert(runW(d,0,0)>runW(d,60,0)*1.5);assert(runW(d,250,0)<runW(d,60,0)*.85);assert(runW(d,250,1)>runW(d,250,0),'a bead at the end')});
test('the spray keeps its own way of dripping: rollers leave before it',()=>{const f=cut('function feed(','/* emulsion off a roller');assert(f.includes('if(st.b.roll){pour(x,E,e,foot);return}'));assert(!/flat\?/.test(f))});
test('Torch uses the owner\'s night picture where there is one, and only asks for it then',()=>{for(const k of ['shops','gate','panel','shutter','hopper','brick','beck']){const n=statSync(new URL(`../docs/pieces/dark-${k}.webp`,import.meta.url)).size;assert(n>4e4&&n<5e5,k+' '+n)}assert(s.includes("DARK=['shops','gate','panel','shutter','hopper','brick','beck']")&&s.includes("${DARK.includes(id)?'dark':'night'}-${id}.webp"))});
