import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const D=new URL('../docs/pieces/',import.meta.url),s=readFileSync(new URL('index.html',D),'utf8');
test('every wall that turns to night has its night picture',()=>{const ids=s.match(/SKYNIGHT=\[([^\]]+)\]/)[1].match(/\w+/g);const own=s.match(/DARK=\[([^\]]+)\]/)[1].match(/\w+/g);assert(ids.length>7);for(const id of own)assert(ids.includes(id),id);for(const id of ids)assert(existsSync(new URL(`${own.includes(id)?'dark':'night'}-${id}.webp`,D)),id)});
test('the tunnel and the car park keep their tube lights on, under the lamps in their pictures',()=>{const T=new Function('return '+s.match(/TUBES=(\{.+?\]\})/)[1])(),L=new Function('return '+s.match(/LAMPS=(\{.+?\]\]\})/)[1])();for(const k of['tunnel','subway','carpark']){assert(T[k][3]>.6,k);for(const[x,y]of L[k]){assert(Math.abs(y-T[k][0])<.01);const q=(x-T[k][2])/T[k][1];assert(Math.abs(q-Math.round(q))<.06,k+' '+x)}}});
