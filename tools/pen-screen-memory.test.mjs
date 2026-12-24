import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const r=f=>readFileSync(new URL('../src/js/'+f,import.meta.url),'utf8'),shelf=r('23c-ink-shelf.js');
const make=()=>new Function(`const freeC=c=>{if(c&&c.width){c.width=0;c.height=0}};let sloshes=[];${shelf.match(/const KEPT637=\d+;/)[0]}${shelf.match(/function keepBottle.*\n/)[0]}const bottleKept=new Map();return {keepBottle,bottleKept,max:KEPT637,shelf:q=>{sloshes=q}}`)();
const pic=()=>({width:300,height:645});
test('old bottle pictures are let go, never one standing on the shelf',()=>{
 const m=make(),all=[];for(let i=0;i<60;i++){const k={lab:pic(),full:pic(),air:i%3?pic():null};all.push(k);if(i===2)m.shelf([{full:k.full}]);m.keepBottle('b'+i,k)}
 assert.ok(m.bottleKept.size<=m.max);assert.equal(all[2].full.width,300,'on the shelf');assert.equal(all[59].full.width,300,'just painted');
 for(const [i,k] of all.entries())if(!m.bottleKept.has('b'+i))for(const c of [k.lab,k.full,k.air])if(c)assert.equal(c.width,0,'let go '+i);
});
test('a pen lets go of its old pictures when it is painted again',()=>{
 const s=r('23d-rack-light.js'),free=new Function('const freeC=c=>{if(c&&c.width){c.width=0;c.height=0}};'+s.match(/function litFree.*\n/)[0]+'return litFree')();
 const o={base:pic(),fill:{ink:pic(),under:pic(),over:pic(),tmp:pic()}};free(o);for(const c of [o.base,...Object.values(o.fill)])assert.equal(c.width,0);free(undefined);
 assert.match(s,/cv\._lit=\{base,fill\};litFree\(old\)/);
 assert.match(shelf,/for\(const c of box\.querySelectorAll\('canvas'\)\)freeC\(c\)/);
});
test('a line lets go of its scratch pictures',()=>{
 const s=r('15e-stroke-flow-stamp.js');assert.equal((s.match(/const cc=document\.createElement/g)||[]).length,(s.match(/freeC\(cc\)/g)||[]).length);
 assert.match(r('09-drips.js'),/createPattern\(c,'no-repeat'\);freeC\(c\)/);assert.match(r('15b-stroke-wet-look.js'),/drawImage\(m,0,0\);freeC\(m\)/);
});
