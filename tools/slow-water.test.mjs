import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
test('the water drifts on the two walls that have it',()=>{assert.match(s,/const FLOWS=\{beck:\{[^}]*\},water:\{/);assert.match(s,/beck:'flow',water:'flow'/)});
test('a refused program leaves the still photo, and less movement means none',()=>{const f=s.slice(s.indexOf('function fxStep'),s.indexOf('function fxStep')+1800);assert.match(f,/S\.scene===false:calm\.matches\)/);assert.match(f,/fxOk\.flow!==false/)});
test('it is never in a saved picture',()=>{const a=s.indexOf('function render(');assert.ok(a>0);assert.ok(!s.slice(a,a+3500).includes('fxDraw('))});
