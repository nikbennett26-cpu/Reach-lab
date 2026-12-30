import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const f=s.slice(s.indexOf('async function photoField('),s.indexOf('let photoTex='));
const field=new Function('cl',f+';return photoField')((v,a,b)=>Math.max(a,Math.min(b,v)));
function sample(fn,mask=(x,y)=>255){const W=132,H=88,a=new Uint8Array(W*H*4),d=new Uint8Array(W*H*4);for(let y=0;y<H;y++)for(let x=0;x<W;x++){let i=(y*W+x)*4;a.set([...fn(x,y),255],i);d.set([mask(x,y),127,255,0],i)}return field(a,W,H,d,W,H)}
test('photo exposure reacts to local shade with bounded, spatially smooth multipliers',async()=>{
 const k=await sample(x=>x<66?[55,55,55]:[185,185,185]);
 assert.ok(k.w>=5&&k.h>=3);assert.ok(k.soft>=.14&&k.soft<=.85);
 const row=Array.from({length:k.w},(_,i)=>k.t[(k.w+i)*4]);
 assert.ok(row[0]<row.at(-1));assert(row.every(v=>v>=138&&v<=201));assert.ok(row.every((v,i)=>!i||Math.abs(v-row[i-1])<40));
});
test('saturated wall colour is not mistaken for a strong colour cast; masked detail is ignored',async()=>{
 const red=await sample(()=>[180,30,25]),masked=await sample(()=>[10,10,10],()=>0);
 for(let i=0;i<red.t.length;i+=4){assert.equal(red.t[i],red.t[i+1]);assert.equal(red.t[i+1],red.t[i+2]);}
 for(let i=0;i<masked.t.length;i+=4)assert.deepEqual([...masked.t.slice(i,i+4)],[192,192,192,0]);
});
test('photo response is opt-in for a mapped paint layer and shares its render path with Photo Studio',()=>{
 assert.match(s,/uniform sampler2D PhotoLight/);assert.match(s,/if\(Optics.x>.5&&!gls\)/);
 assert.match(s,/on=surfMap&&px\[0\]>0&&!opaque&&!l.ref/);
 assert.match(s,/gl.uniform2f\(u.Optics,on&&photoTex\?OUT\[doc\.surf\]&&doc\.light!==2\?2:1:0/);
 assert.match(s,/photoTex\?\[photoTex\]:\[\]/);
 assert.match(s,/float amount=\(Gw>3.5\?\.12:Gw>\.5\?\.36:1.\)/);
});
