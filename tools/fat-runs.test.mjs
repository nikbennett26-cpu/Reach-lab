import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const R=f=>readFileSync(new URL('../src/js/'+f,import.meta.url),'utf8'),s=R('09b-run-shape.js'),h=R('06-wet-ink-flow.js').match(/const hash623=.*?\n/)[0];
const api=(ink,o={})=>new Function('pen','playOn','lmAt','runDir',h+s.slice(s.indexOf('const FATINK949'),s.indexOf('/* its tip'))+';return {fatRun949,fatShare949,fatHalf949}')({ink,...o.pen},!!o.play);
test('runs of oil and paint are thick, dyes keep their thin ones (949)',()=>{assert(api('oil').fatRun949('oil'));assert(api('alcpaint').fatRun949('alcpaint'));for(const k of['alcohol','stain','flow','water','chrome'])assert(!api(k).fatRun949(k),k)});
test('an older recording keeps the runs it was made with',()=>{assert(!api('oil',{play:1}).fatRun949('oil'));assert(api('oil',{play:1,pen:{_fatRun949:1}}).fatRun949('oil'));const r=R('33-replay-video.js'),b=R('33d-backup.js');assert(r.includes("fatRun949:tool==='draw'")&&r.includes('pen._fatRun949=s.fatRun949')&&b.includes('o.fatRun949='))});
test('one width all the way down, a little wider only where it leaves the line, and no two quite alike',()=>{const {fatHalf949:f,fatShare949:q}=api('oil'),d={f949:.5,w:10};assert(f(d,0)>f(d,20)&&f(d,0)<1.25*f(d,200));assert(Math.abs(f(d,20)-f(d,200))<.05);const v=new Set;for(let x=0;x<300;x+=17){const k=q(x,40);assert(k>=.42&&k<=.56);v.add(k.toFixed(3))}assert(v.size>10)});
