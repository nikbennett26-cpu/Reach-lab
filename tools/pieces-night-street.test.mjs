import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
test('night headlight fields use current night paint shader, not a curtain of bright colour',()=>{
 for(const name of ['brick','shops']){
  const map=new URL('../docs/pieces/'+name+'-road.webp',import.meta.url);
  assert.ok(existsSync(map));
  assert.equal(readFileSync(map).subarray(0,4).toString(),'RIFF');
 }
 assert.match(s,/brick:'brick-road.webp',shops:'shops-road.webp'/);
 assert.match(s,/streetNightRoad=k=>k==='brick'\|\|k==='shops'/);
 assert.match(s,/if\(!street&&!R\.dip&&!R\.car/);
 assert.match(s,/street\?ambGap\(55,115\)/);
 assert.match(s,/else if\(C\.dir<0\)\{a=1-a;b=1-b\}/);
 assert.match(s,/nightOnlyPass:1/);
 assert.match(s,/A\.nightOnlyPass&&\(doc\.light!==2\|\|busy\|\|wingRest\(\)\)/);
 assert.match(s,/const live=!still&&doc\.light===2,w=live&&road\?\.on/);
});
