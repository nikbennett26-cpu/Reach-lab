import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const F=new Function('return '+s.match(/const FITS=(\[\[.*?\]\]\]);/)[1])();
test('the light never dips more than three times in any one second',()=>{for(const f of F){let t=0,was=1;const d=[];for(const [n,v] of f){if(was-v>=.1)d.push(t);was=v;t+=n}
 assert(d.length);for(const a of d)assert(d.filter(b=>b>=a&&b<a+1).length<=3);assert(t<2.5,'short')}});
test('only now and then, never in a saved picture, and not when less movement is asked for',()=>{assert(s.includes('fitAt=now+14+'));assert(s.includes('still||!surfLamp?1:lampS'));assert(s.includes('...(surfLamp?[surfLamp]:[])'),'kept by the tidy-up');assert(s.includes('now<fitAt||calm.matches'))});
test('only the painting app has it, and the picture is there',()=>{assert(existsSync(new URL('../docs/pieces/tunnel-off.webp',import.meta.url)));assert(!readFileSync(new URL('../docs/app/index.html',import.meta.url),'utf8').includes('tunnel-off'))});
test('the paint rack never shows flat squares while it loads',()=>{assert.match(s,/#rk>div\{[^}]*\/\*small\*\/background:url\(data:image\/webp;base64,[A-Za-z0-9+/=]{9000,60000}\)/);assert(!s.includes('.wait{background:var(--c)'));assert(s.includes("hidden=false;rackLoad()"));assert(s.includes("i.loading='eager'"))});
