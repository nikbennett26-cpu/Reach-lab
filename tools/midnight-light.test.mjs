import test from 'node:test';import assert from 'node:assert/strict';import{readFileSync}from'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
test('on Midnight Shutters the street light is laid on last, and the wet road mirrors the piece (868)',()=>{assert.match(s,/WALLS\.midnight=\{pool:\.792,rip:\.34/);const a=s.indexOf('if(Gw>4.5){vec3 street='),b=s.indexOf('Low-amplitude luminance grain');assert.ok(a>b&&b>0);assert.ok(s.includes('if(Rp>0.&&Gw<.5){ds='))});
test('ripples go by the strength of the wall: all of it on the Beck wall',()=>{assert.ok(s.includes('*vec2(.008,.030)*(.25+z)*Rp;'));assert.match(s,/beck:\{pool:1281\/1658,rip:1,/)});
