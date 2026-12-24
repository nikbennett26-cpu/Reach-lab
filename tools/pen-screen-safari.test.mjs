import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const r=f=>readFileSync(new URL('../src/'+f,import.meta.url),'utf8');
test('the shelf mirror is a strip drawn once, never the browser reflection that froze Safari',()=>{
 const css=r('styles.css').replace(/\/\*[\s\S]*?\*\//g,'');assert.ok(!/box-reflect/.test(css));assert.match(css,/\.rpen canvas\.mir,\.ibot \.brefl\{display:block/);
 const s=r('js/23d-rack-light.js');assert.match(s,/litPen\(cv\);penMirror650\(cv\)\}/);assert.ok(!/penMirror650|mirror650/.test(s.slice(s.indexOf('function litPen'),s.indexOf('function litFree'))),'not on every step of the ink');
 assert.ok(!/mirror650/.test(r('js/23c-ink-shelf.js')));
});
test('Safari saves the wall one picture at a time and waits for the pen',()=>{
 const s=r('js/34-replay-library.js');assert.match(s,/rlSlowBlob650&&!force\)for[\s\S]{0,260}while\(down\)/);
});
