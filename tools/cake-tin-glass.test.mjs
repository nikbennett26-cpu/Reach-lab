import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const u=f=>new URL(f,import.meta.url),s=fs.readFileSync(u('../docs/pieces/index.html'),'utf8');
test('the windows of the Cake Tin are glass without a light behind them (899)',()=>{
 const w=s.slice(s.indexOf("n:'Cake Tin'"));assert.match(w.slice(0,400),/glow:\.7/);assert.match(s,/float on=step\(\.9,Gw\)/);assert.match(s,/inn=lamp0\*on;/);assert.match(s,/G>0&&G<1\.5&&surfPx\?\.g/);
 assert.ok(s.indexOf('inn=0.')<s.indexOf('inn=lamp0*on'))});
test('its picture is two halves, as every glow picture: colour above, mask below, so no see-through channel',()=>{
 const b=fs.readFileSync(u('../docs/pieces/longsprinter-glow.webp'));assert.equal(b.toString('latin1',12,16),'VP8 ');assert.equal(b.readUInt16LE(26)&0x3fff,2172);assert.equal(b.readUInt16LE(28)&0x3fff,1034)});
