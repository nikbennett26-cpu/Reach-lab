import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8'),cut=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b));
test('the shadow starts right of the middle and takes its time to leave the wall',()=>{const doc={light:1,sun:.004,W:4300,H:3225},cl=(v,a,b)=>v<a?a:v>b?b:v;
 const o=new Function('doc','cl','inkOff','outNow','PXCM','surfSc',cut('const sunDir=','\n',).slice(0,0)+s.slice(s.indexOf('const sunDir='),s.indexOf('\n',s.indexOf('let sunW=0')))+'\nlet dirtyView;'+cut('function shadeAt','/* one bird, built')+';return{sunStep,shadeAt}')(doc,cl,false,()=>[.218,.81],()=>10,[0,0,1,1]);
 const edge=()=>{let e=0;for(let x=0;x<=4300;x+=20)if(o.shadeAt(x,1700)>.5)e=x/4300;return e},run=t=>{for(let i=0;i<t*10;i++)o.sunStep(.1)};
 const a=edge();assert(a>.6&&a<.8,'starts at '+a);run(60);const b=edge();assert(a-b>.03&&a-b<.12,'a minute later '+b);run(180);assert(edge()>.3,'four minutes in it is still well on the wall '+edge());run(500);assert(edge()<.1,'and it does leave '+edge())});
