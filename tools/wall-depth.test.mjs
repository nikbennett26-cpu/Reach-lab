import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
test('the shutter wall is built in steps, with the shutter itself where the finger is',()=>{const R=JSON.parse(s.match(/deep:(\[\[.*?\]\])/)[1]),at=(x,y)=>{let z=0;for(const r of R)if(x>=r[0]&&y>=r[1]&&x<r[2]&&y<r[3])z=r[4];return z};assert.equal(at(600,600),0);const glass=at(500,100),frame=at(610,100),ledge=at(500,208),panel=at(500,280);assert(glass<frame&&frame<ledge&&panel<ledge&&panel>0);for(const r of R)assert(r[4]>=0&&r[4]<=20);assert(s.includes('uniform float WG,Rf,Rp,Dp;')&&s.includes('gl.uniform1f(u.Dp,on&&mt.deep?PXCM()*(mt.sunk?-1:1):0)'))});
test('a full roller floods far sooner than before, less as it runs dry, and Fill does not',()=>{const m=s.match(/\(b\.roll\?(st\.auto\?1:3\.6\*\(st\.load\?\?1\)\*mat\(\)\.soak\*\*\.6)/);assert(m);const f=(st,k)=>new Function('st','mat','return '+m[1])(st,()=>({soak:k}));assert(f({load:1},1)>3);assert(f({load:.2},1)<1);assert.equal(f({auto:1},1),1);assert(f({load:1},2)/2>2)});
