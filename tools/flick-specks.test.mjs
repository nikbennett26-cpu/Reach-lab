import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../src/js/15b-stroke-wet-look.js',import.meta.url),'utf8');
const range=source.slice(source.indexOf('function fleckSize217'),source.indexOf('function flingDropsLegacy217'));
const get=env=>vm.runInNewContext(range+'\n;({fleckSize217,fleckCanRun217,advanceFleck217})',env);
test('a fast flick leaves progressively smaller specks, and only larger wet dots can move',()=>{
 const {fleckSize217,fleckCanRun217}=get({});
 assert(fleckSize217(8,0,.5)>fleckSize217(8,.8,.5));
 assert.equal(fleckSize217(50,0,1),3.2);
 const smooth={rough:.03,absorb:.03};
 assert(fleckCanRun217(smooth,1.4,.75,.72,.2));
 assert(!fleckCanRun217(smooth,.7,.75,.72,.2));
 assert(!fleckCanRun217(smooth,1.4,.75,.72,.85));
 assert(!fleckCanRun217({rough:.52,absorb:.15},1.4,.75,.72,.2));
});
test('a short fleck trail stays attached and stops instead of crossing a covered seam',()=>{
 const points=[];
 const g={save(){},restore(){},setTransform(){},beginPath(){},moveTo(x,y){points.push([x,y])},lineTo(x,y){points.push([x,y])},stroke(){}};
 const {advanceFleck217}=get({down:false,dpr:1,baked:{x:g},gDir:()=>({x:0,y:1,m:1}),v126Visible:(x,y)=>y<9,dirty:false});
 const d={x:5,y:2,dead:false,fleck217:{length:12,duration:.6,age:0,walk:0,w:1,col:'#141414'}};
 for(let i=0;i<60&&!d.dead;i++)advanceFleck217(d,.016);
 assert(d.dead&&d.y>8&&d.y<9);
 assert.deepEqual(points[0],[5,2]);
 assert(points.every(([x,y])=>x===5&&y<9));
});
