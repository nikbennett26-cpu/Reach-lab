// Every pen in the app must stand on the pen rack, with its picture and its line.
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync,existsSync} from 'node:fs';
const at=p=>new URL('../'+p,import.meta.url),rack=readFileSync(at('src/js/23b-pen-rack.js'),'utf8');
const ids=[...rack.matchAll(/\{id:'([^']+)'/g)].map(m=>m[1]);
test('the rack holds all nine pens once each',()=>{assert.equal(ids.length,9);assert.equal(new Set(ids).size,9)});
test('each pen has its picture and its line',()=>{for(const id of ids){for(const k of ['','-ink','-t','-t-ink'])assert.ok(existsSync(at(`src/assets/pen-${id}${k}.webp`)),id+k);assert.ok(existsSync(at(`src/assets/stage-${id}.webp`)),id)}});
test('the shelf width matches the pens on it',()=>{const sum=[...rack.matchAll(/,w:([\d.]+),h:/g)].reduce((a,m)=>a+ +m[1],0),css=+readFileSync(at('src/styles.css'),'utf8').match(/--sum:([\d.]+)/)[1];assert.ok(Math.abs(sum-css)<.2,`${sum} against ${css}`)});
