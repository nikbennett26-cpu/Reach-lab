import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const u=f=>new URL('../src/'+f,import.meta.url),r=f=>readFileSync(u(f),'utf8'),wax=r('js/15w3-wax-stick.js');
const f=new Function('const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),sm=t=>t*t*(3-2*t);'+wax.match(/function waxCover637.*\n/)[0]+wax.match(/const waxTooth637=.*\n/)[0]+'return {waxCover637,waxTooth637}')();
test('the stick is solid in the middle and breaks up at the edge, more on a rough wall and in a quick line',()=>{
 const wall=f.waxTooth637({id:'plastic',rough:.03,absorb:0}),glass=f.waxTooth637({id:'shop',rough:0}),brick=f.waxTooth637({id:'x',rough:.28,absorb:.06}),c=(q,t,fast=0)=>f.waxCover637(q,t,fast,.5,0);
 assert.ok(glass<wall&&wall<brick);assert.ok(c(.4,wall)>.9);assert.ok(c(1,wall)<.55);assert.ok(c(.4,brick)<c(.4,wall));assert.ok(c(.5,wall,1)<c(.5,wall,0)-.15);assert.ok(c(.9,glass)>.8,'even on glass');
});
test('eleven colours, each named, no brand, nothing wet',()=>{
 const line=r('js/01-inks-pens.js').split('\n').find(l=>l.startsWith('{"id":"stick13"')),p=JSON.parse(line.replace(/,$/,''));assert.equal(p.colors.length,11);assert.equal(new Set(p.colors).size,11);for(const c of p.colors)assert.ok(p.cNames[c]);assert.equal(p.ink,'solid');
 assert.ok(!/sakura|solid marker/i.test(line+wax+r('js/23b-pen-rack.js')));for(const x of ['stick-lid','stick-lid-ink','pen2-stick13'])assert.ok(existsSync(u(`assets/${x}.webp`)));
});
