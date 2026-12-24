import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const r=f=>readFileSync(new URL('../src/js/'+f,import.meta.url),'utf8'),ink=r('15u-violet-thin.js');
const get=n=>new Function('return '+ink.match(new RegExp(`const ${n}=(\\{.*\\});`))[1])();
test('the strong inks show their colour on the tube map, and older recordings keep their old look',()=>{
 assert.equal((ink.match(/s\.id==='tmap'&&!mapColour635\(\)/g)||[]).length,2);
 for(const f of ['33-replay-video.js','33d-backup.js'])assert.ok(r(f).includes('mapColour635'));
 assert.ok(r('33-replay-video.js').includes('pen._mapColour635=s.mapColour635===1?1:0'));
});
test('blue is blue, red is red and violet is violet there, and runs are never lighter than their letter',()=>{
 const L=get('MAPBASE635'),R=get('MAPRUN635'),top=k=>k.indexOf(Math.max(...k));
 assert.equal(top(L['std-alcohol-navy']),2);assert.equal(top(L['std-alcohol-red']),0);assert.equal(top(L['std-black-vio']),2);assert.ok(L['std-black-vio'][0]>L['std-alcohol-navy'][0]*3);
 for(const k in L)L[k].forEach((v,i)=>assert.ok(R[k][i]<=v));
});
