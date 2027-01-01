import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync,existsSync} from 'node:fs';
const at=p=>new URL('../'+p,import.meta.url),s=readFileSync(at('docs/pieces/index.html'),'utf8');
const size=f=>{const b=readFileSync(at('docs/pieces/'+f));const k=b.toString('latin1',12,16);if(k==='VP8X')return[1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)];return[b.readUInt16LE(26)&16383,b.readUInt16LE(28)&16383]};
test('the underpass is on the list with all its pictures',()=>{assert.match(s,/PLACES=\[\['Walls',\[[^\]]*'under'/);for(const f of['under','under-map','under-glow','dark-under','under-road','rat-a'])assert(existsSync(at('docs/pieces/'+f+'.webp')),f)});
test('its photo is exactly twice as fine as its map, and it is as high as the other walls',()=>{const[a,b]=size('under.webp'),[c,d]=size('under-map.webp');assert.equal(a,c*2);assert.equal(b*2,d);const cw=+s.match(/n:'Underpass',cw:(\d+)/)[1];assert(Math.abs(cw*b/a-200)<1)});
test('how far a part stands out also works where the photo is finer than the map',()=>{assert(!s.includes('q.PW!==q.W)return 0'));assert.match(s,/lay\(a,PW,PH,q,/);assert.match(s,/q\.a\[\(Y\*q\.PW\+X\)\*4\+3\]/)});
test('its night has lamps of its own, and there is no second sun',()=>{assert.match(s,/FLOOD=\[[^\]]*'under'\]/);assert.match(s,/NOSUN=\['under'\]/);assert.match(s,/const dynamicDay=.*!NOSUN\.includes\(doc\.surf\)/);assert.match(s,/b\.dataset\.l==='1'\)b\.hidden=!dynamicDay\(\)/)});
test('no plastic bag blows about there any more (887)',()=>{assert.ok(!/bagStep|bag-a\.webp/.test(s))});
