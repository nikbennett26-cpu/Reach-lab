import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const page=fs.readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const src=page.match(/const SWELL=[\s\S]*?return t\}/)[0];
function hold(near,pools,move=0){const laid=[];
  const swell=new Function('cl','HF','wallAt','spot',src+';return swell')((v,a,b)=>Math.min(b,Math.max(a,v)),true,()=>1,(x,y,r)=>laid.push(Math.hypot(x-100,y-100)+r));
  const s={pool:0};let t=0;pools.forEach((p,i)=>{s.pool=p;t=swell(s,100+i*move,100,10,20,near)});return{t,laid}}
const up=[...Array(40)].map((_,i)=>i*.08);
test('a held spot grows by about a third before the legs start',()=>{
  const {t,laid}=hold(1,up);assert.ok(t>.6);const far=Math.max(...laid)/10;assert.ok(far>1.9&&far<2.5,`edge ${far}`);
  assert.ok(Math.min(...laid)/10>=1.4,'starts from the edge you can see');
});
test('a tap and a can held back do not grow',()=>{
  assert.equal(hold(1,[.2,.5,.8,1]).laid.length,0);assert.equal(hold(0,up).laid.length,0)});
test('the legs wait for the spot to grow and start at its new edge',()=>{
  assert.match(page,/H=cl\(\(s\.pool-SWELL-1\.9\)/);assert.equal(page.split('R*(.8+sw*1.6)').length-1,2)});
