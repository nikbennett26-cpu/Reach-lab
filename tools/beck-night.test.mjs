import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const s=fs.readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
test('stars over the Beck wall twinkle only in its sky, at night, and rest while somebody paints (902)',()=>{
 const L=JSON.parse(s.match(/const STARS=(\[\[.*?\]\]);/)[1]);assert.ok(L.length>25&&L.length<90);for(const[x,y]of L)assert.ok(x>0&&x<1e4&&y>0&&y<2470);
 const f=s.slice(s.indexOf('function starStep(){'),s.indexOf('/* ---------- loop ---------- */'));assert.match(f,/surf==='beck'&&doc\.light===2/);assert.match(f,/!calm\.matches/);assert.match(f,/still=!!stroking\(\)/);assert.match(f,/starC\.width=starC\.height=0/);assert.match(s,/STEPS\.push\(weatherAirStep,starStep\)/)});
test('the plane there has wing lights, a beacon and a white flash, and goes behind the trees',()=>{const f=s.slice(s.indexOf('function farPlane('),s.indexOf('function weatherAirAircraft('));assert.match(f,/#ff5a4c/);assert.match(f,/#5dffa0/);assert.match(f,/v>\.45\?q:0/)});
