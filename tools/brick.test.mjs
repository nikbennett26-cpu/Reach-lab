import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync,existsSync} from 'node:fs';
const at=f=>new URL('../'+f,import.meta.url),s=readFileSync(at('docs/pieces/index.html'),'utf8');
test('the painted brick wall has everything the other walls have',()=>{for(const e of['brick','brick-map','brick-glow','scan-brick','night-brick'])assert(existsSync(at(`docs/pieces/${e}.webp`)),e);
 for(const k of['const WALLS={','const RIBS={','TIP={','const OUT={','STREET={','SKY={','WETG={','const SHINE={']){const i=s.indexOf(k);assert(i>0&&/[{,/]brick:/.test(s.slice(i,s.indexOf('\n',i))),k)}
 assert(s.includes("SKYNIGHT=['brick'"));assert(/brick:\[/.test(readFileSync(at('src/js/30a-weather.js'),'utf8')));assert(/brick:\{climb/.test(readFileSync(at('src/js/30c-wild.js'),'utf8')))});
test('mist thins out the longer a line goes on, and nobody walks by at night',()=>{assert(s.includes('mix(1,.56,cl(((s.at=(s.at||0)+dt)-.8)/2.5,0,1))'));assert(s.includes('calm.matches||doc.light===2'))});
