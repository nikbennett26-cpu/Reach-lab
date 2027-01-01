// 936: a line by hand swells and thins like the real tags the owner sent. Runs the page's own code.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const h=fs.readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const a=h.indexOf('const wave936='),src=h.slice(a,h.indexOf('\nfunction dustAt',a)),luck=h.match(/^const luck852=.*$/m)[0];
const mk=(firm)=>new Function('cap','cl','mix',luck+src+';return natural936')(()=>({firm}),(v,x,y)=>Math.min(y,Math.max(x,v)),(x,y,t)=>x+(y-x)*t);
const draw=(P,firm=0,sd=.37)=>{const f=mk(firm),s={sd,len:0},o=[];for(let i=1;i<P.length;i++){const[x0,y0]=P[i-1],[x1,y1]=P[i],l=Math.hypot(x1-x0,y1-y0);o.push(f(s,10,10,x0,y0,x1,y1,l,1/60));s.len+=l}return o};
const line=n=>Array.from({length:n},(_,i)=>[i*4,0]),sd=v=>{const m=v.reduce((a,b)=>a+b)/v.length;return Math.sqrt(v.reduce((a,b)=>a+(b-m)**2,0)/v.length)/m};
test('a straight line swells by 5 to 14%, smoothly, with no shake',()=>{let t=0;for(let k=0;k<12;k++){const w=draw(line(400),0,.1+k*.317).map(o=>o[0]);t+=sd(w);for(let i=1;i<w.length;i++)assert(Math.abs(w[i]-w[i-1])<.35,'no jump');assert(Math.min(...w)>6&&Math.max(...w)<14.5)}t/=12;assert(t>.05&&t<.14,t)});
test('the stock cap is the steadiest',()=>{let a=0,b=0;for(let k=0;k<8;k++){a+=sd(draw(line(400),1,.1+k*.3).map(o=>o[0]));b+=sd(draw(line(400),0,.1+k*.3).map(o=>o[0]))}assert(a<b*.6)});
test('a tight bend carries more paint width than a straight',()=>{let d=0;for(let k=0;k<12;k++){const c=Array.from({length:60},(_,i)=>[30*Math.cos(i*.1),30*Math.sin(i*.1)]);const m=v=>v.reduce((a,b)=>a+b[0],0)/v.length;d+=m(draw(c,0,.1+k*.3).slice(20))-m(draw(line(60),0,.1+k*.3).slice(20))}assert(d/12>1)});
test('the line never leaves the hand by more than a tenth of its width',()=>{for(const o of draw(line(500)))assert(Math.hypot(o[1],o[2])<1)});
test('not in Flare, Quick fill, for rollers or the eraser',()=>assert(h.includes('if(len>.5&&s.live&&!s.er&&!b.fl&&!b.roll&&!s.auto)[rr,nx9,ny9]=natural936(')));
