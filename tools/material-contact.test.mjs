import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
const s=readFileSync(new URL('../src/js/15k-material-contact.js',import.meta.url),'utf8');
const {dist,patch}=vm.runInNewContext(s+';({dist:material206Dist,patch:material206Patch})',{clamp:(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),sm:v=>v*v*(3-2*v)});
test('ink contact ramps up at a seal and recovers without a width jump',()=>{
 const v=[];for(let d=-18;d<9;d+=.2)v.push(patch(d,true,17,0,4,40)?.scale??1);
 assert(v.every((x,i)=>!i||Math.abs(x-v[i-1])<.01));
 assert(Math.max(...v)>1.04&&Math.min(...v)>.97);
 assert.equal(patch(15,false,17,0,4,40),null);
 assert.equal(patch(-15,false,17,0,4,40),null);
 const frame=patch(-9,true,17,.35,4,40);
 assert(frame.rough>.8&&frame.coat<.95);
});
test('portrait cropped top and right of the pane do not produce fake seal contact',()=>{
 const z=[60,0,340,700];
 assert.equal(dist(z,64,300,1),4);
 assert.equal(dist(z,339,299,1),279);
 assert.equal(dist(z,150,4,1),90);
 assert.equal(dist(z,150,696,1),4);
});
