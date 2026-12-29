import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const H=new Function('return '+s.match(/const HEAR=(\{.*?\}\});/s)[1])();
const i=s.indexOf('function hearAir'),j=s.indexOf('const FARTRAIN=',i);
const controller=new Function('ac','mw','wingRest','doc','now','ambR','ambGap',s.slice(i,j)+';return hearAir')({currentTime:1},null,()=>false,{light:0},100,(a,b)=>(a+b)/2,(a,b)=>b);
function level(k,up){
 let gain,cut;const a={up,at:0,next:0,g:{gain:{setTargetAtTime:v=>gain=v}},f:{frequency:{setTargetAtTime:v=>cut=v}}};
 controller({k,air:a},H[k]);return{gain,cut,up:a.up};
}
test('only the culvert bed is lowered and its hiss filtered throughout the air cycle',()=>{
 assert.equal(Object.keys(H).filter(k=>H[k].roomCut).join(','),'culvert');
 const peak=level('culvert',false),quiet=level('culvert',true),car=level('carpark',false);
 assert(peak.gain<car.gain*.4);assert(quiet.gain>0&&quiet.gain<peak.gain);
 assert(peak.cut<1451&&quiet.cut<900&&peak.cut>quiet.cut);
 assert(car.cut>6000);assert(H.culvert.vol<.03);
});
test('culvert keeps the real drip, cave ambience and ordinary independent spray settings',()=>{
 assert.equal(H.culvert.bits,'snd-subway-bits.mp3');assert.equal(H.culvert.bvol,.34);
 assert.deepEqual(H.culvert.drip,[1.8,8]);assert(s.includes("culvert:[['cave',30,66]]"));
 assert(s.includes('f.frequency.value=A.roomCut?A.roomCut[0]:4000'));
});
