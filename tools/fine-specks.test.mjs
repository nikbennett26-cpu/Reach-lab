import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const page=fs.readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const row=id=>page.match(new RegExp(`\\{id:'${id}',n:[^}]*\\}`))[0];
test('the Pocket cap throws no drops and sprays an even line',()=>{
  assert.doesNotMatch(row('pocket'),/spat:/);assert.match(row('pocket'),/even:1/);assert.doesNotMatch(row('pocket'),/drops/)});
test('the Needle flicks tiny specks, close to the line, and none start a run',()=>{
  const src=page.match(/function flick\(b,x,y,len\)\{[\s\S]*?grow\(x,y,r\+u\*1\.5\)\}\}/)[0];
  assert.doesNotMatch(src,/puff\(|wet\(|spot\(/);
  const buf=new Float32Array(4096*8),go=new Function('buf',`let bn=0;const HF=true,PXCM=()=>9,grow=()=>{},flush=()=>{bn=0};${src};return(b,l)=>{flick(b,100,100,l);return bn}`)(buf);
  const n=go({r:4,z:9/6.4,fine:1},90);assert.ok(n>60&&n<400,`${n} specks`);
  for(let i=0;i<n;i++){const[x,y,w]=buf.subarray(i*8,i*8+3);assert.ok(w/9*20<1.4,'under a millimetre and a half');assert.ok(Math.hypot(x-100,y-100)/9<2)}
});
