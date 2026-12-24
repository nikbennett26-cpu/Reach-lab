import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const r=f=>readFileSync(new URL('../src/js/'+f,import.meta.url),'utf8');
test('the undo copy is made one layer a frame and is whole before the line is laid',()=>{
 const s=r('17b-undo.js'),code=s.slice(s.indexOf('let uJobs646'),s.indexOf('function uAfter'));
 const lay=n=>({c:{width:4,n}}),frames=[];let made=[];
 const env={inkG:[1],colG:[],washG:[],buffPass:[],v126SnapLM:()=>null,recList:()=>[],cloneC:c=>{made.push(c.n);return {n:c.n}},requestAnimationFrame:f=>frames.push(f),baked:lay('baked'),idm:lay('idm'),ghost:lay('ghost'),ghostC:lay('ghostC'),smearC:lay('smearC'),metalOn:false,etchOn:false,fjOn:false,satOn:false,SAT:null,overOn:false,BM:null};
 const k=Object.keys(env),api=new Function(...k,'let uPend=null;'+code+'return {later:uLater646,finish:uFinish646,get b(){return uPend}}')(...k.map(q=>env[q]));
 api.later();assert.equal(made.length,0,'nothing is copied before the first dot');
 frames.shift()();assert.equal(made.length,1);frames.shift()();assert.equal(made.length,2);
 api.finish();assert.deepEqual([api.b[0],api.b[1],api.b[9],api.b[10],api.b[11]].map(q=>q.n),['baked','idm','ghost','ghostC','smearC']);
 const n=made.length;while(frames.length)frames.shift()();assert.equal(made.length,n,'the frame loop stops once it is whole');
 assert.ok(/uFinish646\(\)/.test(r('18-pointer-input.js')));assert.match(s,/tool==='draw'\)uLater646\(\);else uPend=uSnap\(\)/);
});
test('the shared reading of the wall is only in place while a line is being finished',()=>{
 const s=r('15d-stroke-run-cleanup.js');assert.match(s,/function end0\(\)\{[^\n]*try\{[^\n]*quickLayer646[^\n]*end0646\(\)\}finally\{quickOver646\(\)\}/);
 assert.match(s,/for\(const k of QUICKOPS646\)delete q\.ctx\[k\]/);
});
test('the faster noise gives the very same numbers',()=>{
 const s=r('15j-dye-concentration.js'),i=s.indexOf('function noise522'),fn=new Function(s.slice(i,s.indexOf('\n}',i)+2)+'return noise522')();
 const h=(x,y,z)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)^z;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
 const old=(x,y,z)=>{const a=Math.floor(x),b=Math.floor(y),f=x-a,g=y-b,u=f*f*(3-2*f),v=g*g*(3-2*g);return(h(a,b,z)*(1-u)+h(a+1,b,z)*u)*(1-v)+(h(a,b+1,z)*(1-u)+h(a+1,b+1,z)*u)*v};
 for(let k=0;k<400;k++){const x=k*1.37-90,y=k*.73-40;assert.ok(Math.abs(fn(x,y,k*7)-old(x,y,k*7))<1e-12)}
});
test('the wall rests behind the pen screen, but never while writing or playing back',()=>{
 const m=r('19-frame-loop-lighting.js').match(/function wallRests646[\s\S]*?return false;/)[0];for(const w of ['down','playOn','playTail','sheetAt646'])assert.ok(m.includes(w),w);
});
test('the slow texture step after a lift gives way every few milliseconds and stops if the wall changes',()=>{
 const s=r('15c-stroke-sag-runs.js');assert.match(s,/from646>3\)\{row646=j;liftQ\.unshift\(rows646\);return\}/);assert.match(s,/rows646=\(\)=>\{if\(grainV!==wallKey\)/);
});
