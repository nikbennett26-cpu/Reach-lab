/* where runs have ever been laid (one flag per wet-grid cell), so the run clean-up at pen lift can be skipped outright when no
   run touches the letter — which is most letters — instead of doing ~15 redraws of its box every time */
let runCov=null;function runCovMark(x,y){if(!runCov||runCov.length!==GW*GH_)runCov=new Uint8Array(GW*GH_);const cx=(x/C)|0,cy=(y/C)|0;if(cx<0||cy<0||cx>=GW||cy>=GH_)return;runCov[cy*GW+cx]=1;if(cx>0)runCov[cy*GW+cx-1]=1;if(cx<GW-1)runCov[cy*GW+cx+1]=1}
function runCovHit(){if(!runCov||runCov.length!==GW*GH_)return true;const p=R()*3+14,x0=Math.max(0,((stroke.x0-p)/C)|0),x1=Math.min(GW-1,((stroke.x1+p)/C)|0),y0=Math.max(0,((stroke.y0-p)/C)|0),y1=Math.min(GH_-1,((stroke.y1+p*1.6)/C)|0);for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(runCov[y*GW+x])return true;return false}
// the part of a letter's box that has runs in or near it (with room for the widest web), as [x,y,w,h] in device pixels; null when there are none
function runBox646(){const b=sBox();if(!runCov||runCov.length!==GW*GH_)return b;const D=dpr,x0=Math.max(0,Math.floor(b[0]/D/C)-1),y0=Math.max(0,Math.floor(b[1]/D/C)-1),x1=Math.min(GW-1,Math.ceil((b[0]+b[2])/D/C)+1),y1=Math.min(GH_-1,Math.ceil((b[1]+b[3])/D/C)+1);let a=1e9,c=1e9,d=-1,e=-1;
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(runCov[y*GW+x]){if(x<a)a=x;if(x>d)d=x;if(y<c)c=y;if(y>e)e=y}if(d<0)return null;
 const m=34,X=Math.max(b[0],Math.floor((a*C-m)*D)),Y=Math.max(b[1],Math.floor((c*C-m)*D)),w=Math.min(b[0]+b[2],Math.ceil(((d+1)*C+m)*D))-X,h=Math.min(b[1]+b[3],Math.ceil(((e+1)*C+m)*D))-Y;return w>0&&h>0?[X,Y,w,h]:null}
function boxClip646(c,b){c.beginPath();c.rect(b[0],b[1],b[2],b[3]);c.clip()}
function wipeRunsUnder(){if(!RUNL.c.width||!runCovHit())return;const box=runBox646();if(!box)return;const sClip=c=>boxClip646(c,box);const bx=baked.x;if(tmp.c.width!==bg.c.width||tmp.c.height!==bg.c.height){tmp.c.width=bg.c.width;tmp.c.height=bg.c.height}const tx=tmp.x,bb=box,Bx=(c,cv,dy=0,dx=0)=>c.drawImage(cv,bb[0],bb[1],bb[2],bb[3],bb[0]+dx,bb[1]+dy,bb[2],bb[3]);tmp.x.setTransform(1,0,0,1,0,0);tmp.x.clearRect(bb[0],bb[1],bb[2],bb[3]);tx.save();tx.setTransform(1,0,0,1,0,0);sClip(tx);
 /* the letter's solid body only (shrunk a touch from its soft edge), so the bit of run right at the edge stays joined on */
 const e=tcan2(tmp.c.width,tmp.c.height);e.save();e.setTransform(1,0,0,1,0,0);sClip(e);e.globalCompositeOperation='copy';Bx(e,stk.c);e.globalCompositeOperation='source-over';for(let q=0;q<5;q++)Bx(e,stk.c);e.restore();
 const k=2.2*dpr,D=(cv,dy)=>Bx(tx,cv,dy);tx.globalCompositeOperation='copy';D(e.canvas,-k);/* the band at the letter's lower edge is wiped in a ramp, not kept as a hard 2 px strip: a hard strip left a little box of run showing through the edge where every run starts */tx.globalCompositeOperation='source-over';tx.globalAlpha=.36;for(const f of [.06,.3,.55,.8])D(e.canvas,-k*f);tx.globalAlpha=1;tx.globalCompositeOperation='destination-in';D(e.canvas,0);/* only the letter's lower edge is kept back (where runs leave it); its sides are cleared fully, so a run grazing the side of a letter never shows */Bx(tx,RUNL.c);
 const ix=idm.x;ix.save();ix.setTransform(1,0,0,1,0,0);sClip(ix);ix.globalCompositeOperation='destination-out';for(const [ox,oy] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]])Bx(ix,tmp.c,oy,ox);ix.restore();
 tx.globalCompositeOperation='source-in';Bx(tx,bg.c);tx.restore();bx.save();bx.setTransform(1,0,0,1,0,0);sClip(bx);Bx(bx,tmp.c);bx.restore();
 const rl=RUNL.x;rl.save();rl.setTransform(1,0,0,1,0,0);sClip(rl);rl.globalCompositeOperation='destination-out';Bx(rl,stk.c);Bx(rl,stk.c);rl.restore()}
/* colour picked up from wet ink part-way through a letter shows in the marks laid down after that point; the whole-letter passes at
   lift (settling, bevel, rims, blends) use the colour the nib had when the letter started, or they would recolour the start of it too */
function end(){if(!stroke)return;try{if(fluidPen531(pen))fedFluid531(end0);else fed524(end0)}finally{fluidReal531=null;DRY524=0;lineDone577();if(!playOn)_drySeed524=(Math.random()*1e9)|0}}
/* ONE READ, MANY STEPS (646): the finishing steps of a line each read the same few layers back, five to nine times a lift, and every read makes a phone
   stop and wait. While a line is being finished, a layer is read once for its whole neighbourhood and later steps get a copy of that, until something draws on it. */
const quick646={on:false,all:[]};
function quickLayer646(L){const x=L&&L.x;if(!x||Object.prototype.hasOwnProperty.call(x,'getImageData'))return;const q={ctx:x,v:0,seen:-1,x:0,y:0,w:0,h:0,d:null};quick646.all.push(q);const P=CanvasRenderingContext2D.prototype;
 for(const k of ['fill','stroke','fillRect','strokeRect','clearRect','drawImage','putImageData','fillText','strokeText','reset']){const o=P[k];if(o)x[k]=function(){q.v++;return o.apply(this,arguments)}}
 const read=P.getImageData;x.getImageData=function(a,b,w,h,...more){const c=this.canvas;if(!quick646.on||more.length||w*h<400||a<0||b<0||a+w>c.width||b+h>c.height||(a|0)!==a||(b|0)!==b||(w|0)!==w||(h|0)!==h)return read.call(this,a,b,w,h,...more);
  if(!(q.d&&q.seen===q.v&&a>=q.x&&b>=q.y&&a+w<=q.x+q.w&&b+h<=q.y+q.h)){if(w*h<40000)return read.call(this,a,b,w,h);const m=40,X=Math.max(0,a-m),Y=Math.max(0,b-m);q.x=X;q.y=Y;q.w=Math.min(c.width,a+w+m)-X;q.h=Math.min(c.height,b+h+m)-Y;q.d=read.call(this,X,Y,q.w,q.h).data;q.seen=q.v}
  const im=new ImageData(w,h),o=new Uint32Array(im.data.buffer),s=new Uint32Array(q.d.buffer,q.d.byteOffset,q.w*q.h),dx=a-q.x;for(let j=0,at=(b-q.y)*q.w+dx;j<h;j++,at+=q.w)o.set(s.subarray(at,at+w),j*w);return im}}
const QUICKOPS646=['fill','stroke','fillRect','strokeRect','clearRect','drawImage','putImageData','fillText','strokeText','reset','getImageData'];/* taken off again at once, so drawing the next line pays nothing for it */
function quickOver646(){quick646.on=false;for(const q of quick646.all){q.d=null;for(const k of QUICKOPS646)delete q.ctx[k]}quick646.all.length=0}
function end0(){if(!stroke)return;try{for(const L of [stk,baked,idm,bg])quickLayer646(L);quick646.on=true;end0646()}finally{quickOver646()}}
function end0646(){const dA=pen.dirtAmt,dC=pen.dirtCol;if(stroke.dirt0!==undefined){pen.dirtAmt=stroke.dirt0<.05?0:(stroke.dirt0+(dA||0))/2;pen.dirtCol=stroke.dirtCol0}try{endBody()}finally{pen.dirtAmt=dA;pen.dirtCol=dC}}
/* CAPILLARY CORNER WEBBING: where a wet stroke folds back on itself, or two wet lines meet at an acute angle, the liquid doesn't
   keep the sharp notch - surface tension fills it with a concave web whose edge is an arc of constant curvature (the meniscus
   sphere rolled into the corner: a morphological closing of the wet ink). How far it reaches is the capillary fill radius:
   a juiced, thin ink bridges a few millimetres, a thick or starved one hardly at all. Not on thirsty walls or starved nibs. */
function cornerWeb(){
 if(demo||tool!=='draw'||!stroke||!stroke.s||(stroke.n||0)<8||!stroke.ink)return;
 const ink=stroke.ink,s=stroke.s;if(ink.solid||ink.etch||ink.fluid||pen.dauber||s.absorb>.35||pen.tipDry>.2)return;
 if(stroke.gaps&&stroke.gaps.length)return;/* a starved, streaky line keeps its gaps */
 const lvl=Math.max(stroke.lv||0,pen.squeeze?(pen.sat||0):pen.valve?(pen.flow||0):flowNow(null));if(lvl<.7)return;
 const fl=fluidOf(pen.ink),rMm=(.6+1.5*clamp(lvl-.5,0,.9))*clamp(1.25-.45*fl.mu,.45,1.1),rPx=Math.min(9,rMm*MM);if(rPx<2.6)return;
 const pad=Math.ceil(rPx*2+4);let X0=Math.max(0,Math.floor(stroke.x0-pad)),Y0=Math.max(0,Math.floor(stroke.y0-pad)),X1=Math.min(W,Math.ceil(stroke.x1+pad)),Y1=Math.min(H,Math.ceil(stroke.y1+pad));
 const cw=X1-X0,ch=Y1-Y0;if(cw<8||ch<8)return;const sc=Math.min(.5,Math.sqrt(220000/(cw*ch)));const w=Math.max(4,Math.round(cw*sc)),h=Math.max(4,Math.round(ch*sc));if(sc<.2)return;
 const wc=document.createElement('canvas');wc.width=w;wc.height=h;const x=wc.getContext('2d',{willReadFrequently:true});
 x.drawImage(stk.c,X0*dpr,Y0*dpr,cw*dpr,ch*dpr,0,0,w,h);
 /* older letters that are still wet join in: their ink only counts where the wall is still shining wet */
 try{let anyW=false;if(!stroke.cover187?.length&&!stroke.cross186?.spots.length)for(const k in WET)if(WET[k].active&&k!=='etch'&&WET[k].c.width>2)anyW=true;
  if(anyW){const t=document.createElement('canvas');t.width=w;t.height=h;const tx=t.getContext('2d');tx.drawImage(baked.c,X0*dpr,Y0*dpr,cw*dpr,ch*dpr,0,0,w,h);
   const u=document.createElement('canvas');u.width=w;u.height=h;const ux=u.getContext('2d');for(const k in WET)if(WET[k].active&&k!=='etch'&&WET[k].c.width>2)ux.drawImage(WET[k].c,X0*dpr,Y0*dpr,cw*dpr,ch*dpr,0,0,w,h);
   tx.globalCompositeOperation='destination-in';tx.drawImage(u,0,0);x.drawImage(t,0,0)}}catch(_){}
 const im=x.getImageData(0,0,w,h),D=im.data,N=w*h,M=new Uint8Array(N);let nM=0;for(let i=0;i<N;i++)if(D[i*4+3]>110){M[i]=1;nM++}if(nM<20)return;
 const rr=rPx*sc,INF=1e9,dist=(on)=>{/* chamfer 3-4 distance to the nearest 'on' pixel, in pixels */const d=new Float32Array(N);for(let i=0;i<N;i++)d[i]=on[i]?0:INF;
  for(let y=0;y<h;y++)for(let xx=0;xx<w;xx++){const i=y*w+xx;let v=d[i];if(v===0)continue;if(xx>0)v=Math.min(v,d[i-1]+1);if(y>0){v=Math.min(v,d[i-w]+1);if(xx>0)v=Math.min(v,d[i-w-1]+1.3333);if(xx<w-1)v=Math.min(v,d[i-w+1]+1.3333)}d[i]=v}
  for(let y=h-1;y>=0;y--)for(let xx=w-1;xx>=0;xx--){const i=y*w+xx;let v=d[i];if(v===0)continue;if(xx<w-1)v=Math.min(v,d[i+1]+1);if(y<h-1){v=Math.min(v,d[i+w]+1);if(xx<w-1)v=Math.min(v,d[i+w+1]+1.3333);if(xx>0)v=Math.min(v,d[i+w-1]+1.3333)}d[i]=v}
  return d};
 const d1=dist(M),Dl=new Uint8Array(N);for(let i=0;i<N;i++)Dl[i]=d1[i]<=rr?0:1;/* 1 = outside the dilated ink: the erosion measures from here */
 const d2=dist(Dl),Wb=new Uint8Array(N);let nW=0;for(let i=0;i<N;i++)if(!M[i]&&d2[i]>rr){Wb[i]=1;nW++}
 if(nW<4||nW>nM*.4)return;
 const out=x.createImageData(w,h),O=out.data;for(let i=0;i<N;i++)if(Wb[i]){O[i*4]=O[i*4+1]=O[i*4+2]=255;O[i*4+3]=255}x.putImageData(out,0,0);
 const W2=Math.ceil(cw*dpr),H2=Math.ceil(ch*dpr),c2=document.createElement('canvas');c2.width=W2;c2.height=H2;const y2=c2.getContext('2d');
 y2.imageSmoothingEnabled=true;try{y2.filter=`blur(${(.8*dpr).toFixed(2)}px)`}catch(_){}y2.drawImage(wc,0,0,W2,H2);y2.filter='none';
 y2.globalCompositeOperation='source-in';y2.setTransform(dpr,0,0,dpr,-X0*dpr,-Y0*dpr);y2.fillStyle=inkPat(s,curCol(),0);y2.fillRect(X0,Y0,cw,ch);
 const X=stk.x;X.save();X.setTransform(1,0,0,1,0,0);X.drawImage(c2,X0*dpr,Y0*dpr);X.restore();
 stroke.x0=Math.min(stroke.x0,X0);stroke.y0=Math.min(stroke.y0,Y0);stroke.x1=Math.max(stroke.x1,X1);stroke.y1=Math.max(stroke.y1,Y1);dirty=true}
/* NIB ENDS (reference tags ERASE THE CITY, RETRI, PRK): where the nib lands and where it lifts it rests for a moment and
   lets out a little more ink, so a paint or ink stroke has slightly fuller, rounder ends than its middle. A juicier pen and a
   pause before lifting make a bigger end. Chisels end square; metal tips and sticks don't pool. */
function nibEnds(){const S=stroke;if(!S||demo||tool!=='draw'||!S.p0||!last)return;const ik=INK[pen.ink];if(pen.metal||ik.solid||ik.etch||ik.chrome||pen.multi||pen.tip==='chisel'||pen.w<2||(pen.life??1)<.15)return;
 const body=nibBody515();if(body&&nibDry515(pen)>.08)return;/* a starved felt has no spare ink for a dark dot at each end */const r=R()*(body?1-leanNow*.32:1),Lx=last.x-S.p0.x,Ly=last.y-S.p0.y;if(Math.hypot(Lx,Ly)<r*3)return;const s=S.s||surfAt(last.x,last.y);
 const load=pen.squeeze?clamp(((pen.sat??0)-.55)/.6):pen.valve?clamp((pen.flow??1)-.45):.45,dw=clamp((performance.now()-(lastMove||0))/600);
 /* unmixed squeezer ink is thin all the way through: no fat dark ends */if((pen.squeeze&&pen.tip==='round'&&!pen.metal&&pen.ink!=='fluid'&&pen.brand!=='REF')||(feltMk(pen)&&unmixK(pen)>.1))return;/* squeezers (and under-shaken felt markers): the round foam tip already ends round; an extra blob only left a visible contact circle */try{blob(S.p0.x,S.p0.y,r*(.82+.05*load),s);blob(last.x,last.y,r*(.98+.05*load+.06*dw)*(pen.squeeze?.8:1)/* the lift-off end only a touch fuller than the line: up to 1.33x read as a fat bulb */,s)}catch(_){}}
