import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const page=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const top=page.slice(page.indexOf('<header id="top">'),page.indexOf('</header>'));
const dock=page.slice(page.indexOf('<footer id="bar"'),page.indexOf('</footer>'));
test('Photo Studio is directly in the header; finish and save remains in Settings',()=>{
 assert(top.includes('id="bStudio"')&&top.includes('data-l="Photo Studio"'));
 assert(!top.includes('id="bSave"'));
 assert.match(page,/<button class="go" id="bSave"[^>]*>.*Finish and save picture<\/button>/);
 assert(page.includes("$('bStudio').onclick=$('exP').onclick=studio"));
 assert(page.includes("$('bSave').onclick=()=>{panel(null);shot()}"));
});
test('dock preserves real cap graphic and existing tools, with no visible cap name',()=>{
 assert(dock.includes('id="chip"')&&dock.includes('class="cp"'));
 assert(page.includes('#chip span{display:none}'));
 for(const id of ['bFill','bFl','bCard','bTools','vD','vP','bAdd','lidl'])assert(dock.includes('id="'+id+'"'));
 assert(dock.includes('id="tools" class="card" hidden'));
 assert(page.includes("function panel(id){toolMenu(false)"));
});
test('both sliders are horizontal, and the landscape dock snaps without altering the wall',()=>{
 assert(page.includes("const flat=e=>{const r=e.querySelector('.tr').getBoundingClientRect();return[r,true]}"));
 assert(page.includes('body.dockLeft #bar'));
 assert(page.includes("S.dockLeft=left;document.body.classList.toggle('dockLeft',left)"));
 assert(page.includes("g.onpointercancel=()=>{p=null;b.style.removeProperty('--dock-shift')}"));
});
