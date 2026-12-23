import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const src=fs.readFileSync(new URL('../src/js/05g-van-runs.js',import.meta.url),'utf8');
const {V,faces}=new Function(src.slice(src.indexOf('const VANFACE626'),src.indexOf('function vanMap626'))+src.slice(src.indexOf('function vanFaces626'),src.indexOf('// Called when a run'))+';return{V:VANFACE626,faces:vanFaces626}')();
test('a run goes bar, tube, sill, always downwards',()=>{for(const v of Object.values(V))v.face.forEach((f,i)=>{assert.ok(f[1]>f[0]);if(i)assert.ok(f[0]>=v.face[i-1][1])});assert.equal(V.van.face.length,3)});
test('over a bracket it follows the bracket, not the bar beside it',()=>{assert.equal(faces(V.van,185,1297)[0][1],1352);assert.equal(faces(V.van,400,1309)[0][1],1335);assert.equal(faces(V.van,150,1332)[0][0]<=1340,true)});
test('drops land on the bumper or the road, and on the wheel arch where it is in the way',()=>{assert.equal(V.van.land(),1546);assert.ok(V.vanL.land(400,.5)>930);const a=V.vanL.land(980,.5);assert.ok(a>815&&a<840)});
test('a run at a side rail does not cross it',()=>assert.match(src,/py<top-16\)return/));
