import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
test('every wall on the list says what white paint looks like in its photo (854)',()=>{
 const WB=new Function('return '+s.match(/const WB=(\{.*?\});/)[1])(),P=new Function('return '+s.match(/const PLACES=(\[.*?\]\]\]);/)[1])();
 for(const id of P.flatMap(p=>p[1])){if(id==='midnight')continue;/* its street light is measured already */assert(WB[id],id);for(const v of WB[id])assert(v>.8&&v<1.05,id)}
 assert.match(s,/u\.Wb,\.\.\.\(doc\.light===2/)});
test('a letter drawn on the layer a fill made can be filled too (854)',()=>{
 assert.match(s,/yield\*dropLook\(x,y,keep,false\);return a\|\|/);assert.match(s,/\(all2\|\|!l\.fill\)/);assert.match(s,/for\(const late of\[false,true\]\)/);assert.match(s,/if\(layers\[src\]\.fill\)layers\[src\]=/)});
