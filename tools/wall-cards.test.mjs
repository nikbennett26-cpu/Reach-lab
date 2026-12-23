import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const r=f=>readFileSync(new URL('../src/'+f,import.meta.url),'utf8');
test('padlocks sit beside the wall name, never on top of it',()=>{
 const js=r('js/30-brew-lab-card.js'),css=r('styles.css');
 assert.doesNotMatch(js,/class="lockb"/);assert.match(js,/n\.insertAdjacentHTML\('beforeend',LOCK629\)/);assert.match(css,/\.sc \.lk\{flex:none/);
});
test('the unlock screen names the free walls as the wall list does',()=>{
 assert.match(r('js/30-brew-lab-card.js'),/Black metal and white plastic are free\./);
 for(const n of ['Black metal','White plastic'])assert.match(r('js/03-surfaces.js'),new RegExp(`name:'${n}'`));
});
test('photo screen wording is plain',()=>{
 assert.doesNotMatch(r('body.html'),/>Native<|Save PNG/);assert.doesNotMatch(r('js/30-brew-lab-card.js'),/'Native'|Save PNG/);
});
