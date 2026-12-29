import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const dir=new URL('../docs/pieces/',import.meta.url),s=readFileSync(new URL('index.html',dir),'utf8');
const caps=new Function(s.slice(s.indexOf('const CAPS=['),s.indexOf('/* rollers sit at the end of the shelf'))+';return CAPS')();
test('Needle, Pink and Astro remain distinct and retired Super Fat migrates to Pink',()=>{
 const by=id=>caps.find(c=>c.id===id),p=by('fat'),a=by('astro'),n=by('needle');
 assert.ok(by('super')&&!by('superfat'));
 assert.equal(p.profile,-1);assert.equal(a.profile,1);assert.equal(n.k,'needle');
 assert.ok(a.hi>p.hi&&a.grain>p.grain&&a.os>p.os);assert.ok(n.edge>p.edge&&n.edge>a.edge);
 assert.match(s,/superfat:'fat'/);assert.match(s,/uniform float FatProfile/);assert.match(s,/uniform float Needle/);
});
test('Midnight Shutters includes its mapped geometry, ambient and animation assets',()=>{
 for(const f of ['midnight.webp','midnight-map.webp','midnight-glow.webp','midnight-thumb.webp','scan-midnight.webp','midnight-room.mp3','midnight-car.mp3','midnight-motion.mp4'])assert.ok(existsSync(new URL(f,dir)),f);
 assert.match(s,/WALLS.midnight=\{n:'Midnight Shutters'/);assert.match(s,/const RIBS=\{midnight:\[782,800\]/);
 assert.match(s,/midnight:\.93/);assert.match(s,/midnight:'unit'/);assert.match(s,/NONIGHT=\['midnight'/);
 assert.match(s,/v.src='midnight-motion.mp4'/);assert.match(s,/if\(r.pass\)\{try\{r.pass.s.stop\(\)\}/);
 const sw=readFileSync(new URL('sw.js',dir),'utf8');
 for(const f of ['midnight.webp','midnight-map.webp','midnight-room.mp3','midnight-car.mp3','scan-midnight.webp'])assert.ok(sw.includes('"'+f+'"'),f);
});
test('Midnight motion is composited as signed light, not an opaque video on the paint',()=>{
 const shader=s.slice(s.indexOf('const rainFS='),s.indexOf('function rainPause'));
 assert.match(shader,/rgb-vec3\(128\.\/255\.\)/);
 assert.match(shader,/o=vec4\(max\(d,vec3\(0\.\)\)/);
 assert.match(s,/rainDraw\(M\);cardUI\(\)/);
 assert.match(s,/if\(!r.played&&t>=1.5&&t<3.5/);
 assert.match(s,/if\(doc.surf!=='midnight'\|\|!surfPx\|\|calm.matches\)/);
});
