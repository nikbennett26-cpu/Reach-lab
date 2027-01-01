import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const D=new Function('return '+s.match(/const DOORS=(\{.*?\}\});let DOOR/)[1])();
test('the shutter starts down and its button is on the picture phones get',()=>{
 const d=D.shutter;assert(d.shut&&d.roll);assert(d.bx>d.x1&&d.bx<1168,'on the pillar beside the shutter');
 const v=+s.match(/shutter:\{glow:3,doors:1,v:\[([\d.]+)/)[1],half=.45/(4/3)/2;assert((d.bx+30)/d.W<v+half,'in view on a tall phone');assert(d.x1/d.W>v-half);
 assert(existsSync(new URL('../docs/pieces/shutter-doors.webp',import.meta.url)))});
test('paint rolls up with the slats, and the sliding doors are left as they were',()=>{
 assert(s.includes('else{if(q>1.)discard;'));assert(s.includes('else if(isDoor(r)){float q=r.x<.5'));assert(s.includes('Dk>=0.&&Rs<.5&&Lf<.5?.48:.20'))});
test('it makes no sound, and another wall starts its own way',()=>{assert(s.includes('if(DOOR.roll)return;'));assert(s.includes('doc.doors=null'))});
test('the shop window takes paint on a layer of its own, and it is saved',()=>{
 assert(s.includes("newLayer('Window'),glass:true"));assert(s.includes('if(Gs>.5){if(q<=1.)discard;gls=true;}'));assert(s.includes('({id,n,op,vis,lock,clip,ref,fill,glass,sat,away})=>({id,n,op,vis,lock,clip,ref,fill,glass,sat,away})'))});
test('the paint rack is the shop: nine shelves, colours on the lower eight, every picture there',()=>{
 for(const f of['bay0','bay1','bay3','taken0','taken1','taken3','ui/neon','ui/counter'])assert(existsSync(new URL('../docs/pieces/'+f+'.webp',import.meta.url)),f);
 assert.equal(s.split('inset:11.111% 0 0').length,3);assert(!/bay\d\.jpg|taken\d\.jpg/.test(s))});
test('the rack is white wire shelves with black cans and gold cans, one slot a colour, and the bag can matches its shelf',()=>{assert(s.includes('h*2*2060/1494*42/40'));assert(s.includes('Each slot is one colour'));assert(!s.includes('Each pair'));assert(s.includes('n%40>=21'));const m=readFileSync(new URL('../tools/shop/rackmix.py',import.meta.url),'utf8');assert(m.includes('gold=lambda ci:ci>=21'));assert(m.includes('S=206;T=332'));assert(m.includes('*TOPS[row]'))});
test('the rack holds the two charts in colour order, no two shades the same, black cans first',()=>{const P=s.match(/const PAL='([^']+)'/)[1].split(' '),M=s.match(/const METAL='([^']+)'/)[1].split(' '),v=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),d=(a,b)=>Math.hypot(...v(a).map((x,i)=>x-v(b)[i])),L=c=>{const[r,g,b]=v(c);return r*.3+g*.59+b*.11};
 assert.equal(P.length,320);assert.equal(new Set(P).size,320);for(const c of P)for(const m of M)assert(d(c,m)>6,c+' is taken for a metallic');
 for(const[a,b]of[[0,21],[21,40]]){const q=P.filter((_,i)=>i%40>=a&&i%40<b);for(let i=0;i<q.length;i++)for(let j=0;j<i;j++)assert(d(q[i],q[j])>8,q[i]+' and '+q[j])}
 for(let x=0;x<40;x++)assert(L(P[x])>L(P[280+x])+60,'light at the top of column '+x);
 assert(!/montana|smash137|\bBLK\b/i.test(s.replace(/base64,[A-Za-z0-9+/=]+/g,'')))});
test('the shop lights glow through paint on the glass only, and chrome blocks them',()=>{assert(s.includes('shutter:{glow:3,'));assert(/if\(Gw>2\.5\)\{.*?if\(gls\).*?\(1\.-mtl\)\*g\.a/.test(s));assert(existsSync(new URL('../docs/pieces/shutter-glow.webp',import.meta.url)))});
test('the shop has the sign, and the paint screen makes room for it',()=>{assert(s.includes('src="ui/neon.webp"'));assert(/#same\{position:absolute;left:30px;bottom:/.test(s),'on the counter');const g=readFileSync(new URL('../tools/walls/shopfront.py',import.meta.url),'utf8');assert(g.includes('shopcans.restock('));assert(g.includes('neonsign.sign('))});
test('one strip light over the rack, no hanging globes, and a man behind the counter',()=>{assert(!s.includes('ui/lamp'));assert(!existsSync(new URL('../docs/pieces/ui/lamp.webp',import.meta.url)));assert(/#hues::after\{[^}]*height:3px;background:#fff;[^}]*pointer-events:none/.test(s));assert(existsSync(new URL('../tools/walls/shopkeeper.png',import.meta.url)));const c=readFileSync(new URL('../tools/walls/shopcans.py',import.meta.url),'utf8');for(const f of['def counter(','def keeper(','def strip(','def front('])assert(c.includes(f),f)});
