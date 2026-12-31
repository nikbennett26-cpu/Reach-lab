import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8'),B=new Function('return '+s.match(/const BOUNCE=(\{.*?\});/)[1])();
test('light off the ground (888): faint, with a place to start, and never pink',()=>{for(const[k,[r,g,b,f]]of Object.entries(B)){assert.ok(Math.max(Math.abs(r),Math.abs(g),Math.abs(b))<=.0701,k);assert.ok(Math.abs(f)>.6&&Math.abs(f)<1,k);assert.ok(r-g<.065,k)}for(const k of['luton','hopper','longsprinter','longtrain','metro'])assert.ok(B[k][3]<0,k+' stands on wheels')});
test('it is one line in the wall shader and off in reflections',()=>{assert.match(s,/uniform vec4 Bo;/);assert.match(s,/on&&!refl&&BOUNCE\[doc\.surf\]/)});
