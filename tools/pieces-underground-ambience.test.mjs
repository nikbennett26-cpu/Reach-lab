import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const H=new Function('return '+s.match(/const HEAR=(\{.*?\}\});/s)[1])();
test('water room keeps natural variation but less car-park hiss and repeated pitched drops',()=>{
 assert.deepEqual(H.water.roomCut,[650,1650]);assert.ok(H.water.vol<.06);
 assert.ok(H.water.drip[0]>=6&&H.water.drip[1]>=16&&H.water.bvol<=.18);
 assert.equal(H.water.room,'snd-carpark.mp3');assert.equal(H.water.bits,'snd-subway-bits.mp3');
 assert.deepEqual(H.culvert.roomCut,[360,740]);assert.deepEqual(H.carpark.roomCut,[680,1220]);assert.equal(H.subway.roomCut,undefined);
});
test('car-park distant tyres stop other car-light/lock incidents until their sound and tail finish',()=>{
 const code=s.slice(s.indexOf('const parkAwayBusy='),s.indexOf('function hearStep'));
 let started=0,ended,filterDisconnected=0,panDisconnected=0;
 const H={k:'carpark',bell:0,bits:{},g:{}},doc={surf:'carpark'},S={room:true};
 const ac={currentTime:10,state:'running',createBiquadFilter(){return {frequency:{},Q:{},connect(){},disconnect(){filterDisconnected++}}}};
 const fx={},hearSide=()=>({disconnect(){panDisconnected++}}),hearPlay=()=>{started++;return {s:{playbackRate:{},addEventListener(k,fn){assert.equal(k,'ended');ended=fn}}}};
 const {parkAwayBusy,hearPark}=new Function('S','hr','doc','ac','now','fx','ambGap','ambR','hearSide','hearPlay','Math',code+';return {parkAwayBusy,hearPark}')(S,H,doc,ac,100,fx,(a,b)=>a,(a,b)=>a,hearSide,hearPlay,{random:()=>0});
 hearPark(H,{bvol:.235});assert.equal(started,1);assert.ok(parkAwayBusy()&&H.awayUntil>15);
 H.bell=0;hearPark(H,{bvol:.235});assert.equal(started,1);ended();assert.equal(filterDisconnected,1);assert.equal(panDisconnected,1);ac.currentTime=H.awayUntil+.1;assert.equal(parkAwayBusy(),false);
 fx.bl=true;H.bell=0;hearPark(H,{bvol:.235});assert.equal(started,1);
 fx.bl=false;H.tr={};hearPark(H,{bvol:.235});assert.equal(started,1);
 assert.match(s,/!F\.bl&&!F\.fit&&!parkAwayBusy\(\)&&\(F\.carAt-=dt\)<0/);
 assert.match(s,/!F\.car&&!F\.fit&&!parkAwayBusy\(\)&&\(F\.blAt-=dt\)<0/);
});
test('drips and lock close their finite panners when the source ends',()=>{
 for(const [a,b] of [['function hearDrip(','/* a drop lands:'],['const hearLock=','/* tyres on another level:']]){
  const start=s.indexOf(a),end=s.indexOf(b,start);
  const q=s.slice(start,end>start?end:start+1200);assert.match(q,/addEventListener\('ended',/);assert.match(q,/p\?\.disconnect\(\)/);
 }
});
test('cold-cache train motion waits up to eight seconds for its real audio and still has silent fallback',()=>{
 const code=s.slice(s.indexOf('function waitTrainAudio('),s.indexOf('const passOut='));
 const run=new Function('let passAudioUntil=0,now=4,hr={k:"subway"},doc={surf:"subway"},S={room:true},ac={state:"running"},HEAR={subway:{train:"x"},tracks:{train:"y"}};'+code+';return {waitTrainAudio,step(t,data){now=t;Object.assign(hr,data)},state(){return passAudioUntil},S,ac,hr}');
 const t=run();assert.equal(t.waitTrainAudio(),true);assert.equal(t.state(),12);
 t.step(11,{});assert.equal(t.waitTrainAudio(),true);t.step(12,{});assert.equal(t.waitTrainAudio(),false);
 t.step(12,{train:{}});assert.equal(t.waitTrainAudio(),false);assert.equal(t.state(),0);
 t.step(13,{train:null});t.S.room=false;assert.equal(t.waitTrainAudio(),false);t.S.room=true;t.ac.state='suspended';assert.equal(t.waitTrainAudio(),false);
});
