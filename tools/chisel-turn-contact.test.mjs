import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {runInNewContext} from 'node:vm';

const source=readFileSync(new URL('../src/js/08-drawing.js',import.meta.url),'utf8');
const region=source.slice(source.indexOf('function chiselAdvanceContact('),source.indexOf('function chiselSweep('));
const st={};
const {chiselAdvanceContact:step,chiselLift206:lift,chiselLiftPath206:shape}=runInNewContext(region+'\n;({chiselAdvanceContact,chiselLift206,chiselLiftPath206})',{clamp:v=>Math.min(1,Math.max(0,v)),stroke:st});
const turn=(o,side=1,a=0)=>{for(const p of [[0,0],[4,0],[8,0],[8,4*side]])step(o,...p,16,a)};

test('straight marks and sub-pixel jitter do not lift a corner',()=>{
 const o={};
 for(const p of [[0,0],[4,0],[4.2,.1],[8,0],[8.2,-.15],[12,0]])step(o,...p,16,0);
 assert.equal(o.chisel206.k,0);
});

test('opposing turns select opposing corners and contact steadily settles after the turn',()=>{
 const o={},p={};turn(o,1);turn(p,-1);
 assert.equal(o.chisel206.sx,p.chisel206.sx);
 assert.equal(o.chisel206.sy,-p.chisel206.sy);
 assert.ok(o.chisel206.k>.08&&o.chisel206.k<.18);
 for(let y=8;y<=84;y+=4){const before=o.chisel206.k;step(o,8,y,16,0);assert.ok(o.chisel206.k<=before)}
 assert.equal(o.chisel206.k,0);
});

test('lift withdraws exactly one corner without narrowing the blade',()=>{
 turn(st);const l=lift(8,1.1);
 assert.ok(l>.35&&l<=1.45);
 const arcs=[];
 shape({arc:(x,y,r,a,b)=>arcs.push({x,y,r,a,b}),closePath(){}},8,4,1.1,st.chisel206,l);
 assert.equal(arcs.length,4);
 const normals=[[-6.9,-2.9],[6.9,-2.9],[6.9,2.9],[-6.9,2.9]];
 const changed=arcs.filter((p,i)=>Math.abs(p.y-normals[i][1])>.001);
 assert.equal(changed.length,1);
 assert.ok(arcs.every((p,i)=>p.x===normals[i][0]&&p.r===1.1));
 assert.equal(lift(8,4),0);
});

test('the corner model is stroke-local, seeded by geometry only, and ignores disconnected moves',()=>{
 const a={},b={};turn(a,1,.4);turn(b,1,.4);
 assert.deepEqual(a,b);
 step(a,140,160,16,.4);
 assert.equal(a.chisel206.k,0);
 assert.ok(b.chisel206.k>0);
});
