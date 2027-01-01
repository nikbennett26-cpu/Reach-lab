import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const source=s.slice(s.indexOf('function warehouseDrops('),s.indexOf('function fxStep(dt)'));
test('quiet warehouse has single non-overlapping drops and audio matches impacts',()=>{
 let seed=42,heard=0,landed=0,max=0;
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),math=Object.assign(Object.create(Math),{random:rng});
 const step=new Function('Math','warehouseWetLeak','ambR','hearDrip',source+';return warehouseDrops')(math,i=>i?[905,915]:[521,948],(a,b)=>a+(b-a)*rng(),(x,v)=>{assert.ok(Math.abs(x)<1&&v>0&&v<1);heard++});
 const f={d:[]};let last=-99;
 for(let i=0;i<36000;i++){const pending=f.d.filter(d=>d.t<0);step(f,1/60,true);if(pending.some(d=>d.t>=0)){landed++;assert.ok(i/60-last>=14.9);last=i/60}assert.ok(f.d.every(d=>Number.isFinite(d.a+d.seed+d.T+d.t+d.drift)&&d.t<1.42));max=Math.max(max,f.d.length)}
 assert.equal(heard,landed);assert.equal(max,1);assert.ok(heard>=14&&heard<=40);console.log('10 minutes:',heard,'impacts');
 const p={d:[],leakWait:4};for(let i=0;i<600;i++)step(p,1/60,false);assert.equal(p.leakWait,4);assert.equal(p.d.length,0);
 step({d:[{t:-.01,a:1,x:511}]},.03,false);assert.equal(heard,landed);
});
test('water only refracts lit composite with no painted decorative rings',()=>{
 assert.match(s,/vec3 c=scr\(target\)\.rgb;/);assert.match(s,/texture\(Gl,P\+shift\)/);assert.match(s,/function warehouseRipFallback/);
 const r=s.slice(s.indexOf('function ripStep()'),s.indexOf('/* Midnight Shutters:',s.indexOf('function ripStep()')));
 assert.doesNotMatch(r,/const ring=|fill\('evenodd'\)/);assert.match(r,/ctx\.drawImage\(cv/);assert.match(r,/wet\(Px\+sx,Py\+sy\)/);
});

test('impact has a visible light and dark normal response without any GPU or framebuffer copy',()=>{
 const code=s.slice(s.indexOf('function warehouseRippleLight('),s.indexOf('function ripStep()'));
 for(const [w,h,night] of [[412,850,false],[412,850,true],[1080,810,false],[1080,810,true]]){
  const pixels=new Uint8Array(1448*1086*4).fill(150),mask=new Uint8Array(1448*1086*4).fill(255);
  // A patch of water surrounded by dry ground. Check that the cue never
  // spills beyond its mask and that it stays visible on a flat reflection.
  for(let y=0;y<1086;y++)for(let x=0;x<1448;x++)if(x<630||x>650||y<899||y>931)mask[(y*1448+x)*4]=0;
  const view={s:h/1086,x:(w-1448*h/1086)/2,y:0},doc={W:1448,H:1086,light:night?2:0},surfSc=[0,0,1,1],surfPx={g:{w:1448,h:1086,t:mask},a:pixels,PW:1448,PH:1086};
  let image=null,patch=null;
  const ctx={createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),putImageData:im=>{image=im}},
   document={createElement:()=>({width:0,height:0,getContext:()=>ctx})},
   c={width:w,height:h,getContext:()=>({drawImage:(tmp,x,y,w,h)=>{patch={x,y,w,h}}})};
  const light=new Function('surfPx','view','doc','surfSc','document','cl',code+';return warehouseRippleLight')(surfPx,view,doc,surfSc,document,(v,a,b)=>Math.min(b,Math.max(a,v)));
  light({x:640,y:915,t:.25,a:1,seed:.5},{q:1},c,1);
  assert.ok(image&&patch);let dark=0,bright=0,peak=0;
  for(let j=0;j<image.height;j++)for(let i=0;i<image.width;i++){
   const k=(j*image.width+i)*4,A=image.data[k+3];
   if(!A)continue;
   peak=Math.max(peak,A);const color=image.data[k];if(color>100)bright++;else dark++;
   const X=Math.floor((patch.x+(i+.5)*patch.w/image.width-view.x)/view.s),Y=Math.floor((patch.y+(j+.5)*patch.h/image.height-view.y)/view.s);
   assert.equal(mask[(Y*1448+X)*4],255);
  }
  assert.ok(bright&&dark&&peak>25,`${w} × ${h} ${night?'night':'day'}: bright=${bright} dark=${dark} alpha=${peak}`);
  image=null;light({x:640,y:915,t:1.42,a:1,seed:.5},{q:1},c,1);assert.equal(image,null);
 }
 assert.match(s,/c\.before\(ripB\)/); // the optional refraction cannot hide lighting
});
test('impact target uses wet floor outside the real toolbar whenever possible',()=>{
 const src=s.slice(s.indexOf('function warehouseWetLeak('),s.indexOf('/* Warehouse water:'));
 const wet=new Uint8Array(1448*1086*4).fill(255),surfPx={g:{w:1448,h:1086,t:wet}};
 const doc={W:1448,H:1086},view={x:0,y:0,s:1},surfSc=[0,0,1,1],LEAKS=[330,430,521,640,770,905,1040,1180];
 const bar={left:450,right:1420,top:900,bottom:1080},top={left:0,right:1448,top:0,bottom:90};
 const get=id=>({getBoundingClientRect:()=>id==='bar'?bar:top});
 const document={body:{classList:{contains:()=>false}}};
 const target=new Function('leakAt','surfPx','doc','view','surfSc','$','document','LEAKS','innerWidth','innerHeight','cl',src+';return warehouseWetLeak')(()=>[521,948],surfPx,doc,view,surfSc,get,document,LEAKS,1448,1086,(v,a,b)=>Math.min(b,Math.max(a,v)));
 const [x,y]=target(0);assert.ok(x<bar.left-12||y<bar.top-12);assert.ok(y>=850&&y<=1020);
});
