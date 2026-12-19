import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const text=readFileSync(new URL('../src/js/30-brew-lab-card.js',import.meta.url),'utf8');
const definitions=text.slice(text.indexOf('function v121Smooth'),text.indexOf('function v216Pane'));
const api=vm.runInNewContext(definitions+';({v216FilmShield,v216PaintLoss,v216DyeWash})',{clamp:(v,a=0,b=1)=>Math.max(a,Math.min(v,b))});
test('thin paint on high spots wears before a sheltered pool',()=>{
 const {v216FilmShield:s,v216PaintLoss:p}=api;
 const exposed=s(.72,.19,.56),pool=s(.99,.97,-.26);
 assert(pool>exposed*3);
 const edge=p(1,.79,.79,.72,.56,exposed,1,false);
 const core=p(1,.79,.79,.06,-.26,pool,1,false);
 assert(edge>core*3&&edge>.38&&edge<.86);
 assert(p(.27,.79,.79,.72,.56,exposed,1,false)<edge*.4);
 assert(p(1,.79,.79,.72,.56,exposed,1,true)<edge);
});
test('rain selects dye channels on a pane rather than erasing the entire tag',()=>{
 const {v216DyeWash:w}=api;
 const pane=w(1,.86,.81,.41,.72,.35,true),metal=w(1,.86,.81,.41,.72,.35,false);
 const sheltered=w(1,.86,.32,.41,.12,.87,true);
 assert(pane>metal*1.8&&pane>sheltered*3);
 assert(pane<.65&&w(0,.88,.84,.83,.8,.2,true)===0);
});
