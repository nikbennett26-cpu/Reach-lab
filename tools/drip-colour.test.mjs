import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../src/js/14-rain-runs-ledge.js',import.meta.url),'utf8'),api=()=>new Function(s.slice(s.indexOf('const solid950='),s.indexOf('}\n',s.indexOf('function solidOf950'))+1)+';return solidOf950')();
const c=(r,g,b)=>[r+g+b,r,g,b],wall=90;
test('a thick run is the solid paint of its letter, not its see-through side (950)',()=>{const f=api(),thin=c(110,95,30),full=c(214,178,22),d={sid:1,col:'#ffcc00'};const m=f(d,[thin,thin,thin,full,full,full,full],wall);assert.deepEqual(m,full)});
test('a run that leaves from the thin side takes what another run of that letter found, and only of that letter',()=>{const f=api(),thin=c(110,95,30),full=c(214,178,22);f({sid:1,col:'#ffcc00'},[full,full],wall);assert.deepEqual(f({sid:1,col:'#ffcc00'},[thin,thin],wall),full);assert.deepEqual(f({sid:2,col:'#ffcc00'},[thin,thin],wall),thin)});
test('no run is laid in the raw colour of the pen',()=>{assert(s.includes('&&d.exC&&!d.mk640'));assert(!s.includes('solidRun949'))});
