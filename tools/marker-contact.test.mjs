import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
const a=readFileSync('src/js/15a-stroke-start.js','utf8');
const f=runInNewContext(a.slice(a.indexOf('function markerContact500('),a.indexOf('\n}',a.indexOf('function feltWearFilm500('))+2)+';({markerContact500,broadWear500,feltWearFilm500})',{clamp:v=>Math.min(1,Math.max(0,v))});
test('plain chisel and bullet markers get the contact rules, squeeze-fed tips keep their physics',()=>{
 assert(f.markerContact500({tip:'bullet'}));assert(f.markerContact500({tip:'chisel'}));
 for(const p of [{tip:'bullet',squeeze:true},{tip:'chisel',squeeze:true},{tip:'chisel',metal:true},{tip:'roller'}])assert(!f.markerContact500(p));
 assert(!f.markerContact500({tip:'chisel'},true));
 assert(f.markerContact500({tip:'chisel',_markerContact500:1},true));
});
test('broad marker wears slower independent of ink fill; priming softens wear, not undoing it',()=>{
 const p={id:'bpm85',tip:'chisel',flow:1,life:1,fray:.85,round:.55};
 assert.equal(f.broadWear500(p),.28);assert.equal(f.broadWear500(p,true),1);
 assert.equal(f.broadWear500({...p,_markerContact500:1},true),.28);
 assert.equal(f.broadWear500({...p,id:'other'}),1);
 assert.equal(f.feltWearFilm500({fray:.12,round:.1,mush:.2}),0);
 const saturated=f.feltWearFilm500(p),dry=f.feltWearFilm500({...p,flow:.2});
 assert(saturated>.1&&dry>saturated*2&&dry<1);
});
