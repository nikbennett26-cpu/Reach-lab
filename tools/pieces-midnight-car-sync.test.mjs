import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const range=s.slice(s.indexOf('const midnightCarTiming='),s.indexOf('function rainDraw(M){'));
test('Midnight headlight and panning crossover align to recorded pass rather than a random moving clock',()=>{
 const fn=new Function(range+';return midnightCarTiming')();
 for(let visual=5.5;visual<=6.5;visual+=.05){
  const c=fn(7,visual);
  assert.ok(c.delay>1.5&&c.delay<3);const t=(5.05-c.delay)/visual;
  assert.ok(Math.abs(.5+((t-.5)*3.3+.16)-.5)<.000001);
  assert.ok(Math.abs(c.peak-5.05)<.000001);
 }
 assert.match(range,/hearPlay\(H.bits,\.14,0,0,duration,pan\)/);
 assert.match(range,/linearRampToValueAtTime\(0,t\+clock.peak\)/);
 assert.match(range,/ac.currentTime-r.audioAt/);
});
test('Midnight car respects active acoustic events, quiet spells and the shared busy reservation',()=>{
 assert.match(range,/roadSoundBusy\(\)\|\|sceneResting\(\)/);
 assert.match(range,/H.passUntil=now\+end/);
 assert.match(range,/H.pauseUntil=Math.max\(H.pauseUntil\|\|0,t\+end\+ambR\(5,10\)\)/);
 assert.match(range,/r.pass.g.gain.setTargetAtTime\(0,t,\.08\)/);
});
test('actual scheduler uses full decoded clip clock, defers during other events and fades on leaving',()=>{
 const setup=`
 let rainScene=null,now=0,dirtyView=false,surfPx=true,small=false;
 const doc={surf:'midnight'},calm={matches:false},S={room:true},ac={currentTime:0,state:'running'},H={k:'midnight',bits:{duration:7},passUntil:0,pauseUntil:0},hr=H;
 const log=[],ambR=(a,b)=>(a+b)*.5,ambGap=ambR,wingRest=()=>false,$=()=>({hidden:true}),stroking=()=>false;
 let quiet=true,other=false;
 const roadSoundBusy=()=>other,sceneResting=()=>quiet,midnightSignal=()=>[1,0,0],hearSide=()=>({pan:{setValueAtTime(...a){log.push(['panSet',...a])},linearRampToValueAtTime(...a){log.push(['panRamp',...a])}},disconnect(){}});
 const hearPlay=(b,v,at,off,len)=>{log.push(['play',len]);return {s:{addEventListener(){},stop(...a){log.push(['stop',...a])}},g:{gain:{setTargetAtTime(...a){log.push(['fade',...a])}}}}};
 `;
 const js=setup+range+`;
 rainScene={start:0,next:-1,stamp:-1,dir:1,car:0,x:0};
 rainStep();const deferredQuiet=rainScene.next>now&&log.length===0;
 quiet=false;other=true;rainScene.next=rainScene.stamp=-1;rainStep();const deferredOther=rainScene.next>now&&log.length===0;
 other=false;rainScene.next=rainScene.stamp=-1;rainStep();const started=rainScene.audioAt===0&&H.passUntil>7&&H.pauseUntil>H.passUntil;
 ac.currentTime=5.05;now=6;rainScene.stamp=-1;rainStep();const center=rainScene.x;
 const active=rainScene.car;
 doc.surf='brick';rainStep();
 return {deferredQuiet,deferredOther,started,center,active,log,removed:rainScene===null};
 `;
 const q=new Function(js)();
 assert.ok(q.deferredQuiet&&q.deferredOther&&q.started&&q.removed);
 assert.equal(q.active,1);assert.ok(Math.abs(q.center-.5)<.000001);
 assert.deepEqual(q.log.find(z=>z[0]==='play'),['play',7]);
 assert.ok(q.log.some(z=>z[0]==='panRamp'&&z[1]===0&&Math.abs(z[2]-5.05)<.000001));
 assert.deepEqual(q.log.find(z=>z[0]==='fade'),['fade',0,5.05,.08]);assert.ok(Math.abs(q.log.find(z=>z[0]==='stop')[1]-5.47)<.000001);
});
