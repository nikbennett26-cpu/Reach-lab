import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const cl=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
const caps=new Function(s.slice(s.indexOf('const CAPS=['),s.indexOf('/* rollers sit at the end of the shelf'))+';return CAPS')();
const brush=new Function('cl','mix',s.slice(s.indexOf('function brush('),s.indexOf('const cssLine='))+';return brush')(cl,mix);
const by=id=>caps.find(c=>c.id===id);
test('Pink Dot rings activate at wide distance again, without changing close-up spray',()=>{
 const c=by('fat');assert.equal(brush(c,3,1,5).ring,0);
 assert.ok(brush(c,35,1,5).ring>.9);assert.ok(brush(c,11,.43,5).ring>.2);
 assert.match(s,/FatProfile<0\.\)k=mix\(k,1\.-smoothstep\(\.48,1\.19,q\),\.12\)/);
 assert.match(s,/b\.ring<=\.20\|\|s\.len<=b\.r\*2\.3\|\|S\.dist<\(cap\(\)\.rings\?\?18\)/);
});
test('Astro retains a wide spray, continuous core and gentler physical pressure curve',()=>{
 const c=by('astro'),a=brush(c,40,.4,5),b=brush(c,40,1,5),near=brush(c,3,.4,5);
 assert.ok(b.r>a.r&&a.r>near.r*5);
 assert.ok(a.grain<.50&&a.rate>8&&a.ring>0.2);
 assert.ok(brush(c,35,1,5).ring>.9);
 assert.match(s,/core=\.92\*exp\(-pow\(q\/\.36,2\.65\)\)/);
 assert.match(s,/c\.profile>0&&!fl\?1\+\.68\*far:1/);
});
test('Quick Fill also uses material pigment and keeps fat cap identity and true closures',()=>{
 assert.match(s,/profile:B\.profile\|\|0,needle:rl/);
 assert.match(s,/if\(!rl&&surfMap&&col!==TAR\)\{st\.medium=pigmentFor/);
 assert.match(s,/const h=!inkOff&&surfMap&&st&&!st\.er&&st\.medium/);
 assert.match(s,/if\(!hit&&surfPx\)\{const bounds=new Uint8Array\(N\).fill\(1\)/);
 assert.match(s,/closedAt\(m,bounds,w,h,X0,Y0,\[0,1,2,4,7\]\)/);
});
test('ordinary fat passes leave a ring at lift and a brief pause, not at a completed loop or a long stationary hold',()=>{
 const src=s.slice(s.indexOf('function ordinaryEndRing('),s.indexOf('function flare()'));
 const calls=[],S={dist:35,press:1},view={s:1};
 const f=new Function('cl','blast','S','view','cap',src+';return ordinaryEndRing')(cl,(...a)=>calls.push(a),S,view,()=>({}));
 const a={b:{ring:1,r:10},len:80,x:80,y:0,startX:0,startY:0,v0:[[0,0,0],[60,0,90],[80,0,110]],rx:110,sf:1,cu:.25};
 f(a,120);assert.equal(calls.length,1);assert.equal(a.cu,.25);
 f(a,230);assert.equal(calls.length,2);assert.ok(calls[1][4]<calls[0][4]);
 f(a,360);assert.equal(calls.length,2);
 f({...a,x:1,y:1},120);assert.equal(calls.length,2);
 f({...a,b:{ring:.22,r:10}},120);assert.equal(calls.length,3);
});
