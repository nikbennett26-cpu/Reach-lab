import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const src=fs.readFileSync(new URL('../src/js/30b-ink-bar.js',import.meta.url),'utf8');
const i=src.indexOf('function tankState230'),state=new Function(src.slice(i,src.indexOf('\n',i))+';return tankState230')();
test('green means full and ready, amber means shake it first',()=>{
 assert.equal(state(false,1,true,1),'full');assert.equal(state(false,1,false,1),'full');
 assert.equal(state(false,1,true,.2),'shake');assert.equal(state(false,.4,true,.2),'shake');
 assert.equal(state(false,.5,true,1),'');assert.equal(state(true,0,true,1),'');
});
