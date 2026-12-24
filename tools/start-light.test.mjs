import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const root=new URL('../',import.meta.url),r=f=>readFileSync(new URL(f,root),'utf8');
test('no large picture is carried twice in a built page',()=>{
 for(const f of ['index.html','ipad.html']){const seen=new Set();for(const m of r(f).matchAll(/base64,([A-Za-z0-9+/=]{40000,})/g)){assert.ok(!seen.has(m[1]),`${f}: a ${Math.round(m[1].length/1024)} KB picture is in there twice`);seen.add(m[1])}}
});
test('wall cards are only made when the list is open',()=>{
 const s=r('src/js/30-brew-lab-card.js');
 assert.match(s,/function renderSurfs\(\)\{if\(\$\('#surfSheet'\)\.classList\.contains\('open'\)\)renderCards634\(\)/);assert.match(s,/if\(id==='surfSheet'\)renderCards634\(\)/);
});
test("a photo's average colour is read once, when asked for",()=>{
 const s=r('src/js/05-photo-surfaces.js'),src=s.slice(s.indexOf('function photoMean634'),s.indexOf('const PHI={}'));let reads=0;
 const document={createElement:()=>({getContext:()=>({drawImage(){},getImageData:()=>{reads++;return {data:new Uint8ClampedArray(24*24*4).fill(90)}}})})},f=new Function('document',src+';return photoMean634')(document),w={};
 f(w,{});assert.equal(reads,0);assert.deepEqual(w.mean,[90,90,90]);assert.deepEqual({...w}.mean,[90,90,90]);assert.equal(reads,1);w.mean=[1,2,3];assert.deepEqual(w.mean,[1,2,3]);
});
