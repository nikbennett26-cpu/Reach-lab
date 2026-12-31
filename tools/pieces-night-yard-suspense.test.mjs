import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const dir=new URL('../docs/pieces/',import.meta.url),s=readFileSync(new URL('index.html',dir),'utf8');
const section=s.slice(s.indexOf('const fields='),s.indexOf('function stopRemote('));
const {fields,lateFields,locationDetail,scenePlan,selectedFile}=new Function('ambR','ambGap',section+';return {fields,lateFields,locationDetail,scenePlan,selectedFile}')((a,b)=>(a+b)/2,(a,b)=>(a+b)/2);
test('helicopter and single twig snap are sparse and restricted to Purple Wholecar and Hopper at night',()=>{
 const all=['brick','shutter','midnight','shops','gate','panel','tracks','under','beck','warehouse','motorway','subway','carpark','water','culvert','metro','longtrain','longsprinter','hopper','luton','van','lorry','train','sprinter','longcarriage','concrete','tunnel','carriage'];
 for(const surf of all)for(const late of [false,true]){
   const expected=(surf==='longsprinter'||surf==='hopper')&&late;
   const H={},plan=(late&&lateFields[surf])||fields[surf];scenePlan(H,plan,100);
   for(const [name,first,lo,hi] of [['nightYardHelicopter',130,230,470],['nightYardTwig',83,110,240]]){
     assert.equal(locationDetail(name,surf,late),expected);
     const slot=H.schedule.find(x=>x.names.includes(name));assert.equal(!!slot,expected);
     if(slot){assert.equal(slot.due,100+first);assert.equal(slot.lo,lo);assert.equal(slot.hi,hi)}
   }
 }
 assert.ok(lateFields.brick.some(x=>x[0]==='siren')&&lateFields.brick.some(x=>x[0]==='dogA dogB')&&lateFields.brick.some(x=>x[0]==='bikeBell'));
 assert.ok(lateFields.longsprinter.some(x=>x[0]==='far')&&lateFields.hopper.some(x=>x[0]==='rolling brake')&&lateFields.hopper.some(x=>x[0]==='yardRumble'));
 assert.ok(existsSync(new URL(selectedFile('nightYardHelicopter'),dir)));
 const file=readFileSync(new URL(selectedFile('nightYardHelicopter'),dir));assert.ok(file.length>150000&&file.length<400000);
 assert.equal(selectedFile('nightYardTwig'),'v13-trackside-twig.mp3');assert.ok(existsSync(new URL(selectedFile('nightYardTwig'),dir)));
});
test('one actual clip starts faint, sweeps across and back, and recedes naturally',()=>{
 const fn=s.slice(s.indexOf('function startNightYardHelicopter('),s.indexOf('function remoteTick('));
 const H={},calls=[],events={};
 const param=name=>({setValueAtTime(v,t){calls.push([name,v,t])},linearRampToValueAtTime(v,t){calls.push([name,v,t])}});
 const p={pan:param('pan'),disconnect(){calls.push(['disconnect'])}};
 const node={g:{gain:param('gain')},s:{addEventListener(name,fn){events[name]=fn}}};
 const f=new Function('ac','hearSide','hearPlay','ambR',fn+';return startNightYardHelicopter')({currentTime:10},()=>p,(b,v,at,off,duration)=>{calls.push(['play',v,at,off,duration]);return node},(a,b)=>(a+b)/2);
 assert.equal(f(H,{duration:39.5}),true);assert.equal(H.remote,node);assert.equal(node.yardSuspense,true);
 const play=calls.find(x=>x[0]==='play');assert.equal(play[4],39.5);
 const gains=calls.filter(x=>x[0]==='gain'),pans=calls.filter(x=>x[0]==='pan');
 assert.ok(gains[0][1]<gains[2][1]*.2&&gains.at(-1)[1]<gains[2][1]*.1);
 assert.equal(gains.at(-1)[2],49.5);
 assert.ok(Math.sign(pans[0][1])!==Math.sign(pans[2][1])&&Math.sign(pans[2][1])!==Math.sign(pans.at(-1)[1]));
 assert.equal(pans.at(-1)[2],49.5);
 assert.ok(H.pauseUntil>59.5&&H.pauseUntil<68);
 events.ended();assert.equal(H.remote,null);assert.ok(calls.some(x=>x[0]==='disconnect'));
});
test('shared scheduler excludes quiet, busy, pending, vehicle, other incidents, and active visual aircraft',()=>{
 const tick=s.slice(s.indexOf('function remoteTick('),s.indexOf('let hr=null;'));
 assert.match(tick,/if\(busy\|\|wingRest\(\)\)\{H.resumeAt=/);
 assert.match(tick,/H.pending\|\|H.blue\|\|H.remote\|\|t<H.pauseUntil\|\|t>=H.quietFrom&&t<H.quietUntil\|\|H.passUntil>now/);
 assert.equal((tick.match(/name==='nightYardHelicopter'\|\|name==='nightYardTwig'\)&&\(road\?\.car\|\|road\?\.come\|\|road\?\.dip\|\|nightYardAircraftActive\(\)\)/g)||[]).length,2);
 assert.match(tick,/name==='nightYardHelicopter'\)\{if\(startNightYardHelicopter\(H,b\)\)slot.due=ac.currentTime\+b.duration\+ambGap\(slot.lo,slot.hi\);return/);
 assert.match(tick,/const levels=\{[^}]*nightYardTwig:\.21/);
 assert.match(tick,/if\(name==='nightYardTwig'\)n.yardSuspense=true/);
 assert.doesNotMatch(tick,/trackHushBegin\(H,q,t\)/);
});

test('Hopper visual aircraft and both new remote cues mutually exclude even when aircraft audio is muted',()=>{
 const helpers=s.slice(s.indexOf('function nightYardAircraftActive('),s.indexOf('function startNightYardHelicopter('));
 const doc={surf:'hopper',id:'first',light:2},S={room:false},H={k:'hopper',sceneId:'first',remote:{yardSuspense:true}},W={key:'hopper|first|2',event:{kind:'aircraft'}};
 const f=new Function('doc','S','hr','weatherAir',helpers+';return {nightYardAircraftActive,nightYardSuspenseActive}')(doc,S,H,W);
 assert.equal(f.nightYardAircraftActive(),true);assert.equal(f.nightYardSuspenseActive(),false);
 S.room=true;assert.equal(f.nightYardSuspenseActive(),true);
 doc.id='other';assert.equal(f.nightYardAircraftActive(),false);assert.equal(f.nightYardSuspenseActive(),false);
 doc.id='first';W.event=null;assert.ok(!f.nightYardAircraftActive());
 const step=s.slice(s.indexOf('function weatherAirStep('),s.indexOf("document.addEventListener('visibilitychange',()=>{if(document.hidden)weatherAirReset()})"));
 assert.match(step,/if\(id==='hopper'&&nightYardSuspenseActive\(\)\)return;W.a-=dt;/);
});
