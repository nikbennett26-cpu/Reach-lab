import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const f=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8'),pg=f('docs/pieces/index.html'),un=f('docs/pieces/unlock.js'),pay=f('src/js/29c-paywall.js'),home=f('docs/index.html');
test('a buyer can always find the unlock link again, in both apps',()=>{assert.match(f('src/body.html'),/id="keepBtn" hidden>My unlock link/);assert.match(pg,/id="bKeep" hidden>My unlock link/);assert(pg.includes("$('bKeep').hidden=no||!HS.link()"));assert(un.includes("put('rlBuyCode',str)"));assert(pay.includes("localStorage.setItem('rlBuyCode',str)"));assert(un.includes('U.paid?.()'))});
test('the homepage shows how to add it to the home screen, only where that helps',()=>{assert.match(home,/<button class="hs"[^>]*hidden>/);assert.match(home,/<div class="how" hidden>/);assert(home.includes('h.hidden=alone||!ios'))});
test('the car park never flashes more than three times a second',()=>{const i=pg.indexOf('const PARK='),P=new Function('ambR','return '+pg.slice(i+11,pg.indexOf(';\nfunction parkStep',i)))((a,b)=>a);for(const[,l]of P){const T=[];let t=0,up=true;for(const[d,v]of l){if(up&&v<.6){T.push(t);up=false}else if(v>.7)up=true;t+=typeof d==='function'?d():d}for(const a of T)assert(T.filter(x=>x>=a&&x<a+1).length<=3)}});
