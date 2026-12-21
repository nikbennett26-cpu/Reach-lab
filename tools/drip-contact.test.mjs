import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
const src=readFileSync(new URL('../src/js/14-rain-runs-ledge.js',import.meta.url),'utf8');
const scope={drips:[],gDir:()=>({x:0,y:1}),performance:{now:()=>200},clamp:(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),v129Source:()=>false};
const f=vm.runInNewContext(src.slice(src.indexOf('function runTouch200'),src.indexOf('/* END SIZE'))+';({runTouch200,mergeRuns})',scope);
const mk=(x,y,r=1)=>({x,y,lx:x,ly:y,lre:r,lvis:1,r:3,_run:1,sx:x,sy:y-40,vol:.8,v0:1,col:'#ececf0',spd:20});
test('large physics radii never pull across visibly separate trails',()=>{
 for(const wet of [false,true]){
  const a={...mk(40,80),wet},b={...mk(43,81),wet};
  scope.drips=[a,b];assert(!f.runTouch200(a,b));f.mergeRuns();
  assert(!a.dead&&!b.dead);assert.equal(a.x,40);assert.equal(b.x,43)
 }
});
test('real visible tip contact feeds the lower drip without changing either path',()=>{
 const a=mk(40,80),b=mk(41,80.8);
 scope.drips=[a,b];assert(f.runTouch200(a,b));f.mergeRuns();
 assert(a.dead&&b.vol>.8&&!b.dead);
 assert.equal(b.x,41);assert.equal(a.x,40);assert.equal(a.y,80);assert.equal(b.y,80.8);
 assert(!f.runTouch200(a,{...b,lvis:0}));
});

test('a run leaves a wet line through a funnel, widest on the uphill side',()=>{
 const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),g=vm.runInNewContext(src.slice(src.indexOf('function funnelShape521'),src.indexOf('function crossFunnel521'))+';funnelShape521',{clamp:cl});
 const w=p=>p.length?Math.abs(p.at(-1)[0]-50):0;
 const flat=g(()=>20,50,1.5,1,12),down=g(x=>20+(x-50)*.6,50,1.5,1,12),dry=g(()=>20,50,1.5,.25,12);
 assert(Math.abs(w(flat.left)-w(flat.right))<.01);
 assert(w(down.left)>w(down.right)*1.4);
 assert(w(dry.left)<w(flat.left)&&dry.len<flat.len);
 assert.equal(g(()=>null,50,1.5,1,12),null);
});
