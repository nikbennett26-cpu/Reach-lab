import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const code=s.slice(s.indexOf('const fields='),s.indexOf('function stopRemote('));
const {fields,lateFields,selectedFile,locationDetail,scenePlan,emergency}=new Function('ambR','ambGap',code+';return {fields,lateFields,selectedFile,locationDetail,scenePlan,emergency}')((a,b)=>a,(a,b)=>a);
test('Brooklyn has its own alarm and retains the two existing residential dog barks at night',()=>{
 for(const surf of ['brick','luton','van','lorry','shops','shutter','warehouse','gate','hopper','beck','tracks','metro','midnight','under','panel','water','culvert','carpark','subway','longtrain','longsprinter'])for(const late of [false,true]){
  const alias=['van','lorry'].includes(surf)?'luton':surf,plan=(late&&lateFields[alias])||fields[alias],H={};
  scenePlan(H,plan?.map(([names,lo,hi])=>[names.split(' ').filter(n=>locationDetail(n,surf,late)).join(' '),lo,hi]).filter(([names])=>names),0);
  const alarm=H.schedule.find(q=>q.names.includes('brickAlarm'));
  const dogs=H.schedule.find(q=>q.names.includes('dogA'));
  assert.equal(!!alarm,surf==='brick'&&late,surf);
  assert.equal(!!dogs,late&&['brick','luton'].includes(surf),surf);
  if(alarm){assert.deepEqual(alarm.names,['brickAlarm']);assert.equal(alarm.due,64);assert.equal(alarm.lo,185);assert.equal(alarm.hi,390);assert.ok(dogs.names.includes('dogB'))}
 }
 assert.equal(emergency('brickAlarm'),false);
 assert.notEqual(selectedFile('brickAlarm'),selectedFile('lutonAlarm'));
 assert.match(s, /name==='brickAlarm'/);
 const f=selectedFile('brickAlarm');assert.equal(f,'v13-brooklyn-car-alarm.mp3');assert.ok(statSync(new URL('../docs/pieces/'+f,import.meta.url)).size>20000);assert.ok(statSync(new URL('../docs/pieces/'+f,import.meta.url)).size<50000);
});

test('Purple Wholecar alone gets a distinct distant guard dog at night, not the residential dogs',()=>{
 for(const surf of ['brick','luton','van','lorry','shops','shutter','warehouse','gate','hopper','beck','tracks','metro','midnight','under','panel','water','culvert','carpark','subway','longtrain','longsprinter'])for(const late of [false,true]){
  const alias=['van','lorry'].includes(surf)?'luton':surf,plan=(late&&lateFields[alias])||fields[alias],H={};
  scenePlan(H,plan?.map(([names,lo,hi])=>[names.split(' ').filter(n=>locationDetail(n,surf,late)).join(' '),lo,hi]).filter(([names])=>names),0);
  const guard=H.schedule.find(q=>q.names.includes('purpleGuardDog'));
  assert.equal(!!guard,surf==='longsprinter'&&late,surf);
  if(guard){assert.deepEqual(guard.names,['purpleGuardDog']);assert.equal(guard.due,72);assert.equal(guard.lo,170);assert.equal(guard.hi,380);assert.ok(!H.schedule.some(q=>q.names.includes('dogA')));assert.ok(H.schedule.some(q=>q.names.includes('nightYardHelicopter')))}
 }
 const f=selectedFile('purpleGuardDog');assert.equal(f,'v13-purple-guard-dog.mp3');assert.notEqual(f,selectedFile('dogA'));assert.notEqual(f,selectedFile('dogB'));assert.ok(statSync(new URL('../docs/pieces/'+f,import.meta.url)).size>40000);assert.ok(statSync(new URL('../docs/pieces/'+f,import.meta.url)).size<70000);
});
