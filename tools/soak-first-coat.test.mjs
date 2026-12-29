import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const s=fs.readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const sink=w=>{const r=s.slice(s.indexOf('const WALLS={')),i=r.search(new RegExp('[{,\\s/]'+w+':\\{')),n=r.slice(i+3).search(/\},\w+:\{/),m=r.slice(i,i+3+n).match(/sink:([\d.]+)/);return m&&+m[1]};
const cover=(k,cap)=>1-Math.exp(-.95*cap*(1-Math.exp(-.9*k/cap)));
test('one heavy coat stays a little thin on bare concrete, two are solid',()=>{for(const w of['tracks','carpark','culvert','under']){const c=cover(8,sink(w));assert.ok(c>.85&&c<.94,w+' '+c);assert.ok(1-(1-c)**2>.98,w)}});
test('the painted blocks of the Warehouse drink less; steel, tiles, trains and the mossy walls are left alone',()=>{assert.ok(sink('warehouse')>sink('carpark'));assert.equal((s.match(/,sink:[\d.]+/g)||[]).length,5)});
test('only bare wall drinks: paint already there seals it, and chrome, flares, rubbing out and Fill are left out',()=>{assert.match(s,/if\(!erase&&!st\.tar&&!st\.b\.fl&&surfMap&&st\.sink&&!METAL\.includes\(S\.col\)[^)]*\)sealTake\(\)/);assert.match(s,/function sealTake\(\)[^\n]*blendFunc\(gl\.ZERO,gl\.ONE_MINUS_SRC_ALPHA\)/);assert.match(s,/e=!q&&!inkOff&&sealOn&&st;/);assert.match(s,/sealOn=false;st\.sink=[^;]*;if\(!erase/)});
