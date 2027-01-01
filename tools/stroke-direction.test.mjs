// 942: a fast stroke of a fat cap is a see-through film, and a stroke going down opens out at its foot. Runs the page's own code.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const h=fs.readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const src=h.slice(h.indexOf('function film942('),h.indexOf('const CALM=')),luck=h.match(/^const luck852=.*$/m)[0],cl=(v,x,y)=>Math.min(y,Math.max(x,v)),mix=(x,y,t)=>x+(y-x)*t;
const draw=(dy,v,o={})=>{const f=new Function('cap','cl','mix','view','fScale','PXCM','METAL','S','piece938',luck+';'+src.slice(0,src.lastIndexOf('}')+1)+';return film942')(()=>({line:o.line===false?null:{},ring:1}),cl,mix,{s:1},()=>1/978,()=>3,['#chrome'],{col:o.col||'#111'},()=>!!o.piece),b={hol:.1,vl:o.vl||0,fl:o.fl},s={live:true,v,len:0,sd:o.sd??.4,b,run:o.run,tar:o.tar,rv9:o.rv9};let r;for(let i=0;i<70;i++){s.len+=4;r=f(s,b,10,10,dy*4,4)}return{w:r[0],k:r[1],hol:b.hol}};
test('fast is see-through with darker edges, calm is solid',()=>{const a=draw(0,800),c=draw(0,180);assert(a.k<.25,a.k);assert(a.hol>.5);assert(c.k>.97);assert.equal(c.hol,.1)});
test('down opens out, across and up keep their width',()=>{const S=Array.from({length:20},(_,i)=>.05+i*.17),w=dy=>S.reduce((n,sd)=>n+draw(dy,700,{sd}).w,0)/20;assert(w(1)>15,w(1));assert(w(0)<10.5);assert(w(-1)<10.5)});
test('fills, pieces, chrome, tar, Flare and thin caps stay as they were',()=>{for(const o of[{run:2},{rv9:2},{piece:1},{col:'#chrome'},{tar:1},{fl:1},{line:false}]){const a=draw(1,900,o);assert.equal(a.k,1);assert.equal(a.w,10)}});
test('the drips get the same paint as before, and no name is used twice',()=>{assert(h.includes('s.calm*=fm9;'));assert(!/film942[\s\S]{0,3500}s\.hb9==null/.test(h))});
