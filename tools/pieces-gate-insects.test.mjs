import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync,existsSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const code=s.slice(s.indexOf('const fields='),s.indexOf('function stopRemote('));
const {fields,lateFields,locationDetail,selectedFile,scenePlan}=new Function('ambR','ambGap',code+';return {fields,lateFields,locationDetail,selectedFile,scenePlan}')((a,b)=>a,(a,b)=>a);
test('only night Yellow Gate permits the two insect variants; existing night air and tap stay',()=>{
 for(const surf of ['gate','hopper','brick','luton','beck','midnight','shops','warehouse','van','lorry','panel','tracks','metro','under','carpark'])for(const late of [false,true]){
  const H={};const plan=(late&&lateFields[surf])||fields[surf];scenePlan(H,plan?.filter(([names])=>names.split(' ').every(n=>locationDetail(n,surf,late))),0);
  for(const name of ['gateInsectsA','gateInsectsB']){
   assert.equal(locationDetail(name,surf,late),late&&surf==='gate');
   const slot=H.schedule.find(x=>x.names.includes(name));assert.equal(!!slot,late&&surf==='gate');
   if(slot){assert.equal(slot.due,16);assert.equal(slot.lo,48);assert.equal(slot.hi,106);assert.deepEqual(slot.names,['gateInsectsA','gateInsectsB']);}
  }
 }
 assert.ok(lateFields.gate.some(([n])=>n==='air')&&lateFields.gate.some(([n])=>n==='tap'));
});
test('both compact real insect recordings are present',()=>{
 for(const n of ['gateInsectsA','gateInsectsB']){
  const p=new URL('../docs/pieces/'+selectedFile(n),import.meta.url);assert.ok(existsSync(p));
  const bytes=readFileSync(p);assert.ok(bytes.length>40000&&bytes.length<100000);assert.ok(bytes.subarray(0,3).toString()==='ID3'||bytes[0]===255&&(bytes[1]&224)===224);
 }
});
