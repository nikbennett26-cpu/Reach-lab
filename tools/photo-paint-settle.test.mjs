import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const src=fs.readFileSync(new URL('../src/js/30-brew-lab-card.js',import.meta.url),'utf8');
const pick=n=>{const a=src.indexOf('function '+n+'(');let i=src.indexOf('{',a),d=0;for(;;i++){if(src[i]==='{')d++;if(src[i]==='}'&&!--d)break}return src.slice(a,i+1)};
const {wall188,wallLight188}=new Function(['box188','wall188','wallLight188'].map(pick).join('\n')+';return {wall188,wallLight188}')();
const wall=(f,w=240,h=240)=>{const data=new Uint8ClampedArray(w*h*4);for(let y=0;y<h;y++)for(let x=0;x<w;x++)data.fill(f(x,y),(y*w+x)*4,(y*w+x)*4+3);return {p:1,wallSrc188:{w,h,data}}};
test('paint takes less light on the darker side of a wall',()=>{const m=wall188(wall(x=>40+x*.8));assert.ok(wallLight188(m,20,120)<wallLight188(m,220,120))});
test('an even wall leaves the paint colour alone',()=>{const m=wall188(wall(()=>120));assert.ok(Math.abs(wallLight188(m,90,90)-1)<.01);assert.ok(m.fine.every(v=>Math.abs(v)<=1))});
test('wall grain is kept for the coat to show',()=>{const m=wall188(wall((x,y)=>120+((x>>1)+(y>>1)&1)*40));assert.ok(m.fine.some(v=>v>8)&&m.fine.some(v=>v<-8))});
test('the photo draws no bevel, ridge or cast shadow, and the HD worker carries every helper',()=>{
 const d=pick('depth188');assert.doesNotMatch(d,/Math\.pow\(Math\.max\(0,nx|\.17\*amt\*s/);assert.match(src,/box188,wall188,wallLight188,depth188,post188/)});
test('the HD worker is only sent plain data, so it can start on rough walls',()=>assert.match(src,/relief164:s\.relief164\?\{w:s\.relief164\.w,h:s\.relief164\.h,m:s\.relief164\.m\}:null/));
