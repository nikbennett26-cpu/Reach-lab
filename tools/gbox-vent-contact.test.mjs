import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
const source=readFileSync(process.env.PHOTO_SOURCE||new URL('../src/js/05-photo-surfaces.js',import.meta.url),'utf8');
const code=source.slice(source.indexOf('const GBOX_VENT_OPENINGS='),source.indexOf('function coverHit('));
function fixture(w,h){
 let painted=0,closed=0;
 const g={save(){},restore(){},beginPath(){},moveTo(){},lineTo(){},closePath(){closed++},clip(){},drawImage(){painted++}};
 const ctx=vm.createContext({W:w,H:h});vm.runInContext(code+';this.map=mapGboxVents;this.hit=gboxVentHit;this.data=GBOX_VENT_OPENINGS;this.slots=()=>gboxVentSlots;this.clear=()=>{gboxVentSlots=[]}',ctx);
 return {ctx,g,painted:()=>painted,closed:()=>closed}
}
test('both photo layouts have just the sixteen measured narrow vent openings, all lip faces stay paintable',()=>{
 for(const [id,width,height,x,holes,faces] of [['gbox',900,1600,220,[146,169,192,216],[136,159,182,205]],['gboxL',1600,1200,440,[149,166.8,184,201],[143,159,176,194]]]){
  const a=fixture(1800,1800),q={x:11,y:23,w:width*.75,h:height*.75},b={s:{id:'gbox'},x:10,y:5};
  a.ctx.map(b,{width,height},q,a.g);assert.equal(a.ctx.slots().length,16);assert.equal(a.painted(),1);assert.equal(a.closed(),16);
  const mp=(x,y)=>[b.x+q.x+x*.75,b.y+q.y+y*.75];
  for(const y of holes)assert(a.ctx.hit(...mp(x,y)),[id,x,y]);
  for(const y of faces)assert(!a.ctx.hit(...mp(x,y)),[id,x,y]);
  assert(!a.ctx.hit(...mp(x,400)));assert(!a.ctx.hit(...mp(10,holes[0])));
  for(const q of a.ctx.data[id]){assert(q.length===20);const X=q.filter((_,i)=>i%2===0),Y=q.filter((_,i)=>i%2);assert(Math.max(...X)-Math.min(...X)>50);assert(Math.max(...Y)-Math.min(...Y)<=9)}
  a.ctx.clear();assert(!a.ctx.hit(...mp(x,holes[0])));a.ctx.map({s:{id:'rbox'},x:0,y:0},{width,height},q,a.g);assert.equal(a.ctx.slots().length,0)
 }
});
test('void geometry is hit-tested precisely without broadening the old cover map or changing other fittings',()=>{
 assert.match(source,/if\(!coverOn\)return false;if\(gboxVentHit\(x,y\)\)return true;/);
 assert.match(source,/catch\(_\)\{coverArr=null\}mapGboxVents\(b,im,q,x\);coverOn=true/);
 assert.match(source,/function renderBg\(\)\{_notice230=null;hardware173=\[\];cabinetSocket515=null;gboxVentSlots=\[\]/);
 assert.match(source,/if\(b\.s\.id==='rbox'&&!q\.split&&!q\.nine\)\{mapCabinet515\(b,im,q,g\);return\}/)
});
