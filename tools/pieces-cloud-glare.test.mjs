import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
test('only surfaces with photographed direct sunlight have local cloud de-lighting',()=>{
 const expr=s.match(/const baked=(.*?);bind\(4,surf\);/)[1];
 const select=new Function('doc','sunlightCover','surfPx','return '+expr);
 for(const name of ['brick','shops']) {
  assert.equal(select({surf:name,light:1},()=>1),name==='brick'?1:2);
  assert.equal(select({surf:name,light:1},()=>0),0);
  assert.equal(select({surf:name,light:2},()=>1),0);
 }
 assert.equal(select({surf:'shops',light:1},()=>1,{neutral:true}),0);
 for(const surf of ['gate','panel','tracks','warehouse','parking','beck','shutter','hopper','longsprinter','under'])assert.equal(select({surf,light:1},()=>1),0,surf);
});
test('photographed irradiance is corrected in the composite pass, fading in and out with the same cloud envelope',()=>{
 assert.match(s,/if\(BakedSun<\.5\|\|cover<\.001\)return vec3\(1\.\)/);
 assert.match(s,/return mix\(vec3\(1\.\),g,cover\)/);
 assert.match(s,/col\*=bakedSunGain\(Sc\.xy\+w\*Sc\.zw,SunCloud\)/);
 assert.match(s,/bind\(4,surf\);gl\.uniform1i\(u\.SunPhoto,4\);gl\.uniform1f\(u\.BakedSun,baked\)/);
 assert.match(s,/texture\(SunPhoto,p\+q\*e\)\.rgb/);
 assert.match(s,/brick\*=1\.-max\(zone\(/);
});
