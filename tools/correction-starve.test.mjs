import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const src=n=>fs.readFileSync(new URL(`../src/js/${n}`,import.meta.url),'utf8');
const ctx=vm.createContext({clamp:(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),demo:false,tool:'draw',playOn:false,TAU:Math.PI*2,stroke:null,toast(){},satCap:()=>1,INK:{oil:{},marker:{solid:1}},pen:{}});
vm.runInContext(src('15r-correction-starve.js'),ctx);
const starve=(life,fast,film=.5)=>ctx.fluidStarve531(ctx.fluidLow531({life,sat:.6}),fast,film,.5);
const shapes=S=>Array.from({length:100},(_,i)=>ctx.fluidShape531(S,i/100,.5));
test('a full pen lays a solid line, however fast',()=>{for(const m of shapes(starve(1,1))){assert.equal(m.l,1);assert.equal(m.r,1);assert.equal(m.open,0)}});
test('running low opens a channel down the middle before the line breaks',()=>{
 const m=shapes(.32);assert.ok(m.every(q=>q.open>.05&&q.l>.95&&q.r>.95))});
test('nearly empty and fast breaks into beads with bare gaps; slow stays joined',()=>{
 const m=shapes(starve(.05,1));assert.ok(m.some(q=>q.l+q.r<.1));assert.ok(m.some(q=>q.l>.9));
 assert.ok(shapes(starve(.05,0)).every(q=>q.l===1&&q.r===1))});
test('effects see a fed pen, and only what was really used is taken',()=>{
 ctx.pen={life:.1,sat:.2,tipDry:.4};let saw;ctx.fedFluid531(()=>{saw={...ctx.pen};ctx.pen.life-=.01});
 assert.ok(saw.life>=.6);assert.ok(Math.abs(ctx.pen.life-.09)<1e-9);assert.ok(Math.abs(ctx.pen.sat-.2)<1e-9)});
test('both metal ball tips, no other nib, and old recordings keep their look',()=>{
 const p={ink:'fluid',metal:1,tip:'needle'};assert.ok(ctx.fluidPen531(p));assert.ok(ctx.fluidPen531({...p,ink:'oil'}));assert.ok(!ctx.fluidPen531({...p,ink:'oil',metal:0}));assert.ok(!ctx.fluidPen531({...p,ink:'marker'}));
 ctx.playOn=true;assert.ok(!ctx.fluidPen531(p));assert.ok(ctx.fluidPen531({...p,_fluid531:1}));assert.ok(!ctx.fluidPen531({...p,ink:'oil',_fluid531:1}));assert.ok(ctx.fluidPen531({...p,ink:'oil',_ballTip532:1}));ctx.playOn=false;
 assert.match(src('33-replay-video.js'),/pen\._fluid531=s\.fluid531===1\?1:0/);assert.match(src('33d-backup.js'),/fluid531/);assert.match(src('33-replay-video.js'),/ballTip532/);assert.match(src('33d-backup.js'),/ballTip532/)});
test('the gap comes in early on quick lines, long before any beads',()=>{
 const gap=(life,fast)=>{const S=starve(life,fast);return Array.from({length:50},(_,i)=>ctx.fluidShape531(S,i/50,.5,Math.max(S,Math.min(.44,ctx.fluidStarve531(ctx.fluidGap531({life}),fast,.5,.5)))))};
 assert.ok(gap(1,1).every(q=>q.open===0));assert.ok(gap(.65,.6).every(q=>q.open>.03&&q.l>.99&&q.r>.99));assert.ok(gap(.65,0).every(q=>q.open===0));
 ctx.playOn=true;assert.equal(ctx.fluidGap531({life:.3}),0);ctx.playOn=false;assert.match(src('33d-backup.js'),/gapEarly533/)});
