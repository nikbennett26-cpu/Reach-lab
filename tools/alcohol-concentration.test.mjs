import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const code=readFileSync(new URL('../src/js/15j-dye-concentration.js',import.meta.url),'utf8');
const hex=c=>c.slice(1).match(/../g).map(v=>parseInt(v,16)),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const {alcoholBuff197:buff,concentrationSites197:spots,concentrationTints197:tints,concentrationLobes199:lobes,concentrationAxis199:axis,concentrationClouds201:clouds}=vm.runInNewContext(code+';({alcoholBuff197,concentrationSites197,concentrationTints197,concentrationLobes199,concentrationAxis199,concentrationClouds201})',{hex,clamp});
test('every alcohol dye is harder to lift, retaining custom resistance and leaving other inks alone',()=>{
 const stock={lift:.9,hold:.15,ghost:.3,bite:0},paint={lift:.6,hold:.05,ghost:.13,bite:0};
 for(const type of ['alcohol','stain','flow','bleed']){
  const q=buff(type,{base:'alcohol'},stock);
  assert(q.lift<=.48&&q.hold>=.74&&q.ghost>=.79);
  assert.equal(stock.lift,.9);
 }
 assert.equal(buff('alcpaint',{base:'alcohol'},paint),paint);
 assert.equal(buff('stain',{base:'water'},stock),stock);
 assert.equal(buff('stain',null,{...stock,lift:.18}).lift,.18);
});
test('dark and retained pool pigments keep the source hue',()=>{
 for(const col of ['#1c0ab8','#aa0606','#4f0478']){
  const dom=c=>hex(c).indexOf(Math.max(...hex(c)));
  const q=tints(col);
  assert(dom(q.filter)===dom(col)&&dom(q.ghost)===dom(col));
  // blue and violet pools go nearly black; a red pool goes crimson, never black or pink
  const top=Math.max(...hex(q.filter));
  if(col==='#aa0606')assert(top>=140&&top<=180);else assert(top<=90);
 }
});
test('ordinary steady marks are not filled with dark patches',()=>{
 const pts=Array.from({length:24},(_,i)=>[i*3,25]).flat();
 assert.equal(spots({pts},9).length,0);
 const p=spots({pts,pools:[[24,25,6],[26,25,5]]},9);
 assert.equal(p.length,1);assert.equal(p[0][0],24);
});

test('concentration feathers along the local direction with deterministic uneven shoulders',()=>{
 const pts=Array.from({length:55},(_,i)=>[i*2,i*2+7]).flat(),sites=[[40,47,8,.9]];
 const l=lobes({pts},sites);
 assert(Math.abs(axis(pts,40,47,8)-Math.PI/4)<.1);
 assert.equal(l.length,3);
 assert(l.every(q=>q.A>q.B*1.7&&q.ex>0&&q.ey>0));
 assert(Math.max(...l.map(q=>q.alpha))<.72);
 assert(l[1].x<l[0].x&&l[2].x>l[0].x);
 assert.equal(JSON.stringify(l),JSON.stringify(lobes({pts},sites)));
});

test('new dye concentration uses broad irregular overlapping patches, never parallel lines',()=>{
 const pts=Array.from({length:55},(_,i)=>[i*2,i*2+7]).flat(),sites=[[40,47,8,.9]];
 const l=clouds({pts},sites);
 assert.equal(l.length,3);
 assert(l.every(q=>q.B>=q.A*.58&&q.ex>0&&q.ey>0));
 assert(Math.hypot(l[1].x-l[0].x,l[1].y-l[0].y)<l[0].B);
 assert(Math.hypot(l[2].x-l[0].x,l[2].y-l[0].y)<l[0].B);
 assert(Math.abs((l[1].x-l[0].x)*(l[2].y-l[0].y)-(l[2].x-l[0].x)*(l[1].y-l[0].y))>2);
 assert.equal(JSON.stringify(l),JSON.stringify(clouds({pts},sites)));
});
test('dye drains to the bottom of a flat line and evenly down an upright one',()=>{
 const {drainTone520:tone,drainLoad520:load}=vm.runInNewContext(code+';({drainTone520,drainLoad520})',{hex,clamp,unmixK:()=>0,DRY524:0});
 assert(tone(1,20,20,.5)<.05&&tone(19,20,20,.5)>.95);
 const mid=tone(200,400,20,.5);assert(mid>.2&&mid<.5&&tone(399,400,20,.5)>.9);
 let p=-1;for(let d=0;d<20;d++){const v=tone(d,20,20,.5);assert(v>=p);p=v}
 assert.equal(load({squeeze:1,sat:.3,life:1},{absorb:0}),0);
 assert(load({squeeze:1,sat:1,life:1},{absorb:0})>load({squeeze:1,sat:1,life:1},{absorb:.8}));
});
