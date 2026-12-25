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
{const {test:t2}=await import('node:test'),as=(await import('node:assert/strict')).default,{readFileSync:rd}=await import('node:fs'),r=f=>rd(new URL('../'+f,import.meta.url),'utf8');
t2('picking a start button fades the other one away before going on, on the menu and in the app',()=>{as.match(r('src/styles.css'),/#intro\.one #introPaint:not\(\.sel\)\{opacity:0/);as.match(r('src/js/30-brew-lab-card.js'),/choose\(e\.currentTarget,go\)/);as.match(r('src/js/30-brew-lab-card.js'),/choose\(pb,/);as.match(r('docs/index.html'),/classList\.add\('gone'\)/)})}
