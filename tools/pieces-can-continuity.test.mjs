import fs from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import test from 'node:test';
const src=fs.readFileSync(process.env.PIECES_INDEX||new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const body=src.slice(src.indexOf('const canFxFiles='),src.indexOf('/* ---------- the sound of a place'));
const hand=src.slice(src.indexOf('let canShakeAt=-1e6;'),src.indexOf('function rattle(){wakeAudio();'));
function setup(){
 let clock=0,starts=[],room=[],roomOff=0;
 class Param{constructor(){this.value=0}setTargetAtTime(v){this.value=v}cancelScheduledValues(){}}
 class Node{constructor(){this.gain=new Param();this.frequency=new Param();this.Q=new Param();this.playbackRate=new Param();this.stops=[]}connect(n){this.to=n;return n}disconnect(){this.disconnected=true}start(t,offset){this.at=t;this.offset=offset;starts.push(this)}stop(t){this.stops.push(t)}}
 const ac={currentTime:1,state:'running',destination:new Node(),createBufferSource:()=>new Node(),createGain:()=>new Node(),createBiquadFilter:()=>new Node()};
 const cap={hi:2.9,id:'skinny'},S={snd:true,room:false,dist:12,clog:true,col:'#111111'},doc={id:'tag1'};
 const ctx=vm.createContext({S,doc,ac,ng:new Node(),nf:new Node(),cl:(x,a,b)=>Math.min(b,Math.max(a,x)),mix:(a,b,p)=>a+(b-a)*p,cap:()=>cap,auto:null,st:null,stroking:()=>false,
 $:()=>({classList:{toggle(){}}}),document:{hidden:false,addEventListener(){}},addEventListener(){},setTimeout(){},performance:{now:()=>clock},canRoomSend:n=>room.push(n),canRoomOff:()=>roomOff++,tick1(){},hearGet:async()=>null});
 vm.runInContext(body+hand+';for(const k of Object.keys(canFxFiles))canFxBuf[k]={duration:k.startsWith("gesture")?.28:k==="shake"?.185:k==="colourShake"?.61:k.startsWith("colourShake")?1.26:4,key:k};',ctx);
 const run=s=>vm.runInContext(s,ctx),advance=(ms)=>{clock+=ms;ac.currentTime+=ms/1000},spray=(ms=0,p=1.2)=>{advance(ms);run('hiss('+p+')');return run('canJet')},stop=()=>run('hiss(0)');
 return {S,doc,cap,ac,run,spray,stop,advance,starts,room,roomOff:()=>roomOff}
}
test('same can stays on one recording and stable pitch across long fill and rapid lift-offs',()=>{
 const a=setup(),j=a.spray(),key=j.key,rate=j.session.rateMul,n=j.n,phase=n.offset;
 assert(Math.abs(j.g.gain.value-.202)<1e-8);assert.equal(j.eq.gain.value,-3);assert.equal(a.room[0],j.g);
 for(let i=0;i<40;i++){const q=a.spray(1000);assert.equal(q.n,n);assert.equal(q.key,key);assert.equal(q.session.rateMul,rate)}
 assert.equal(a.starts.length,1);const low=a.spray(100,.24);assert(low.g.gain.value<.202);assert(low.n.playbackRate.value<rate);
 a.stop();assert.equal(n.stops.at(-1),a.ac.currentTime+.07);assert.equal(j.g.gain.value,0);const saved=j.session.phase;n.onended();assert(j.f.disconnected&&j.g.disconnected);
 const next=a.spray(400);assert.equal(next.key,key);assert.equal(next.session.rateMul,rate);assert(Math.abs(next.n.offset-(saved+.04))<1e-8);
 a.stop();const next2=a.spray(300);assert.equal(next2.key,key);
 a.S.snd=false;a.spray(50);assert.equal(a.run('canJet'),null);assert(a.roomOff()>0);
});
test('colour and cap sessions persist when revisited; idle and new piece vary recordings; fat and mega remain distinct',()=>{
 const a=setup(),first=a.spray().key;a.stop();a.S.col='#222222';const second=a.spray(250).key;a.stop();assert.notEqual(first,second);
 a.S.col='#111111';assert.equal(a.spray(250).key,first);a.stop();
 a.advance(31000);const after=a.spray().key;a.stop();assert.notEqual(after,second,'shuffle avoids most recently assigned variant');
 a.doc.id='tag2';assert.notEqual(a.spray(100).key,after);a.stop();
 a.cap.id='pink';a.cap.hi=10.3;assert.equal(a.spray(50).key,'sprayFat');a.stop();
 a.cap.id='mega';a.cap.hi=19.5;assert.equal(a.spray(50).key,'sprayMega');a.stop();
 a.cap.roll=true;assert.equal(a.spray(50),null);
});
test('fuller toolbar colour shake is natural length, with no rapid overlap; manual sounds retain original clip and rate',()=>{
 const a=setup();a.advance(1000);a.run('colourShake()');const full=a.starts.at(-1);assert(full.buffer.key.startsWith('colourShake'));assert(full.playbackRate.value>=.97&&full.playbackRate.value<1.03);assert(full.buffer.duration/full.playbackRate.value>.59);
 const n=a.starts.length;a.advance(100);a.run('colourShake()');a.run('canGesture(1.2)');assert.equal(a.starts.length,n);
 a.advance(1500);full.onended();a.run('ball(.23)');const normal=a.starts.at(-1);assert.equal(normal.buffer.key,'shake');assert(normal.playbackRate.value>=.92&&normal.playbackRate.value<1.08);
 a.advance(300);a.run('canGesture(1.2)');const manual=a.starts.at(-1);assert(manual.buffer.key.startsWith('gesture'));assert(manual.playbackRate.value>=.94&&manual.playbackRate.value<1.06);
 a.advance(500);a.run('colourShake()');const q=a.starts.at(-1);assert(q.buffer.key.startsWith('colourShake'));assert.notEqual(q.buffer.key,full.buffer.key);a.S.snd=false;a.run('hiss(0)');assert(q.stops.length===1);
 assert(src.includes('if(changed)colourShake();ui()'));assert(src.includes('ball(.23);canGestureUntil=now+205'));
});

test('bag shakes visit all five recordings exactly once before shuffling and never repeat',()=>{
 const a=setup(),seen=[];
 for(let i=0;i<20;i++){
  a.advance(2000);a.run('colourShake()');const n=a.starts.at(-1);seen.push(n.buffer.key);
  n.onended()
 }
 assert.equal(new Set(seen.slice(0,5)).size,5);
 assert(seen.every((v,i)=>!i||v!==seen[i-1]));
 assert(seen.every(k=>k.startsWith('colourShake')));
});
test('painting interrupts any active colour shake and prevents new ones until release',()=>{
 const a=setup();a.advance(1000);a.run('colourShake()');const n=a.starts.at(-1);
 a.advance(100);a.spray();assert.equal(n.stops.length,1);assert.equal(a.run('canColourShake'),null);
 const count=a.starts.length;a.advance(2000);a.run('colourShake()');assert.equal(a.starts.length,count);
 a.stop();a.advance(100);a.run('colourShake()');assert.equal(a.starts.length,count+1);
});
