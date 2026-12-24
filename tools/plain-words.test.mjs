import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
const dir=new URL('../src/js/',import.meta.url);
test('pop-up messages have no long dashes, jargon or test names',()=>{
 const bad=[];
 for(const f of readdirSync(dir))for(const m of readFileSync(new URL(f,dir),'utf8').matchAll(/toast\((['"`])((?:\\.|(?!\1).)*)\1/g))
  if(/—|\\u2014|save bridge|REF build|\bpresets in the\b/.test(m[2]))bad.push(f+': '+m[2]);
 assert.deepEqual(bad,[]);
});
test('no message sends people to Claude',()=>{
 assert.doesNotMatch(readFileSync(new URL('../src/body.html',import.meta.url),'utf8'),/link in Claude/);
});
test('tool button words stay readable',()=>{
 const css=readFileSync(new URL('../src/styles.css',import.meta.url),'utf8');
 assert.match(css,/body\.inkbar \.tools \.tb,body\.inkbar \.dock \.tools \.tb,html\[data-ipad\] body\.inkbar \.tools \.tb\{font-size:11\.5px/);
});
test('no other message on screen has a long dash',()=>{
 const bad=[];for(const f of readdirSync(dir))for(const m of readFileSync(new URL(f,dir),'utf8').matchAll(/textContent='((?:\\.|[^'\\])*)'/g))if(/—|\\u2014/.test(m[1]))bad.push(f+': '+m[1]);assert.deepEqual(bad,[]);
});
