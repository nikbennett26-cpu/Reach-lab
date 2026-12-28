import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8'),i=s.indexOf('const mattIn=');
const cl=(v,a,b)=>Math.min(b,Math.max(a,v)),clocks=new Function('cl','mat',s.slice(i,s.indexOf('\n',i))+';return[mattIn(),freshFor()]');
test('spray is matt in seconds, sooner on bare concrete than on tiles',()=>{const[c]=clocks(cl,()=>({dry:20})),[t,f]=clocks(cl,()=>({dry:75}));assert(c<4&&t<=11&&c<t);assert(f<2.5&&f>1)});
test('the wet shine follows both clocks and never works on a colour below nothing',()=>{assert(s.includes('shineD[k*4+1]=g'));assert(s.includes('vec3 c=max(t.rgb/t.a,vec3(.0001));'));assert(s.includes('!WF[k]'),'rollers stay flat')});
