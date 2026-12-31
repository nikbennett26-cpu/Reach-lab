import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const a=s.indexOf("const TRACK_HUSH_FILE="),b=s.indexOf('/* A touch interrupts',a);
assert.ok(a>=0&&b>a);
const code=s.slice(a,b);
function rig(){
 const records=[],ev={doc:{surf:'tracks',light:2,id:1},time:100,now:200,quiet:100,passAt:1000,pass:null,road:null,move:false,card:false,pinch:false,auto:false,busy:false,hidden:false,gal:true,room:true,scene:true,calm:false,calmAsk:false,wing:false,decode:'ok'};
 const gain={value:1,cancelScheduledValues(t){records.push(['cancel',t])},cancelAndHoldAtTime(t){records.push(['hold',t])},setValueAtTime(v,t){records.push(['set',v,t]);this.value=v},linearRampToValueAtTime(v,t){records.push(['ramp',v,t])},setTargetAtTime(v,t,k){records.push(['target',v,t,k])}};
 const H={k:'tracks',air:{duck:{gain}},quietFrom:0,quietUntil:0,pauseUntil:0};
 const factory=new Function('E','H','records',`
 let hr=H,doc=E.doc,ac={state:'running',currentTime:E.time},surfPx={},S={room:true,scene:true},document={hidden:false},$=()=>({hidden:E.gal}),calm={matches:false},calmAsk={matches:false},wingRest=()=>E.wing,move=false,card=false,pinch=false,auto=false,pass=null,now=0,quiet=0,road=null,passAt=0;
 const roadSoundBusy=()=>!!(H.remote||H.pending||H.blue||now<H.passUntil||ac.currentTime<H.pauseUntil);
 const ambR=(a,b)=>(a+b)/2,ambGap=ambR,hearSide=()=>({disconnect(){records.push(['disconnect'])}}),hearPlay=(b,v,delay,offset,len,p)=>{records.push(['play',v,delay,offset,len]);return {g:{gain:{cancelScheduledValues:t=>records.push(['snap-cancel',t]),setTargetAtTime:(v,t,k)=>records.push(['snap-target',v,t,k])}},s:{stop:t=>records.push(['snap-stop',t]),addEventListener(){}}}};
 const hearGet=f=>{records.push(['fetch',f]);return E.decode==='fail'?Promise.reject(new Error('no audio')):Promise.resolve({duration:.42})};
 ${code}
 function sync(){doc=E.doc;ac.currentTime=E.time;S.room=E.room;S.scene=E.scene;document.hidden=E.hidden;calm.matches=E.calm;calmAsk.matches=E.calmAsk;move=E.move;card=E.card;pinch=E.pinch;auto=E.auto;pass=E.pass;now=E.now;quiet=E.quiet;road=E.road;passAt=E.passAt}
 return {tick(){sync();trackHushTick(H,E.busy)},active(){sync();return trackHushActive(H)},cancel(){sync();trackHushCancel(H,true)},allowed(){sync();return trackHushAllowed(H,E.busy)},busy(){sync();return trackHushBusy(H,E.time)}};`);
 return {E:ev,H,records,...factory(ev,H,records)};
}
const arm=R=>{R.tick();R.H.trackHush.due=0;R.H.trackHush.buffer={duration:.42};R.tick();return R.H.trackHush.event};
test('one audio clock fades only ambience, waits, snaps once, and gently restores',()=>{
 const R=rig();const e=arm(R);assert.ok(e);
 const ramps=R.records.filter(x=>x[0]==='ramp'),plays=R.records.filter(x=>x[0]==='play');
 assert.equal(plays.length,1);assert.equal(plays[0][1],.24);assert.ok(plays[0][2]>=4.3&&plays[0][2]<=6.2);
 assert.deepEqual(ramps[0],['ramp',.018,100.85]);assert.equal(ramps.at(-1)[1],1);assert.equal(ramps.at(-1)[2],e.until);
 assert.equal(e.snap,100+plays[0][2]);assert.ok(e.until-e.snap>=3&&e.until-e.snap<=4.3);
 assert.ok(R.H.trackHush.due-e.until>=210&&R.H.trackHush.due-e.until<=380);
 R.E.time=e.snap;R.tick();assert.equal(R.records.filter(x=>x[0]==='play').length,1);assert.ok(R.active());
 R.E.time=e.until+.1;R.tick();assert.equal(R.H.trackHush.event,null);assert.equal(R.active(),false);
 assert.equal(R.records.filter(x=>x[0]==='play').length,1);
});
test('never begins in daylight or elsewhere, or with scenery/room off, movement, gallery, hidden or reduced motion',()=>{
 for(const set of [
  R=>R.E.doc.light=0,R=>R.E.doc.surf='gate',R=>R.E.room=false,R=>R.E.scene=false,R=>R.E.busy=true,R=>R.E.move=true,R=>R.E.card=true,R=>R.E.pinch=true,R=>R.E.auto=true,R=>R.E.gal=false,R=>R.E.hidden=true,R=>R.E.calm=true,R=>R.E.calmAsk=true,R=>R.E.wing=true]){
  const R=rig();set(R);R.tick();assert.equal(R.allowed(),false);assert.ok(!R.H.trackHush);assert.equal(R.records.length,0)
 }
});
test('active or imminent train, active/pending distant cue or road, automatic lull and recent paint get priority',()=>{
 for(const set of [
  R=>R.E.pass={},R=>R.H.tr={},R=>R.H.remote={},R=>R.H.pending=true,R=>R.H.blue={},R=>R.H.fr={end:202},R=>R.H.passUntil=201,R=>R.H.cars=new Map([['car',1]]),R=>R.E.road={car:{}},R=>R.H.pauseUntil=101,R=>Object.assign(R.H,{quietFrom:99,quietUntil:105}),R=>R.E.quiet=198,R=>R.H.resumeAt=102,R=>R.E.passAt=211
 ]){
  const R=rig();R.tick();R.H.trackHush.due=0;R.H.trackHush.buffer={duration:.42};set(R);R.tick();assert.equal(R.H.trackHush.event,null);assert.equal(R.records.filter(x=>x[0]==='play').length,0)
 }
});
test('touch/day/scene switch/gallery/visible train aborts scheduled snap and restores gain without inheriting cut',()=>{
 for(const set of [R=>R.E.busy=true,R=>R.E.doc.light=0,R=>R.E.doc.id=2,R=>R.E.gal=false,R=>R.E.room=false,R=>R.E.hidden=true,R=>R.E.pass={},R=>R.H.tr={}]){
  const R=rig();arm(R);set(R);R.tick();assert.equal(R.active(),false);
  assert.ok(R.records.some(x=>x[0]==='target'&&x[1]===1));assert.ok(R.records.some(x=>x[0]==='snap-stop'))
 }
});
test('failed prefetch never attenuates or creates a ghost snap',async()=>{
 const R=rig();R.tick();R.H.trackHush.due=0;R.E.decode='fail';R.tick();await new Promise(r=>setImmediate(r));assert.equal(R.H.trackHush.event,null);assert.equal(R.H.trackHush.pending,false);assert.ok(R.H.trackHush.due>100);assert.equal(R.records.filter(x=>x[0]==='ramp'||x[0]==='play').length,0);
});
test('real isolated clip exists and wiring keeps ordinary air modulation separate from environmental duck',()=>{
 assert.ok(existsSync(new URL('../docs/pieces/v13-trackside-twig.mp3',import.meta.url)));
 assert.match(s,/const duck=H\.k==='tracks'\?ac\.createGain\(\):null/);
 assert.match(s,/q\.connect\(duck\)\.connect\(g\)\}else q\.connect\(g\)/);
 assert.match(s,/doc\.surf==='tracks'&&nt&&trackHushActive\(hr\)/);
 assert.match(s,/if\(H\.k==='tracks'\)trackHushTick\(H,busy\)/);
 assert.match(s,/function hearOff\(\)\{const H=hr;if\(!H\)return;trackHushCancel\(H,true\)/);
});
