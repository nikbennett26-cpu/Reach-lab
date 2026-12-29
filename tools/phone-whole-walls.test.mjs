import test from 'node:test';import assert from 'node:assert/strict';import{readFileSync}from'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
/* width and height out of a webp file */
const size=f=>{const b=readFileSync(new URL('../docs/pieces/'+f+'.webp',import.meta.url)),t=b.toString('latin1',12,16);return t==='VP8X'?[1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)]:t==='VP8L'?(v=>[1+(v&16383),1+(v>>14&16383)])(b.readUInt32LE(21)):[b.readUInt16LE(26)&16383,b.readUInt16LE(28)&16383]};
const W=new Function('return '+s.match(/^const WALLS=(.*)$/m)[1])(),fn=s.match(/const wideOf=(.*?);/)[1],wideOf=new Function('WALLS','PHONE','return '+fn)(W,true);
test('on a phone every wall on the list has a piece as wide as its picture',()=>{for(const k in W)if(!W[k].hide){const[w,h]=size(W[k].pic||k);assert(Math.abs(wideOf(k)-w/h)<.01,k+' '+w/h)}});
test('an upright piece on a wall gives way to a whole one, and every wall is 200 cm high',()=>{assert(s.includes("if(PHONE&&b.dataset.s&&Math.abs(doc.W/doc.H-wideOf(b.dataset.s))>.05)return longStart(b.dataset.s)"));assert(s.includes('ch=sf?WALLS[sf].hi||200'));assert.match(s,/async function longStart\(id\)\{[^}]*await save\(true\)/)});
