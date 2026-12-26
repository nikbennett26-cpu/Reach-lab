import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8'),src=read('src/js/30a-weather.js'),pieces=read('docs/pieces/index.html'),studio=read('docs/pieces/studio.js');
const {weather682,WEATHER682,weatherAge682}=vm.runInNewContext(src+';({weather682,WEATHER682,weatherAge682})',{});
const w=120,h=160,wall=()=>{const G=new Uint8ClampedArray(w*h*4);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const v=y===30||y===31?60:205;G.set([v,v,v,255],(y*w+x)*4)}return G};
const paint=()=>{const M=new Uint8ClampedArray(w*h*4);for(let y=60;y<120;y++)for(let x=20;x<100;x++)M[(y*w+x)*4+3]=255;return M};
const piece=(G,M)=>{const d=G.slice();for(let i=0;i<d.length;i+=4)if(M[i+3])d.set([220,30,120,255],i);return d};
const age=(days,o={})=>{const G=wall(),M=paint(),d=piece(G,M);weather682(d,G,M,w,h,1,{a:weatherAge682(days),mat:WEATHER682.van,seed:5,paint:1,...o});return{d,f:piece(G,M)}};
const moved=({d,f},on)=>{const M=paint();let s=0,n=0;for(let i=0;i<d.length;i+=4)if(!!M[i+3]===on){s+=Math.abs(d[i]-f[i])+Math.abs(d[i+1]-f[i+1])+Math.abs(d[i+2]-f[i+2]);n++}return s/n};
test('nothing changes on day one, and more changes as the years go by',()=>{
 assert.equal(moved(age(0),true),0);let last=0;for(const n of [30,183,365,1825]){const m=moved(age(n),true);assert(m>last,n+' days');last=m}
 assert(moved(age(1825),false)>8,'the wall ages too')});
test('the same wall ages the same way every time',()=>assert.deepEqual(age(365).d,age(365).d));
test('masked parts stay as they are, and dye does not chip',()=>{
 assert.equal(moved(age(1825,{keep:new Uint8Array(w*h)}),false),0);
 const gone=o=>{const {d}=age(1825,o);let n=0;for(let y=60;y<120;y++)for(let x=20;x<100;x++){const i=(y*w+x)*4;if(d[i]-d[i+1]<40)n++}return n};assert(gone({})>40);assert.equal(gone({paint:()=>false}),0)});
test('every wall on show in both apps has its own weather',()=>{
 for(const id of [...pieces.match(/const WALLS=\{.*/)[0].matchAll(/(?:^const WALLS=\{|\},)(\w+):\{/g)].map(m=>m[1]))assert(WEATHER682[id],id);
 for(const id of ['plastic','wplastic','gbox','rbox','unit','van','tunnel','tmap','tube','shop','reddoor','sticker'])assert(WEATHER682[id],id)});
test('the painting studio has Fast forward with the shared weather, and no video button',()=>{
 assert(studio.includes('function weather682'));assert(studio.includes('time159')&&studio.includes('ageR159'));assert(!/button type=\\"button\\" id=\\"video159/.test(studio))});
test('mist melts into wet paint, and the finished line mixes like the live one',()=>{
 assert(/#define TAPS 4\n/.test(pieces)&&/#define TAPS 14\n/.test(pieces));assert.equal(pieces.split('lift2(t,n.rgb,a)').length,2);assert.equal(pieces.split('bind(3,before);use(P_CM').length,4)});
