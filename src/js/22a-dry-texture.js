// The portrait door photo has printed/torn stickers. Their print isn't height.
 // The landscape shot is a different, mostly clean leaf; never map these areas onto it.
const DOOR_PRINT230=[
 [13,775,81,829], [156,612,204,689], [164,729,222,786], [164,811,210,896],
 [581,617,642,655], [577,738,642,824], [724,632,797,706], [724,698,801,873],
 [560,899,598,946]
];
function doorPrintMap230(s){
 if(s?.id!=='reddoor')return null;
 const b=bands[0],im=phFor(s.id);
 if(!b||b.s.id!==s.id||!im||im.width>=im.height)return null;
 const q=photoRect(s.id,im,b.w,b.h);
 return {ox:b.x+q.x,oy:b.y+q.y,sx:im.width/q.w,sy:im.height/q.h}
}
function doorPrint230(map,x,y){
 if(!map)return 0;
 const u=(x-map.ox)*map.sx,v=(y-map.oy)*map.sy;
 if(u<9||u>805||v<608||v>950)return 0;
 let k=0;
 for(const [l,t,r,b] of DOOR_PRINT230){
  const d=Math.min(u-l,r-u,v-t,b-v);
  if(d>0){const a=Math.min(1,d/8);k=Math.max(k,a*a*(3-2*a));if(k>=1)return 1}
 }
 return k
}
/* DRIED PAINT TAKES THE WALL'S TEXTURE: a marker's paint is a thin film, so once it dries the wall's own relief shows through it -
   the pits, scratches and seams of the surface catch the light on the paint too, and on a rough wall the deepest pits stay bare
   (the nib skips them). Built from the bare wall (bg) and what has been painted (baked differs from bg), gated by ink type (paints
   and oil; dyes already stain into the wall). Rebuilt only when you stop - about 2 s after the pen lifts, the way it dries - never
   while writing, so it costs nothing mid-stroke. */
<<<<<<< Updated upstream
const DTXK={reddoor:1.6,sticker:.2,glass:0,tmap:0,shop:0,tube:.15,tunnel:.12,tile:.15,plastic:.5,wplastic:.5,door:1.02,gbox:1.35,rbox:1.05,unit:1.35,van:.5,alley:1.35,stairs:1.2};const DTX={c:document.createElement('canvas'),p:document.createElement('canvas'),key:'',rel:null,bgD:null,relKey:'',upT:0,dirty:false,prev:null};
=======
const DTXK={reddoor:1.6,sticker:.2,glass:0,tmap:0,shop:0,tube:.15,tile:.15,plastic:.5,wplastic:.5,door:1.02,gbox:1.35,rbox:1.05,unit:1.35,alley:1.35,stairs:1.2};const DTX={c:document.createElement('canvas'),p:document.createElement('canvas'),key:'',rel:null,bgD:null,relKey:'',upT:0,dirty:false,prev:null};
>>>>>>> Stashed changes
addEventListener('pointerup',()=>{DTX.upT=performance.now();DTX.dirty=true},true);
/* GROOVES: the wall's own dark lines - the gaps and frame edges, panel joints, the cracks of old peeling paint and scratches - traced from
   the photo. When the paint dries it settles into them, so they read through the tag and it looks painted onto THIS door, not pasted on */
const GRSRC={reddoor:'@@DATAURI:image/jpeg:groove-reddoor.jpg@@',reddoorL:'@@DATAURI:image/jpeg:groove-reddoor-l.jpg@@'},GRI={};
for(const id in GRSRC){const im=new Image();im.onload=()=>{GRI[id]=im;DTX.relKey=''};artSrc743(id,im,GRSRC[id])}
function dtxRelief(w,h){const key=(cur&&cur.id)+'|'+w+'x'+h+'|'+grainV;if(DTX.relKey===key&&DTX.rel)return;
 const t=document.createElement('canvas');t.width=w;t.height=h;const tx=t.getContext('2d',{willReadFrequently:true});tx.drawImage(bg.c,0,0,w,h);const d=tx.getImageData(0,0,w,h).data;DTX.bgD=d;
 const L=new Float32Array(w*h);for(let i=0;i<w*h;i++)L[i]=d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11;
 /* light from the top left: the slope of the wall's brightness reads as its relief; plus a little fine detail */
 const B=new Float32Array(w*h);for(let y=0;y<h;y++){let a=0;for(let x=0;x<w;x++){a+=L[y*w+x];if(x>=7)a-=L[y*w+x-7];B[y*w+x]=a/Math.min(x+1,7)}}
 /* a worked, scarred surface (the red door) also prints its flakes, scratches and grime through the paint */const hpK=(DTXK[cur&&cur.id]??.6)>1.25?.5:.18;
 const R=new Float32Array(w*h);for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x,s=(L[i-w-1]+L[i-w]*.5+L[i-1]*.5)-(L[i+w+1]+L[i+w]*.5+L[i+1]*.5);R[i]=s*.5+(L[i]-B[i])*hpK/* mostly the slope (real bumps); little raw light/dark, or a dark bolt head or rust patch printed through as a dark blot */}
 /* glass panes in a photo wall (the door's wired glass) are smooth: their wire and reflections are not relief */try{const Z=glassZones(),k=w/W;if(Z)for(const z of Z){const x0=Math.max(0,Math.floor(z[0]*k)),x1=Math.min(w,Math.ceil(z[2]*k)),y0=Math.max(0,Math.floor(z[1]*k)),y1=Math.min(h,Math.ceil(z[3]*k));for(let y=y0;y<y1;y++)R.fill(0,y*w+x0,y*w+x1)}}catch(_){}
 DTX.gr=null;{const id=cur&&cur.id,gi=id&&GRI[PHI[id+'L']&&W>H?id+'L':id],im=id&&phFor(id),b=bands&&bands[0];if(gi&&im&&b){const q=photoRect(id,im,b.w,b.h),k=w/W;tx.setTransform(1,0,0,1,0,0);tx.globalCompositeOperation='copy';tx.fillStyle='#000';tx.fillRect(0,0,w,h);tx.globalCompositeOperation='source-over';tx.drawImage(gi,(b.x+q.x)*k,(b.y+q.y)*k,q.w*k,q.h*k);const g=tx.getImageData(0,0,w,h).data,Gr=new Float32Array(w*h);for(let i=0;i<w*h;i++)Gr[i]=g[i*4]/255;DTX.gr=Gr}}
 DTX.gs=null;DTX.plane=null;{const T=geoT();if(T){const k=w/W;tx.setTransform(1,0,0,1,0,0);tx.globalCompositeOperation='copy';tx.fillStyle='rgb(0,128,0)';tx.fillRect(0,0,w,h);tx.globalCompositeOperation='source-over';tx.drawImage(T.G.im,T.ox*k,T.oy*k,T.q.w*k,T.q.h*k);const g=tx.getImageData(0,0,w,h).data,Gs=new Float32Array(w*h);for(let i=0;i<w*h;i++)Gs[i]=g[i*4+1]-128;DTX.gs=Gs;const plane=new Float32Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=Math.floor((x/k-T.ox)*T.sx),v=Math.floor((y/k-T.oy)*T.sy);if(u<0||v<0||u>=T.G.w||v>=T.G.h)continue;const label=T.G.lab[v*T.G.w+u];plane[y*w+x]=v133Plane(label)}DTX.plane=plane}}
 DTX.rel=R;DTX.relKey=key}
function dtxRead(W2,H2,x0=0,y0=0,w=W2,h=H2){const t=DTX.t||(DTX.t=document.createElement('canvas'));if(t.width!==W2||t.height!==H2){t.width=W2;t.height=H2}const tx=DTX.tx||(DTX.tx=t.getContext('2d',{willReadFrequently:true}));tx.setTransform(1,0,0,1,0,0);tx.globalCompositeOperation='copy';if(x0||y0||w!==W2||h!==H2){tx.save();try{tx.beginPath();tx.rect(x0,y0,w,h);tx.clip();tx.drawImage(baked.c,0,0,W2,H2)}finally{tx.restore()}}else tx.drawImage(baked.c,0,0,W2,H2);return tx.getImageData(x0,y0,w,h).data}
/* only the part of the wall written on since the last pass is read back and worked on (the letters' box, and everything below
   it where runs go): reading the whole wall back cost a noticeable stall just as you started the next letter */
addEventListener('pointermove',e=>{if(!down||(cur&&cur.id==='sticker'))return;try{const r=cvRect(),x=e.clientX-r.left,y=e.clientY-r.top,B=DTX.box||(DTX.box={x0:x,y0:y,x1:x});if(x<B.x0)B.x0=x;if(x>B.x1)B.x1=x;if(y<B.y0)B.y0=y}catch(_){}},true);
/* the texture is pressed INTO the wall's paint once, for the paint laid since last time (it used to be redrawn over the whole
   wall every frame, which cost as much as the drawing itself) */
function v133Plane(label){return [0,-5,0,4,-24,-19,2,-29,-12][label]??0}
function dtxBuild(){const W2=Math.max(1,baked.c.width>>1),H2=Math.max(1,baked.c.height>>1);if(!bg.c.width)return;dtxRelief(W2,H2);const V=DTX.prev;
 if(!V||V.length!==W2*H2*4){DTX.prev=dtxRead(W2,H2).slice();DTX.box=null;return}
 const sc=W2/W,B=DTX.box,doorPrint=doorPrintMap230(cur);DTX.box=null;let rx0=1,ry0=1,rx1=W2-1;const ry1=H2-1;if(B){rx0=Math.max(1,Math.floor((B.x0-70)*sc));rx1=Math.min(W2-1,Math.ceil((B.x1+70)*sc));ry0=Math.max(1,Math.floor((B.y0-70)*sc))}
 const rw=rx1-rx0,rh=ry1-ry0;if(rw<2||rh<2)return;const P=dtxRead(W2,H2,rx0,ry0,rw,rh),G=DTX.bgD,Rl=DTX.rel;
 for(const k of ['c','p'])if(DTX[k].width!==rw||DTX[k].height!==rh){DTX[k].width=rw;DTX[k].height=rh}
 const cx=DTX.c.getContext('2d'),px=DTX.p.getContext('2d'),O=cx.createImageData(rw,rh),Q=px.createImageData(rw,rh),o=O.data,q=Q.data;
 const keys=Object.keys(INK),gate=new Float32Array(keys.length+1);for(let i=0;i<keys.length;i++){const k=keys[i],I=INK[k];gate[i+1]=DYEINK[k]?.2:I.chrome||I.etch?.35:1}
 const patch=D=>{for(let y=0;y<rh;y++){const a=((ry0+y)*W2+rx0)*4;V.set(D.subarray(y*rw*4,(y+1)*rw*4),a)}};
 /* how much relief each wall has under paint: glass, perspex and glazed tile are smooth (their print and reflections are not relief) */const TK=DTXK[cur&&cur.id]??.6;if(TK<=0){patch(P);return}const rough=TK>=.9?clamp(((cur&&cur.rough)||0)*4+((cur&&cur.absorb)||0)*1.5):0;let any=0;
 for(let y=0;y<rh;y++){const Y=ry0+y,gy=Math.min(GH_-1,Math.floor(Y/sc/C));for(let x=0;x<rw;x++){const X=rx0+x,i=Y*W2+X,j=i*4,l=(y*rw+x)*4;
  const ch=Math.abs(P[l]-V[j])+Math.abs(P[l+1]-V[j+1])+Math.abs(P[l+2]-V[j+2]);if(ch<14)continue;/* only paint laid since the last pass */
  const df=Math.abs(P[l]-G[j])+Math.abs(P[l+1]-G[j+1])+Math.abs(P[l+2]-G[j+2]);if(df<18)continue;
  const gx=Math.min(GW-1,Math.floor(X/sc/C)),g=gate[inkG[gy*GW+gx]]??1,m=Math.min(1,(df-18)/60)*Math.min(1,(ch-14)/30)*g;if(m<=0)continue;any=1;
  const mi=microSample230(cur,X/sc,Y/sc),micro=mi>=0?v120Field.micro230:null;const kind=keys[inkG[gy*GW+gx]-1],fine=v133Blue(P[l],P[l+1],P[l+2],kind),plane=DTX.plane?DTX.plane[i]:0;const paper=DYEINK[kind]||INK[kind]?.chrome||INK[kind]?.etch?0:doorPrint230(doorPrint,X/sc,Y/sc),r=Rl[i]*(1-.89*paper),vc=TK>1.25?48*TK/1.2:48/* a very worked surface (the red door's peeling paint, panel edges and frames) shows through harder */,gv=DTX.gr?DTX.gr[i]*(1-.93*paper):0,gs=DTX.gs?DTX.gs[i]*1.25*(1-.69*paper):0/* the door's own light and shadow: lit lips, shaded corners, shadows thrown by the frame */,v=Math.max(0,Math.min(255,128+Math.max(-vc,Math.min(vc,r*1.6*TK))*fine-gv*150*fine+gs+plane+(micro?micro.dry[mi]*.56:0)));const ms=micro?Math.max(0,micro.spec[mi]-11)*.12:0;o[l]=v+ms*.43;o[l+1]=v+ms*.82;o[l+2]=v+ms;o[l+3]=m*Math.max(TK>1.25?215:170,gv*255,Math.abs(gs)*3,Math.abs(plane)*5);
  /* pits deep enough that the nib skipped them stay bare wall */
  if(rough>0&&r<-12&&paper<.5){const a=Math.min(1,(-r-12)/20)*rough*m*.4*fine;q[l]=G[j];q[l+1]=G[j+1];q[l+2]=G[j+2];q[l+3]=a*255}}}
 if(any){cx.putImageData(O,0,0);px.putImageData(Q,0,0);const b=baked.x,k=baked.c.width/W2;b.save();b.setTransform(1,0,0,1,0,0);b.globalAlpha=1;b.imageSmoothingEnabled=true;b.globalCompositeOperation='source-over';b.drawImage(DTX.p,rx0*k,ry0*k,rw*k,rh*k);b.globalCompositeOperation='soft-light';b.drawImage(DTX.c,rx0*k,ry0*k,rw*k,rh*k);b.restore();patch(dtxRead(W2,H2,rx0,ry0,rw,rh))}else patch(P)}
function dtxTick(){
 if(cur&&cur.id==='sticker'){DTX.key='';DTX.prev=null;DTX.box=null;DTX.dirty=false;return}
 if(down||!baked.c.width||!bg.c.width)return;const k=(cur&&cur.id)+'|'+baked.c.width+'x'+baked.c.height;
 /* a new wall, a loaded or restored one: whatever is on it already has its texture - start counting from here */
 if(k!==DTX.key){DTX.key=k;DTX.box=null;DTX.dirty=false;try{DTX.prev=dtxRead(Math.max(1,baked.c.width>>1),Math.max(1,baked.c.height>>1)).slice()}catch(_){DTX.prev=null}return}
 const now=performance.now();if(DTX.dirty&&now-DTX.upT>2200){DTX.dirty=false;try{dtxBuild();dirty=true}catch(_){}}}
function drawDryTex(){}
setInterval(()=>{try{dtxTick()}catch(_){}},400);
