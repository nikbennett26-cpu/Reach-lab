import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {studio} from './build-studio.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8'),src=read('src/pieces/flash-pbr.js'),idx=read('docs/pieces/index.html'),ui=read('src/pieces/studio-ui.js');
const P=new Function('nightFlick915',src+'\nreturn FlashPBR917;')(()=>{}),W=100,H=60,w=200,h=120;
const create=(rough=.6,metal=0,flat=false)=>{let data=new Uint8Array(w*h*4);for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){const z=flat?0:(x>=75&&x<87?6:x>=124&&x<130?-1:0),n=Math.round((z+32)/64*65535);data[i]=n>>8;data[i+1]=n&255;data[i+2]=rough*255;data[i+3]=metal*255;}return{w,h,data,world:[W,H],max:flat?0:6}};
const paint=new Uint8Array(w*h*4),o=x=>({spot:[x,.5],power:.7}),mean=(d,x0,x1,c)=>{let a=0,n=0;for(let y=40;y<80;y++)for(let x=x0;x<x1;x++){a+=d[(y*w+x)*4+c];n++}return a/n};
test('depth ray blocks direct flash only behind the actual raised strip, and reverses with the flash',()=>{
 const m=create(),flat=create(.6,0,true);
 for(const steps of [8,12,16]){const L=P.cpu(m,paint,w,h,o(.15),steps,0),R=P.cpu(m,paint,w,h,o(.85),steps,0),a=P.cpu(flat,paint,w,h,o(.15),steps,0),b=P.cpu(flat,paint,w,h,o(.85),steps,0);
 assert(mean(L,89,94,0)<.45*mean(a,89,94,0));assert(mean(L,65,70,0)>.9*mean(a,65,70,0));
 assert(mean(R,66,72,0)<.45*mean(b,66,72,0));assert(mean(R,89,94,0)>.9*mean(b,89,94,0))}
});
test('roughness and chrome influence PBR coefficients, not height visibility',()=>{
 const m=create(),coated=paint.slice();for(let y=20;y<100;y++)for(let x=50;x<140;x++){const i=(y*w+x)*4;coated[i]=coated[i+1]=255;coated[i+2]=200}
 const L=P.cpu(m,paint,w,h,o(.15),16,0),C=P.cpu(m,coated,w,h,o(.15),16,0);
 assert(mean(C,95,105,3)>200);assert(mean(L,95,105,3)<5);
 assert.equal(mean(L,89,94,0),mean(C,89,94,0));
 const smooth=P.cpu(create(.32,.7,true),paint,w,h,o(.15),8,0),rough=P.cpu(create(.85,0,true),paint,w,h,o(.15),8,0);
 assert(mean(smooth,24,46,1)>mean(rough,24,46,1));
});
test('unrelated ground plane does not inherit wall-strip occlusion',()=>{const m={...create(),floorY:.0},flat=create(.6,0,true);const L=P.cpu(m,paint,w,h,o(.15),8,0),a=P.cpu(flat,paint,w,h,o(.15),8,0);assert(mean(L,89,94,0)>.95*mean(a,89,94,0));assert.match(idx,/v>=floorSource\)\{z=0;rough=\.82;metal=0/);});
test('zero flash leaves both direct terms zero and quality guard stays Pieces-only',()=>{
 const p=P.cpu(create(),paint,w,h,{spot:[.5,.5],power:0},8,0);for(let i=0;i<p.length;i+=4){assert.equal(p[i],0);assert.equal(p[i+1],0)}
 assert.match(idx,/pbrSource:\(\)=>photoPBR917\(w,h\)/);assert.match(idx,/255-q\.a\[p\+3\]/);assert.match(idx,/q\.d\[j\+3\]-128/);
 assert.match(ui,/Medium · 8 steps/);assert.match(ui,/High · 16 steps/);assert.match(ui,/FlashPBR917\.release\(s\)/);assert.match(src,/for\(int i=0;i<16;i\+\+\)/);
 assert(!read('src/js/30-brew-lab-card.js').includes('FlashPBR917'));assert.equal(read('docs/pieces/studio.js'),studio());
});
