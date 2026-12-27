import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const page=fs.readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const row=id=>page.match(new RegExp(`\\{id:'${id}',n:[^}]*\\}`))[0],cl=(v,a,b)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t;
test('the Pocket and the Needle throw no drops and spray an even line',()=>{
  for(const id of['pocket','needle']){assert.doesNotMatch(row(id),/spat:|spit:|fine:/);assert.match(row(id),/even:[12]/)}
  assert.doesNotMatch(page,/function flick\(/)});
test('the quicker the hand, the thinner the line, and a slow line is as it was',()=>{
  const q=new Function('cl','fScale',page.match(/const quick=[^\n]*/)[0]+';return quick')(cl,()=>1/969);
  assert.equal(q(60),1);assert.equal(q(300),1);assert.ok(q(900)<.85);assert.ok(q(1700)<.56&&q(9000)>=.5);assert.ok(q(1200)<q(900))});
test('only pure yellow and orange cover weakly',()=>{
  const w=new Function('cl',page.match(/const weak=c=>[^\n]*/)[0]+';return weak')(cl),h=s=>w([1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255));
  for(const c of['#ffd900','#fbb000','#f57b00','#f7a503'])assert.ok(h(c)>.8,c);
  for(const c of['#ffffff','#101010','#e30010','#1040c0','#018538','#f5e7c5','#341e11','#f4a5b3'])assert.ok(h(c)<.15,c)});
test('paint over wet paint never spreads further than it landed',()=>{
  assert.match(page,/float Mk=\.2\+2\.5\*k/);assert.equal(page.split('min(Mk,texture(K').length-1,4)});
test('a roller over wet paint lays a blend and carries the colour on, then comes clean',()=>{
  const src=page.match(/function mixUp\(c\)[\s\S]*?s\.rmix\.dirty=true\}\}/)[0],GW=60,GH=6,n=GW*GH,WC=new Float32Array(n*3),WA=new Float32Array(n),WF=new Uint8Array(n).fill(1),WT=new Float32Array(n);
  for(let j=0;j<GH;j++)for(let i=5;i<15;i++){const k=j*GW+i;WA[k]=1;WC.set([1,0,0],k*3)}
  const st={b:{r:20},t0:0,c:[1,1,1]},nap={},f=new Function('mix','cl','GW','GH','WA','WC','WF','WT','now','dry','st','nap','S','card',src+';return{mixUp,rollMix}')(mix,cl,GW,GH,WA,WC,WF,WT,0,()=>1,st,nap,{cap:'roll',col:'#fff'},null);
  st.rmix=f.mixUp(st.c);assert.ok(st.rmix);for(let x=0;x<480;x+=4)f.rollMix(st,x,24,Math.PI/2,20,.5);
  const at=i=>WC[(3*GW+i)*3+1];assert.ok(at(10)>.15&&at(10)<.95,`blend ${at(10)}`);assert.ok(at(17)<.95,'carried on');assert.ok(at(55)>at(17),'comes clean')});
