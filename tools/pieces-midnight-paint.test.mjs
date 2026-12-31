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
 for(const f of ['midnight.webp','midnight-map.webp','midnight-glow.webp','midnight-thumb.webp','scan-midnight.webp','midnight-room.mp3','midnight-car.mp3','midnight-tv.mp3'])assert.ok(existsSync(new URL(f,dir)),f);
 assert.match(s,/WALLS.midnight=\{pool:.*n:'Midnight Shutters'/);assert.match(s,/const RIBS=\{midnight:\[782,800\]/);
 assert.match(s,/midnight:\.93/);assert.match(s,/midnight:'unit'/);assert.match(s,/NONIGHT=\['midnight'/);
 assert.doesNotMatch(s,/v.src='midnight-motion.mp4'/);assert.match(s,/if\(r.pass\)try\{const t=ac.currentTime;r.pass.g.gain.setTargetAtTime\(0,t,\.08\);r.pass.s.stop\(t\+\.42\)\}/);
 const sw=readFileSync(new URL('sw.js',dir),'utf8');
 for(const f of ['midnight.webp','midnight-map.webp','midnight-room.mp3','midnight-car.mp3','midnight-tv.mp3','scan-midnight.webp'])assert.ok(sw.includes('"'+f+'"'),f);
});
test('Midnight motion responds to independent events and changes only the localized road reflection',()=>{
 const shader=s.slice(s.indexOf('const rainFS='),s.indexOf('function rainDrop'));
 assert.match(shader,/float reflection=shape\*gold\*ripple/);
 assert.match(shader,/o=vec4\(colour\*reflection\+pass,reflection\)/);
 assert.match(s,/rainDraw\(M\);cardUI\(\)/);
 assert.match(s,/r.next=now\+r.delay\+r.duration\+ambGap\(19,52\)/);
 assert.match(s,/if\(doc.surf!=='midnight'\|\|!surfPx\|\|calm.matches\)/);
 const light=new Function(s.slice(s.indexOf('function midnightSignal('),s.indexOf('const rainFS='))+';return midnightSignal')();
 assert.ok(light(12)[0]>light(12)[1]&&light(12)[1]<.2);
 assert.ok(light(30)[0]===1&&light(30)[1]>.5);
 assert.ok(light(45)[1]===1&&light(45)[0]<.2);
 assert.deepEqual(light(84),light(12));
 assert.match(s,/tv:'midnight-tv.mp3'/);
});
