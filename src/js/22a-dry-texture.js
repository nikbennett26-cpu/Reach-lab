/* DRIED PAINT TAKES THE WALL'S TEXTURE: a marker's paint is a thin film, so once it dries the wall's own relief shows through it -
   the pits, scratches and seams of the surface catch the light on the paint too, and on a rough wall the deepest pits stay bare
   (the nib skips them). Built from the bare wall (bg) and what has been painted (baked differs from bg), gated by ink type (paints
   and oil; dyes already stain into the wall). Rebuilt only when you stop - about 2 s after the pen lifts, the way it dries - never
   while writing, so it costs nothing mid-stroke. */
const DTXK={glass:0,tmap:0,shop:0,tube:.15,tile:.15,plastic:.5,wplastic:.5,door:.8,gbox:.8,rbox:.8,unit:1,alley:1,stairs:1.2};const DTX={c:document.createElement('canvas'),p:document.createElement('canvas'),key:'',rel:null,bgD:null,relKey:'',upT:0,dirty:false,prev:null};
addEventListener('pointerup',()=>{DTX.upT=performance.now();DTX.dirty=true},true);
function dtxRelief(w,h){const key=(cur&&cur.id)+'|'+w+'x'+h;if(DTX.relKey===key&&DTX.rel)return;
 const t=document.createElement('canvas');t.width=w;t.height=h;const tx=t.getContext('2d',{willReadFrequently:true});tx.drawImage(bg.c,0,0,w,h);const d=tx.getImageData(0,0,w,h).data;DTX.bgD=d;
 const L=new Float32Array(w*h);for(let i=0;i<w*h;i++)L[i]=d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11;
 /* light from the top left: the slope of the wall's brightness reads as its relief; plus a little fine detail */
 const B=new Float32Array(w*h);for(let y=0;y<h;y++){let a=0;for(let x=0;x<w;x++){a+=L[y*w+x];if(x>=7)a-=L[y*w+x-7];B[y*w+x]=a/Math.min(x+1,7)}}
 const R=new Float32Array(w*h);for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x,s=(L[i-w-1]+L[i-w]*.5+L[i-1]*.5)-(L[i+w+1]+L[i+w]*.5+L[i+1]*.5);R[i]=s*.5+(L[i]-B[i])*.18/* mostly the slope (real bumps); little raw light/dark, or a dark bolt head or rust patch printed through as a dark blot */}
 DTX.rel=R;DTX.relKey=key}
function dtxRead(W2,H2){const t=DTX.t||(DTX.t=document.createElement('canvas'));if(t.width!==W2||t.height!==H2){t.width=W2;t.height=H2}const tx=DTX.tx||(DTX.tx=t.getContext('2d',{willReadFrequently:true}));tx.setTransform(1,0,0,1,0,0);tx.globalCompositeOperation='copy';tx.drawImage(baked.c,0,0,W2,H2);return tx.getImageData(0,0,W2,H2).data}
/* the texture is pressed INTO the wall's paint once, for the paint laid since last time (it used to be redrawn over the whole
   wall every frame, which cost as much as the drawing itself) */
function dtxBuild(){const W2=Math.max(1,baked.c.width>>1),H2=Math.max(1,baked.c.height>>1);if(!bg.c.width)return;dtxRelief(W2,H2);
 const P=dtxRead(W2,H2),G=DTX.bgD,Rl=DTX.rel,V=DTX.prev;if(!V||V.length!==P.length){DTX.prev=P.slice();return}
 for(const k of ['c','p'])if(DTX[k].width!==W2||DTX[k].height!==H2){DTX[k].width=W2;DTX[k].height=H2}
 const cx=DTX.c.getContext('2d'),px=DTX.p.getContext('2d'),O=cx.createImageData(W2,H2),Q=px.createImageData(W2,H2),o=O.data,q=Q.data;
 const keys=Object.keys(INK),gate=new Float32Array(keys.length+1);for(let i=0;i<keys.length;i++){const k=keys[i],I=INK[k];gate[i+1]=DYEINK[k]?.2:I.chrome||I.etch?.35:1}
 /* how much relief each wall has under paint: glass, perspex and glazed tile are smooth (their print and reflections are not relief) */const TK=DTXK[cur&&cur.id]??.6;if(TK<=0){DTX.prev=P.slice();return}const rough=TK>=.9?clamp(((cur&&cur.rough)||0)*4+((cur&&cur.absorb)||0)*1.5):0,sc=W2/W;let any=0;
 for(let y=1;y<H2-1;y++){const gy=Math.min(GH_-1,Math.floor(y/sc/C));for(let x=1;x<W2-1;x++){const i=y*W2+x,j=i*4;
  const ch=Math.abs(P[j]-V[j])+Math.abs(P[j+1]-V[j+1])+Math.abs(P[j+2]-V[j+2]);if(ch<14)continue;/* only paint laid since the last pass */
  const df=Math.abs(P[j]-G[j])+Math.abs(P[j+1]-G[j+1])+Math.abs(P[j+2]-G[j+2]);if(df<18)continue;
  const gx=Math.min(GW-1,Math.floor(x/sc/C)),g=gate[inkG[gy*GW+gx]]??1,m=Math.min(1,(df-18)/60)*Math.min(1,(ch-14)/30)*g;if(m<=0)continue;any=1;
  const r=Rl[i],v=128+Math.max(-48,Math.min(48,r*1.6*TK));o[j]=o[j+1]=o[j+2]=v;o[j+3]=m*170;
  /* pits deep enough that the nib skipped them stay bare wall */
  if(rough>0&&r<-12){const a=Math.min(1,(-r-12)/20)*rough*m*.4;q[j]=G[j];q[j+1]=G[j+1];q[j+2]=G[j+2];q[j+3]=a*255}}}
 if(any){cx.putImageData(O,0,0);px.putImageData(Q,0,0);const b=baked.x;b.save();b.setTransform(1,0,0,1,0,0);b.globalAlpha=1;b.imageSmoothingEnabled=true;b.globalCompositeOperation='source-over';b.drawImage(DTX.p,0,0,baked.c.width,baked.c.height);b.globalCompositeOperation='soft-light';b.drawImage(DTX.c,0,0,baked.c.width,baked.c.height);b.restore();DTX.prev=dtxRead(W2,H2).slice()}else DTX.prev=P.slice()}
function dtxTick(){if(down||!baked.c.width||!bg.c.width)return;const k=(cur&&cur.id)+'|'+baked.c.width+'x'+baked.c.height;
 /* a new wall, a loaded or restored one: whatever is on it already has its texture - start counting from here */
 if(k!==DTX.key){DTX.key=k;try{DTX.prev=dtxRead(Math.max(1,baked.c.width>>1),Math.max(1,baked.c.height>>1)).slice()}catch(_){DTX.prev=null}return}
 const now=performance.now();if(DTX.dirty&&now-DTX.upT>2200){DTX.dirty=false;try{dtxBuild();dirty=true}catch(_){}}}
function drawDryTex(){}
setInterval(()=>{try{dtxTick()}catch(_){}},400);
