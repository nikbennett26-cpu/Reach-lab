import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t;
test('a fresh tin always has a clean cap, and only a long rest clogs one',()=>{
 const src=s.match(/const clogs=\{\},secs=.*?:0\};/)[0];let now=0;const S={cap:'orange',col:'#111',clog:true};
 const f=new Function('S','cap','cl','performance',src+';return{clogs,clogOf,tin}')(S,()=>({}),cl,{now:()=>now*1000});
 f.clogs[f.tin()]={v:0,t:0};now=240;assert.equal(f.clogOf(),0,'four minutes is nothing');now=900;assert(f.clogOf()>.5);S.col='#222';assert.equal(f.clogOf(),0,'a new colour is a new tin')});
test('no flying drop is a perfect circle, and none is big',()=>{assert(!/puff\([^;]*,6,Math\.max\(1\.200/.test(s),'the old blobs are gone');assert(s.includes('function fleck('));assert(s.includes('if(b.w>1.5){'));
 const m=s.match(/fleck\(x1\+Math\.cos\(g\)\*q,y1\+Math\.sin\(g\)\*q,u\*\(([\d.]+)\+([\d.]+)\*/);assert(+m[1]+ +m[2]<.15,'under a millimetre and a half')});
test('one pass from far back is see-through, close up it is solid',()=>{
 const i=s.indexOf('function brush('),src=s.slice(i,s.indexOf('\nconst cssLine',i)),CAPS=new Function('return '+s.match(/const CAPS=(\[[\s\S]*?\]);/)[1])();
 const brush=new Function('cl','mix','rollB','PXCM','return '+src)(cl,mix,()=>0,()=>7.4);
 for(const c of CAPS.filter(c=>!c.roll)){const near=brush(c,8),far=brush(c,40),th=b=>b.rate/b.rate0*c.solid*b.r/(brush(c,11.6).r);assert(1-Math.exp(-th(near))>.93,c.id+' close');const a=1-Math.exp(-th(far));assert(a>.35&&a<.9,c.id+' far '+a.toFixed(2));assert(c.line?far.edge>=4:far.edge<near.edge)/* the fat caps keep a clean edge right back (920) */}});
