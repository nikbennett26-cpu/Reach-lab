import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const P=new Function('return '+s.match(/const HEAR=(\{.*?\});/s)[1])().carpark;
test('parking cues only add one-shots and retain filtered quiet room, existing light incident audio',()=>{
 assert.equal(P.parkCues,'park-vehicle-cues.mp3');assert.equal(P.parkAlarm,'v12-luton-car-alarm.mp3');
 assert.deepEqual(P.roomCut,[680,1220]);assert.equal(P.vol,.052);assert.equal(P.quietStart,1);
 assert.equal(P.bits,'snd-carpark-bits.mp3');assert.equal(P.bvol,.235);assert.equal(P.hum,100);
 assert(statSync(new URL('../docs/pieces/'+P.parkCues,import.meta.url)).size>1000);
 assert.match(s,/hearLock\(F\.bl\.x\)/);assert.match(s,/b\.t>\.68&&b\.t<1\.02/);
});
function setup(){
 let now=100,time=20,busy=false,menu=false,blocked=false,play=[];
 const H={k:'carpark',parkClips:{cues:{duration:4.1},alarm:{duration:11.9}},parkHornAt:100,parkAlarmAt:180},fx={};
 const code=s.slice(s.indexOf('function parkVehicleTick('),s.indexOf('/* somebody locks a parked car:'));
 const ac={currentTime:time};const arg={fx,wingRest:()=>menu,parkAwayBusy:()=>blocked,ambR:(a,b)=>(a+b)/2,ambGap:(a,b)=>(a+b)/2,ac,Math:Object.assign(Object.create(Math),{random:()=>.1}),cl:(n,a,b)=>Math.min(b,Math.max(a,n)),parkVehiclePlay:(...args)=>{play.push(args);return {g:{gain:{setValueAtTime(){},linearRampToValueAtTime(){}}}}}};
 const f=new Function(...Object.keys(arg),'let now=100;'+code+';return {tick:parkVehicleTick,lock:parkLockChirps,step(t){now=t;ac.currentTime=t-80}}')(...Object.values(arg));
 return {H,fx,play,f,block(b){blocked=b},menu(b){menu=b}}
}
test('horns alternate and alarm waits for other sounds; never stack with a car, lock or spray',()=>{
 const {H,fx,play,f,block}=setup();
 assert(!f.tick(H,P,true));assert.equal(play.length,0);
 f.step(102);fx.car={};assert(!f.tick(H,P,false));delete fx.car;
 block(true);assert(!f.tick(H,P,false));block(false);
 assert(f.tick(H,P,false));assert.equal(play.length,1);assert.equal(H.parkLastHorn,0);assert(H.awayUntil>22);
 f.step(190);H.parkHornAt=190;H.parkAlarmAt=190;assert(f.tick(H,P,false));assert.equal(play.length,2);assert.equal(play[1][0],H.parkClips.alarm);assert(H.parkHornAt>200&&H.parkAlarmAt>350);
 f.step(H.parkHornAt+1);assert(f.tick(H,P,false));assert.equal(H.parkLastHorn,1);
});
test('locking beep onsets match the two existing indicator flashes',()=>{
 const {H,play,f}=setup();f.lock(H,-1);assert.equal(play.length,2);
 assert.equal(play[0][5],0);assert.equal(play[1][5],.68);assert.equal(play[0][0],H.parkClips.cues);
 assert(play[0][1]<.1&&play[1][1]<.1);
});
