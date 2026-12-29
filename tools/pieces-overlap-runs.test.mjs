import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const fn=src.slice(src.indexOf('function coatEase('),src.indexOf('function wet('));
function model(dry=55,soak=1,roll=false){
 const film=new Float32Array(3),filmT=new Float32Array(3),filmRecoat=new Float32Array(3);
 const f=new Function('cl','film','filmT','filmRecoat',fn+'return sprayFilm')((x,a,b)=>Math.max(a,Math.min(x,b)),film,filmT,filmRecoat);
 let drains=0;
 function put(k,t,n){film[k]=f(k,t,n/soak,{dry},roll);const limit=1-.6*filmRecoat[k];if(film[k]>limit){drains++;film[k]=limit*.8}}
 return {film,filmRecoat,put,get drains(){return drains}};
}
test('a quick first stroke stays clean, successive wet passes feed local runs',()=>{
 const m=model();for(let i=0;i<6;i++){m.put(0,1+i*.4,.04);m.put(1,1+i*.4,.04*(i===0));if(i===0)assert.equal(m.drains,0)}
 assert(m.drains>0);assert(m.film[0]>.2);assert(m.film[1]<.05);
});
test('separate dry marks do not become a recoat, even if drawn in the same place',()=>{
 const m=model();for(let i=0;i<8;i++)m.put(0,1+i*100,.04);
 assert.equal(m.drains,0);assert.equal(m.filmRecoat[0],0);
});
test('a normal stationary spray still follows the existing full film limit',()=>{
 const m=model();for(let i=0;i<14;i++)m.put(0,1+i*.02,.06);
 assert.equal(m.drains,0);for(let i=14;i<20;i++)m.put(0,1+i*.02,.06);
 assert(m.drains>0);
});
test('absorbent wall still takes more paint to run and rollers retain their old model',()=>{
 const a=model(55,1),b=model(32,2.8),r=model(55,1,true);
 for(let i=0;i<6;i++){for(const m of [a,b,r])m.put(0,1+i*.4,.04)}
 assert(a.drains>b.drains);assert.equal(r.drains,0);assert.equal(r.filmRecoat[0],0);
});
test('paint-capacity state is reset with undo, wall and active layer',()=>{
 assert(src.includes('film.fill(0);filmRecoat.fill(0);WA.fill(0)'));
 assert(src.includes('if(filmLayer!==l.id){film.fill(0);filmRecoat.fill(0);filmLayer=l.id;}'));
 assert(src.includes('const limit=1-.60*filmRecoat[k]'));
});

test('return-pass accumulation changes smoothly rather than jumping at 120 ms',()=>{
 const a=model(),b=model();for(const [m,dt] of [[a,.119],[b,.121]]){m.put(0,1,.10);m.put(0,1+dt,.10)}
 assert(Math.abs(a.film[0]-b.film[0])<.02);assert(a.filmRecoat[0]>0&&b.filmRecoat[0]<1);
});
