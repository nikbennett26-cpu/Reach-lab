import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../src/js/15a-stroke-start.js',import.meta.url),'utf8');
const range=s.slice(s.indexOf('function airSplatChance218'),s.indexOf('function splatBurst('));
function setup(playOn=false,record=0){
 const _AIR218={i:{complete:true,naturalWidth:640}},_SPL=Array.from({length:6},(_,i)=>({i}));
 const math=Object.create(Math);let r=.03;math.random=()=>r;
 const fn=vm.runInNewContext(range+'\n;({airSplatChance218,pickSplat218})',{clamp:x=>Math.min(1,Math.max(0,x)),playOn,pen:{_airSplat218:record,squeeze:true,tip:'round'},_AIR218,_SPL,Math:math,_SLAM219:[]});
 return {...fn,air:_AIR218,stock:_SPL,random:n=>r=n};
}
test('only a quick firm squeezer impact can choose Air Splat',()=>{
 const q=setup();
 assert.equal(q.airSplatChance218(false,.99,true,'round'),0);
 assert.equal(q.airSplatChance218(true,.27,true,'round'),0);
 assert.equal(q.airSplatChance218(true,.99,true,'roller'),0);
 assert.equal(q.pickSplat218(true,.85),q.air);
 assert(q.stock.includes(q.pickSplat218(false,.99)));
 q.random(.73);assert(q.stock.includes(q.pickSplat218(true,.85)));
});
test('replays without the new impact profile keep the original mask bank',()=>{
 const old=setup(true),fresh=setup(true,1);
 assert.equal(old.pickSplat218(true,.97),old.stock[0]);
 assert.equal(fresh.pickSplat218(true,.97),fresh.air);
});
