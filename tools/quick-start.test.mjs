import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
test('paint that is only shown does not carry the work of the live line',()=>{assert(s.includes('use(live||warmLV?pLV():P_LY'));assert.match(s,/#ifdef LV\nif\(live>\.5\)/);const a=s.indexOf('const LY=v=>progGo('),b=s.indexOf('const P_LY=LY(0)');const src=s.slice(a,b),lv=src.slice(src.indexOf('/* read once, as four'),src.indexOf('#else'));assert.equal(lv.split('s1(').length-1,1,'one copy of s1 in the live program')});
test('each program is made ready before the first stroke, never under it',()=>{assert(s.includes('setTimeout(warmUp,60)'));assert(s.includes('if(stroking()||running()||auto||move'));assert(s.includes('COMPLETION_STATUS_KHR'))});
test('a piece shows its own picture while it opens, and never keeps it up',()=>{assert(s.includes('home();peekOn(th);wallTone();'));assert(s.includes('performance.now()-t0>20000)return peekOff()'));assert(s.includes("content:'Opening your piece'"))});
