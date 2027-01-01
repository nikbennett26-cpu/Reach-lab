import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const src=s.slice(s.indexOf('function fan919('),s.indexOf('function blob918('));
const cl=(v,a,b)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t;
const make=()=>{const out=[];const f=new Function('cl','mix','view','fScale','puff',src.slice(0,src.lastIndexOf('/* the stock cap'))+';return{fan919,fanPuff}')(cl,mix,{s:1},()=>1/1100,(x,y,a,r)=>out.push([x,y,a,r]));return{...f,out}};
test('the stock cap is called Stock and the Chisel throws next to no dust (919)',()=>{assert(s.includes("{id:'pocket',n:'Stock'"));assert.match(s,/id:'slot',n:'Chisel'[^\n]*os:\.06/);assert(s.includes('(cap().os??1)<.1?0:'))});
test('on a bend the outside end of the nozzle fades, the inside end stays where it was',()=>{const{fan919,fanPuff,out}=make(),st={v:600};let e=0;for(let i=0;i<60;i++){const a=i*.06,b=a+.06;e=fan919(st,100*Math.cos(a),100*Math.sin(a),100*Math.cos(b),100*Math.sin(b),6,20,0);if(i===1||i===50)st['e'+i]=e}
 assert(st.e50<-.3,'left side of a ring: the left end is outside');fanPuff(0,0,1,20,.27,0,-.8);const solid=out.at(-1);assert(Math.abs(solid[0]+solid[3]-20)<1e-6,'sharp end at +r');assert(solid[3]<20);for(const o of out.slice(0,-1)){assert(o[3]>0);assert(o[0]-o[3]>=-20*(1+2*.30*.8)-1e-6)}});
test('a straight, calm stroke hardly fades',()=>{const{fan919}=make(),st={v:150};let e=0;for(let i=0;i<40;i++)e=fan919(st,0,i*3,0,i*3+3,3,20,0);assert(Math.abs(e)<.15)});
