import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const f=readFileSync(new URL('../src/js/22a-dry-texture.js',import.meta.url),'utf8');
const portrait={width:941,height:1672},wide={width:1448,height:1086};
const s={id:'reddoor'},band={s,x:12,y:7,w:600,h:920};
let photo=portrait;
const {map,print}=vm.runInNewContext(f.slice(0,f.indexOf('/* DRIED PAINT'))+';({map:doorPrintMap230,print:doorPrint230})',{
 bands:[band],phFor:()=>photo,photoRect:()=>({x:-18,y:5,w:470.5,h:836})
});
test('sticker print uses photo alignment and leaves door fixtures and glass unchanged',()=>{
 const m=map(s),look=(u,v)=>print(m,band.x-18+u/2,band.y+5+v/2);
 assert.equal(look(752,773),1);
 assert.equal(look(483,726),0);
 assert.equal(look(660,854),0);
 assert(look(726,765)>0&&look(726,765)<.3,'paper boundary has a feathered falloff');
 assert.equal(look(712,765),0);
 assert.equal(map({id:'shop'}),null);
 photo=wide;assert.equal(map(s),null);
});
