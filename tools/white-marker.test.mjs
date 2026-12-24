import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const u=f=>new URL('../src/'+f,import.meta.url),r=f=>readFileSync(u(f),'utf8');
const line=r('js/01-inks-pens.js').split('\n').find(l=>l.startsWith('{"id":"white56"')),pen=JSON.parse(line.replace(/,$/,''));
test('the white marker comes filled with one white paint and carries no brand',()=>{
 assert.equal(pen.colors.length,1);assert.ok(!pen.empty);assert.equal(pen.ink,'oil');assert.equal(pen.tip,'bullet');assert.equal(pen.brand,'');
 assert.ok(!/pentel|x?100w/i.test(line+r('js/23b-pen-rack.js')));
});
test('it stands on the shelf with its own pictures and a nib that can be changed',()=>{
 const row=r('js/23b-pen-rack.js').split('\n').find(l=>l.includes("{id:'white56'"));assert.ok(row);
 for(const m of row.matchAll(/image\/webp:([\w.-]+)@@/g))assert.ok(existsSync(u('assets/'+m[1])),m[1]);
 assert.match(r('js/23e-pen-moves.js'),/white56:6\.4/);
});
test('its paint goes on milky, whiter where thick and at the edges, and dries solid',()=>{
 const s=r('js/15w2-milky-white.js'),f=new Function('const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),sm=t=>t*t*(3-2*t);'+s.match(/function milkAt636.*\n/)[0]+'return milkAt636')();
 assert.ok(f(.9,.2,.5)>f(0,.2,.5)+.3,'edge');assert.ok(f(0,1,.5)>f(0,.2,.5)+.4,'slow parts');
 const wet=+s.match(/MILK636=(\.\d+)/)[1],dry=+s.match(/this\.a=(\.\d+)\*/)[1];assert.ok(wet>.45&&wet<.75);assert.ok(1-(1-wet)*(1-dry)>.93);
 const parts=JSON.stringify(JSON.parse(r('parts.json')));assert.ok(parts.indexOf('15w-paint-body')<parts.indexOf('15w2-milky-white'));
});
