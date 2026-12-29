import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const cut=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const phone=read('docs/app/index.html'),pad=read('docs/app/ipad.html'),pieces=read('docs/pieces/index.html');
test('tagging checks the whole short travel across blocked sheet gaps in both builds',()=>{
 const f=cut(phone,'function crossesCoverEdge','function catchFitting180');
 assert.equal(f,cut(pad,'function crossesCoverEdge','function catchFitting180'));
 const make=(coverHit,seamHere)=>new Function('coverOn','coverArr','coverHit','seamHere',f+';return crossesCoverEdge')(true,[],coverHit,seamHere);
 const blocked=make(x=>x>=4&&x<7,()=>false);
 for(const id of ['sticker','tmap','unit','rbox']){
  assert(blocked({id},1,0,10,0));
  assert(!blocked({id},1,0,3,0));
  assert(!blocked({id,runOver:true},1,0,10,0));
  assert(!make(x=>x>=4&&x<7,()=>true)({id},1,0,10,0));
 }
});
test('spray drip paths cannot hop a narrow blocked map interval in a long step',()=>{
 const f=cut(pieces,'function clearRunPath','function runDrips(dt)');
 const make=wallAt=>new Function('surfPx','surfSc','doc','wallAt',f+';return clearRunPath')({W:128,H:128},[0,0,1,1],{W:64,H:64},wallAt);
 for(const width of [.5,1,2,4,8]){
  const path=make((x,y)=>y<2||y>=2+width);
  assert(!path(.5,.5,.5,width+3,false));
  assert(path(.5,.5,.5,1.5,false));
 }
});
