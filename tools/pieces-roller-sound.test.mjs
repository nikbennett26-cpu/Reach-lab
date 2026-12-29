import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
const here=path.dirname(fileURLToPath(import.meta.url)),repo=path.resolve(here,'../docs/pieces/index.html'),src=process.env.PIECES_INDEX|| (fs.existsSync(repo)?repo:path.join(here,'index.html'));
const txt=fs.readFileSync(src,'utf8');
const code=txt.slice(txt.indexOf('const rollerFiles='),txt.indexOf('const canFxFiles='));
assert(code.startsWith('const rollerFiles='),'roller module present');
function setup(){
 let T=100,hidden=false,masked=false,men=false;const calls=[];
 const param=(value=0)=>({value,setTargetAtTime(v,t,q){this.value=v;calls.push({target:v,t,q})},cancelScheduledValues(){}});
 const ctx={S:{snd:true},doc:{surf:'brick'},document:{hidden,addEventListener(){}},addEventListener(){},cap:()=>({roll:1}),
  performance:{now:()=>T},cl:(x,a,b)=>Math.max(a,Math.min(b,x)),wingRest:()=>men,wallAt:()=>!masked,auto:null,
  st:{b:{roll:{hi:23},px:4},len:0,load:1,x:100,y:100,er:false,done:false,rh:null,mT:-1e6},hearGet:async f=>({duration:3.4,file:f})};
 ctx.stroking=()=>!ctx.st.done;ctx.ac={state:'running',currentTime:T/1000,destination:{},createBufferSource(){return {playbackRate:param(1),connect(x){return x},disconnect(){},start(t,o){calls.push({start:t,offset:o,file:this.buffer.file,loop:this.loop})},stop(t){calls.push({stop:t})}}},createBiquadFilter(){return {Q:param(),frequency:param(),connect(x){return x},disconnect(){}}},createGain(){return {gain:param(),connect(x){return x},disconnect(){}}}};
 vm.createContext(ctx);vm.runInContext(code+'\nthis.step=rollerStep;this.preload=()=>Promise.all(Object.keys(rollerFiles).map(rollerPrep));this.classify=rollerClass;this.active=()=>rollerVoice;this.motion=()=>rollerMotion;this.stop=rollerStop;this.files=rollerFiles;',ctx);
 const advance=(time=17,d=0)=>{T+=time;ctx.ac.currentTime=T/1000;ctx.st.len+=d;if(d>0){ctx.st.mT=T;ctx.st.rh=0}ctx.step()};
 return {ctx,calls,advance,mask:x=>masked=x,menu:x=>men=x}
}
test('three recorded materials exist, brick and concrete distinct from smooth metal and tiled walls',async()=>{
 const {ctx}=setup();await ctx.preload();
 assert.equal(ctx.classify(),'brick');ctx.doc.surf='under';assert.equal(ctx.classify(),'concrete');ctx.doc.surf='shutter';assert.equal(ctx.classify(),'metal');ctx.doc.surf='subway';assert.equal(ctx.classify(),'metal');
 const dir=fs.existsSync(repo)?path.dirname(repo):path.join(here,'assets');
 for(const f of Object.values(ctx.files))assert(fs.statSync(path.join(dir,f)).size>1000,f);
});
test('quiet moving roller tracks actual distance and load; held finger or lift cannot loop audio',async()=>{
 const {ctx,calls,advance}=setup();await ctx.preload();advance(120);assert.equal(ctx.active(),null);
 advance(17,4);assert(ctx.active());assert.equal(calls.find(x=>x.start!==undefined).file,'snd-roller-brick.mp3');assert.equal(calls.find(x=>x.start!==undefined).loop,true);
 for(let i=0;i<6;i++)advance(17,8);
 const fast=ctx.active().g.gain.value,rate=ctx.active().n.playbackRate.value;
 assert(fast>.17&&fast<=.335&&rate>1);ctx.st.load=.05;for(let i=0;i<5;i++)advance(17,8);
 const dry=ctx.active().g.gain.value;assert(dry<fast);
 advance(130);assert.equal(ctx.active(),null);assert(calls.some(x=>x.stop!==undefined));
 advance(17,8);assert(ctx.active());ctx.st.done=true;ctx.step();assert.equal(ctx.active(),null);
});
test('mute, menu, mask, hidden, auto strokes and eraser never start or sustain a roller voice',async()=>{
 const {ctx,calls,advance,mask,menu}=setup();await ctx.preload();
 for(const toggle of [()=>ctx.S.snd=false,()=>menu(true),()=>mask(true),()=>ctx.document.hidden=true,()=>ctx.auto={},()=>ctx.st.er=true]){
  ctx.S.snd=true;menu(false);mask(false);ctx.document.hidden=false;ctx.auto=null;ctx.st.er=false;
  for(let i=0;i<4;i++)advance(17,7);assert(ctx.active());
  toggle();ctx.step();assert.equal(ctx.active(),null);
  const n=calls.filter(x=>x.start!==undefined).length;advance(34,7);assert.equal(calls.filter(x=>x.start!==undefined).length,n)
 }
});
