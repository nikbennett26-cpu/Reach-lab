import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync,statSync} from 'node:fs';
const at=p=>new URL('../'+p,import.meta.url),s=readFileSync(at('docs/pieces/index.html'),'utf8');
test('the old shops have everything the other walls have',()=>{for(const e of['shops','shops-map','scan-shops'])assert(existsSync(at(`docs/pieces/${e}.webp`)),e);assert(statSync(at('docs/pieces/scan-shops.webp')).size<1.1e6);
 for(const k of['const WALLS={','const RIBS={','TIP={','const OUT={','STREET={','SKY={','WETG={','const SHINE={']){const i=s.indexOf(k);assert(i>0&&/[{,/]shops:/.test(s.slice(i,s.indexOf('\n',i))),k)}
 assert(/shops:\[/.test(readFileSync(at('src/js/30a-weather.js'),'utf8')));assert(/shops:\{weeds/.test(readFileSync(at('src/js/30c-wild.js'),'utf8')))});
test('each part stands where it should: boxes in front of pillars, shutters furthest back',()=>{const R=JSON.parse(s.match(/shops:\{scan.*?deep:(\[\[.*?\]\])/)[1]),z=(x,y)=>{let v=0;for(const r of R)if(x>=r[0]&&y>=r[1]&&x<r[2]&&y<r[3])v=r[4];return v};const slat=z(590,600),panel=z(250,500),ring=z(105,500),board=z(70,500),box=z(590,310),pillar=z(755,400),awn=z(1200,310);assert.equal(slat,0);assert.equal(z(1200,600),0);assert(panel<ring&&board<ring&&panel>slat);assert(box>pillar&&awn>pillar&&pillar>board);for(const r of R)assert(r[4]<=25)});
test('the picture strip is as long as the list of walls',()=>{const b=readFileSync(at('docs/pieces/walls-21.webp'));const o=b.indexOf('VP8 ')+14,w=b.readUInt16LE(o)&0x3fff;assert.equal(w,5040);assert(s.includes('40%/2100% auto'))});
