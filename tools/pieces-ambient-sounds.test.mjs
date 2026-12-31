import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {statSync} from 'node:fs';
const source=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const code=source.slice(source.indexOf('const fields='),source.indexOf('function stopRemote('));
const {fields,lateFields,locationDetail,selectedFile,scenePlan}=new Function('ambR','ambGap',code+';return {fields,lateFields,locationDetail,selectedFile,scenePlan}')((a,b)=>a,(a,b)=>a);
test('new rare incidents do not leak through sound aliases into incorrect scene/time',()=>{
 const profiles=['luton','brick','shops','warehouse','hopper','van','lorry','shutter','midnight','under','tracks','metro'];
 for(const surf of profiles)for(const late of [false,true]){
  const alias=['van','lorry'].includes(surf)?'luton':surf;
  const H={};const plan=(late&&lateFields[alias])||fields[alias];
  scenePlan(H,plan?.filter(([names])=>names.split(' ').every(n=>locationDetail(n,surf,late))),0);
  const see=n=>H.schedule.find(s=>s.names.includes(n));
  assert.equal(!!see('dogA'),late&&(surf==='brick'||surf==='luton'),surf);
  assert.equal(!!see('dogB'),late&&(surf==='brick'||surf==='luton'),surf);
  assert.equal(!!see('roofCreak'),surf==='warehouse',surf);
  assert.equal(!!see('bikeBell'),late&&(surf==='shops'||surf==='brick'),surf);
  assert.equal(!!see('yardRumble'),late&&surf==='hopper',surf);
  for(const n of ['dogA','roofCreak','bikeBell','yardRumble'])if(see(n)){assert.ok(see(n).due>=49);assert.ok(see(n).lo>=95);}
 }
});
test('all new sound assets are MPEG audio with bounded file size',()=>{
 for(const name of ['dogA','dogB','roofCreak','bikeBell','yardRumble','v7-aircraft-distant.mp3','v7-shutter-drizzle.mp3']){
  const file=name.endsWith('.mp3')?name:selectedFile(name),path=new URL('../docs/pieces/'+file,import.meta.url);
  assert.ok(existsSync(path));
  const bytes=statSync(path).size;assert.ok(bytes>1024&&bytes<250000);
  const data=readFileSync(path); assert.ok(data.subarray(0,3).toString()==='ID3'||(data[0]===0xff&&(data[1]&0xe0)===0xe0),'MPEG audio');
 }
});
