// ordinary lines round bends (929) and the Needle (930)
import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
test('a bend throws the paint outside, a straight and a slow hand hardly do',()=>{const a=s.indexOf('function bend929('),src=s.slice(a,s.indexOf('\n',a));const f=new Function('cl','mix','view','fScale','cap',src+';return bend929')((x,a,b)=>Math.min(b,Math.max(a,x)),(a,b,t)=>a+(b-a)*t,{s:1},()=>.001,()=>({line:{}}));
 const go=(turn,v)=>{const st={v};let h=0,x=0,y=0,k=0;for(let i=0;i<40;i++){h+=turn;const X=x+5*Math.cos(h),Y=y+5*Math.sin(h);k=f(st,x,y,X,Y,5,20);x=X;y=Y}return k};
 assert.ok(Math.abs(go(0,700))<.01);assert.ok(go(.12,700)>.7&&go(-.12,700)<-.7);assert.ok(Math.abs(go(.12,60))<.3);
 assert.match(s,/buf\[j\+7\]=1\+\.45\*bd/);assert.match(s,/!s\.run&&!cap\(\)\.firm\?bend929/)});
