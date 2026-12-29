import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const profile=new Function('cl',s.slice(s.indexOf('function pigmentFor('),s.indexOf('const spraySurface='))+';return pigmentFor')(cl);
const walls=new Function('return '+s.match(/^const WALLS=(.*);$/m)[1])();
test('surface profiles distinguish raw concrete, brick, enamel, tiles and glass',()=>{
 const c=[1,1,1],p=id=>profile(id,walls[id],false,c,false,0);
 assert.ok(p('under').pore>p('brick').pore&&p('brick').pore>p('shutter').pore);
 assert.ok(p('subway').joint>.7&&p('subway').pore<.1&&p('subway').slick>.8);
 const glass=profile('shops',walls.shops,true,c,false,0);assert.equal(glass.pore,0);assert.equal(glass.joint,0);assert.equal(glass.slick,1);
 const chrome=profile('under',walls.under,false,[.7,.7,.7],true,0);assert.equal(chrome.pore,0);assert.equal(chrome.joint,0);assert.ok(chrome.opacity>1.1);
 assert.ok(profile('shutter',walls.shutter,false,[.01,.01,.01],false,0).opacity>profile('shutter',walls.shutter,false,[1,1,0],false,.8).opacity);
});
test('the same pigment dose seals a porous wall without penalizing a dense coat indefinitely',()=>{
 // Mirror the bounded pigment-loss part of the stroke shader (flat, no wet mixing).
 const cover=(p,dose,bare,valley=0)=>{const abs=cl((p.pore+p.joint*valley)*bare,0,1),slick=mix(p.slick,.74,1-bare)*(1-.48*abs),dust=mix(1-.24*slick,1.17,abs),body=ss(.085,.82,dose);let k=dose*mix(dust,p.opacity*(1+.065*slick),body)*(1-abs*.43/(1+.23*dose));return 1-Math.exp(-.95*k)};
 const p=id=>profile(id,walls[id],false,[1,1,1],false,0);
 const rough=p('under'),smooth=p('shutter'),tile=p('subway');
 assert.ok(cover(rough,.8,1)<cover(rough,.8,.5)&&cover(rough,.8,.5)<cover(rough,.8,0));
 assert.ok(cover(rough,.8,1)<cover(smooth,.8,1));
 assert.ok(cover(tile,.8,1,1)<cover(tile,.8,1,0));
 for(const k of [rough,smooth,tile]){assert.equal(cover(k,0,1),0);assert.ok(cover(k,8,1)>.99)}
});
test('only visible eligible layers with their opacities seal paint or participate in wet pickup',()=>{
 const take=s.slice(s.indexOf('function sealTake('),s.indexOf('function inkLay('));
 assert.match(take,/if\(i>act\|\|!l.vis\|\|!l.op\|\|l.ref\|\|isGls\(l\)!==isGls\(L\(\)\)\|\|blank.has\(l.tex\)\)return/);
 assert.match(take,/gl.uniform1f\(u.op,l.op\)/);
 assert.match(s,/const previous=shineL===l.id\?l:layers.slice\(0,act\).find/);
 assert.match(s,/previous.vis&&!previous.ref&&isGls\(previous\)===isGls\(l\)&&wetUp\(st.c,previous.op\)/);
 assert.match(s,/if\(st.medium.metal\|\|st.medium.glass\|\|st.b.fl\)st.sink=0/);
});
