import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8'),src=s.slice(s.indexOf('function dustAt('),s.indexOf('/* flick off the wall while still moving'));
const run=(pts,v,o={})=>{let A=0;const st={fog:0,dk:1,sf:1,sd:3,fl0:0,...o};new Function('mix','cl','buf','grow','flush','HF','PXCM','view','st','pts','v',`let bn=0;${src};for(let i=1;i<pts.length;i++){const [a,b]=pts[i-1],[c,d]=pts[i],l=Math.hypot(c-a,d-b);st.v=v(i/pts.length);fogOn(st,a,b,(a+c)/2,(b+d)/2,c,d,l,20)}`)((a,b,t)=>a+(b-a)*t,(x,a,b)=>Math.max(a,Math.min(b,x)),{set:q=>A+=q[3]},()=>{},()=>{},true,()=>13,{s:1},st,pts,v);return A};
const line=Array.from({length:160},(_,i)=>[i*8,0]),ring=Array.from({length:200},(_,i)=>[160*Math.cos(i*.0628),160*Math.sin(i*.0628)]);
test('dust hangs where the hand slows down or goes back over a line, and a quick even line stays clean (852)',()=>{
 const even=run(line,()=>900),slows=run(line,t=>t>.6?250:900);assert(slows>even*2+2,even+' '+slows);
 const once=run(ring.slice(0,100),()=>900),twice=run(ring,()=>900);assert(twice>once*2+2,once+' '+twice)});
test('filling back and forth does not fog the letter, and a cap that throws no dust throws none here',()=>{
 const f=t=>t>.6?250:900;assert(run(line,f,{run:4})<run(line,f)*.5);assert.equal(run(line,f,{dk:0}),0);assert.match(s,/st\.dk=erase\|\|b\.roll\|\|st\.b\.fl\|\|S\.col===TAR\|\|!\(cap\(\)\.os\?\?1\)\?0:/)});
test('black out of doors is charcoal, overspray is specks and a fill is streaky in patches (853)',()=>{
 assert.match(s,/OUT\[doc\.surf\]&&doc\.light!==2\?2:1:0/);assert.match(s,/\(Optics\.x-1\.\)\*toe\*light/);assert.match(s,/pow\(hs\(floor\(q\)\+7\.\),5\.\)/);assert.match(s,/pow\(h3\(vec3\(floor\(w\),3\.\)\)\.x,5\.\)/)});
