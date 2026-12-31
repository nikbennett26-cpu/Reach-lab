import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const code=s.slice(s.indexOf('const fields='),s.indexOf('function stopRemote('));
const {fields,lateFields,selectedFile,locationDetail,scenePlan,emergency}=new Function('ambR','ambGap',code+';return {fields,lateFields,selectedFile,locationDetail,scenePlan,emergency}')((a,b)=>a,(a,b)=>a);
test('real parked-car alarm is a rare Luton night-only location event, not another emergency vehicle',()=>{
 for(const surf of ['luton','van','lorry','brick','shops','shutter','warehouse','gate','hopper','beck','tracks','metro','midnight','under','panel','water','culvert','carpark','subway','longtrain','longsprinter'])for(const late of [false,true]){
  const alias=['van','lorry'].includes(surf)?'luton':surf;
  const plan=(late&&lateFields[alias])||fields[alias],H={};
  scenePlan(H,plan?.map(([names,lo,hi])=>[names.split(' ').filter(n=>locationDetail(n,surf,late)).join(' '),lo,hi]).filter(([names])=>names),0);
  const alarm=H.schedule.find(q=>q.names.includes('lutonAlarm'));
  assert.equal(!!alarm,surf==='luton'&&late,surf);
  if(alarm){assert.deepEqual(alarm.names,['lutonAlarm']);assert.equal(alarm.due,58);assert.equal(alarm.lo,195);assert.equal(alarm.hi,420);assert.ok(H.schedule.some(q=>q.names.includes('ambulance')));assert.ok(H.schedule.some(q=>q.names.includes('dogA')))}
 }
 assert.equal(emergency('lutonAlarm'),false);
 const f=selectedFile('lutonAlarm');assert.equal(f,'v12-luton-car-alarm.mp3');assert.ok(statSync(new URL('../docs/pieces/'+f,import.meta.url)).size>30000);assert.ok(statSync(new URL('../docs/pieces/'+f,import.meta.url)).size<100000);
 assert.ok(readFileSync(new URL('../docs/pieces/sw.js',import.meta.url),'utf8').includes(f));
 assert.match(readFileSync(new URL('../docs/pieces/immersion-sound-credits.txt',import.meta.url),'utf8'),/776180.*CC0 1\.0/);
});
test('alarm waits for quiet, active road light and other incidents; then requests exactly one clip',()=>{
 const source=s.slice(s.indexOf('function remoteTick('),s.indexOf('let hr=null'));
 const ac={currentTime:10,state:'running'},doc={id:1,light:2,surf:'luton'},H={air:{},schedule:[{names:['lutonAlarm'],due:0,lo:195,hi:420}],sceneId:1,late:true,token:1,pauseUntil:0,cache:{}},road={car:true};
 let fetches=0;
 const tick=new Function('ac','doc','fields','lateFields','wingRest','now','emergency','road','selectedFile','ambGap','hearGet',source+';return remoteTick')(ac,doc,fields,lateFields,()=>false,10,emergency,road,selectedFile,(a,b)=>a,()=>{fetches++;return new Promise(()=>{})});
 tick(H,{place:'luton'},false);assert.equal(fetches,0);
 road.car=false;H.quietFrom=0;H.quietUntil=15;tick(H,{place:'luton'},false);assert.equal(fetches,0);
 H.quietUntil=0;H.remote={};tick(H,{place:'luton'},false);assert.equal(fetches,0);
 H.remote=null;tick(H,{place:'luton'},true);assert.equal(fetches,0);assert.equal(H.resumeAt,13.2);
 ac.currentTime=14;tick(H,{place:'luton'},false);assert.equal(fetches,1);assert.ok(H.pending);assert.equal(H.schedule[0].due,209);
 tick(H,{place:'luton'},false);assert.equal(fetches,1);
});
