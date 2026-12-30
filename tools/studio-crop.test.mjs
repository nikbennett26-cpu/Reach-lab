import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const r=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8'),cam=r('src/js/30-brew-lab-card.js'),ui=r('src/pieces/studio-ui.js'),body=r('src/body.html'),i=cam.indexOf('const cropNew851'),j=cam.indexOf('/* fingers on the photo');
const C=new Function(cam.slice(i,j)+';return{cropNew851,cropOn851,cropBox851,cropSize851,cropFiner851,cropPoint851,tone851}')();
test('a crop never shows past the edge of the photo, whatever its shape, zoom, turn and place',()=>{
 for(const [w,h] of [[1600,1200],[900,1600],[3000,714]])for(const ar of [0,1,.8,.5625,1.7778])for(const rot of [-15,-4,0,9,15])for(const z of [1,1.7,4])for(const x of [0,.3,1])for(const y of [0,.8]){
  const c={z,x,y,rot,ar},b=C.cropBox851(w,h,c);if(ar)assert(Math.abs(b.cw/b.ch-ar)<1e-6);
  for(const u of [0,1])for(const v of [0,1]){const p=C.cropPoint851(w,h,c,[u,v]);if(C.cropOn851(c)){assert(p[0]>-1e-6&&p[0]<1+1e-6&&p[1]>-1e-6&&p[1]<1+1e-6,JSON.stringify([w,h,c,p]))}}}});
test('untouched it changes nothing',()=>{const c=C.cropNew851();assert(!C.cropOn851(c));assert.deepEqual(C.cropSize851(1600,1200,c),[1600,1200]);assert.equal(C.cropFiner851(1600,1200,c),1);C.tone851(null,0,0,0)});
test('a close crop saves at a decent size and stays within what a phone can make',()=>{const c={z:4,x:.5,y:.5,rot:0,ar:1},k=C.cropFiner851(2000,1500,c);assert(k>1&&2000*k<=4096&&2000*k*1500*k<=12000001)});
test('brightness, contrast and warmth keep black, white and the order of the greys',()=>{for(const b of [-50,0,50])for(const t of [-50,50]){const d=new Uint8ClampedArray(1024);for(let i=0;i<256;i++)d.set([i,i,i,255],i*4);C.tone851({width:256,height:1,getContext:()=>({getImageData:()=>({data:d}),putImageData(){}})},b,t,0);for(let i=1;i<256;i++)assert(d[i*4]>=d[i*4-4]);assert(t<0||d[0]===0&&d[1020]===255)}});
test('both apps offer the same tools, and the video keeps the whole picture',()=>{for(const id of ['zoom','turn','bright','contrast','warm','ratio'])assert(body.includes(`id="${id}159"`));for(const s of [cam,ui]){assert(s.includes('cropHand851(shot'));assert(s.includes('session.crop851=cropNew851()'));assert(s.includes('cropTo851(full,target,s.crop851)'))}assert(cam.includes('const cut=!s_video851()'));assert(r('docs/pieces/studio.js').includes('cropHand851(shot'))});
