import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const trim=new Function(s.slice(s.indexOf('function trimHistory'),s.indexOf('function gc()'))+';return trimHistory')();
const texture=(w=2345,h=1759)=>({w,h});
test('structural undo counts each retained old layer, excluding active and shared textures',()=>{
 const live=texture(),a=texture(),b=texture(),list=[{ls:[{tex:a},{tex:live}]},{ls:[{tex:a},{tex:b},{tex:live}]}];
 const seen=new Set([live]),n=trim(list,seen,18e6);
 assert.equal(n,2*a.w*a.h+400000);
 assert.equal(list.length,2);assert(seen.has(a)&&seen.has(b));
});
test('repeated wipes respect current history budget; keep nearest undo/redo on large layers',()=>{
 const live=texture(),list=Array.from({length:7},()=>({ls:[{tex:texture()},{tex:live}]}));
 const newest=list.at(-1),seen=new Set([live]);const n=trim(list,seen,18e6);
 assert(n<=18e6);assert.equal(list.length,4);assert.equal(list.at(-1),newest);
 assert.equal(seen.size,5);
 const big=[{ls:[{tex:texture(6000,4000)}]}];assert(trim(big,new Set(),18e6)>18e6);assert.equal(big.length,1);
});
test('normal rectangle history remains pixel-budgeted, and metadata mutations collect after replacement',()=>{
 const list=Array.from({length:6},()=>({tex:texture(1000,1000)}));assert.equal(trim(list,new Set(),3e6),3e6);assert.equal(list.length,3);
 assert(s.includes('trimHistory(redo,seen,HMAX)')&&s.includes('trimHistory(hist,seen,Math.max(0,HMAX-n))'));
 assert(s.includes('function changed(f){settle();close();f();gc();'));
 assert(s.includes('layers[act]={...L(),tex:o,dirty:true};gc();touchSave()'));
});
test('nearest structural undo and redo share one budget without counting the same texture twice',()=>{
 const active=texture(),oldA=texture(),oldB=texture(),oldC=texture(),older=texture(),seen=new Set([active]);
 const redo=[{ls:[{tex:oldA},{tex:oldB},{tex:active}]}];
 const undo=[{ls:[{tex:older},{tex:oldC},{tex:active}]},{ls:[{tex:oldB},{tex:oldC},{tex:active}]}];
 const n=trim(redo,seen,10e6),m=trim(undo,seen,Math.max(0,10e6-n));
 assert.equal(redo.length,1);assert.equal(undo.length,1);
 assert.equal(seen.size,4); // active, both redo textures, one unique undo texture
 assert.equal(n,2*oldA.w*oldA.h+200000);assert.equal(m,oldC.w*oldC.h+200000);
});
