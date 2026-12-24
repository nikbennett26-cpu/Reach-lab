import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
let metallic=false;
const INK={oil:{},alcpaint:{},water:{},chrome:{chrome:1}},pen={fill:'std-oil-white',tip:'round',squeeze:1};
const s=readFileSync(new URL('../src/js/15g-chrome-drag.js',import.meta.url),'utf8');
const {streakChance191:chance,streakKind191:kind,streakPatches191:patch,compactStreakChance195:compact}=vm.runInNewContext(s+';({streakChance191,streakKind191,streakPatches191,compactStreakChance195})',{tiled652:id=>id==='passage'||id==='tunnel',
 pen,INK,color:'#f2f0ee',clamp:n=>Math.min(1,Math.max(0,n)),lum:a=>a[0]/255,silverFinishActive:()=>metallic
});
test('round-nib white and yellow favor dark finishes and glass, not a light wall',()=>{
 const dark={mean:[48,49,51]},bright={mean:[239,241,243]},glass={id:'shop',mean:[230,232,240]};
 for(const name of ['white','yellow']){
  pen.fill='std-oil-'+name;
  assert.equal(kind(INK.oil,dark),2);assert.equal(kind(INK.oil,glass),9);assert.equal(kind(INK.oil,bright),0);
 }
 assert.equal(kind(INK.chrome,bright),1);
 assert.equal(kind(INK.oil,{...glass,wet:true}),0);
});
test('slow marks stay clean; bright pigments streak more readily than metal',()=>{
 for(const mode of [1,2,3])assert.equal(chance(mode,.25,.45),0);
 assert(chance(1,1.1,.87)<chance(2,1.1,.87)&&chance(2,1.1,.87)<chance(3,1.1,.87));
 assert(chance(1,1.8,.95)<.5&&chance(3,1.8,.55)<1);
});
test('even equally fast pulls include clean strokes and only partial patches',()=>{
 const pts=Array.from({length:51},(_,k)=>({k,d:k*4})),track=pts.flatMap(()=>[1.6,11]),feed=pts.map(()=>.86);
 const results=Array.from({length:100},(_,key)=>patch(1,pts,track,feed,200,11,key));
 const marked=results.filter(x=>x.length);
 assert(marked.length>20&&marked.length<75);
 for(const group of marked){
  assert(group.reduce((n,[centre,width])=>n+2*width,0)<90);
  for(const [c,w] of group)assert(c-w>0&&c+w<200)
 }
 assert.deepEqual(JSON.stringify(patch(1,pts,track,feed,200,11,17)),JSON.stringify(patch(1,pts,track,feed,200,11,17)));
});

test('hoarding prefers silver and white; smooth light panels get a subtler white lane',()=>{
 const pale={id:'wplastic',mean:[239,241,243],rough:.02,absorb:0},hoard={id:'night',mean:[30,44,50]},
  rough={mean:[239,241,243],rough:.30,absorb:.17};
 pen.fill='std-oil-white';
 assert.equal(kind(INK.oil,hoard),7);assert.equal(kind(INK.oil,pale),6);assert.equal(kind(INK.oil,rough),0);
 assert(chance(7,.8,.7)>chance(6,.8,.7)&&chance(6,.8,.7)>0);
 pen.fill='std-oil-yellow';assert.equal(kind(INK.oil,pale),0);
 metallic=true;
 assert.equal(kind(INK.oil,hoard),4);assert.equal(kind(INK.oil,pale),5);assert.equal(kind(INK.oil,rough),1);
 assert(chance(4,.8,.7)>chance(5,.8,.7)&&chance(5,.8,.7)>chance(1,.8,.7));
 pen._panelStreak193=0;assert.equal(kind(INK.oil,hoard),1);
 metallic=false;pen.fill='std-oil-white';assert.equal(kind(INK.oil,pale),0);
 delete pen._panelStreak193;
});

test('a short phone flick can streak without making slow, well-fed strokes streak',()=>{
 assert(compact(4,.33,.68,.7)>.35);
 assert(compact(7,.36,.73,.7)>chance(7,.36,.7)*2);
 assert.equal(compact(7,.08,.12,1),0);
 assert(compact(7,.5,.8,.61)<.8);
});

test('glass glides show up sooner and run further without turning every line into a streak',()=>{
 assert(chance(8,.55,.75)>chance(4,.55,.75));
 assert(compact(8,.29,.56,.65)>compact(4,.29,.56,.65));
 const pts=Array.from({length:51},(_,k)=>({k,d:k*3,nx:0,ny:1})),track=pts.flatMap(()=>[1,10]),feed=pts.map(()=>.78);
 const windows=Array.from({length:70},(_,key)=>patch(8,pts,track,feed,150,10,key,true)).filter(a=>a.length);
 assert(windows.length>10&&windows.length<70&&windows.every(a=>a[0][1]<=22&&a[0][1]>=19));
 metallic=true;
 assert.equal(kind(INK.oil,{id:'shop'}),8);
 pen._glassGlide196=0;assert.equal(kind(INK.oil,{id:'shop'}),1);
 delete pen._glassGlide196;metallic=false;
});
