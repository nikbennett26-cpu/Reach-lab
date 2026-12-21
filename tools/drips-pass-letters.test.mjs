import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const src=fs.readFileSync(new URL('../src/js/14-rain-runs-ledge.js',import.meta.url),'utf8');
const fn=src.slice(src.indexOf('function solidLetter525('),src.indexOf('function runOverHere('));
const make=lm=>new Function('lmAt','gDir',fn+';return solidLetter525')(lm,()=>({x:0,y:1}));
test('a letter under a run is a letter',()=>assert.equal(make((x,y)=>y>=100&&y<120)(50,100,{r:2}),true));
test('a fleck of spatter does not catch a run',()=>assert.equal(make((x,y)=>y>=100&&y<103)(50,100,{r:2}),false));
test('slow and nearly spent runs go through wet paint, and no flat foot is painted',()=>{
 assert.match(src,/HSPhysicsV21&&fh&&!done&&d\.vol>\.03\)/);assert.doesNotMatch(src,/HSPhysicsV4\?1\.65/)});
