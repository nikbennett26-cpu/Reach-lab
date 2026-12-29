import fs from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import test from 'node:test';
const s=fs.readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf-8'),code=s.slice(s.indexOf('const CAN_ROOMS='),s.indexOf('/* Recorded close-range'));
class Node{constructor(type,context){this.kind=type;this.context=context;this.gain={};this.frequency={};this.Q={};this.delayTime={};this.pan={};this.connections=new Set();}connect(n){this.connections.add(n);return n;}disconnect(n){if(n)this.connections.delete(n);else this.connections.clear();}}
class AC{constructor(){this.nodes=[];this.destination=new Node('dest',this)}create(t){const n=new Node(t,this);this.nodes.push(n);return n;}createGain(){return this.create('gain')}createDelay(){return this.create('delay')}createBiquadFilter(){return this.create('filter')}createStereoPanner(){return this.create('pan')}}
test('location spray reflections keep direct sound dry outdoors; bounded reusable graph and cleanup',()=>{
const ctx={ac:new AC(),S:{snd:true},doc:{surf:null},document:{hidden:false},ng:null,WeakSet,assert};
ctx.ng=ctx.ac.createGain();vm.createContext(ctx);vm.runInContext(code+';this.rooms=CAN_ROOMS;this.off=canRoomOff;this.send=canRoomSend;this.room=()=>canRoom',ctx);
const dry=ctx.ac.createGain();dry.connect(ctx.ac.destination);
ctx.send(dry);assert(!ctx.room());assert.equal(dry.connections.size,1);
for(const [name,profile] of Object.entries(ctx.rooms)){
 ctx.doc.surf=name;const before=ctx.ac.nodes.length;ctx.send(dry);const room=ctx.room();assert.equal(room.k,name);
 const n=ctx.ac.nodes.length;assert.equal(n-before,3+profile.taps.length*3);
 assert(dry.connections.has(ctx.ac.destination));assert(dry.connections.has(room.f));
 for(let i=0;i<40;i++)ctx.send(dry);assert.equal(ctx.ac.nodes.length,n);assert(dry.connections.has(room.f));
 const delays=room.nodes.filter(n=>n.kind==='delay');assert.deepEqual(Array.from(delays,n=>n.delayTime.value),Array.from(profile.taps,t=>t[0]));
 assert(Math.max(...delays.map(n=>n.delayTime.value))<.45);
 ctx.send(ctx.ng);assert(ctx.ng.connections.has(room.f));ctx.off();assert(!ctx.room());assert(!ctx.ng.connections.has(room.f));assert(room.nodes.every(n=>!n.connections.size));assert(dry.connections.has(ctx.ac.destination));
}
ctx.doc.surf='under';ctx.S.snd=false;ctx.send(dry);assert(!ctx.room());
ctx.S.snd=true;ctx.document.hidden=true;ctx.send(dry);assert(!ctx.room());
});
