// Night flick (7.99.915): a flash with a place of its own, paint and chrome that mirror it, fine grain
import test from 'node:test';import assert from 'node:assert/strict';import{readFileSync}from'node:fs';import vm from'node:vm';
const r=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8'),cam=r('src/js/30-brew-lab-card.js'),page=r('docs/pieces/index.html');
test('the grain is fine: dots next to each other have nothing to do with one another, or black looks blistered',()=>{const i=cam.indexOf('let flickFine915=null;'),f=vm.runInNewContext(cam.slice(i,cam.indexOf('function nightFlick915(',i))+';flickGrain915',{Float32Array,Math});
 const g=new Float32Array(65536);let s=7;const q=()=>(s=s*16807%2147483647)/2147483647-.5,a=Array.from({length:65536},q);for(let y=0;y<256;y++)for(let x=0;x<256;x++)g[y*256+x]=(a[y*256+x]+a[y*256+(x+1&255)]+a[(y+1&255)*256+x]+a[(y+1&255)*256+(x+1&255)])/4;
 const near=o=>{let v=0,c=0;for(let i=0;i<65000;i++){v+=o[i]*o[i];c+=o[i]*o[i+1]}return c/v};assert(near(g)>.4);assert(near(f(g))<near(g)*.75)});
test('chrome is read off the layers, not guessed from the picture',()=>{assert(page.includes('metal:metalHere(w,h)'));assert(cam.includes('scene.metal915'))});
test('the switch is in both apps and the painting studio is made from the same camera',()=>{assert(r('src/body.html').includes('id="kind159"'));const s=r('docs/pieces/studio.js');assert(s.includes('function nightFlick915('));assert(s.includes('kind159'))});
test('the white of the motorway sign stays reflective in Night flick',()=>{const i=cam.indexOf('function nightFlick915(');assert(cam.slice(i,cam.indexOf('function camera159(',i)).includes('retro830(sign[j]'))});
