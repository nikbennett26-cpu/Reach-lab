import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const H=new Function('return '+s.match(/const HEAR=(\{.*?\}\});/s)[1])();
const i=s.indexOf('function hearAir'),j=s.indexOf('const FARTRAIN=',i);
const controller=new Function('ac','mw','wingRest','doc','now','ambR','ambGap',s.slice(i,j)+';return hearAir')({currentTime:1},null,()=>false,{light:0},100,(a,b)=>(a+b)/2,(a,b)=>b);
function level(k,up){
 let gain,cut;const a={up,at:0,next:0,g:{gain:{setTargetAtTime:v=>gain=v}},f:{frequency:{setTargetAtTime:v=>cut=v}}};
 controller({k,air:a},H[k]);return{gain,cut,up:a.up};
}
test('the culvert bed remains lowered and its hiss filtered throughout the air cycle',()=>{
 assert.deepEqual(Object.keys(H).filter(k=>H[k].roomCut).sort(),['carpark','culvert','midnight','warehouse','water']);assert.deepEqual(H.midnight.roomCut,[3900,4900]);
 const peak=level('culvert',false),quiet=level('culvert',true),car=level('carpark',false);
 assert(peak.gain<car.gain*.4);assert(quiet.gain>0&&quiet.gain<peak.gain);
 assert(peak.cut<1451&&quiet.cut<900&&peak.cut>quiet.cut);
 assert(car.cut>peak.cut&&car.cut<2000);assert(H.culvert.vol<.03);
});
test('culvert retains one distant cave drip schedule and retains independent spray settings',()=>{
 assert.equal(H.culvert.singleCave,1);assert(!H.culvert.bits&&!H.culvert.drip);
 assert(s.includes("culvert:[['cave culvertWater',34,72],"));assert(s.includes('if(A.singleCave||!H.bits)return'));
 assert(s.includes('f.frequency.value=A.roomCut?A.roomCut[0]:4000'));
});
