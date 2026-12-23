import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=f=>fs.readFileSync(new URL('../src/'+f,import.meta.url),'utf8'),shape=read('js/05f-wall-shape.js'),photo=read('js/05-photo-surfaces.js'),surf=read('js/03-surfaces.js');
const rear=JSON.parse(shape.match(/'van\|852x1846':\{hs:(\[\[.*?\]\]),edge/)[1]);
test('the shutter joints run in order, inside the white shutter, and nearly level',()=>{assert.ok(rear.length>30);rear.forEach(([a,b,c,d],i)=>{assert.ok(b>144&&b<1309&&d>144&&d<1309&&a<c);assert.ok(Math.abs(b-d)<=16);if(i)assert.ok(b>rear[i-1][1]&&d>rear[i-1][3])})});
test('drips stop at the same joints the paint cracks at',()=>{const L=new Function('return '+photo.match(/const VANLIP604=\{van:(\[.*?\])\.map/)[1])();assert.equal(L.length,rear.length);L.forEach((y,i)=>assert.ok(Math.abs(y-(rear[i][1]+rear[i][3])/2)<.6))});
test('the van took the hoarding\'s place, and old hoarding walls still open',()=>{assert.match(surf,/HIDE_SURF=new Set\(\[[^\]]*'night'/);assert.ok(surf.includes("{id:'night'")&&surf.includes("{id:'van',name:'Box van'"))});
test('the iPad carries only the side photo and its mask',()=>{const v=JSON.parse(read('ipad/variants.json')).filter(q=>q.name.startsWith('box van'));assert.equal(v.length,2);for(const q of v)assert.ok(photo.includes(q.find)&&!q.replace.includes('photo-van.jpg'))});
