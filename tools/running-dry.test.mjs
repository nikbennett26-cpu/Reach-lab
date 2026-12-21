import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=f=>fs.readFileSync(new URL('../src/js/'+f,import.meta.url),'utf8');
const src=read('15p-running-dry.js'),noise=read('15j-dye-concentration.js');
const cut=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b));
const box=new Function('clamp','setTimeout',cut(noise,'function noise522(','// How thin the coat is')+src+';return {bareAt524,dryLevel524,thread524,threads524,fed524,dryKind524,set:v=>{DRY524=v},pen:p=>{globalThis.pen=p}}')((v,a=0,b=1)=>Math.max(a,Math.min(b,v)),()=>0);
globalThis.toast=()=>{};
test('a pen with a third of its ink left still draws solid',()=>{for(const l of [1,.6,.35])assert.equal(box.bareAt524(l),0)});
test('less ink always leaves more bare wall, with no jumps',()=>{let was=0;for(let l=.35;l>=0;l-=.005){const b=box.bareAt524(l);assert.ok(b>=was);assert.ok(b-was<.06);was=b}assert.ok(was>.9)});
test('the bare share on the wall is the share asked for',()=>{
 for(const kind of [0,1,2])for(const b of [.09,.27,.51,.75]){let n=0,t=0;const lim=box.thread524(b,kind);
  for(let i=0;i<240;i++)for(let j=0;j<60;j++){t++;if(box.threads524(j*3.1+400,i*41.7+200,77,kind)<lim)n++}
  assert.ok(Math.abs(n/t-b)<.07,`kind ${kind}: asked ${b}, got ${(n/t).toFixed(2)}`)}});
test('a dried tip and an unpumped valve starve a full pen, a fresh one never streaks',()=>{
 assert.equal(box.dryLevel524({life:1,flow:1,tipDry:0}),0);
 assert.ok(box.dryLevel524({life:1,flow:1,tipDry:.9})>.4);assert.ok(box.dryLevel524({life:1,valve:1,flow:.05})>.4);assert.equal(box.dryLevel524({life:1,squeeze:1,sat:0,flow:.35}),0);assert.equal(box.dryLevel524({life:1,valve:1,flow:.35}),0)});
test('the pen keeps its true ink level while the older effects see a fed nib',()=>{
 const p={life:.1,flow:1,tipDry:.5};box.pen(p);box.set(.4);box.fed524(()=>{assert.ok(p.life>=.5);p.life-=.01},10);
 assert.ok(Math.abs(p.life-.09)<1e-9);assert.ok(p.tipDry<.5&&p.tipDry>.4);box.set(0)});
test('old recordings keep their look and new ones replay the same fibres',()=>{
 assert.match(src,/!playOn\|\|p\._dryLanes524===1/);const r=read('33-replay-video.js'),b=read('33d-backup.js');
 for(const k of ['dryLanes524','drySeed524']){assert.ok(r.includes(k));assert.ok(b.includes(k))}});
