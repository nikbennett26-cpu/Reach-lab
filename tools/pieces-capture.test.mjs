import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
class ImageData{constructor(data,width,height){assert.equal(data.length,width*height*4);Object.assign(this,{data,width,height})}}
const {integratePhoto,captureSize}=new Function('ImageData',s.slice(s.indexOf('function captureSize('),s.indexOf('async function studio()'))+';return {integratePhoto,captureSize}')(ImageData);
const input=(v,a=[255,255,255,255],mask=false)=>[...integratePhoto(new ImageData(Uint8ClampedArray.from(v.flatMap((x,i)=>[x,x,x,a[i]])),2,2),mask).data];
test('camera averages radiance, not gamma encoded RGB; masks stay straight alpha',()=>{
 for(let v=0;v<256;v++)assert.deepEqual(input([v,v,v,v]),[v,v,v,255]);
 for(let i=0;i<=4;i++)assert.equal(input(Array.from({length:4},(_,j)=>j<i?255:0))[0],[0,137,188,225,255][i]);
 assert.deepEqual(input([255,0,0,0],[255,0,0,0],true),[255,255,255,64]);
 assert.deepEqual(input([255,255,255,255],[0,0,0,0],true),[0,0,0,0]);
 const dec=x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4,enc=x=>x<=.0031308?12.92*x:1.055*x**(1/2.4)-.055;
 let seed=81;
 for(let i=0;i<10000;i++){const v=Array.from({length:4},()=>((seed=Math.imul(seed,1664525)+1013904223)>>>24));assert.ok(Math.abs(input(v)[0]-Math.round(255*enc(v.reduce((a,x)=>a+dec(x/255),0)/4)))<=1)}
});
test('large photos bin the full frame, keep paint storage and direct Save native',()=>{
 for(const [W,H] of [[2887,2165],[2345,1759],[4096,1345],[1080,1700],[1400,1400]]){const {w,h,bin}=captureSize(W,H);assert.ok(Math.abs(w*bin-W)<=1&&Math.abs(h*bin-H)<=1)}
 assert.match(s,/sampleScene\(w,h,bin\*2,q\)/);
 assert.match(s,/render\(doc.W,doc.H,\{wall:true,lit:true\}\)/);
 assert.match(s,/sum.a\/float\(Side\*Side\)/);
 assert.match(s,/finally\{gl.disable\(gl.BLEND\);target\(null\);rm\(src\);rm\(dst\)\}/);
});
