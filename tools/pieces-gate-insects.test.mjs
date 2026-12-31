import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync,existsSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const code=s.slice(s.indexOf('const HEAR='),s.indexOf('let blueFrame='));
const {HEAR,gateNightRoom,hearScene,doc}=new Function('const doc={};'+code+';return {HEAR,gateNightRoom,hearScene,doc}')();
const plans=s.slice(s.indexOf('const fields='),s.indexOf('function stopRemote('));
const {fields,lateFields}=new Function(plans+';return {fields,lateFields}')();
test('night gate uses a dedicated audible natural bed, day and all other surfaces stay unchanged',()=>{
 for(const surf of Object.keys(HEAR))for(const light of [0,1,2]){
  Object.assign(doc,{surf,light});const profile=hearScene();
  if(surf==='gate'&&light===2){assert.equal(profile,gateNightRoom);assert.equal(profile.room,'v10-gate-night.mp3');assert.equal(profile.len,54);assert.ok(profile.vol>=.4);assert.equal(profile.insects,1);assert.ok(!profile.cars&&!profile.bits&&!profile.hum)}
  else assert.equal(profile,HEAR[surf]);
 }
 assert.deepEqual(lateFields.gate,[]);assert.deepEqual(fields.gate,[['dove calls',22,46],['air',24,60]]);
 assert.match(s,/hr\.profile!==A/);
});
test('insect bed remains audible in a quiet window',()=>{
 const part=s.slice(s.indexOf('function hearAir('),s.indexOf('const FARTRAIN='));
 const values=[],H={k:'gate',quietFrom:0,quietUntil:30,air:{up:false,at:100,next:0,top:.24,v:0,g:{gain:{setTargetAtTime(v){values.push(v)}}},f:{frequency:{setTargetAtTime(){}}}}};
 const fake=new Function('ac','mw','wingRest','doc','now','ambR','ambGap',part+';return hearAir')({currentTime:10},null,()=>false,{light:2},10,(a,b)=>a,(a,b)=>a);
 fake(H,gateNightRoom);assert.ok(values[0]>.10&&values[0]<.13);
});
test('the real insect bed is cached and the legacy recordings remain available',()=>{
 const sw=readFileSync(new URL('../docs/pieces/sw.js',import.meta.url),'utf8');
 for(const f of ['v10-gate-night.mp3','v8-gate-insects-a.mp3','v8-gate-insects-b.mp3']){
  const p=new URL('../docs/pieces/'+f,import.meta.url);assert.ok(existsSync(p));assert.ok(sw.includes('"'+f+'"'));const bytes=readFileSync(p);assert.ok(bytes.subarray(0,3).toString()==='ID3'||bytes[0]===255&&(bytes[1]&224)===224);
 }
});
