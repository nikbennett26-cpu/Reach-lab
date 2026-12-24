import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const r=f=>readFileSync(new URL('../src/js/'+f,import.meta.url),'utf8'),mv=r('23e-pen-moves.js'),rack=r('23b-pen-rack.js');
test('every pen with a nib that can be changed has a place where it comes out',()=>{
 const cut=new Function('return '+mv.match(/const NIBCUT=(\{[^}]+\})/)[1])();
 for(const m of rack.matchAll(/\{id:'(\w+)'.*?nib:\[([\d.]+),/g))assert.equal(cut[m[1]],+m[2],m[1]);
 assert.ok(cut.eptm05>2&&cut.eptm05<4);
});
test('the three buttons play their move, and all of them respect reduced motion',()=>{
 const card=r('30-brew-lab-card.js');
 assert.match(card,/\$\('#newnib'\)\.addEventListener.*nibShow\(\)\}\);/);assert.match(card,/\$\('#newpen'\)\.addEventListener.*newPenShow\(\)\}\);/);assert.match(r('08-drawing.js'),/showMix\(\);shakeShow\(\)\}/);
 for(const f of ['shakeShow','nibShow','newPenShow'])assert.match(mv,new RegExp(`function ${f}\\(\\)\\{const p=pickedPen\\(\\)[^;]*;if\\([^;]*sloshStill\\.matches`));
});
