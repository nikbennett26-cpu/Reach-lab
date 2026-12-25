import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const F=new Function('return '+s.match(/const FOLK=(\[.*?\]);\n/)[1])(),step=s.slice(s.indexOf('function folkStep('),s.indexOf('let inkOff=false;const inkU='));
test('his picture is there and holds every step',()=>{for(const p of F){assert(existsSync(new URL('../docs/pieces/'+p.src,import.meta.url)));assert.equal(p.feet.length,p.n);assert.equal(p.n%p.cols,0);assert.equal(p.n%2,0)}});
test('a foot on the ground goes back exactly as fast as he goes forward, so it never slides',()=>{for(const p of F){const d=p.stride/p.n;for(let i=6;i<12;i++)assert(Math.abs(p.feet[i][0]-p.feet[i+1][0]-d)<=1.3);for(let i=0;i<p.n;i++)assert(Math.min(p.feet[i][1],p.feet[(i+p.n/2)%p.n][1])<=1,'one foot is always down')}});
test('he leaves the moment you paint, never takes a touch and is never part of the wall',()=>{assert(step.includes('if(stroking()||move||card){quiet=now;if(folk)folkOut();return}'));assert(step.includes('calm.matches'));assert(!step.includes('dirtyView'));assert(/#street\{[^}]*pointer-events:none/.test(s));assert(!s.slice(s.indexOf('function render('),s.indexOf('function render(')+1500).includes('folk'))});
test('he moves only when his picture changes, and there are enough pictures to look smooth',()=>{assert(step.includes('Math.floor(f.d/st1)*st1'));for(const p of F)assert(p.n>=36)});
