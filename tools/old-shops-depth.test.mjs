import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
test('Old Shops uses matched neutral photo and material map with paired fallback',()=>{
 assert.match(s,/id==='shops'\?Promise\.all\(\[get\('shops-day\.webp'\),get\('shops-day-map\.webp'\),Promise\.resolve\(true\)\]\)\.catch/);
 assert.match(s,/return\{W,H,PW,PH,base,field,neutral/);
 for(const file of ['shops-day.webp','shops-day-map.webp']){
  const a=readFileSync(new URL('../docs/pieces/'+file,import.meta.url));assert.equal(a.toString('ascii',0,4),'RIFF');assert.equal(a.toString('ascii',8,12),'WEBP');
 }
});
test('facade cast uses measured depth, same time direction and existing building shadow',()=>{
 assert.match(s,/WALLS\.shops\.deep/);assert.match(s,/wallSunDir\(key\/1000,'shops'\)/);
 assert.match(s,/if\(z\[Y\*W\+X\]-a>=e\)\{hit=255;break\}/);assert.match(s,/shopCastRows\(S,S\.job,2\.5\)/,'a little at a time, never all at once while somebody paints');
 assert.match(s,/return max\(local,max\(s,smoothstep/);
 assert.match(s,/gl\.uniform1f\(u\.SunCloud,sunlightCover\(\)\)/);
 assert.match(s,/col=mix\(col,vec3\(\.87,\.92,\.98\)\*mix\(1\.,k,\.28\),SunCloud\)/);
 assert.match(s,/1\.-\.92\*\(1\.-Dusk\)\*\(1\.-SunCloud\)\*shd/);
 assert.match(s,/doc\.surf!=='shops'\|\|!surfPx\?\.neutral\|\|doc\.light!==1/);
});
test('the night of Old shops is measured against the new day photo, and that photo is as fine as the old one (917)',()=>{
 const size=f=>{const b=readFileSync(new URL('../docs/pieces/'+f,import.meta.url)),t=b.toString('latin1',12,16);return t==='VP8 '?[b.readUInt16LE(26)&16383,b.readUInt16LE(28)&16383]:t==='VP8X'?[1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)]:null};
 assert.deepEqual(size('shops-day.webp'),size('shops.webp'));assert.match(readFileSync(new URL('../tools/walls/shops_night.py',import.meta.url),'utf8'),/shops-day\.webp/);
});
