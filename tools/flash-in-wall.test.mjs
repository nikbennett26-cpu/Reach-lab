import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const src=fs.readFileSync(new URL('../src/js/30-brew-lab-card.js',import.meta.url),'utf8');
const {spot,lobe,wall,peel}=new Function(src.slice(src.indexOf('function flashWall225('),src.indexOf('function camera159b('))+';return {spot:flashSpot225,lobe:flashLobe225,wall:flashWall225,peel:flashPeel225}')();
test('the hot spot slides off the picture as the camera turns from the wall',()=>{
 const x=a=>spot(a*Math.PI/180)[0];assert.ok(x(0)>.4&&x(0)<.6);assert.ok(x(-12)<x(0)&&x(12)>x(0));assert.ok(x(-28)<0&&x(28)>1)});
test('glass burns a small hard spot, painted wood a wide soft one',()=>{
 const r=id=>lobe(.2,0,0,0,wall(id)[0]);assert.ok(r('shop')<r('plastic')&&r('plastic')<r('night'));assert.equal(lobe(0,0,0,0,.05),1)});
test('the grain field is level on average and has no seam',()=>{const N=peel();let a=0;for(const v of N)a+=v;assert.ok(Math.abs(a/N.length)<.02);let j=0,m=0;for(let y=0;y<128;y++){j=Math.max(j,Math.abs(N[y*256]-N[(y*128+127)*2]));m=Math.max(m,Math.abs(N[(y*128+60)*2]-N[(y*128+61)*2]))}assert.ok(j<m*1.8)});
test('the HD video worker carries the wall flash',()=>{assert.match(src,/flashWall225,flashSpot225,flashPlace619,flashLobe225,flashPeel225,pool822,step823,light828,row828,dust822,metal819,retro830,camera159b\]/);assert.match(src,/surf225:s\.surf225,/);assert.match(src,/let peel225=null,lut230=null,grain617=null;'/)});
test('wired door glass shares the burst next to it, flat glass only mirrors the lamp',()=>{assert.match(src,/wired225\?\[\.050,\.80,\.036\]/);assert.ok(lobe(.25,0,0,0,.050)>lobe(.25,0,0,0,.017)*20)});
test('a landscape picture moves the spot by the same angle, not the same share of its width',()=>{const t=12*Math.PI/180;assert.ok(Math.abs((spot(t,1.44)[0]-.505)*1.44-(spot(t)[0]-.505))<1e-9);assert.equal(spot(0,1.44)[0],spot(0)[0])});
