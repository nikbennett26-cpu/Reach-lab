import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const tagging=fs.readFileSync(new URL('../src/js/08-drawing.js',import.meta.url),'utf8'),tagUi=fs.readFileSync(new URL('../src/body.html',import.meta.url),'utf8'),pointer=fs.readFileSync(new URL('../src/js/18-pointer-input.js',import.meta.url),'utf8'),pieces=fs.readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const section=(s,a,b)=>{let i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>=0);return s.slice(i,j)};
const tagFunctions=section(tagging,'function stylusCalPressure','let stylusResp=');
const pieceFunctions=section(pieces,'function stylusCalPressure','const ev2=');
const tag=new Function('clamp',tagFunctions+';return {p:stylusCalPressure,t:stylusCalTilt,a:stylusReadTilt}')(clamp);
const piece=new Function('cl',pieceFunctions+';return {p:stylusCalPressure,t:stylusCalTilt,a:stylusReadTilt}')(clamp);
test('both calibration curves preserve default and endpoint pressure, monotonic response, no painted pressure gain beyond maximum',()=>{
 for(const f of [tag,piece]){
  for(let k=0;k<=1000;k++){let x=k/1000;assert.equal(f.p(x,0),x);assert(f.p(x,100)>=x&&x>=f.p(x,-100));assert(f.p(x,-100)>=0&&f.p(x,100)<=1)}
  for(let t=-100;t<=100;t+=10){assert.equal(f.p(0,t),0);assert.equal(f.p(1,t),1);let prev=0;for(let k=1;k<=100;k++){let x=f.p(k/100,t);assert(x>prev);prev=x}}
  assert(f.p(.35,100)>.5);assert(f.p(.35,-100)<.22);
 }
});
test('tilt setting defaults to old physical angle, turns off or changes sensitivity without impossible angles',()=>{
 for(const f of [tag,piece])for(let i=0;i<=90;i++){const a=i*Math.PI/180;assert.equal(f.t(a,100),a);assert.equal(f.t(a,0),0);assert(f.t(a,50)<=a);assert(f.t(a,150)>=a);assert(f.t(a,150)<=Math.PI/2)}
});
test('Pointer Event tilt handles modern altitude, legacy tilt, upright and missing data',()=>{
 const norm=Math.PI/4;for(const [e,w]of [[{altitudeAngle:norm,azimuthAngle:.6},norm],[{tiltX:45,tiltY:0},norm],[{altitudeAngle:0,tiltX:45,tiltY:0},norm],[{altitudeAngle:Math.PI/2},0],[{tiltX:0,tiltY:0},0]]){assert(Math.abs(tag.a(e)-w)<1e-10);assert(Math.abs(piece.a(e)[0]-w)<1e-10)}
 assert(Number.isNaN(tag.a({altitudeAngle:0,tiltX:0,tiltY:0})));
 assert(Number.isNaN(piece.a({altitudeAngle:0,tiltX:0,tiltY:0})[0]));
});
test('Tagging resets lean on a fresh missing-data stroke and on finger input, while missing coalesced data can use the parent',()=>{
 const r=section(tagging,'function readLean','// Pencil force');
 const make=new Function('clamp',tagFunctions+';let leanNow=0,leanSen=0,leanSet=.12,stylusTilt=100;'+r+';return {read:readLean,get:()=>leanNow,disable:()=>{stylusTilt=0}}')(clamp);
 make.read({pointerType:'pen',type:'pointerdown',altitudeAngle:Math.PI/18});assert(make.get()>.9);
 make.read({pointerType:'pen',type:'pointermove',altitudeAngle:0});assert(make.get()>.9);
 make.read({pointerType:'pen',type:'pointerdown',altitudeAngle:0});assert.equal(make.get(),.12);
 make.read({pointerType:'pen',type:'pointerdown',altitudeAngle:0},{altitudeAngle:Math.PI/18});assert(make.get()>.9);
 make.read({pointerType:'touch',type:'pointerdown'});assert.equal(make.get(),.12);
 make.disable();make.read({pointerType:'pen',type:'pointerdown',altitudeAngle:Math.PI/18});assert.equal(make.get(),.12);
});
test('Pieces coalesced samples retain valid individual angles and force; only absent fields inherit valid parent values',()=>{
 const S={stylusResp:0,stylusTilt:100},st={press:.42,q:[{p:.38}]};
 const f=new Function('cl','S','st','D','const window={};'+pieceFunctions+section(pieces,'const ev2=','cv.addEventListener(\'pointerdown\',e=>{e.preventDefault();if(auto')+';return {batch,ev2}')(clamp,S,st,(x,y)=>[x,y]);
 const e=(p,a,x=1)=>({clientX:x,clientY:0,timeStamp:x,pointerType:'pen',pressure:p,altitudeAngle:a,azimuthAngle:.1});
 const first=e(.15,Math.PI/2,1),second=e(.7,Math.PI/4,2),missing=e(0,0,3),main={...e(.5,Math.PI/6,3),getCoalescedEvents:()=>[first,second,missing]};
 const q=f.batch(main);assert.equal(q.length,3);assert.equal(q[0].p,.15);assert.equal(q[0].a,0);assert.equal(q[1].p,.7);assert.equal(q[1].a,Math.PI/4);assert.equal(q[2].p,.5);assert(Math.abs(q[2].a-Math.PI/3)<1e-10);
 const lost=f.batch({...missing,getCoalescedEvents:()=>[missing]});assert.equal(lost[0].p,.38);assert(Number.isNaN(lost[0].a));
 S.stylusResp=100;S.stylusTilt=0;assert(f.ev2(second).p>.7);assert.equal(f.ev2(second).a,0);assert.equal(f.ev2({...second,pointerType:'touch'}).p,1);assert.equal(f.ev2({...second,pointerType:'mouse'}).a,0);
});
test('settings wiring and defaults in both builds; replay consumes calibrated samples and queue carries parent fallback',()=>{
 for(const id of ['stylusResp','stylusTilt','stylusReset']){assert(tagUi.includes('id="'+id+'"'));assert(pieces.includes('id="'+id+'"'))}
 assert(tagging.includes("localStorage.setItem('rlStylusCal'"));assert(pieces.includes('stylusResp:[-100,100,0],stylusTilt:[0,150,100]'));
 assert(pointer.includes('procEv(o.ev,p,o.fallback)'));assert(pointer.includes('fallback:e'));assert(pointer.includes('tail.altitudeAngle===ev.altitudeAngle'));
 const replay=fs.readFileSync(new URL('../src/js/33-replay-video.js',import.meta.url),'utf8');assert(replay.includes('dt,pressNow,leanNow,G.x,G.y,G.m,pressSlow'));
});
