import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8'),a=s.indexOf('function fl952('),b=s.indexOf('function fLay(',a);
const api=new Function(`const mix=(a,b,t)=>a+(b-a)*t;const luck852=(s,n)=>{const v=Math.sin((s.sd||0)*(12.9+n*7.3)+n*4.1)*43758.5;return v-Math.floor(v)};${s.slice(a,b)};return {fl952,own952,wan952}`)();
test('no two flares open alike, and none goes past its cap (952)',()=>{const v=[];for(let i=1;i<60;i++){const s={sd:i*.137,b:{rg:1}};const F=api.own952(s,.5);assert(F>.1&&F<=1);assert.equal(api.own952(s,0),0,'a calm thin line stays thin');assert(api.own952(s,1)<=1);v.push(F)}assert(Math.max(...v)-Math.min(...v)>.25)});
test('a fill, a leaned pen and the thin caps keep their own rules',()=>{const s={sd:.7,b:{rg:1},zf:1};assert.equal(api.own952(s,.5),.5);const q={sd:.7,b:{rg:0}};assert.equal(api.own952(q,.5),.5);const f={sd:.7,b:{rg:1}},p={sd:.7,b:{rg:1},pen:1,tl:1};assert(Math.abs(api.own952(p,.5)-.5)<=Math.abs(api.own952(f,.5)-.5)+1e-9)});
test('the width wanders slowly: a short ripple looks like a shaking hand',()=>{for(let i=1;i<20;i++){const k=api.fl952({sd:i*.31,b:{rg:1}});let m=0;for(let u=0;u<80;u+=.5)m=Math.max(m,Math.abs(api.wan952(k,u+.5,0)-api.wan952(k,u,0)));assert(m<.2,m)}});
