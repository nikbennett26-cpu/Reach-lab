import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
test('the sun in a photo goes in with the cloud: Brooklyn by its measured map, Old shops by its own rule, no other wall',()=>{
 const m=s.match(/const sunT=(.*?),baked=(.*?);bind\(4,sunT\|\|surf\);/);
 const pick=(surf,light,cover,surfPx)=>new Function('doc','sunlightCover','sunOutTex','surfPx','const sunT='+m[1]+';return '+m[2])({surf,light},()=>cover,()=>({}),surfPx);
 assert.equal(pick('brick',1,0),1);assert.equal(pick('brick',2,1),0);assert.equal(pick('shops',1,1),2);assert.equal(pick('shops',1,1,{neutral:true}),0);assert.equal(pick('shops',1,0),0);assert.equal(pick('shops',2,1),0);
 for(const surf of ['gate','panel','tracks','warehouse','parking','beck','shutter','hopper','longsprinter','under'])assert.equal(pick(surf,1,1),0,surf);
});
test('clouds pass over the Underpass too, and its streaks go in every picture of the wall (916)',()=>{
 assert.match(s,/const cloudOnly=\(\)=>!!doc&&!doc\.light&&NOSUN\.includes\(doc\.surf\)/);
 assert.equal(s.split('sunOutLay(M)').length,4);
 for(const f of ['sun-brick.webp','sun-under.webp'])assert(readFileSync(new URL('../docs/pieces/'+f,import.meta.url)).length>3000,f);
 assert(s.includes('if(cloudOnly()&&!document.hidden'));
});
test('photographed irradiance is corrected in the composite pass, fading in and out with the same cloud envelope',()=>{
 assert.match(s,/if\(BakedSun<\.5\|\|cover<\.001\)return vec3\(1\.\)/);
 assert.match(s,/return mix\(vec3\(1\.\),g,cover\)/);
 assert.match(s,/col\*=bakedSunGain\(Sc\.xy\+w\*Sc\.zw,BakedSun<1\.5\?max\(max\(SunCloud,sh\),smoothstep\(0\.,\.5,Dusk\)\):SunCloud\)/);
 assert.match(s,/bind\(4,sunT\|\|surf\);gl\.uniform1i\(u\.SunPhoto,4\);gl\.uniform1f\(u\.BakedSun,baked\)/);
 assert.match(s,/texture\(SunPhoto,p\+q\*e\)\.rgb/);
 assert.match(s,/texture\(SunPhoto,p\)\.rgb\*2\./);
});
