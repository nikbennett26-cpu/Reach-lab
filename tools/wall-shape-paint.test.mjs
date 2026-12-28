import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const src=s.slice(s.indexOf('function settleIn('),s.indexOf('/* ---------- how far each part stands out')),settleIn=new Function(src+'return settleIn')();
const wall=()=>{const W=60,H=60,d=new Uint8Array(W*H*4).fill(255);for(let i=0;i<W*H;i++){d[i*4+1]=128;d[i*4+2]=220;const x=i%W,y=i/W|0;d[i*4+3]=x>=25&&x<35&&y>=25&&y<35?220:128}return{W,H,d,at:(x,y,c)=>d[(y*W+x)*4+c]}};
test('paint gathers on and beside a bolt, one coat is thin right under it, and flat wall is untouched',()=>{const w=wall();settleIn(w.d,w.W,w.H,3.6);assert(w.at(30,24,1)<118,'above '+w.at(30,24,1));assert(w.at(24,30,1)<124,'beside');assert(w.at(30,35,2)<150,'under '+w.at(30,35,2));assert.equal(w.at(10,10,1),128);assert.equal(w.at(10,10,2),220);assert.equal(w.at(30,30,3),220,'the shape itself stays')});
test('the runs still go by the wall as it was, and dry as they did',()=>{assert(s.includes('(q.b?q.b[i>>2]:q.d[i+2])/255)'));assert(s.includes('WA[q]=Math.max(WA[q],.4)'));assert(s.includes('TRAIL=Math.fround(.4)'));assert(s.includes('v2.x+=(1.-rn)*'))});
