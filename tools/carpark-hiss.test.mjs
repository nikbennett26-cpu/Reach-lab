import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const hear=new Function('return '+s.match(/const HEAR=(\{.*?\});/s)[1])();
test('parking deck begins quietly, with a narrower room-air band and existing event sounds',()=>{
  const p=hear.carpark;
  assert.equal(p.quietStart,1);assert.equal(p.room,'snd-carpark.mp3');
  assert.ok(p.vol<.06);assert.deepEqual(p.roomCut,[680,1220]);
  assert.equal(p.hum,100);assert.equal(p.park,1);
  assert.equal(p.bits,'snd-carpark-bits.mp3');assert.equal(p.bvol,.235);
  assert.deepEqual(p.rest,[20,55]);assert.deepEqual(p.up,[6,15]);
  assert.match(s,/up:!!A\.quietStart,at:now-\(A\.quietStart\?\.001:0\)/);
  assert.equal(hear.culvert.vol,.020);assert.deepEqual(hear.culvert.roomCut,[360,740]);
});
test('opening room has a quiet phase, not a full-volume swell',()=>{
 const src=s.slice(s.indexOf('function hearAir('),s.indexOf('const FARTRAIN'));
 const calls=[];const ambR=(a,b)=>(a+b)/2;
 const f=new Function('doc','ac','now','ambR','ambGap','mw','wingRest',src+';return hearAir')({light:2},{currentTime:0},1,ambR,ambR,null,()=>false);
 const H={k:'carpark',air:{g:{gain:{setTargetAtTime(v){calls.push(['gain',v])}}},f:{frequency:{setTargetAtTime(v){calls.push(['cutoff',v])}}},up:!!hear.carpark.quietStart,at:.999,next:0,v:0,top:0}};
 f(H,hear.carpark);
 assert.equal(H.air.up,false);assert.equal(H.air.at,38.5);
 assert.ok(calls[0][1]<.020);assert.ok(calls[1][1]<1000);
});
