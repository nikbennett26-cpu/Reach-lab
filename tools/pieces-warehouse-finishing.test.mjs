import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync,statSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const code=s.slice(s.indexOf('const fields='),s.indexOf('function stopRemote('));
const {fields,lateFields,selectedFile,locationDetail,scenePlan}=new Function('ambR','ambGap',code+';return {fields,lateFields,selectedFile,locationDetail,scenePlan}')((a,b)=>a,(a,b)=>a);
test('real warehouse chain only alternates in the existing rare roof slot',()=>{
 for(const surf of ['warehouse','beck','panel','brick','midnight','gate','hopper','luton','subway','longtrain','shutter','under','tracks','water','culvert','carpark','metro','longsprinter','motorway','shops'])for(const late of [false,true]){
  const H={};scenePlan(H,(late&&lateFields[surf])||fields[surf],0);
  const slot=H.schedule.find(q=>q.names.includes('warehouseChain'));
  assert.equal(locationDetail('warehouseChain',surf,late),surf==='warehouse');
  assert.equal(!!slot,surf==='warehouse');
  if(slot){assert.deepEqual(slot.names,['roofCreak','warehouseChain']);assert.equal(slot.lo,late?95:102);assert.equal(slot.hi,late?220:231);assert.equal(slot.due,49);assert.equal(H.schedule.length,late?5:4)}
 }
 const asset=new URL('../docs/pieces/'+selectedFile('warehouseChain'),import.meta.url);
 assert.equal(selectedFile('warehouseChain'),'v11-warehouse-chain.mp3');assert.ok(statSync(asset).size>1024&&statSync(asset).size<70000);
 assert.ok(s.includes('warehouseChain:late?.075:.11'));
});
test('warehouse room keeps quieter natural character and visible drops still own the sound clock',()=>{
 const H=new Function('return '+s.match(/const HEAR=(\{.*?\});/s)[1])();
 assert.deepEqual(H.warehouse.roomCut,[1150,2400]);assert.equal(H.warehouse.bvol,.24);
 assert.equal(H.warehouse.vol,.05);assert.deepEqual(H.warehouse.drip,[6,16]);assert.equal(H.warehouse.leak,1);
 assert.match(s,/if\(falling&&d\.t>=0&&go\)hearDrip\(/);
 assert.match(s,/if\(A\.leak&&!calm\.matches\)H\.bit=Math\.max\(H\.bit,now\+4\)/);
});
