import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const F=new Function('return '+s.match(/const FOLK=(\[.*?\]);\n/)[1])(),step=s.slice(s.indexOf('function folkStep('),s.indexOf('let inkOff=false;const inkU='));
test('every person has a picture that is there, and it holds every step',()=>{for(const p of F){const f=new URL('../docs/pieces/'+p.src,import.meta.url);assert(existsSync(f));const b=readFileSync(f);let w=0,h=0;for(let i=12;i<b.length-20&&!w;){const t=b.toString('latin1',i,i+4),n=b.readUInt32LE(i+4);if(t==='VP8X'){w=1+b.readUIntLE(i+12,3);h=1+b.readUIntLE(i+15,3)}i+=8+n+n%2}assert.equal(w,p.w*p.cols);assert.equal(h,p.h*Math.ceil(p.n/p.cols));assert(p.ground<p.h)}});
test('he leaves the moment you paint, never takes a touch and is never part of the wall',()=>{assert(step.includes('if(stroking()||move||card){quiet=now;if(folk)folkOut();return}'));assert(step.includes('calm.matches'));assert(!step.includes('dirtyView'));assert(/#street\{[^}]*pointer-events:none/.test(s));assert(!s.slice(s.indexOf('function render('),s.indexOf('function render(')+1500).includes('folk'))});
test('he moves only when his picture changes, and there are enough pictures to look smooth',()=>{assert(step.includes('Math.round(Math.floor(f.d/st1+1e-6)*p.stride/p.n)*f.k'));for(const p of F)assert(p.n>=28&&p.fps>=24)});
