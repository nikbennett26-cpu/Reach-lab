import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8'),i=s.indexOf('const thirst=');
const lim=new Function('cl','return '+'(()=>{'+s.slice(i,s.indexOf('\n',i))+';return runLim})()')((v,a,b)=>Math.min(b,Math.max(a,v)));
const many=w=>{const a=[];for(let k=0;k<4000;k++)a.push(lim(1,w));a.sort((x,y)=>x-y);return{mid:a[2000],top:a[3999]}};
test('a run goes a hand and now and then further on tiles, and only a few cm on bare concrete',()=>{const t=many({run:1.45,por:0}),c=many({run:.72,por:.28}),b=many({run:.42,por:.62});assert(t.mid>3&&t.mid<8,'tiles '+t.mid);assert(t.top>20&&t.top<32,'tiles top '+t.top);assert(c.mid<3&&c.top<11,'concrete '+c.top);assert(b.top<c.top)});
test('walls with a length of their own keep it',()=>assert(many({run:1.15,por:.04,len:.24}).top<19));
test('close lines keep their edge on fresh paint, a far mist still sinks in',()=>{assert(s.includes('if(Rx<.5)x*=min(1.,wetOn*(1.+.19*slick-.22*absorb))'));assert(s.includes('mix(.16,1,cl(((st.b?.sp??.5)-.25)/.6,0,1))'))});
