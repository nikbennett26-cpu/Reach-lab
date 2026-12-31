import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const page=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const dock=page.slice(page.indexOf('<footer id="bar"'),page.indexOf('</footer>'));
test('everything is on the one toolbar (874), and nothing is left at the top of the wall',()=>{
 for(const id of ['chip','lidl','bAdd','vD','vP','bFill','bFl','bCard','bLay','bMore','dockGrip','bFold'])assert.equal(page.split(`id="${id}"`).length-1,1,id),assert(dock.includes(`id="${id}"`),id);
 const more=page.slice(page.indexOf('id="pMore"'),page.indexOf('id="away"'));for(const id of ['bWall','bStudio','bGal'])assert.equal(page.split(`id="${id}"`).length-1,1,id),assert(more.includes(`id="${id}"`),id+' is first in More (886)');
 assert(page.includes('<header id="top"></header>'));assert(!page.includes('bTools'));
 assert(page.includes("$('bStudio').onclick=$('exP').onclick=studio"));
 assert.match(page,/<button class="go" id="bSave"[^>]*>.*Finish and save picture<\/button>/);
});
const set=page.slice(page.indexOf('function barSet(){'),page.indexOf('/* the shelf of caps opens beside the bar'));
const run=S=>{const st={},b={style:{setProperty:(k,v)=>st[k]=v},classList:{toggle(){},contains:()=>false},offsetWidth:520,offsetHeight:163,getBoundingClientRect:()=>({top:500})};new Function('S','$','document',set+';barSet()')(S,()=>b,{documentElement:{style:b.style},body:b});return[S.bar,st]};
test('the toolbar stays where it was put, and a place that makes no sense goes back to the corner',()=>{
 assert.deepEqual(run({bar:[.3,.6]})[0],[.3,.6]);for(const bar of[undefined,null,[1],[NaN,1],[2,-1],[null,null]])assert.deepEqual(run({bar})[0],[1,1].map((v,i)=>v));assert.deepEqual(run({dockLeft:true})[0],[0,1]);assert.equal(run({bar:[.3,.6]})[1]['--by'],.6);
});
test('the bar is dragged by its dots, and folds down to the cap and the colour in hand',()=>{
 assert(page.includes('#dockGrip{touch-action:none'));assert(page.includes("$('bFold').onclick=()=>{S.barFold=!S.barFold"));
 assert(page.includes('#bar.fold #rail,#bar.fold #tools,#bar.fold #bAdd,#bar.fold #lidl button:not(.on){display:none}'));
 assert(page.includes("const flat=e=>{const r=e.querySelector('.tr').getBoundingClientRect();return[r,true]}"));
});
