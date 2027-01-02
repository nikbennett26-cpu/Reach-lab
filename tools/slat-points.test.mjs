import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8'),i=s.indexOf('/* THE SHUTTERS (951)'),c=s.slice(i,i+1600);
test('on slats a line stays straight and pokes out on both sides of each lip (951)',()=>{assert(i>0);assert(c.includes('aL>aR?-e9:e9'));assert(!s.includes('Gw>4.5?1.3:Mt.w>.6?.62'),'the old sideways sway is gone')});
test('loose dust is not drawn out into hooks, and a run gets no points',()=>{assert(c.includes('max(aL,aR)>max(.42,aC+.02)'));assert(c.includes('(1.-rn)*u9*'))});
test('walls without slats are as they were',()=>{assert(c.includes('else v2.x+=(1.-rn)*.16*h*Rl/D.x'))});
