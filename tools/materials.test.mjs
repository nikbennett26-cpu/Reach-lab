import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const u=f=>new URL(f,import.meta.url),s=fs.readFileSync(u('../docs/pieces/index.html'),'utf8'),tool=fs.readFileSync(u('./walls/materials.py'),'utf8');
test('walls of more than one material have a picture that says what is where (900)',()=>{
 for(const [n,k] of [['Old shops','shops'],['Freight Yard','hopper'],['Old Quarter','gate']]){const w=s.slice(s.indexOf("n:'"+n+"'"));assert.match(w.slice(0,700),/glow:\.3,moss:1/,n);assert.ok(tool.includes("save('"+k+"'"));
  const b=fs.readFileSync(u('../docs/pieces/'+k+'-glow.webp'));assert.equal(b.toString('latin1',12,16),'VP8 ');assert.equal(b.readUInt16LE(26)&0x3fff,1448);assert.equal(b.readUInt16LE(28)&0x3fff,2172)}});
test('it is never taken for light, white closes up sooner, and rust only changes how long paint shines',()=>{
 assert.match(s,/if\(Gw>\.2&&Gw<\.5&&Rf<=0\.&&!gls\)raw=/);assert.match(s,/raw\*mix\(\.78,\.42,wh\)/);assert.match(s,/G<\.5\?-\.7\*g\.t/);assert.ok(s.indexOf('raw=0.;')<s.indexOf('raw=texture(Gl'))});
