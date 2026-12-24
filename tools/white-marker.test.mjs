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
test('its paint goes on milky, white at the contacts, and melts into a thinner white',()=>{
 const s=r('js/15w2-milky-white.js'),head='const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),sm=t=>t*t*(3-2*t);';
 const map=s.slice(s.indexOf('function milkMap640'),s.indexOf('let chalkPic636'));
 const {contact639,DRY639,milkMap640}=new Function(head+s.match(/function contact639.*\n/)[0]+s.match(/const DRY639=.*;/)[0]+map+'return {contact639,DRY639,milkMap640}')();
 const wet=+s.match(/MILK636=(\.\d+)/)[1],dry=+s.match(/this\.a=(\.\d+)\*/)[1],cover=c=>1-(1-wet)*(1-dry*DRY639(c)),at=t=>contact639(t,400,8,.3);
 assert.ok(wet>.45&&wet<.75);assert.ok(at(0)===1&&at(12)===1&&at(392)===1&&at(80)<at(30)&&at(200)<.02&&at(398)>.6,'whitest at the contacts');assert.ok(cover(1)>.95&&cover(0)>.78&&cover(0)<.9,'a faintly thinner white between them');
 /* one long line: no hard step anywhere along it, and no bright outline */
 const rad=8,line=[];for(let t=0;t<=400;t+=4)line.push([20+t,30,t,.3,1]);
 const w=440,h=60,F=milkMap640({p:line,at:400},rad,0,0,w,h,1),mid=30*w;
 for(let x=22;x<418;x++)assert.ok(Math.abs(F[mid+x]-F[mid+x-1])<.05,'step at '+x);
 assert.ok(Math.abs(F[mid+220]-F[24*w+220])<.03,'the rim is no whiter than the middle');
 /* a line that comes back over itself is whiter there */
 const L=[];let t=0;for(let x=20;x<=200;x+=4,t+=4)L.push([x,60,t,.3,1]);for(let y=60;y>=20;y-=4,t+=4)L.push([200,y,t,.3,1]);for(let x=200;x>=110;x-=4,t+=4)L.push([x,20,t,.3,1]);for(let y=20;y<=120;y+=4,t+=4)L.push([110,y,t,.3,1]);
 const G=milkMap640({p:L,at:t},rad,0,0,220,140,1);assert.ok(G[60*220+110]>G[60*220+160]+.35,'crossings add a coat');
 const parts=JSON.stringify(JSON.parse(r('parts.json')));assert.ok(parts.indexOf('15w-paint-body')<parts.indexOf('15w2-milky-white'));
});
test('its line never splits, tears or leaves grey drips',()=>{
 assert.match(r('js/15p2-speed-gaps.js'),/p\.id==='white56'&&!demo\)return false/);
 assert.match(r('js/15e-stroke-flow-stamp.js'),/if\(!milky636\(s\)\)applyWetTurn501\(\)/);
 assert.match(r('js/15n-wet-streak-turn.js'),/pen\.w<2\|\|milky636\(s\)\)return/);
 assert.match(r('js/09-drips.js'),/mk640:pen&&pen\.id==='white56'/);assert.match(r('js/14-rain-runs-ledge.js'),/g\.own\|\|d\.mk640/);
});
