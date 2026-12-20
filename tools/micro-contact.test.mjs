import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const s=readFileSync(new URL('../src/js/05e-micro-surface.js',import.meta.url),'utf8');
const {response,wick,bolt}=vm.runInNewContext(s.slice(0,s.indexOf('const microWall230'))+';({response:microResponse230,wick:microWick230,bolt:microBolt230})');
test('sealed film stays mobile and dries with a stronger specular return than raw wood',()=>{
 const raw=response(-.21,.02,.06,.40,.45,.82,0,0,0,.75,1);
 const sealed=response(.04,.02,.05,.01,0,.06,0,0,.12,.75,1);
 assert(raw.rough>sealed.rough&&raw.uptake>sealed.uptake&&raw.mobility<sealed.mobility&&sealed.spec>raw.spec*3);
 const grease=response(.04,.02,.05,.01,0,.06,.71,0,.12,.75,1);
 assert(grease.transfer<sealed.transfer*.62);
});
test('an actual gap breaks the film separately from its ink-holding lower lip',()=>{
 const flake=response(.36,.16,.12,-.17,0,.06,0,0,0,.85);
 const gap=response(-.58,.32,.26,.16,.63,.06,0,.94,0,.85);
 const lip=response(-.32,.16,.12,.43,.65,.14,0,.11,0,.85);
 assert(gap.transfer<flake.transfer*.48);assert(lip.pocket>.62);assert(lip.transfer>gap.transfer*2);
});
test('wood bleeds preferentially along fibres while pitted rust spreads more evenly',()=>{
 const wood=wick(.82,.94,.58),rust=wick(.74,0,.58);
 assert(wood.along>wood.across*6);assert(rust.along<rust.across*1.3);
});
test('hex head, raised bevel, washer seat and outside oil are separate fields',()=>{
 const center=bolt(0,0,10,0),edge=bolt(8.9,0,10,0),seat=bolt(11.9,0,10,0),oil=bolt(14.8,0,10,0);
 assert(center.steel>.9&&center.gap<.05);assert(edge.gap>.5);
 assert(seat.ao>.65&&seat.h<-.3);assert(oil.oil>.25&&oil.steel===0);
});
