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
test('ink is thrown inside every pen you can see into, and the pen comes to rest again',()=>{
 const ends=new Function('return '+mv.match(/const RACKINK=(\{.*?\]\});?\n/)[1])();
 for(const m of rack.matchAll(/\{id:'(\w+)'[^\n]*?fill:'/g))assert.ok(ends[m[1]]&&ends[m[1]][0]<ends[m[1]][1],m[1]);
 const src=mv.slice(mv.indexOf('const RACKINK='),mv.indexOf('/* the underside of the ink')),ms=mv.match(/const SHAKEN=.*?;/)[0],step=new Function(ms+src+';return thrownStep')();
 const a={playState:'running',currentTime:0},f={lv:[.035,.676],p:{life:.6},w:0,sh:{a,ends:ends.eptm05,s:0,k:0,seed:1,froth:[],thick:1}};let top=0,turns=0,up=1;
 for(let t=0;t<1250;t+=16){a.currentTime=t;step(f,1074,.016);assert.ok(f.sh.s<=f.sh.room);top=Math.max(top,f.sh.s/f.sh.room);const q=f.sh.s/f.sh.room;if(up&&q>.6){turns++;up=0}else if(!up&&q<.2)up=1}
 assert.ok(top>.6);assert.equal(turns,4);a.playState='finished';for(let i=0;i<400&&f.sh;i++)step(f,1074,.016);assert.equal(f.sh,null);
});
