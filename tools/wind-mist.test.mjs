import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const wind=()=>{const a=s.indexOf('let airWind=null'),b=s.indexOf('function airPuff',a);assert(a>0&&b>a);return new Function('cl', 'let doc={surf:"brick"},surfPx={},calm={matches:false},document={hidden:false};const outNow=()=>["brick","gate","tracks","shutter"].includes(doc.surf);'+s.slice(a,b)+';return {airBreeze,exposure:airWindExposure,setScene(s){doc={surf:s}},calm,document,force(w){airWind=w;airWindFor=doc},state(){return airWind}}')(cl)};
test('outdoor breeze has a smooth, bounded, occasional envelope and no indoor or reduced-motion effect',()=>{
 const w=wind(),seed={next:9,start:10,dur:4,dir:1,power:4};
 assert.equal(w.airBreeze(0),0,'starts calm');assert(w.state().next>=6&&w.state().next<=14);
 w.force({...seed});assert.equal(w.airBreeze(10),0);assert(w.airBreeze(11)>0&&w.airBreeze(11)<4);assert.equal(w.airBreeze(12),4);assert(w.airBreeze(13)>0&&w.airBreeze(13)<4);assert.equal(w.airBreeze(14),0);assert(w.state().next>=33&&w.state().next<=64,'long quiet between gusts');
 w.setScene('under');w.force({...seed});assert.equal(w.airBreeze(12),4*.38,'more sheltered underpass');
 w.setScene('subway');w.force({...seed});assert.equal(w.airBreeze(12),0);assert.equal(w.state(),null);
 w.setScene('motorway');w.force({...seed,dir:-1});assert.equal(w.airBreeze(12),-4*1.06);w.calm.matches=true;assert.equal(w.airBreeze(12),0);
 w.calm.matches=false;w.force({...seed});w.document.hidden=true;assert.equal(w.airBreeze(12),0);
});
test('air integration changes the fine mist sideways only and adds no extra particles or paint',()=>{
 const a=s.indexOf('function airStep('),b=s.indexOf('function airDraw',a);const f=s.slice(a,b);assert(!/\bpuff\(|\bwet\(|Math\.random/.test(f));
 const p=[0,1].map(b=>({x:120,y:160,vx:3,vy:4,p:.4,n:1.6,t:.3,b,r:3}));
 const run=(gust)=>new Function('cl','air','airBreeze','airU','now','let airK=1,dirtyView=false,airBox=null;const view={s:1},part=()=>{};'+f+';airStep(.05);return {air,dirtyView}')(
  cl,p.map(q=>({...q})),()=>gust,()=>20,5
 );
 const base=run(0),live=run(4),reverse=run(-4);assert.equal(base.air.length,live.air.length);assert.equal(live.air.length,p.length);
 for(let j=0;j<p.length;j++){const a=base.air[j],b=live.air[j],c=reverse.air[j];assert(b.x>a.x&&c.x<a.x);assert.equal(b.y,a.y);assert.equal(b.vx,a.vx);assert.equal(b.r,a.r);assert(Math.abs((b.x-a.x)-(a.x-c.x))<1e-9)}
 const render=s.slice(s.indexOf('function render(w,h'),s.indexOf('function render(w,h')+2600);assert(!render.includes('airDraw'),'saved pictures exclude airborne mist');
});
