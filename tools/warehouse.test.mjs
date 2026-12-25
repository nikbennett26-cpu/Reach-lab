import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const at=p=>new URL('../'+p,import.meta.url),s=readFileSync(at('docs/pieces/index.html'),'utf8');
test('the warehouse is there with its map and its puddle',()=>{for(const e of ['','-map','-glow'])assert(existsSync(at(`docs/pieces/warehouse${e}.webp`)));assert.match(s,/warehouse:\{pool:845\.5\/1086/);assert(s.includes('WALLS[id].glow||WALLS[id].pool?'))});
test('an ordinary wall never opens in the long shape of a train',()=>{assert(s.includes('!WALLS[b.dataset.s].wide&&doc.W/doc.H>2.6)return longStart(b.dataset.s)'))});
test('the hopper is there, curved at the top',()=>{for(const e of ['','-map'])assert(existsSync(at(`docs/pieces/hopper${e}.webp`)));assert.match(s,/hopper:\{curve:\[471,533/);assert.match(s,/hopper:\[\d+/)});
test('the puddle shows the paint live and in saved pictures, never in the paint on its own',()=>{assert(s.includes('poolPass(M,px,cv.width,cv.height);if(card)'));assert(s.includes('if(wall&&only<0)poolPass(M,px,w,h)'));assert(s.includes('uniform float WG,Rf,Rp;'))});
test('the beck wall took the place of the concrete: thirsty, with a broken reflection',()=>{for(const e of ['','-map','-glow'])assert(existsSync(at(`docs/pieces/beck${e}.webp`)));assert.match(s,/concrete:\{hide:1/);assert.match(s,/beck:\{pool:1281\/1658,rip:1,.*drink:\.\d+/);assert(s.includes("SHOWN.splice(1,0,'beck')"));assert(s.includes('if(Th<1.)k*=Th*'));assert(s.includes('!st.er&&!st.auto'))});
