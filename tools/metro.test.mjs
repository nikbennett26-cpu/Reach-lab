import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync,existsSync} from 'node:fs';
const at=f=>new URL('../'+f,import.meta.url),s=readFileSync(at('docs/pieces/index.html'),'utf8');
const cut=(a,b)=>{const i=s.indexOf(a);assert.ok(i>=0,a);return s.slice(i,s.indexOf(b,i))};
test('the metro has all its pictures and is last in the list, like its button picture',()=>{for(const e of['metro','metro-map','metro-doors','metro-glow','night-metro'])assert.ok(existsSync(at('docs/pieces/'+e+'.webp')),e);const w=s.indexOf('metro:{glow:1');assert.ok(w>s.indexOf("shops:{scan:"));assert.ok(!/^[^\n]*?,[a-z]+:\{[a-z:'\d,]*n:'/.test(s.slice(s.indexOf('}',w))));for(const t of['WETG={metro','SHINE={metro:\'tube\'','TIP={metro'])assert.ok(s.includes(t),t)});
test('a car with a cab is not sent to a mate',()=>{assert.match(s,/exT'\)\.hidden=!\([^;]*!WALLS\[doc\.surf\]\.cab\)/)});
test('every doorway takes a tap on its button, shut and open, and nothing lands where the doors stand open',()=>{const D=new Function('return '+cut('metro:{x0:297','};let DOOR=').replace('metro:','').replace(/\/\*.*?\*\//g,''))();
 const inD=new Function('DOOR','doorS','X','Y',cut("if(DOOR.four){const w=","const o=DOOR.one").replace(/;?$/,';')+'');
 for(const f of[0,...D.four]){assert.equal(inD(D,1,D.x0+f+100,400),true);assert.equal(inD(D,1,D.x0+f-100,400),true);assert.equal(inD(D,1,D.x1+f+100,400),true);assert.equal(inD(D,0,D.x1+f+30,400),false)}assert.equal(inD(D,1,1210,300),false)});
test('the lights flicker every 8 to 14 seconds and never more than three times in a second',()=>{const a=cut('function ambStep(dt)','\nfunction ');assert.match(a,/M\.flAt=ambR\(8,14\)/);assert.match(a,/n=Math\.random\(\)<\.35\?1:2/);assert.match(a,/calm\.matches/)});
