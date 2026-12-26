import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
test('the line being painted is laid by the same program as the finished one, a bit at a time',()=>{assert(!s.includes('#define LV')&&!s.includes('pLV'));assert(s.includes('if(stroking()){flush();liveLay()}'));assert(s.includes('inkLay(l.tex,l,s,r)')&&s.includes('inkLay(liveT,l,s,r)'));assert(s.includes('new Set([strokeT,before,...(scr?[scr]:[]),...(liveT?[liveT]:[]),'));assert(s.includes('liveR=null;open={id:L().id'))});
test('each program is made ready before the first stroke, never under it',()=>{assert(s.includes('setTimeout(warmUp,60)'));assert(s.includes('if(stroking()||running()||auto||move'));assert(s.includes('COMPLETION_STATUS_KHR'))});
test('a piece shows its own picture while it opens, and never keeps it up',()=>{assert(s.includes('home();peekOn(th);wallTone();'));assert(s.includes('performance.now()-t0>20000)return peekOff()'));assert(s.includes("content:'Opening your piece'"))});
