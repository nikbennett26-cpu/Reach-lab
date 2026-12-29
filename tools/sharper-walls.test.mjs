import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync,statSync} from 'node:fs';
const at=p=>new URL('../docs/pieces/'+p+'.webp',import.meta.url),s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const size=f=>{const b=readFileSync(at(f));return b.toString('latin1',12,16)==='VP8X'?[1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)]:[b.readUInt16LE(26)&16383,b.readUInt16LE(28)&16383]};
const shown=JSON.parse(s.slice(s.indexOf('const PLACES=[[')+13,s.indexOf('];{const l=')+1).replace(/'/g,'"')).flatMap(p=>p[1]);
test('every wall on the list has a photo finer than its map, of the same shape, and no wider than any device takes',()=>{assert.equal(shown.length,19);for(const k of shown){const[a,b]=size(k),[c,d]=size(k+'-map');assert(a/c>1.4,k+' '+a+' '+c);assert(Math.abs(a/b-c/(d/4))<.004,k);assert(a<=4096&&b<=4096,k);assert(statSync(at(k)).size<1.2e6,k)}});
test('only the wall on show stays in memory when its photo is a big one',()=>assert.match(s,/while\(k\.length>\(w\.PW>2200\?0:1/));
