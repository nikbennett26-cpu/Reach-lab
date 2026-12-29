import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const shader=s.slice(s.indexOf('b:prog(QV,`in vec2 v;in vec2 w;uniform sampler2D L,Wt,Mp,Rd'),s.indexOf('const ltOn='));
test('wet light follows both existing film stages, not a binary switch',()=>{
 assert(shader.includes('texture(Wt,w).rg'));
 assert(shader.includes('float core=mix(.17,.34,film.g),width=mix(155.,70.,film.g)'));
 assert(shader.includes('(.33*wt+.67*fr)*(1.-m)'));
 assert(shader.includes('if(m+max(wt,fr)<.01)discard'));
 assert(shader.includes('metal=m*.28'));
});
test('moving light is bounded, follows existing live scene map and is off in still exports',()=>{
 assert(shader.includes('if(Lt.x>1.5&&(Rv.w>0.||Blue.y>.0001))'));
 assert(shader.includes('P.x-Rv.yz'));
 assert(shader.includes('P.x-Blue.x'));
 assert(shader.includes('min(moving*strength*room*.17,vec3(.10))'));
 const pass=s.slice(s.indexOf('function ltShine('),s.indexOf('function ltShade('));
 assert(pass.includes('moving=!still&&k===2'));
 assert(pass.includes('road.v:[0,0,0,0]')&&pass.includes('blueFrame:[0,0,0]'));
 assert(pass.includes("road?.on&&road.tex"));
});
