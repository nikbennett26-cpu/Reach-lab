import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const s=readFileSync(new URL('../src/js/14-rain-runs-ledge.js',import.meta.url),'utf8');
const a=s.indexOf('function ledgeFilm231'),b=s.indexOf('function lplHash231',a);
const {film,face}=vm.runInNewContext(s.slice(a,b)+';({film:ledgeFilm231,face:ledgeFace231})',{C:6,LEDGE_D:6,clamp:(v,a=0,b=1)=>Math.max(a,Math.min(b,v))});
test('additional paint fills a bounded, thin top profile',()=>{
 assert.equal(film(0,1.4,2.5,16),0);
 assert(film(4,1.4,2.5,16)<film(14,1.4,2.5,16));
 assert(film(1e4,1.4,2.5,16,1)<3.5);
 assert(film(1e4,1.4,2.5,6,1)<1.5);
});
test('a real overflow marks a narrow route down the face',()=>{
 const P={y:300,h:16,sp:[0,10,16,0]};
 const fresh=face(P,0),full=face(P,1);
 assert(full.y>fresh.y+4&&full.y<316);assert(full.width<2);
 assert(full.x>9&&full.x-9<1.5);
});
