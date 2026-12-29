import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
test('night road light is centered on its own audio pass clock, not animation rate',()=>{
 const lines=s.slice(s.indexOf('const roadSoundClock='),s.indexOf('let road=null'));
 const clock={start:10,peak:15,end:20},ac={state:'running',currentTime:15},S={room:true},H={k:'under',passClock:clock},doc={surf:'under'};
 const {roadSoundClock:time,roadSoundBusy:busy,roadLightX:x}=new Function('S','hr','ac','doc','now',lines+';return {roadSoundClock,roadSoundBusy,roadLightX}')(S,H,ac,doc,15);
 const T=1.75,lead=T*.90/1.02,at=clock.peak-lead;
 assert(Math.abs(x(time(clock)-at,T)-.5)<1e-9);
 ac.currentTime+=.74;assert(x(time(clock)-at,T)>.9);
 assert.equal(time({}),null);S.room=false;assert.equal(time(clock),null);
 S.room=true;H.remote={};assert(busy());delete H.remote;H.pending=true;assert(busy());delete H.pending;H.passUntil=21;assert(busy());delete H.passUntil;H.pauseUntil=25;assert(busy());delete H.pauseUntil;assert(!busy());
 const road=s.slice(s.indexOf('function roadStep('),s.indexOf('/* ---------- a drip'));
 assert(road.includes('clock.peak-lead')&&road.includes('t-C.at')&&road.includes('roadSoundBusy()'));
});
test('road pass gives quiet clearance and remote incidents wait after painting or menus',()=>{
 const pass=s.slice(s.indexOf('function hearPass('),s.indexOf('/* a drop lands'));
 assert(pass.includes('roadSoundBusy()'));assert(pass.includes('H.passClock={start:t,peak:t+T,end:t+2*T+.05}'));
 assert(pass.includes('H.passClock.end+ambR(5,10)'));
 const remote=s.slice(s.indexOf('function remoteTick('),s.indexOf('let hr=null'));
 assert(remote.includes('if(busy||wingRest()){H.resumeAt=t+3.2;return}'));
 assert(remote.includes('t<H.resumeAt')&&remote.includes('ac.currentTime<H.resumeAt'));
});
test('actual remote scheduler waits for quiet after brush/menu and only then requests sound',()=>{
 const source=s.slice(s.indexOf('function remoteTick('),s.indexOf('let hr=null'));
 const ac={currentTime:1,state:'running'},doc={id:7,light:2},H={air:{},schedule:[{names:['underGlass'],due:0,lo:68,hi:142}],sceneId:7,late:true,token:1,pauseUntil:0,cache:{}};
 let menu=false,fetches=0;
 const tick=new Function('ac','doc','fields','lateFields','wingRest','now','emergency','road','selectedFile','ambGap','hearGet',source+';return remoteTick')(
 ac,doc,{}, {},()=>menu,1,()=>false,null,x=>x,(a,b)=>a,()=>{fetches++;return new Promise(()=>{})}
 );
 tick(H,{place:'under'},true);assert.equal(H.resumeAt,4.2);assert.equal(fetches,0);
 ac.currentTime=3;tick(H,{place:'under'},false);assert.equal(fetches,0);
 menu=true;ac.currentTime=4;tick(H,{place:'under'},false);assert.equal(H.resumeAt,7.2);
 menu=false;ac.currentTime=6.9;tick(H,{place:'under'},false);assert.equal(fetches,0);
 ac.currentTime=7.3;tick(H,{place:'under'},false);assert.equal(fetches,1);assert(H.pending);
});
