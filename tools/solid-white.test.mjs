import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const r=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8'),s=r('docs/pieces/index.html');
test('White on the Midnight Shutters: the tool and the page use the same sum, one turned round',()=>{
 const f=+/F=k\*\*(\.\d+)/.exec(r('tools/walls/midnight_light.py'))[1],b=+/\.926\*pow\(max\(street\.g,\.05\),([\d.]+)\)/.exec(s)[1];
 assert.ok(Math.abs(f*b-1)<.01,f+' '+b);
});
test('Paint in the dark end of a lit wall falls off less than the wall, never more',()=>{
 const p=+/if\(k<1\.\)k=pow\(max\(k,\.02\),(\.\d+)\)/.exec(s)[1];
 for(const k of [.1,.3,.6,.99])assert.ok(k**p>k&&k**p<=1);
});
test('A strong dark colour is not taken for shadow, a grey one is',()=>{
 const line=/if\(level<175\)level\+=.*?;\n/.exec(s)[0],go=new Function('level','high','low','const cl=(v,a,b)=>Math.min(b,Math.max(a,v));'+line.replace(/;\n$/,'')+';return level');
 assert.equal(go(90,90,80),90);assert.ok(go(90,120,20)>145);assert.equal(go(200,240,20),200);
});
