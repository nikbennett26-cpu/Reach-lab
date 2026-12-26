import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8'),cut=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
test('in natural light nothing of the sun or torch runs',()=>{assert(s.includes('const ltOn=()=>doc.light&&!inkOff'));assert(s.includes('if(ltOn())ltShade(M,px);'));const a=cut('function litLayers(','\n');assert(a.includes('if(on)ltShadow')&&a.includes('if(on)ltShine')&&a.includes('layerPass(l,i,M,px,0)'));assert(s.includes('ltP??='),'its programs are made when first picked')});
test('three lights to pick from, kept with the piece',()=>{for(const l of['Natural','Sun','Torch'])assert(cut('id="lseg"','</div>').includes(l));assert(s.includes('doc.light=+b.dataset.l'))});
test('the light is in saved pictures, not in what the photo studio or a train file gets',()=>{assert(s.includes('render(doc.W,doc.H,{wall:true,lit:true})'));assert(!cut('async function studio()','const SEND').slice(0,1800).includes('lit:true'));assert(cut('async function coat(','\n').includes('{wall:false,tex:true}'))});
test('the picture stays solid, and paint only throws a shadow, never a light rim',()=>{assert(s.includes('gl.blendFuncSeparate(gl.DST_COLOR,gl.SRC_COLOR,gl.ZERO,gl.ONE)'));assert(s.includes('gl.blendFunc(ltS?gl.ZERO:gl.ONE,gl.ONE_MINUS_SRC_ALPHA)'));assert(cut('function ltShadow(','\n').includes('finally{ltS=0}'))});
