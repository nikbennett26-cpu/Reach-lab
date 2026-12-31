import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync,existsSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const code=s.slice(s.indexOf('const fields='),s.indexOf('function stopRemote('));
const load=(rng)=>new Function('ambR','ambGap',code+';return {fields,lateFields,locationDetail,selectedFile,scenePlan}')(rng,rng);
test('two new finite deep incidents are exclusive to the two fixed underground rooms',()=>{
 for(const rng of [(a,b)=>a,(a,b)=>b]){
  const {fields,lateFields,locationDetail,scenePlan}=load(rng);
  for(const surf of ['warehouse','beck','water','culvert','under','concrete','brick','shutter','shops','luton','panel','gate','tracks','hopper','midnight','subway','carpark','longtrain','longsprinter','metro','tunnel','lorry','van','train','carriage','sprinter'])for(const late of [false,true]){
   const H={},profile=surf==='concrete'?'under':surf,plan=(late&&lateFields[profile])||fields[profile];
   scenePlan(H,plan?.map(([names,lo,hi])=>[names.split(' ').filter(n=>locationDetail(n,surf,late)).join(' '),lo,hi]).filter(([names])=>names),0);
   for(const [n,k,min,max] of [['tunnelSplash','water',150,330],['culvertCan','culvert',170,360]]){
    const slot=H.schedule.find(x=>x.names.includes(n));assert.equal(locationDetail(n,surf,late),surf===k);assert.equal(!!slot,surf===k);
    if(slot){assert.deepEqual(slot.names,[n]);assert.equal(slot.lo,min);assert.equal(slot.hi,max);assert.ok(slot.due>=52&&slot.due<=105)}
   }
   if(surf==='water')assert.ok(H.schedule.some(x=>x.names.includes('gutter')&&x.lo===17&&x.hi===45));
   if(surf==='culvert')assert.ok(H.schedule.some(x=>x.names.join(' ')==='cave culvertWater'&&x.lo===34&&x.hi===72));
  }
 }
});
test('remote splash waits for the existing water plink and its reverberation',()=>{
 const source=s.slice(s.indexOf('function remoteTick('),s.indexOf('let hr=null;'));
 const H={air:{},schedule:[{names:['tunnelSplash'],lo:150,hi:330,due:1,last:null}],sceneId:'w',late:false,dripUntil:12,cache:{},token:0};
 const doc={surf:'water',id:'w',light:0},ac={currentTime:10};let loads=0;
 const tick=new Function('hr','doc','ac','wingRest','now','fields','lateFields','emergency','ambGap','selectedFile','hearGet',source+';return remoteTick')(H,doc,ac,()=>false,10,{}, {},()=>false,(a,b)=>a,n=>n,()=>{loads++;return new Promise(()=>{})});
 tick(H,{place:'water'},false);assert.equal(loads,0);assert.equal(!!H.pending,false);assert.equal(H.schedule[0].due,1);
 ac.currentTime=13;tick(H,{place:'water'},false);assert.equal(loads,1);assert.equal(H.pending,true);
 assert.match(s,/H\.k==='water'\)H\.dripUntil=ac\.currentTime\+2\.6\/n\.s\.playbackRate\.value\+\.6/);
 assert.match(s,/if\(A\.drip\)\{if\(H\.remote\|\|H\.pending\|\|ac\.currentTime<H\.pauseUntil\)H\.bit=Math\.max/);
});
test('clips are distinct compact audio resources; neither is a room bed',()=>{
 const {selectedFile}=load((a,b)=>a);
 const a=selectedFile('tunnelSplash'),b=selectedFile('culvertCan');
 assert.notEqual(a,b);
 for(const f of [a,b]){const path=new URL('../docs/pieces/'+f,import.meta.url);assert.ok(existsSync(path));const bytes=readFileSync(path);assert.ok(bytes.length>40000&&bytes.length<110000);assert.ok(bytes.subarray(0,3).toString()==='ID3'||bytes[0]===255&&(bytes[1]&224)===224)}
 const HEAR=new Function('return '+s.match(/const HEAR=(\{.*?\}\});/s)[1])();
 assert.equal(HEAR.water.room,'snd-carpark.mp3');assert.equal(HEAR.culvert.room,'snd-carpark.mp3');
 assert.deepEqual(HEAR.culvert.roomCut,[360,740]);assert.deepEqual(HEAR.water.roomCut,[650,1650]);
 assert.ok(s.includes("deep=name==='tunnelSplash'||name==='culvertCan'"));assert.ok(s.includes('ambR(deep?.08:.28,deep?.24:.66)'));
});
