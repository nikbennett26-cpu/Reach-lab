import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
test('the way the can points is only ever a pair, never the number of a leaned flare',()=>{
 for(const m of s.matchAll(/\bs(?:t)?\.lean=(?!=)(.{12})/g))assert.ok(m[1].startsWith('['),m[0]);
 assert.match(s,/Array\.isArray\(st\.lean\)\?st\.lean:\[\.08,\.24\]/)});
const cut=(a,b)=>{const i=s.indexOf(a);assert.ok(i>0,a);return s.slice(i,s.indexOf(b,i))};
test('a line that fails still ends, so the next one can start',()=>{
 const st={done:false},f=new Function('st','endLine','console','let trouble,bn=5,open={},dirtyView;const drips=[1],hiss=()=>{},rollerStop=()=>{},btns=()=>{};'+cut('function endStroke(cancel){','\nfunction endLine')+';endStroke();return[st.done,open,drips.length]');
 assert.deepEqual(f(st,()=>{throw new Error('x')},{error(){}}),[true,null,0])});
test('the wall is never left out for good: the bad line goes, and it is drawn again',()=>{
 let n=0,line=true,t=5000;const code=cut('let drawBad=0;function drawSafe(f=draw){','\n');
 const go=new Function('draw','stroking','endStroke','performance','console','let trouble,cut,dirtyView=false;'+code+';return drawSafe')(()=>{n++;if(line)throw new Error('x')},()=>line,()=>{line=false},{now:()=>t},{error(){}});
 go();assert.equal(line,false);go();assert.equal(n,2)});
