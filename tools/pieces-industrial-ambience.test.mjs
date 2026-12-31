import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync,existsSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const code=s.slice(s.indexOf('const fields='),s.indexOf('function stopRemote('));
const {fields,lateFields,locationDetail,selectedFile,scenePlan}=new Function('ambR','ambGap',code+';return {fields,lateFields,locationDetail,selectedFile,scenePlan}')((a,b)=>a,(a,b)=>a);
test('electrical cues only true industrial warehouse/shutter at night; damp echoes only true Under night and always-dark Culvert',()=>{
 for(const surf of ['gate','hopper','brick','luton','beck','midnight','shops','warehouse','shutter','van','lorry','panel','tracks','metro','under','water','carpark','culvert','concrete','longtrain'])for(const late of [false,true]){
  const p=surf==='concrete'?'under':surf;
  const H={};const plan=(late&&lateFields[p])||fields[p];scenePlan(H,plan?.map(([names,lo,hi])=>[names.split(' ').filter(n=>locationDetail(n,surf,late)).join(' '),lo,hi]).filter(([names])=>names),0);
  const contains=n=>H.schedule.find(slot=>slot.names.includes(n));
  assert.equal(!!contains('electricBuzz'),late&&['warehouse','shutter'].includes(surf));
  assert.equal(!!contains('electricRelay'),late&&['warehouse','shutter'].includes(surf));
  assert.equal(!!contains('underWater'),late&&surf==='under');
  assert.equal(!!contains('culvertWater'),surf==='culvert');
  assert.equal(!!contains('gateInsectsA'),late&&surf==='gate');
  if(surf==='concrete')assert.ok(contains('pier'));
  if(contains('underWater')){assert.ok(contains('pier')===contains('underWater'));assert.equal(contains('underWater').lo,31)}
  if(contains('culvertWater')){assert.ok(contains('cave')===contains('culvertWater'));assert.equal(contains('culvertWater').lo,34)}
  if(contains('electricBuzz')){assert.ok(contains('electricBuzz').lo>=130);assert.equal(contains('electricBuzz').due,49)}
 }
 assert.match(s,/roomCut:\[360,740\]/);assert.match(s,/longtrain:\[\['relay',20,51\]\]/);
});
test('all four compact genuine field-recording clips are present',()=>{
 for(const n of ['electricBuzz','electricRelay','underWater','culvertWater']){
  const p=new URL('../docs/pieces/'+selectedFile(n),import.meta.url);assert.ok(existsSync(p));
  const bytes=readFileSync(p);assert.ok(bytes.length>10000&&bytes.length<40000);assert.ok(bytes.subarray(0,3).toString()==='ID3'||bytes[0]===255&&(bytes[1]&224)===224);
 }
});
