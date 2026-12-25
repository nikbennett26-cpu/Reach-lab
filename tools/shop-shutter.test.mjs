import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const D=new Function('return '+s.match(/const DOORS=(\{.*?\}\});let DOOR/)[1])();
test('the shutter starts down and its button is on the picture phones get',()=>{
 const d=D.shutter;assert(d.shut&&d.roll);assert(d.bx>d.x1&&d.bx<1168,'on the pillar beside the shutter');
 const v=+s.match(/shutter:\{doors:1,v:\[([\d.]+)/)[1],half=.45/(4/3)/2;assert((d.bx+30)/d.W<v+half,'in view on a tall phone');assert(d.x1/d.W>v-half);
 assert(existsSync(new URL('../docs/pieces/shutter-doors.webp',import.meta.url)))});
test('paint rolls up with the slats, and the sliding doors are left as they were',()=>{
 assert(s.includes('float q=r.y+Dk;if(q>1.)discard;'));assert(s.includes('else if(isDoor(r)){float q=r.x<.5'));assert(s.includes('Dk>=0.&&Rs<.5?.48:.20'))});
test('it makes no sound, and another wall starts its own way',()=>{assert(s.includes('if(DOOR.roll)return;'));assert(s.includes('doc.doors=null'))});
