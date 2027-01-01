// 933: from the owner's cap videos and his Skinny tag. A steady hand with a fat cap is solid, a quick one see-through; the thin caps are told apart.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const s=fs.readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const cap=id=>{const l=s.split('\n').find(l=>l.startsWith(`{id:'${id}',n:`));assert(l,id);return Function(`return ${l.replace(/,\s*$/,'')}`)()};
const body=s.match(/const CALM=.*\nfunction steady933.*\n/)[0];
const run=(v,{fl=false,line=true,vl=1,erase=false}={})=>{const s={v,er:erase},b={vl,fl,r:10};let k;for(let i=0;i<40;i++)k=Function('cap','cl','mix','view','fScale','S9','b',body+'return steady933(S9,b,5)')(()=>({line}),(v,a,b)=>Math.min(b,Math.max(a,v)),(a,b,t)=>a+(b-a)*t,{s:1},()=>1/978,s,b);return k};
test('steady is solid, writing pace is as it was',()=>{assert(run(120)>3);assert(run(250)>1.5);assert(run(420)===1);assert(run(1200)===1)});
test('never in Flare, close up or for caps without it',()=>{assert(run(100,{fl:true})===1);assert(run(100,{vl:0})===1);assert(run(100,{line:null})===1)});
test('thicker paint does not make it run',()=>assert(s.includes('wet)(x,y,amt/(st.calm||1)')));
test('widths of the thin caps are the ones he sent',()=>{for(const[id,a,b]of[['super',.4,1.5],['skinny',1,3],['banana',1.5,3.5]]){const c=cap(id);assert.equal(c.min,a);assert.equal(c.far,b);assert(c.w>a&&c.w<b)}});
test('and so are edge, dust and how soon they drip',()=>{const a=cap('super'),k=cap('skinny'),b=cap('banana');assert(a.edge>b.edge&&b.edge>k.edge);assert(a.os<b.os&&b.os<k.os);assert(a.hold<k.hold&&k.hold<b.hold);assert(b.core>0)});
test('the ring of a flare goes by how fast the can left: a slow lift closes it, a fast one leaves a ghost',()=>{const l=s.match(/const q=cl\(\(css\*fScale\(\)-\.26\)\/\.80,0,1\);s\.ul=q\*q\*\(3-2\*q\)/);assert(l);const u=v=>{const q=Math.min(1,Math.max(0,(v/978-.26)/.8));return q*q*(3-2*q)};assert(u(300)<.1);assert(u(600)>.25&&u(600)<.6);assert(u(1400)===1);const b=s.match(/^function blast\(.*$/m)[0];assert(b.includes('(1-U)**1.3')&&b.includes('s.hb?4.3:4.345')&&b.includes('=4.42}'))});
test('a slow flare runs into its head, with no eye punched in it (934)',()=>{assert(s.includes('(s.hb?.22:.10)'));assert(s.includes('if(b.w>4.33&&b.w<4.36)'))});
test('an Astro arch stays open when the hand is slow or the pen is leaned (935)',()=>{const m=s.match(/\(B\.fk\?(mix\(-\.50.*?)\:1\.5\)\*Math/)[1];const cl=(v,a,b)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,f=x=>Function('mix','cl','R','r0','return '+m)(mix,cl,x,1);assert(Math.abs(f(1.1))<.01,'a thin line stays solid');assert(f(1.8)<0,'half open gets less, not more');assert(f(4)>1.2);assert(s.includes('(1+(B.fk?.10:.9)*(st.tl||0))'))});
test('the Banana fans out in Flare and leaves no ring (934)',()=>{const b=cap('banana');assert(b.fan>0&&b.fan<.1&&!b.ring);assert(s.includes('if(b.rg<.1)return;if(thinN<59'));assert(b.line.veil>0)});
