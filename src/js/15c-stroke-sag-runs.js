/* SAGGING CURTAIN: a heavy wet film doesn't just throw out drips — the whole lower edge of the stroke slides down the
   wall. The bottom edge stretches into a scalloped curtain: deep tongues where the paint was heaviest, shallow webbing
   between them, so the bars themselves morph downward and fuse with their runs (reference: heavy squeezer tags) */
/* drip density from squeeze: rises smoothly; from 120% the gaps close in, and by 150% they are about a fifth as wide */function dkBase(L){return clamp(Math.pow(L,2.2),.15,3.2)}function dkOf(L){const t=clamp((L-1.2)/.3);return dkBase(L)*(1+15*Math.pow(t,1.5))}
/* V56: local wet excess, deposited by pressure, dwell and repeated contact, controls run volume. */
function contactRunFactor(x,y,r){if(!fh||!fw)return 1;const cx=Math.floor(x/C),cy=Math.floor(y/C),rad=Math.min(3,Math.max(1,Math.ceil(r*.65/C)));let sum=0,weight=0,peak=0;for(let dy=-rad;dy<=rad;dy++)for(let dx=-rad;dx<=rad;dx++){const gx=cx+dx,gy=cy+dy;if(gx<0||gy<0||gx>=GW||gy>=GH_||dx*dx+dy*dy>rad*rad)continue;const j=gy*GW+gx;if(fw[j]<.08||fh[j]<=0)continue;const a=clamp((fh[j]-FPIN)/Math.max(.01,FPIN),0,5)*fw[j],w=1/(1+dx*dx+dy*dy);sum+=a*w;weight+=w;peak=Math.max(peak,a)}const load=weight?sum/weight:0;return clamp(.23+.38*load+.15*peak,.23,2.05)}
function fullDrips(ink,s){/* V68: eligible dry-surface liquid strokes use the actual deposited film, not an estimated duplicate reservoir. */if(fh&&flowable()&&localFilmEligible(s,pen.ink))return;if(demo||!upright||!flowable()||pen.dauber||s.absorb>.6||!stroke)return;if(s.wet&&!demo&&!ink.solid&&!ink.fluid&&!ink.etch)return;/* on a wet wall the ink's excess drains with the water film: wetWash releases it */
 const rh=rhFor(pen.ink),st=rheoAt(rh,0,s.wet),L=stroke.lv||0,r=R(),wMm=2*r/MM,G=gDir(),gEff=gEffOf(G.m);
 /* film the nib laid: the pinned thickness at a normal (100%) load, thickening steeply once the felt is saturated (flow through a
    soaked nib climbs much faster than the load does); pressing harder pushes more out */
 const hPin=FPIN*HK,_vAvg=(stroke.len||0)/Math.max(60,performance.now()-downT),_spF=clamp(Math.pow(.8/Math.max(.15,_vAvg),.6),.55,1.6),hMm0=hPin*(L<=1?L:1+3*(L-1))*(.75+.5*clamp(stroke.pmax||pressNow)),hMm=hMm0>hPin?hPin+(hMm0-hPin)*_spF:hMm0,/* REACHLAB-FIX A: a slow letter carries more of the over-squeeze, a whipped one less */hStay=Math.max(hPin,st.ty/(rh.rho*9.81)*1000);
 if(hMm<=hStay){passDrips(rh,st,r,G,L);return}
 /* the number of runs follows how much squeeze the pen had and how much ink went on this letter: a lean letter on a light squeeze hangs few, a flooded one a close curtain */const LOAD=pen.squeeze?Math.max(stroke.lv||0,pen.sat||0):1,DK=pen.squeeze&&!s.wet?dkOf(LOAD):1,DKb=pen.squeeze&&!s.wet?dkBase(LOAD):1,DKg=1/Math.sqrt(DK),DKv=Math.sqrt(DKb),lam=fingerGap(rh,hMm),gap=lam*MM*DKg,ex=hMm-hStay,wait=drainMs(rh,st,wMm,hMm),_dryFirst=wait>rh.tev*1000*1.5,P=stroke.pts||[],gm=Math.hypot(G.x,G.y)||1,gx0=G.x/gm,gy0=G.y/gm;
 if(_dryFirst)return;/* the film skins over before it can drain to the edge: it sags in place, no runs */let t=gap*.5,n=0,vPool=0,vBestX=0,vBestY=-1e9,hasV=0;const candidates=[];
 const go=(x,y,V,ix,_cluster=false)=>{if(pen.squeeze&&!s.wet&&stroke.sqz&&stroke.sqz.length&&ix!=null){/* pen or finger: each drip follows the Squeeze % where that part of the line was drawn, not the strongest squeeze of the whole line */const ls=stroke.sqz[Math.max(0,Math.min(ix,stroke.sqz.length-1))],dm=dripMeter();if(dm&&(dm.s1==null||ls<dm.s1))return;const kl=dkOf(ls)/DK;if(kl<1){if(Math.random()>kl)return;V*=Math.sqrt(Math.min(1,dkBase(ls)/DKb))}}V=Math.min(40,V*DKv*(s.wet?(THICK()?.15+1.7*Math.pow(Math.random(),2.6):1):contactRunFactor(x,y,r)))/* paint: mostly short runs, a few long ones (reference clips) */;/* a bigger bead splits as it goes */const e=tipEdge(x,y,x,y,0);/* a finger already hanging within a wavelength drains this strip too: its paint joins that run instead of starting a new one */for(let _di=drips.length-1,_sc=0;_di>=0&&_sc<96;_di--,_sc++){const d=drips[_di];if(d.soft||d.wash||d.et||d.done)continue;const sx=d.sx??d.x,sy=d.y0s??d.y;if(Math.abs(sx-e[0])<gap*(s.wet?.9:(_cluster?.48:.9))&&Math.abs(sy-e[1])<r*2.5){/* REACHLAB: scan only the ~96 most recent runs - the only ones near this letter - not every run on the wall, so spawning stays cheap on a full tag */d.vol+=V/VK;if(d.v0!==undefined)d.v0+=V/VK;return}}const geo=beadGeo(rh,V,.3,s);if(slideSpeed(rh,st,V,geo,gEff,s)<=0)return;
  /* later drip waves should follow the order the tag was written in: an early letter can still hang a heavy run,
     but it should not usually wake up after fresher later letters. So we keep some jitter, yet bias the delay by the
     stroke-progress index rather than leaving every point fully random. */
  const _pk=ix==null?.5:progOf(ix),_muK=(.75+.35*clamp(fluidOf(pen.ink).mu,.4,2.2)),_wave=Math.min(1800,240+NP*8),_ord=wait+(_pk*_wave+70+Math.random()*(120+120*(1-_pk)))*_muK;
  drip(e[0],e[1],V/VK,{ty:pen.ink,col:curCol(),r:.6,lenK:runLenK(LOAD),delay:Math.max(wait,_ord),src:1,w:r,st0:stroke.dryT0||performance.now(),pk:_pk});if(!dripTook)return;n++;
  /* that strip's excess has gone into this run: the flow model doesn't release it a second time */
  if(fh){const cx=Math.floor(e[0]/C),cy=Math.floor(e[1]/C),hf=Math.round(lam*MM/C/2);for(let oy=-2;oy<=1;oy++)for(let ox=-hf;ox<=hf;ox++){const x2=cx+ox,y2=cy+oy;if(x2>=0&&y2>=0&&x2<GW&&y2<GH_){const j=y2*GW+x2;if(fh[j]>FPIN)fh[j]=FPIN}}}};
 /* WHERE A DRIP FORMS: paint in a stroke is a channel. On a tilted or steep stretch it drains along the stroke to the lowest point of its basin
    (the bottom of a U, the foot of a stem, the belly of a curl, the end of a descending tail) and hangs there; only a near-flat underside
    sheds its own row of drips at the Rayleigh-Taylor spacing. So drips gather at the bottoms, not along the sloping sides. */
 const NP=P.length>>1,pj=k=>P[2*k]*gx0+P[2*k+1]*gy0,progOf=k=>NP>1?clamp(k/(NP-1)):0.5,hy=Math.max(6,r*1.1),ext=[];
 {let dir=0,eK=0;for(let k=1;k<NP;k++){const v=pj(k),e=pj(eK);if(dir>=0&&v>e){eK=k;dir=1;continue}if(dir<=0&&v<e){eK=k;dir=-1;continue}if(dir>=0&&e-v>hy){ext.push([eK,1]);dir=-1;eK=k}else if(dir<=0&&v-e>hy){ext.push([eK,-1]);dir=1;eK=k}}ext.push([eK,dir>=0?1:-1])}
 const bnd=[0];for(const[k,d]of ext)if(d<0&&k>0&&k<NP-1)bnd.push(k);bnd.push(NP-1);
 const bottomOf=(k0,k1)=>{let b=k0;for(let k=k0;k<=k1;k++)if(pj(k)>pj(b))b=k;return b};
 const nMax=Math.min(12,Math.max(1,Math.round(.8*Math.max(1,DK/1.5))));/* REACHLAB: reference tags show a handful of runs, not a 220-run curtain - ceiling dropped to 30/letter, still scaling with squeeze *//* past 120% squeeze the curtain gets more runs */for(let i=2;i<P.length&&n<nMax;i+=2){const ax=P[i-2],ay=P[i-1],dx=P[i]-ax,dy=P[i+1]-ay,sl=Math.hypot(dx,dy)||1,horiz=Math.abs(dx*gy0-dy*gx0)/sl;
  if(horiz<.8){t=Math.max(0,t-sl);continue}
  for(;t<=sl;t+=gap*(THICK()?.45+1.1*Math.random():1)/* paint runs come off at uneven spacing */){const k=t/sl;candidates.push([ax+dx*k,ay+dy*k,ex*wMm*lam*horiz,i>>1,0])}t-=sl}
 for(let b=0;b+1<bnd.length&&n<nMax;b++){const k0=bnd[b],k1=bnd[b+1];if(k1<=k0)continue;let pool=0;
  for(let k=k0+1;k<=k1;k++){const dx=P[2*k]-P[2*k-2],dy=P[2*k+1]-P[2*k-1],sl=Math.hypot(dx,dy)||1,hz=Math.abs(dx*gy0-dy*gx0)/sl;if(hz<.8)pool+=sl*(1-hz)}
  if(pool<=0)continue;const bk=bottomOf(k0,k1);candidates.push([P[2*bk],P[2*bk+1],ex*wMm*(Math.min(pool,260)/MM),bk,1])}
 /* V51: rank local loaded basins first; ordinary horizontal sections only compete when their film is substantial. */
 for(const a of candidates){const cx=Math.floor(a[0]/C),cy=Math.floor(a[1]/C),j=cy*GW+cx,ok=cx>=0&&cy>=0&&cx<GW&&cy<GH_;const load=ok&&fh?clamp(fh[j]/Math.max(.01,FPIN),0,5):0,wet=ok&&fw?fw[j]:0,layers=ok&&lyG?lyG[j]:0;a[6]=!s.wet&&wet>.55&&load>2.2&&a[2]>.22*VK;a[5]=Math.log1p(Math.max(0,a[2]))*(.65+.35*wet)+.42*load+.35*Math.max(0,layers-1)+.85*a[4]+(a[3]>=NP-3?.4:0);}
 candidates.sort((a,b)=>b[5]-a[5]);const chosen=[],spacing=Math.max(r*.85,gap*1.35);for(const a of candidates){if(n>=nMax)break;const near=chosen.filter(b=>Math.hypot(a[0]-b[0],a[1]-b[1])<spacing*2.2),cluster=!!a[6]&&near.some(b=>b[6])&&near.length<3,sep=cluster?Math.max(C*.9,r*.30,gap*.58):spacing;if(chosen.some(b=>Math.hypot(a[0]-b[0],a[1]-b[1])<sep))continue;if(chosen.length&&a[5]<candidates[0][5]*.48)continue;const before=n;go(a[0],a[1],a[2],a[3],cluster);if(n>before)chosen.push(a);}passDrips(rh,st,r,G,L)}
/* PASSES: every pass of ink laid over the same place hangs one more run. The count of layers under the stroke (lyG, set in flowDeposit) is the
   number of extra drips: one pass one run, two passes two, and so on. They hang from the lowest points of the stroke, spaced apart. */
function passDrips(rh,st,r,G,L){if(!lyG||!stroke||!stroke.pts)return;const P=stroke.pts,NP=P.length>>1;if(NP<2)return;let passes=0;
 for(let k=0;k<NP;k++){const cx=Math.floor(P[2*k]/C),cy=Math.floor(P[2*k+1]/C);if(cx>=0&&cy>=0&&cx<GW&&cy<GH_)passes=Math.max(passes,lyG[cy*GW+cx]||0)}
 passes=Math.min(Math.max(0,passes-1),3);if(passes<1)return;
 const gm=Math.hypot(G.x,G.y)||1,gx0=G.x/gm,gy0=G.y/gm,pj=k=>P[2*k]*gx0+P[2*k+1]*gy0,idx=[];for(let k=0;k<NP;k++)idx.push(k);idx.sort((a,b)=>pj(b)-pj(a));
 const sp=Math.max(r*2.6,6*MM),used=[],LOAD=pen.squeeze?Math.max(stroke.lv||0,pen.sat||0):1,V=clamp(4+5*LOAD,3,16);
 for(const k of idx){if(used.length>=passes)break;const x=P[2*k],y=P[2*k+1],cx=Math.floor(x/C),cy=Math.floor(y/C);if(cx<0||cy<0||cx>=GW||cy>=GH_||lyG[cy*GW+cx]<2)continue;if(used.some(u=>Math.hypot(u[0]-x,u[1]-y)<sp))continue;used.push([x,y]);/* a run already hanging from an earlier pass here counts towards the total */if(drips.some(d=>!d.done&&!d.soft&&!d.wash&&!d.et&&Math.abs((d.sx??d.x)-x)<sp&&Math.abs((d.y0s??d.y)-y)<sp*1.5))continue;
  const e=tipEdge(x,y,x,y,0),_pk=NP>1?clamp(k/(NP-1)):0.5,_wave=Math.min(1400,220+NP*6);drip(e[0],e[1],V*(stroke.s.wet?(.8+Math.random()*.4):contactRunFactor(x,y,r))/VK,{ty:pen.ink,col:curCol(),r:.6,lenK:runLenK(LOAD),delay:420+_pk*_wave+Math.random()*(220+140*(1-_pk)),src:1,w:r,st0:stroke.dryT0||performance.now(),pk:_pk})}}
/* TOOTH & EDGE: a real line is never a clean vector shape. Paint can't fill every pit of the wall, so its edge breaks up where the grain is
   coarse, and it wicks out a little into hollows. Rough walls let more of the wall show through the ink; smooth walls barely change. The
   edge is the part that changes most, so the outline loses its even, computer-drawn look. */
function toothEdge(){const ink=stroke&&stroke.ink,s=stroke&&stroke.s;if(s&&s.id==='sticker')return;if(demo||!stroke||!ink||!s||ink.chrome||ink.etch||ink.solid||pen.multi||pen.fb2||pen.dauber)return;
 const P=dpr,pad=4,X=Math.max(0,Math.floor((stroke.x0-pad)*P)),Y=Math.max(0,Math.floor((stroke.y0-pad)*P)),w=Math.min(stk.c.width-X,Math.ceil((stroke.x1-stroke.x0+2*pad)*P)),h=Math.min(stk.c.height-Y,Math.ceil((stroke.y1-stroke.y0+2*pad)*P));if(w<4||h<4||w*h>6e6)return;
 let S,B;try{/* the line and its softened copy are read back together: every read-back makes a phone stop and wait */const c=document.createElement('canvas');c.width=w;c.height=h*2+8;const x=c.getContext('2d');x.drawImage(stk.c,X,Y,w,h,0,0,w,h);x.save();x.beginPath();x.rect(0,h+8,w,h);x.clip();try{x.filter=`blur(${(1.1*P).toFixed(2)}px)`}catch(_){}x.drawImage(stk.c,X,Y,w,h,0,h+8,w,h);x.restore();const all=x.getImageData(0,0,w,h*2+8).data,z=(h+8)*w*4;S=new ImageData(all.slice(0,w*h*4),w,h);B=all.subarray(z,z+w*h*4);freeC(c)}catch(_){return}
 const d=S.data,rg=clamp(s.rough||0),liq=clamp(inkTr().edge*(pen.squeeze?.7+.3*clamp(pen.sat??1):.8+.2*clamp(flowNow(null))))/* edge: one ink system */,lk=1-liq*(1-rg)/* a wet paint film levels out and meets a smooth wall with a clean, rounded meniscus (squeezer reels): on glass and plastic it keeps none of the felt-marker tooth; on a rough wall the wall still breaks it up */,tooth=(.05+.22*rg)*lk,wick=(.35+.5*rg)*lk,col=hex(curCol()),g=Math.max(1,Math.round(P)),g2=Math.max(3,Math.round(3.2*P));
 /* V67: real substrate microcontrast, not synthetic scratches. Reuse the cached plain-wall pixels and the existing bounded tooth pass. */
 /* V113: material-specific transfer and limited edge absorption; no change to fluid solver. */
 const mat=s.wet?null:(s.glassZone?{texture:0,wick:0,edge:.48}:({glass:{texture:0,wick:0,edge:.48},shop:{texture:0,wick:0,edge:.48},wplastic:{texture:.03,wick:.16,edge:.72},plastic:{texture:.06,wick:.14,edge:.78},door:{texture:.12,wick:.24,edge:.9},gbox:{texture:.21,wick:.36,edge:1.02},rbox:{texture:.22,wick:.38,edge:1.02},unit:{texture:.19,wick:.33,edge:1.02},van:{texture:.04,wick:.14,edge:.76},tunnel:{texture:.02,wick:.12,edge:.68},alley:{texture:.2,wick:.55,edge:1.05},reddoor:{texture:.26,wick:.42,edge:1.02},sticker:{texture:.03,wick:.34,edge:.64},tmap:{texture:.018,wick:.06,edge:.62},tube:{texture:.035,wick:.1,edge:.68},tile:{texture:.09,wick:.24,edge:.88},stairs:{texture:.2,wick:.6,edge:1.08}}[s.id]||null)),texK=s.wet?0:(mat?mat.texture:Math.min(.19,rg*.48)),texStep=Math.max(1,Math.round(P*2));let tex=null;
 if(texK>0&&w*h<=1500000&&X+w<=bg.c.width&&Y+h<=bg.c.height)try{tex=bgPix(X,Y,w,h)}catch(_){}
 const printMap=DYEINK[pen.ink]?null:doorPrintMap230(s);
 const txLum=k=>tex[k]*.299+tex[k+1]*.587+tex[k+2]*.114;
 const hs=(i,j)=>{let n=(i*374761393+j*668265263)>>>0;n=Math.imul(n^(n>>>13),1274126177)>>>0;return((n^(n>>>16))>>>0)/4294967296};
 let vx=NaN,vy=NaN,va=0,vb=0,vc=0,vd=0;const dye646=!!DYEINK[pen.ink];/* neighbours share the same four corners */
 const vn=(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),fx=sm(x-xi),fy=sm(y-yi);if(xi!==vx||yi!==vy){vx=xi;vy=yi;va=hs(xi+9001,yi);vb=hs(xi+9002,yi);vc=hs(xi+9001,yi+1);vd=hs(xi+9002,yi+1)}const a=va,b=vb,c=vc,e=vd;return a+(b-a)*fx+(c-a)*fy+(a-b-c+e)*fx*fy};
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=(j*w+i)*4,a=d[k+3],b=B[k+3]/255;if(a<=0&&b<.05)continue;
  const gx=X+i,gy=Y+j,nz=.55*hs(gx/g|0,gy/g|0)+.45*vn(gx/g2,gy/g2),e=Math.max(0,Math.min(1,(1-b)/.6));
  if(a>0){let surfaceLoss=0;if(tex&&i>=texStep&&i<w-texStep&&j>=texStep&&j<h-texStep){const q=txLum(k),avg=(txLum(k-4*texStep)+txLum(k+4*texStep)+txLum(k-4*w*texStep)+txLum(k+4*w*texStep))*.25,contrast=clamp((Math.abs(q-avg)-5)/55);surfaceLoss=texK*contrast*(.65+.35*e)*(dye646?1:.8)*(printMap?1-.94*doorPrint230(printMap,gx/P,gy/P):1)}const loss=Math.min(.85,(tooth+.6*e*lk)*nz*1.6*(mat?mat.edge:1)+surfaceLoss);d[k+3]=Math.round(a*(1-loss))}
  else if(nz>.6){const absorption=mat?(dye646?mat.wick:mat.wick*.48):1;const f=Math.min(.7,b*1.5*(nz-.6)/.4*wick*absorption);if(f>.04){d[k]=col[0];d[k+1]=col[1];d[k+2]=col[2];d[k+3]=Math.round(255*f)}}}
 stk.x.putImageData(S,X,Y)}
/* OVERLAP: paint that isn't fully opaque lets the layer underneath count — where a new stroke crosses paint already
   on the wall the two films stack, so the crossing comes out a little darker (more so the more see-through the paint) */
/* GLOW FIX: where a new dye line crosses an older one, the older line's rim / bevel / shadow shading and the new line's own edge shading
   must not show on top of each other (that read as a glowing seam). The ink itself still stacks and darkens as before.
   Returns a device-pixel mask of the new stroke over existing ink, grown a little to catch the old line's edge. */
function overlapMask(){const ink=INK[pen.ink];if(demo||!stroke||!DYEINK[pen.ink]||!ink||ink.future||ink.chrome||ink.solid||ink.etch||pen.multi)return null;
 const b=sBox(),X=b[0],Y=b[1],W=Math.min(b[2],idm.c.width-X),H=Math.min(b[3],idm.c.height-Y);if(W<4||H<4)return null;
 const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),g=Math.max(2,Math.round(2.2*dpr));
 for(const [ox,oy] of [[0,0],[g,0],[-g,0],[0,g],[0,-g],[g,g],[-g,-g],[g,-g],[-g,g]])x.drawImage(idm.c,X,Y,W,H,ox,oy,W,H);
 x.globalCompositeOperation='destination-in';x.drawImage(stk.c,X,Y,W,H,0,0,W,H);
 /* nothing under the new line? then there is nothing to do */let d,step132=16;
<<<<<<< Updated upstream
 if(W*H>4096){/* a quarter-size look is enough to tell */
=======
 if(stroke.s.id==='sticker'&&W*H>4096){
>>>>>>> Stashed changes
  const small=document.createElement('canvas'),w=Math.ceil(W/4),h=Math.ceil(H/4);
  small.width=w;small.height=h;const g=small.getContext('2d',{willReadFrequently:true});
  g.drawImage(c,0,0,w,h);d=g.getImageData(0,0,w,h).data;step132=4;freeC(small)
 }else d=x.getImageData(0,0,W,H).data;
 let any=0;for(let i=3;i<d.length;i+=step132)if(d[i]>20){any=1;break}
 if(!any){freeC(c);return null}return {cl:c,X,Y,W,H}}
/* the last overlap spot: layers that land on it within a few seconds get that part cut out */
const mergeSpot={c:null,x:0,y:0,t:0,set(c,x,y){if(this.c)freeC(this.c);this.c=c;this.x=x;this.y=y;this.t=performance.now()},clear(){if(this.c)freeC(this.c);this.c=null}};
let WID=null;function widC(){if(!WID||WID.c.width!==idm.c.width||WID.c.height!==idm.c.height){const c=document.createElement('canvas');c.width=idm.c.width;c.height=idm.c.height;WID={c,x:c.getContext('2d'),t:0}}if(performance.now()-WID.t>12000&&WID.t){WID.x.clearRect(0,0,WID.c.width,WID.c.height);WID.t=0}return WID}
function mergeErase(L){if(!mergeSpot.c||performance.now()-mergeSpot.t>5000||!L||(DYEINK[pen.ink]&&!L.rim)/* only the rim is cut at a dye crossing: the deeper dried tone stays on both letters, so a line drawn over another dries the same colour */||L.stain||!L.c||!L.c.getContext||L.__me===mergeSpot.t)return;L.__me=mergeSpot.t;const lx=L.c.getContext('2d');lx.save();lx.globalCompositeOperation='destination-out';lx.globalAlpha=L.rim?1:(mergeSpot.a??1);/* the drying rim (coffee ring) forms only at a film's edge: inside a crossing the two films merge, so no rim glows there at all */lx.drawImage(mergeSpot.c,mergeSpot.x-L.x,mergeSpot.y-L.y);lx.restore()}
{const _bp=bleedL.push.bind(bleedL);bleedL.push=function(...a){for(const L of a)mergeErase(L);return _bp(...a)}}
function overlapDark(){const ink=INK[pen.ink];if(pen.dryCol||demo||!stroke||!DYEINK[pen.ink]||ink.chrome||ink.solid||ink.etch||ink.comp==='multiply')return null;const op=inkAlpha(ink,stroke.s),k=Math.max(.06,Math.min(.22,(1-op)*1.4+(ink===INK.stain?.025:0)));/* one pass over another: a little deeper, not near black (bench: crossings read almost black after a single pass) *//* see-through inks read darker where they double up; an opaque paint going over itself just blends in — no line shows */
 const P=dpr,x0=Math.max(0,Math.floor(stroke.x0)),y0=Math.max(0,Math.floor(stroke.y0)),x1=Math.min(W-1,Math.ceil(stroke.x1)),y1=Math.min(H-1,Math.ceil(stroke.y1));if(x1<=x0||y1<=y0)return null;
 const mw=Math.ceil((x1-x0)/2)+1,mh=Math.ceil((y1-y0)/2)+1,m=document.createElement('canvas');m.width=mw;m.height=mh;const mx=m.getContext('2d'),im=mx.createImageData(mw,mh);let any=0;
 for(let j=0;j<mh;j++)for(let i=0;i<mw;i++)if(lmAt(x0+i*2,y0+j*2)){im.data[(j*mw+i)*4+3]=255;any=1}if(!any){freeC(m);return null}mx.putImageData(im,0,0);
 const X=Math.floor(x0*P),Y=Math.floor(y0*P),w=Math.min(stk.c.width-X,Math.ceil((x1-x0)*P)+2),h=Math.min(stk.c.height-Y,Math.ceil((y1-y0)*P)+2),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
 x.drawImage(stk.c,X,Y,w,h,0,0,w,h);x.globalCompositeOperation='source-in';x.fillStyle=mixHex(curCol(),'#000000',.22);/* more dye = the same hue, deeper: darkened only a little toward black */x.fillRect(0,0,w,h);x.globalCompositeOperation='destination-in';x.imageSmoothingEnabled=true;
 /* crossing ink that's still wet: the double-up darkening feathers out into the wet line instead of showing as a hard-edged box */
 let wetX=false;if(wgOn){const gx0=Math.max(0,Math.floor(x0/C)),gx1=Math.min(GW-1,Math.floor(x1/C)),gy0=Math.max(0,Math.floor(y0/C)),gy1=Math.min(GH_-1,Math.floor(y1/C));for(let gy=gy0;gy<=gy1&&!wetX;gy++)for(let gx=gx0;gx<=gx1;gx++)if(wg[gy*GW+gx]>.05){wetX=true;break}}
 try{x.filter=`blur(${((wetX?4.2:2.6)*P).toFixed(1)}px)`}catch(_){}x.drawImage(m,0,0,mw,mh,0,0,mw*2*P,mh*2*P);x.filter='none';freeC(m);
 return {c,x:X,y:Y,t0:performance.now()+60,dur:500,a:wetX?k*.65:k}}
/* FADEBOMB two-tone: the metallic flake stays in the stroke as sparkly grain, the coloured dye wicks out to the edge
   as a thin outline (and shows most where the film is thinnest) */
/* gold fade-combos removed as an option — gold kept rendering wrong (washed pale/silvery) across too many
   code paths to make good on, so it's off the table rather than left half-working */
const FB2={'#121418':['#c4c8cc','Silver/Black'],'#b0141f':['#c4c8cc','Silver/Red'],'#2a48c0':['#c4c8cc','Silver/Blue']};
function fadeLook(){const F=pen.fb2&&FB2[curCol()];if(!F||demo||!stroke)return;const P=dpr,pad=4,X=Math.max(0,Math.floor((stroke.x0-pad)*P)),Y=Math.max(0,Math.floor((stroke.y0-pad)*P)),w=Math.min(stk.c.width-X,Math.ceil((stroke.x1-stroke.x0+2*pad)*P)),h=Math.min(stk.c.height-Y,Math.ceil((stroke.y1-stroke.y0+2*pad)*P));if(w<3||h<3)return;
 let S,B;try{S=stk.x.getImageData(X,Y,w,h);const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');try{x.filter=`blur(${1.5*P}px)`}catch(_){}x.drawImage(stk.c,X,Y,w,h,0,0,w,h);B=x.getImageData(0,0,w,h).data;freeC(c)}catch(_){return}
 const d=S.data,m=hex(F[0]),dy=hex(curCol()),g=Math.max(1,Math.round(.9*P)),hs=(i,j)=>{let n=(i*374761393+j*668265263)>>>0;n=Math.imul(n^(n>>>13),1274126177)>>>0;return((n^(n>>>16))>>>0)/4294967296};
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=(j*w+i)*4,a=d[k+3],b=B[k+3]/255;
  if(a>20){const e=Math.max(0,Math.min(1,(.92-b)/.38)),r1=hs((X+i)/g|0,(Y+j)/g|0),r2=hs(X+i,Y+j),mf=.74-e*.62;
   if(r1<mf){const sh=.78+.42*r2;d[k]=Math.min(255,m[0]*sh);d[k+1]=Math.min(255,m[1]*sh);d[k+2]=Math.min(255,m[2]*sh)}else{const sh=.75+.4*r2;d[k]=dy[0]*sh;d[k+1]=dy[1]*sh;d[k+2]=dy[2]*sh}}
  else if(b>.05){d[k]=dy[0];d[k+1]=dy[1];d[k+2]=dy[2];d[k+3]=Math.round(255*Math.min(.95,b*2.6))}}
 stk.x.putImageData(S,X,Y)}
function repelSkips(){const q=stroke&&stroke.rp;if(!q||!q.length)return;const x=stk.x;x.save();x.globalCompositeOperation='destination-out';
 for(const p of q){const n=1+Math.round(p.r*5);for(let i=0;i<n;i++){if(Math.random()>p.r*.85)continue;const a=Math.random()*TAU,d=Math.random()*p.rr*.85;x.globalAlpha=.75+Math.random()*.25;x.beginPath();x.arc(p.x+Math.cos(a)*d,p.y+Math.sin(a)*d,p.rr*(.1+Math.random()*.24),0,TAU);x.fill()}}x.restore();
 if(!saidRepel++)toast('It won’t take over that. The ink is beading off the layer underneath')}
let saidRepel=0;
/* RUNS GO UNDER LETTERS: a run that crossed bare wall where a new letter now sits is wiped back to wall first, fully —
   even under a see-through dye — and forgotten from the ink map, so it never shows or bleeds up through the letter.
   Older letters underneath are left alone. */
let _e2=null;function tcan2(w,h){if(!_e2)_e2=document.createElement('canvas').getContext('2d');if(_e2.canvas.width!==w||_e2.canvas.height!==h){_e2.canvas.width=w;_e2.canvas.height=h}_e2.setTransform(1,0,0,1,0,0);_e2.globalCompositeOperation='source-over';_e2.globalAlpha=1;_e2.filter='none';_e2.clearRect(0,0,w,h);/* a scratch canvas is always handed out empty: leftover pixels from an earlier stroke (even a wiped one) could be stamped back onto the wall */return _e2}
/* CLEAN GLASS: a thin dye has nothing to soak into — the film pulls back (dewets) into patches and beads, leaving small
   bare holes, most where the nib was running dry */
/* DEWETTING: on slick, low-energy surfaces (plastic, greasy steel, glass, glaze) a thin film can't stay spread — surface
   tension pulls it back into islands, so the line breaks into a patchy, beaded film. Water-based paint (high surface
   tension) does it most, even at full flow; thin alcohol dyes when the nib is starved; heavy paint barely */
const SLICK={plastic:1,wplastic:1,glass:.6,door:.85,gbox:.95,unit:.85,van:1,tunnel:.95,rbox:.95,tube:1,shop:.6,tmap:.7,alley:.85}/* how slick each wall is: sets the strength of a drying dye's dark edge rim. Weathered paint like the fire door; powder coat like the green box; the carriage's coated panel like plastic; shop glass like glass */;
/* COFFEE RING: as a dye film dries, it evaporates fastest at the edge and the dye is carried there — a darker rim
   forms round the line on non-absorbent walls, fading in as it dries */
/* ===== BREW TEXTURES: what particular ingredients do to the dried film =====
   Each effect is built from the stroke's own shape once it's laid, and appears on its own clock (fisheyes and gel
   ridges straight away, bronzing and wrinkling as the film dries, ferric crust over many seconds). */
const FLK=[];let flkTx=9,flkTy=9;let RZ=null;
function texCov(m,w,h,r){const t=new Float32Array(w*h),o=new Float32Array(w*h);r=Math.max(1,Math.round(r));
 for(let y=0;y<h;y++){let a=0;const b=y*w;for(let x=-r;x<w;x++){if(x+r<w)a+=m[b+x+r];if(x-r-1>=0)a-=m[b+x-r-1];if(x>=0)t[b+x]=a/(2*r+1)}}
 /* down the columns, but a row at a time: jumping a whole row for every point made this the slow half */const A=new Float64Array(w),k=2*r+1;for(let y=-r;y<h;y++){if(y+r<h)for(let x=0,i=(y+r)*w;x<w;x++,i++)A[x]+=t[i];if(y-r-1>=0)for(let x=0,i=(y-r-1)*w;x<w;x++,i++)A[x]-=t[i];if(y>=0)for(let x=0,i=y*w;x<w;x++,i++)o[i]=A[x]/k}return o}
function texPass(s,ink){if(demo||!stroke)return;const pr=pen.props&&pen.props.tex,chromeInk=!!ink.chrome;if(!pr&&!chromeInk)return;const T=pr||{};
 const P=dpr,Rc=R(),Rp=Rc*P,pad=Math.ceil(Rp*1.4+8*P),X=Math.max(0,Math.floor(stroke.x0*P)-pad),Y=Math.max(0,Math.floor(stroke.y0*P)-pad),w=Math.min(stk.c.width-X,Math.ceil((stroke.x1-stroke.x0)*P)+pad*2),h=Math.min(stk.c.height-Y,Math.ceil((stroke.y1-stroke.y0)*P)+pad*2);
 if(w<6||h<6||w*h>5e6)return;let Md,Bd,Gd;try{Md=stk.x.getImageData(X,Y,w,h).data;Bd=baked.x.getImageData(X,Y,w,h).data;Gd=bgPix(X,Y,w,h)}catch(_){return}
 const N=w*h,m=new Float32Array(N);let area=0;for(let i=0;i<N;i++){m[i]=Md[i*4+3]/255;area+=m[i]}if(area<20)return;
 const bl=texCov(m,w,h,Rp*.42),far=(T.level||T.bite||T.fecl)?texCov(m,w,h,Rp*.75+3*P):null,now=performance.now(),col=curCol(),ic=typeof col==='string'&&col[0]==='#'?hex(col):[30,30,30],seed=(Math.random()*1e6)|0,dry=(TAUS[pen.ink]||1.5)*900*((pen.props&&pen.props.tauMul)||1);
 const nz=(x,y,sc)=>n(8,8,(((x+X)/(sc)+seed*.013)%8)/8,(((y+Y)/(sc)+seed*.007)%8)/8);
 const layer=(fn,t0,dur)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),im=g.createImageData(w,h),d=im.data;let any=false;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,r=fn(i,x,y);if(r&&r[3]>.004){const q=i*4;d[q]=r[0];d[q+1]=r[1];d[q+2]=r[2];d[q+3]=Math.round(255*Math.min(1,r[3]));any=true}}if(!any){freeC(c);return null}g.putImageData(im,0,0);bleedL.push({sid:stroke,c,x:X,y:Y,t0,dur,a:1,tex:1});return c};
 const pts=stroke.pts||[],polyOff=(g,off)=>{g.beginPath();for(let i=0;i+1<pts.length;i+=2){const j=Math.max(0,i-2),k=Math.min(pts.length-2,i+2),dx=pts[k]-pts[j],dy=pts[k+1]-pts[j+1],L=Math.hypot(dx,dy)||1,x=(pts[i]-dx/L*0-dy/L*off)*P-X,y=(pts[i+1]+dx/L*off)*P-Y;i?g.lineTo(x,y):g.moveTo(x,y)}};
 const pathLayer=(draw,t0,dur,blur)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.lineCap='round';g.lineJoin='round';if(blur){try{g.filter=`blur(${blur}px)`}catch(_){}}draw(g);g.filter='none';const mk=document.createElement('canvas');mk.width=w;mk.height=h;const mg=mk.getContext('2d'),mi=mg.createImageData(w,h);for(let i=0;i<N;i++)mi.data[i*4+3]=Md[i*4+3];mg.putImageData(mi,0,0);g.globalCompositeOperation='destination-in';g.drawImage(mk,0,0);freeC(mk);bleedL.push({sid:stroke,c,x:X,y:Y,t0,dur,a:1,tex:1})};
 /* BRONZING: an overloaded dye dries with a metallic green-gold sheen where it sits thickest. The old formula
    leaned the sheen toward warm amber/gold regardless of the ink's own colour, so a gold or brass ink bronzed
    into a near-identical gold — the "overloaded" highlight disappeared into the base instead of reading as a
    sheen. Weighting green higher than red keeps the sheen a true green-gold/olive instead of a second gold,
    so it stays visible as a highlight on any base colour, gold included. */
 if(T.bronze){const bz=lum(ic)<.25?[132,128,62]:[Math.min(255,ic[0]*.35+90),Math.min(255,ic[1]*.45+105),Math.min(255,ic[2]*.25+50)];layer((i,x,y)=>{if(m[i]<.3)return null;const core=sm(clamp((bl[i]-.7)/.25)),pt=sm(clamp((nz(x,y,26*P)-.38)/.3)),fine=.75+.5*ageHash((x+X)>>1,(y+Y)>>1);return[bz[0],bz[1],bz[2],T.bronze*.32*core*pt*fine*m[i]]/* a sheen, not olive paint: half as strong */},now+dry*.8,dry*2.2)}
 /* PIGMENT FLOATING: a strong pigment in white separates and rides up in streaks */
 if(T.float&&pts.length>4){const fc=T.float;pathLayer(g=>{g.lineWidth=Rc*.32*P;g.globalAlpha=.42;g.strokeStyle=fc;for(const o of [-.45,.05,.5]){polyOff(g,o*Rc*(.8+Math.random()*.4));g.stroke()}g.globalAlpha=1},now+300,dry*1.5,1.6*P)}
 /* PINE ROSIN: a glassy amber varnish, brightest along the upper edge */
 if(T.rosin){layer((i,x,y)=>{if(m[i]<.2)return null;const q=i*4,kk=Math.round(Rp*.35)*w,up=bl[i]-bl[i-kk>=0?i-kk:i],hl=sm(clamp(up*3))*.45;return[Bd[q]*.88+40*.12+hl*200,Bd[q+1]*.82+20*.18+hl*190,Bd[q+2]*.6+hl*150,(.55+hl*.5)*m[i]]},now+300,dry*2);
  if(!RZ){RZ=document.createElement('canvas')}if(RZ.width!==baked.c.width||RZ.height!==baked.c.height){RZ.width=baked.c.width;RZ.height=baked.c.height}const rg=RZ.getContext('2d'),rm=document.createElement('canvas');rm.width=w;rm.height=h;const rmg=rm.getContext('2d'),ri=rmg.createImageData(w,h);for(let i=0;i<N;i++)ri.data[i*4+3]=Md[i*4+3];rmg.putImageData(ri,0,0);rg.drawImage(rm,X,Y);freeC(rm)}
 /* BITUMEN: dark tacky gloss that goes translucent amber-brown where it thins at the edges */
 if(T.bitu){layer((i,x,y)=>{if(m[i]<.1)return null;const edge=1-sm(clamp((bl[i]-.52)/.28)),kk=Math.round(Rp*.35)*w,up=bl[i]-bl[i-kk>=0?i-kk:i],hl=sm(clamp(up*3));if(edge<.02&&hl<.02)return null;return hl>edge?[235,225,205,.32*hl*m[i]]:[122,68,22,.6*edge*m[i]]},now+200,dry*1.5)}
 /* OVERLOADED PIGMENT: chalky and flat */
 if(T.chalk){layer((i,x,y)=>{if(m[i]<.2)return null;const g=ageHash(x+X,y+Y);return[232,230,224,(.13+.1*(g>.8?1:0))*T.chalk*m[i]]},now+dry*.6,dry*2.5)}
 /* METHANOL FLASH: it dries before it can level - fast strokes leave dry-brush streaks */
 if(T.flash&&pts.length>4&&penLowK()>.15){/* fast-stroke flash streaks wait for the pen to run low */let fast=0;for(let i=2;i+1<pts.length;i+=2){if(Math.hypot(pts[i]-pts[i-2],pts[i+1]-pts[i-1])>Rc*.55)fast=1}
  if(fast){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),bgC=document.createElement('canvas');bgC.width=w;bgC.height=h;bgC.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(Gd),w,h),0,0);g.lineCap='round';g.lineJoin='round';g.strokeStyle='#000';
   /* DRY-BRUSH STREAKS: methanol flashes off before the ink can level, so the film parts into fine hairlines that run WITH the stroke.
      Each streak fades in and out smoothly along its length (no hard dashes), drifts a little sideways, and is strongest where the
      stroke was fast and towards the edges, which dry first. Some are bare-wall gaps, a few are thin starved film. */
   const NL=6+(Rc>5?4:0)+(Rc>9?3:0);
   for(let l=0;l<NL;l++){const u=Math.random()*2-1,o0=Math.sign(u)*Math.pow(Math.abs(u),.7)*Rc*.86,seed=Math.floor(Math.random()*9973),edgeK=.55+.45*Math.abs(u),wd=(.55+Math.random()*Math.random()*1.6)*P,aMax=(.5+Math.random()*.45)*edgeK,sc=Rc*(4+Math.random()*7);let sArc=0,px=null,py=null;
    g.lineWidth=wd;g.lineCap='butt';
    for(let i=2;i+1<pts.length;i+=2){const d=Math.hypot(pts[i]-pts[i-2],pts[i+1]-pts[i-1]);if(d<1e-3)continue;sArc+=d;
     const j=Math.max(0,i-2),k=Math.min(pts.length-2,i+2),dx=pts[k]-pts[j],dy=pts[k+1]-pts[j+1],L2=Math.hypot(dx,dy)||1,nx=-dy/L2,ny=dx/L2;
     const sp=clamp(.35+(d/Rc-.3)/.9),drift=(vnz(sArc/(Rc*9),seed+7)-.5)*Rc*.22,o=o0+drift,qx=(pts[i]+nx*o)*P-X,qy=(pts[i+1]+ny*o)*P-Y;
     const a=aMax*sp*clamp((vnz(sArc/sc,seed)-.25)/.3);
     if(px!==null&&a>.02){g.globalAlpha=a;g.beginPath();g.moveTo(px,py);g.lineTo(qx,qy);g.stroke()}
     px=qx;py=qy}}
   g.globalAlpha=1;
   g.globalCompositeOperation='source-in';g.drawImage(bgC,0,0);freeC(bgC);const mk=document.createElement('canvas');mk.width=w;mk.height=h;const mg=mk.getContext('2d'),mi=mg.createImageData(w,h);for(let i=0;i<N;i++)mi.data[i*4+3]=Md[i*4+3];mg.putImageData(mi,0,0);g.globalCompositeOperation='destination-in';g.drawImage(mk,0,0);freeC(mk);bleedL.push({sid:stroke,c,x:X,y:Y,t0:now,dur:150,a:1,tex:1})}}
 /* FLOW AGENT: levels out and feathers past the edge; too much and it dries with a tide line */
 if(T.level&&far){layer((i,x,y)=>{if(m[i]>.6)return null;const r=far[i];if(r<.02)return null;const fe=sm(clamp((r-.02)/.4))*(1-m[i])*.32*T.level,tide=T.level>.6&&r>.2&&r<.3?.24*(1-Math.abs(r-.25)/.05):0;return tide>fe?[ic[0]*.55,ic[1]*.55,ic[2]*.55,tide]:[ic[0],ic[1],ic[2],fe]},now+150,dry*2)}
 /* SOLVENT BITE: xylene / MEK soften plastic and glass coatings - a frosted haze round the letters */
 if(T.bite&&far&&s.absorb<.12){layer((i,x,y)=>{if(m[i]>.7)return null;const r=far[i];if(r<.015)return null;const hz=sm(clamp(r/.35))*(1-m[i])*(.55+.45*nz(x,y,6*P))*.26*T.bite;return[236,238,240,hz]},now+dry*.5,dry*3)}
 /* METAL FLAKE: individual flakes that catch the light and move with the phone */
 if(T.flake&&!chromeInk)/* chrome is one smooth mirror, not glitter: no star glints */{const fl=T.flake||[[230,234,240]];const nF=Math.min(140,Math.round(area/(Rp*Rp)*(T.flake?9:5)));for(let k=0,tries=0;k<nF&&tries<nF*15;tries++){const x=Math.random()*w,y=Math.random()*h,i=(y|0)*w+(x|0);if(m[i]<.6)continue;k++;const a=Math.random()*TAU,t=Math.random()*.42,c=fl[(Math.random()*fl.length)|0];FLK.push({x:(x+X)/P,y:(y+Y)/P,nx:Math.cos(a)*t,ny:Math.sin(a)*t,s:.7+Math.random()*1.1,c,pr:c==='pearl'})}if(FLK.length>2600)FLK.splice(0,FLK.length-2600);dirty=true}}
function drawGlints(x){if(!FLK.length)return;const lx=-(tilt.x||0)*.55,ly=-(tilt.y||0)*.55-.3,lz=1,ll=Math.hypot(lx,ly,lz),hx=lx/ll,hy=ly/ll,hz0=lz/ll+1,hl=Math.hypot(hx,hy,hz0),Hx=hx/hl,Hy=hy/hl,Hz=hz0/hl;
 x.save();x.setTransform(dpr,0,0,dpr,0,0);x.globalCompositeOperation='lighter';let dead=0;
 for(const g of FLK){if(g.dead){dead++;continue}if(!inkG[inkCell(g.x,g.y)]){g.dead=1;dead++;continue}const nz2=Math.sqrt(Math.max(0,1-g.nx*g.nx-g.ny*g.ny)),d=g.nx*Hx+g.ny*Hy+nz2*Hz;if(d<.985)continue;const b=Math.pow((d-.985)/.015,2.2);
  let c=g.c;if(g.pr){const hu=((g.nx*3+g.ny*5+(tilt.x||0)*2)%1+1)%1;c=[200+55*Math.sin(hu*6.28),200+55*Math.sin(hu*6.28+2.1),200+55*Math.sin(hu*6.28+4.2)]}
  const r=g.s*(1+b*1.6);x.globalAlpha=Math.min(1,b*.9)*(1-.9*(typeof etchAgeA==='number'?etchAgeA:0));x.fillStyle=`rgb(${c[0]|0},${c[1]|0},${c[2]|0})`;x.beginPath();x.arc(g.x,g.y,r*.45,0,TAU);x.fill();if(b>.75){/* only the brightest flakes flare, and only a little: a glint, not a cartoon star */x.globalAlpha=Math.min(1,(b-.75)*1.2)*(1-.95*(typeof etchAgeA==='number'?etchAgeA:0));x.fillRect(g.x-r*.9,g.y-.15,r*1.8,.3);x.fillRect(g.x-.15,g.y-r*.9,.3,r*1.8)}}
 x.restore();if(dead>400){for(let i=FLK.length-1;i>=0;i--)if(FLK[i].dead)FLK.splice(i,1)}}
/* Work that can wait a frame or two after the pen lifts (its result only fades in hundreds of ms later) is queued here and run one
   job per frame, so lifting the pen doesn't stall a single frame. Each job works from snapshots, not from the live stroke canvas. */
const liftQ=[];function liftJob(fn){liftQ.push(fn)}
/* SPREAD PEN-LIFT WORK: two of the heaviest finishing passes of a letter (its ghost stamp and its texture) used to run in the same
   frame as the lift — part of the hitch after every letter. They now run in the frames straight after, each against a snapshot of
   that letter (its nib mask, pen, colour), so they draw exactly what they would have. Anything still waiting is finished before
   the next letter is baked in, so layering order never changes; a wipe or reset drops them. */
const lookQ=[],lookPool=[];
function lookDeferOK(ink){return !demo&&!ink.future&&!ink.etch&&!ink.chrome&&!ink.gloss&&!!stk.c.width}/* REACHLAB: dyes defer their ghost/texture passes too, so a fast tag isn't blurred synchronously at every lift */
function lookDefer(fns){let c=lookPool.pop();if(!c||c.width!==stk.c.width||c.height!==stk.c.height){c=document.createElement('canvas');c.width=stk.c.width;c.height=stk.c.height}
 const x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);const b=sBox();x.drawImage(stk.c,b[0],b[1],b[2],b[3],b[0],b[1],b[2],b[3]);
 const sn={stroke,pen,color,last,curScale,c,x,left:fns.length};for(const fn of fns)lookQ.push({sn,fn})}
/* a pass that only adds its own layer or shine can wait for the frames after the lift as well (646): it joins the snapshot already taken of this line, with the
   nib as clean or dirty as it was. Without a snapshot it runs at once, as before. */
function lookAlso646(fn){const j=lookQ[lookQ.length-1],sn=j&&j.sn;if(!sn||sn.stroke!==stroke||playOn){fn();return}const dA=pen.dirtAmt,dC=pen.dirtCol,cs=curScale;sn.left++;lookQ.push({sn,fn:()=>{const a=pen.dirtAmt,c=pen.dirtCol;pen.dirtAmt=dA;pen.dirtCol=dC;curScale=cs;try{fn()}finally{pen.dirtAmt=a;pen.dirtCol=c}}})}
function lookRun(j){const sn=j.sn,g={stroke,pen,color,last,curScale,sc:stk.c,sx:stk.x};stroke=sn.stroke;pen=sn.pen;color=sn.color;last=sn.last;curScale=sn.curScale;stk.c=sn.c;stk.x=sn.x;
 try{j.fn()}catch(e){console.warn('look',e)}finally{stroke=g.stroke;pen=g.pen;color=g.color;last=g.last;curScale=g.curScale;stk.c=g.sc;stk.x=g.sx}
 if(--sn.left<=0)freeC(sn.c);dirty=true}
function lookStep(){const t0=performance.now();while(lookQ.length){lookRun(lookQ.shift());if(performance.now()-t0>(LOWGPU||QA.lvl>0?2:3))break}}
function lookFlush(){while(lookQ.length)lookRun(lookQ.shift())}
function runLiftJob(){const t0=performance.now();while(liftQ.length){try{liftQ.shift()()}catch(e){console.warn(e)}if(performance.now()-t0>(LOWGPU||QA.lvl>0?3.5:5))break}}
/* CURED DYE SHOWS THE WALL: alcohol ink is a transparent dye, so once it has dried the wall's own texture (grain, scratches,
   the galvanised spangle, the scan's marks) reads through the colour. Built a moment after the stroke from the wall under it:
   its local light/dark detail around mid-grey, laid over the letter with soft-light as the ink cures (any later ink on top
   picks it up too, as it would on the real wall). */
<<<<<<< Updated upstream
function dyeTex(s){try{if(demo||!stroke||!pen)return;const paper158=s.id==='sticker';
 const mat130=v130Finish(s),rad130=R();const dye=!!DYEINK[pen.ink],I=INK[pen.ink],relief=v120Material(s)[0]>.2;if(!I||I.chrome||I.etch||I.solid||I.future||pen.dryCol||(!dye&&!relief&&!paper158))return;const printMap=dye?null:doorPrintMap230(s),st=stroke,wallKey=grainV,cc=curCol(),rgb=typeof cc==='string'&&/^#[0-9a-f]{6}$/i.test(cc)?hex(cc):[128,128,128],mean=(rgb[0]+rgb[1]+rgb[2])/3,ch=rgb.map(v=>(v-mean)/255),sep=dye?(.65+.35*clamp(s.absorb||0)):0;const fine133=v133Blue(rgb[0],rgb[1],rgb[2],pen.ink);const P=dpr,pad=Math.max(6,R()*2.5);const X=Math.max(0,Math.floor((stroke.x0-pad)*P)),Y=Math.max(0,Math.floor((stroke.y0-pad)*P)),X1=Math.min(stk.c.width,Math.ceil((stroke.x1+pad)*P)),Y1=Math.min(stk.c.height,Math.ceil((stroke.y1+pad)*P));const w=X1-X,h=Y1-Y;if(w<4||h<4||w*h>6e6)return;
 if(paper158){
 // One low resolution, masked copy after lift. No per-frame sticker readbacks.
 const sc=Math.min(1,Math.sqrt(94000/(w*h))),u=Math.ceil(w*sc),v=Math.ceil(h*sc),c=document.createElement('canvas');c.width=u;c.height=v;
 const x=c.getContext('2d');x.drawImage(bg.c,X,Y,w,h,0,0,u,v);x.globalCompositeOperation='destination-in';x.drawImage(stk.c,X,Y,w,h,0,0,u,v);
 baked.x.save();baked.x.setTransform(1,0,0,1,0,0);baked.x.globalCompositeOperation='soft-light';baked.x.globalAlpha=dye?.095:.055;baked.x.drawImage(c,X,Y,w,h);baked.x.restore();freeC(c);return}
 const src=document.createElement('canvas');src.width=w;src.height=h;src.getContext('2d').drawImage(stk.c,X,Y,w,h,0,0,w,h);const t0b=(stroke.dryT0||performance.now())+1400;
 liftJob(()=>{if(grainV!==wallKey){freeC(src);return}const t0=Math.max(t0b,performance.now()),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
  const sc=v123TextureScale(w,h,s.id==='night'||s.id==='alley'||s.id==='sticker'),tw=Math.max(2,Math.ceil(w*sc)),th=Math.max(2,Math.ceil(h*sc)),f=document.createElement('canvas');f.width=tw;f.height=th;const fx=f.getContext('2d',{willReadFrequently:true});fx.drawImage(bg.c,X,Y,w,h,0,0,tw,th);
  const sw=Math.max(2,Math.round(w/(10*P))),sh=Math.max(2,Math.round(h/(10*P))),b=document.createElement('canvas');b.width=sw;b.height=sh;const bx=b.getContext('2d');bx.drawImage(f,0,0,sw,sh);
  const m=document.createElement('canvas');m.width=tw;m.height=th;const mx=m.getContext('2d',{willReadFrequently:true});mx.drawImage(b,0,0,tw,th);
  const A=fx.getImageData(0,0,tw,th),Bm=mx.getImageData(0,0,tw,th).data,D=A.data,fr=v123DyeSeparation(rgb),seed=(st.sid||1)*.71;
  /* 7.99.646: a few rows a frame. In one go this held a phone up for a tenth of a second or more, just as the next letter was starting. */
  let row646=0;const rows646=()=>{if(grainV!==wallKey){freeC(src);freeC(c);freeC(f);freeC(b);freeC(m);return}const from646=performance.now();
  for(let j=row646;j<th;j++){if(j>row646&&performance.now()-from646>3){row646=j;liftQ.unshift(rows646);return}for(let k=0;k<tw;k++){const i=(j*tw+k)*4,xx=(k/sc+X)/P,yy=(j/sc+Y)/P,l=.3*D[i]+.59*D[i+1]+.11*D[i+2],lm=.3*Bm[i]+.59*Bm[i+1]+.11*Bm[i+2],cloud=!sep?0:.65*Math.sin(xx/9+Math.sin(yy/17)+seed)*Math.sin(yy/13+Math.sin(xx/21))+.35*Math.sin(xx/3.7+yy/7.1+seed),v=clamp(128+clamp((l-lm)*mat130.grain*fine133,-65,65)-(relief?clamp((lm-l-10)/38)*12*fine133:0)+sep*cloud*(mat130.grain<1?7:15),0,255),shift=sep*cloud*28,print=1-.96*doorPrint230(printMap,xx,yy);D[i]=clamp(128+print*(v-128)+(fr[0]-mean)/255*shift,0,255);D[i+1]=clamp(128+print*(v-128)+(fr[1]-mean)/255*shift,0,255);D[i+2]=clamp(128+print*(v-128)+(fr[2]-mean)/255*shift,0,255);D[i+3]=255}}
  fx.putImageData(A,0,0);x.clearRect(0,0,w,h);x.drawImage(f,0,0,w,h);
  if(dye)v130Corners(x,st,rad130,P,X,Y,mat130.pool);
  x.globalCompositeOperation='destination-in';x.drawImage(src,0,0);x.globalCompositeOperation='source-over';freeC(f);freeC(b);freeC(m);freeC(src);bleedL.push({sid:st,c,x:X,y:Y,t0,dur:6200,a:dye?.85:.48,comp:'soft-light'})};rows646()})}catch(_){}}
// Render finish only. The nib, film and run solvers never read these values.
function v130Finish(s){
 const id=s.id,a=clamp(s.absorb||0);
 if(id==='sticker')return {grain:.63,ring:.40,gloss:.71,pool:0};
=======
function dyeTex(s){try{if(demo||!stroke||!pen||s.id==='sticker')return;
 const mat130=v130Finish(s),rad130=R();const dye=!!DYEINK[pen.ink],I=INK[pen.ink],relief=v120Material(s)[0]>.2;if(!I||I.chrome||I.etch||I.solid||I.future||pen.dryCol||(!dye&&!relief))return;const st=stroke,wallKey=grainV,cc=curCol(),rgb=typeof cc==='string'&&/^#[0-9a-f]{6}$/i.test(cc)?hex(cc):[128,128,128],mean=(rgb[0]+rgb[1]+rgb[2])/3,ch=rgb.map(v=>(v-mean)/255),sep=dye?(.65+.35*clamp(s.absorb||0)):0;const P=dpr,pad=Math.max(6,R()*2.5);const X=Math.max(0,Math.floor((stroke.x0-pad)*P)),Y=Math.max(0,Math.floor((stroke.y0-pad)*P)),X1=Math.min(stk.c.width,Math.ceil((stroke.x1+pad)*P)),Y1=Math.min(stk.c.height,Math.ceil((stroke.y1+pad)*P));const w=X1-X,h=Y1-Y;if(w<4||h<4||w*h>6e6)return;
 const src=document.createElement('canvas');src.width=w;src.height=h;src.getContext('2d').drawImage(stk.c,X,Y,w,h,0,0,w,h);const t0b=(stroke.dryT0||performance.now())+1400;
 liftJob(()=>{if(grainV!==wallKey){freeC(src);return}const t0=Math.max(t0b,performance.now()),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
  const sc=v123TextureScale(w,h,s.id==='alley'||s.id==='sticker'),tw=Math.max(2,Math.ceil(w*sc)),th=Math.max(2,Math.ceil(h*sc)),f=document.createElement('canvas');f.width=tw;f.height=th;const fx=f.getContext('2d',{willReadFrequently:true});fx.drawImage(bg.c,X,Y,w,h,0,0,tw,th);
  const sw=Math.max(2,Math.round(w/(10*P))),sh=Math.max(2,Math.round(h/(10*P))),b=document.createElement('canvas');b.width=sw;b.height=sh;const bx=b.getContext('2d');bx.drawImage(f,0,0,sw,sh);
  const m=document.createElement('canvas');m.width=tw;m.height=th;const mx=m.getContext('2d',{willReadFrequently:true});mx.drawImage(b,0,0,tw,th);
  const A=fx.getImageData(0,0,tw,th),Bm=mx.getImageData(0,0,tw,th).data,D=A.data,fr=v123DyeSeparation(rgb),seed=(st.sid||1)*.71;
  for(let j=0;j<th;j++)for(let k=0;k<tw;k++){const i=(j*tw+k)*4,xx=(k/sc+X)/P,yy=(j/sc+Y)/P,l=.3*D[i]+.59*D[i+1]+.11*D[i+2],lm=.3*Bm[i]+.59*Bm[i+1]+.11*Bm[i+2],cloud=.65*Math.sin(xx/9+Math.sin(yy/17)+seed)*Math.sin(yy/13+Math.sin(xx/21))+.35*Math.sin(xx/3.7+yy/7.1+seed),v=clamp(128+clamp((l-lm)*mat130.grain,-65,65)+sep*cloud*(mat130.grain<1?7:15),0,255),shift=sep*cloud*28;D[i]=clamp(v+(fr[0]-mean)/255*shift,0,255);D[i+1]=clamp(v+(fr[1]-mean)/255*shift,0,255);D[i+2]=clamp(v+(fr[2]-mean)/255*shift,0,255);D[i+3]=255}
  fx.putImageData(A,0,0);x.clearRect(0,0,w,h);x.drawImage(f,0,0,w,h);
  if(dye)v130Corners(x,st,rad130,P,X,Y,mat130.pool);
  x.globalCompositeOperation='destination-in';x.drawImage(src,0,0);x.globalCompositeOperation='source-over';freeC(f);freeC(b);freeC(m);freeC(src);bleedL.push({sid:st,c,x:X,y:Y,t0,dur:6200,a:dye?.85:.48,comp:'soft-light'})})}catch(_){}}
// Render finish only. The nib, film and run solvers never read these values.
function v130Finish(s){
 const id=s.id,a=clamp(s.absorb||0);
 if(id==='sticker')return {grain:0,ring:.40,gloss:.56,pool:0};
>>>>>>> Stashed changes
 if(id==='glass'||id==='shop'||s.glassZone)return {grain:.20,ring:.92,gloss:1.12,pool:.12};
 if(a>.22)return {grain:1.6,ring:.68,gloss:.58,pool:.08};
 return {grain:2.25,ring:1.03,gloss:.91,pool:.15}
}
function v130Corners(x,st,r,P,X,Y,strength){
 const a=st.pts;
 if(!strength||!a||a.length<6||r<2)return;
 // Compare direction over a nib-sized interval to ignore touch jitter.
 let ax=a[0],ay=a[1],ux=0,uy=0,prevX=-1e5,prevY=-1e5,count=0;
 const step=Math.max(3,r*.62);
 x.save();x.setTransform(P,0,0,P,-X,-Y);x.globalCompositeOperation='source-over';
 for(let i=2;i<a.length-1&&count<36;i+=2){
  const dx=a[i]-ax,dy=a[i+1]-ay,h=Math.hypot(dx,dy);
  if(h<step)continue;
  const vx=dx/h,vy=dy/h,bend=clamp((.78-ux*vx-uy*vy)/1.25);
  if((ux||uy)&&bend>.08&&Math.hypot(ax-prevX,ay-prevY)>r*1.35){
   const radius=r*(.7+.5*bend),g=x.createRadialGradient(ax,ay,0,ax,ay,radius);
   g.addColorStop(0,'#0c0c0c');g.addColorStop(1,'rgba(12,12,12,0)');
   x.globalAlpha=strength*bend;x.fillStyle=g;
   x.fillRect(ax-radius,ay-radius,2*radius,2*radius);
   prevX=ax;prevY=ay;count++
  }
  ax=a[i];ay=a[i+1];ux=vx;uy=vy
 }
 x.restore()
}
<<<<<<< Updated upstream
function v133Blue(r,g,b,kind){return kind!=="oil"&&b>r*1.28&&b>g*1.18&&b-r>24?.52:1}
=======
>>>>>>> Stashed changes
function shiftDry(s){/* colour-change ink: the letter develops from its dark wet colour into its dry colour (neon) a moment after it lands; the dark coffee ring then sits on top as its edge */if(demo||!stroke||!pen||!pen.dryCol||!DYEINK[pen.ink])return;const P=dpr,pad=Math.max(6,R()*2.5)/* wide enough to take in the specks and beads just off the line, which stayed black */;let X=Math.max(0,Math.floor((stroke.x0-pad)*P)),Y=Math.max(0,Math.floor((stroke.y0-pad)*P)),X1=Math.min(stk.c.width,Math.ceil((stroke.x1+pad)*P)),Y1=Math.min(stk.c.height,Math.ceil((stroke.y1+pad)*P));const w=X1-X,h=Y1-Y;if(w<4||h<4)return;const st=stroke,DC=pen.dryCol,src=document.createElement('canvas');src.width=w;src.height=h;src.getContext('2d').drawImage(stk.c,X,Y,w,h,0,0,w,h);const t0b=(stroke.dryT0||performance.now())+150;
 liftJob(()=>{/* the layers are built a few frames later (a queue that waits while you keep writing): the colour change starts its clock
   when it is ready, so a letter never jumps ahead or cures faster because more lines were drawn after it */const t0=Math.max(t0b,performance.now());const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.drawImage(src,0,0);x.drawImage(src,0,0);x.globalCompositeOperation='source-in';x.fillStyle=DC;x.fillRect(0,0,w,h);/* it develops from the outside in (reference: FAT, Jetshit clips): the thin edge of the film flashes off first and turns, then patches across the letter, and the thick middle last */const ero=(cv,dd)=>{const e=document.createElement('canvas');e.width=w;e.height=h;const ex=e.getContext('2d');ex.drawImage(cv,0,0);ex.globalCompositeOperation='destination-in';for(let k=0;k<12;k++){const a=k/12*6.283;ex.drawImage(cv,Math.cos(a)*dd,Math.sin(a)*dd)}return e};const rr=Math.max(1.5,R()*dpr);{const inner=ero(c,rr*.45),edge=document.createElement('canvas');edge.width=w;edge.height=h;const gx=edge.getContext('2d');gx.drawImage(c,0,0);gx.globalCompositeOperation='destination-out';try{gx.filter=`blur(${(rr*.25).toFixed(1)}px)`}catch(_){}gx.drawImage(inner,0,0);gx.filter='none';bleedL.push({sid:st,c:edge,x:X,y:Y,t0,dur:3600,a:.95,slowFD:1});const mid=ero(c,rr*.25),m2=document.createElement('canvas');m2.width=w;m2.height=h;const mx=m2.getContext('2d');mx.drawImage(c,0,0);mx.globalCompositeOperation='destination-out';try{mx.filter=`blur(${(rr*.3).toFixed(1)}px)`}catch(_){}mx.drawImage(ero(c,rr*.75),0,0);mx.filter='none';bleedL.push({sid:st,c:m2,x:X,y:Y,t0:t0+1800,dur:4200,a:.85,slowFD:1});freeC(inner);freeC(mid)}for(let L=0;L<2;L++){const p=document.createElement('canvas');p.width=w;p.height=h;const px=p.getContext('2d'),nw=Math.max(3,Math.round(w/(30*dpr))),nh=Math.max(3,Math.round(h/(30*dpr))),n=document.createElement('canvas');n.width=nw;n.height=nh;const nx=n.getContext('2d'),id=nx.createImageData(nw,nh);for(let i=0;i<nw*nh;i++){const r=Math.random();id.data[i*4+3]=r>.45?Math.round(255*Math.min(1,(r-.45)/.3)):0}nx.putImageData(id,0,0);try{px.filter=`blur(${(8*dpr).toFixed(0)}px)`}catch(_){}px.drawImage(n,0,0,w,h);px.filter='none';px.globalCompositeOperation='source-in';px.drawImage(c,0,0);bleedL.push({sid:st,c:p,x:X,y:Y,t0:t0+3200+L*1400,dur:4500,a:.8,slowFD:1})}bleedL.push({sid:st,c,x:X,y:Y,t0:t0+5600,dur:5500,a:.97,slowFD:1});
  /* it develops unevenly: some patches turn first, and a few stay a little darker */const d=document.createElement('canvas');d.width=w;d.height=h;const dx=d.getContext('2d');const nw=Math.max(3,Math.round(w/(36*P))),nh=Math.max(3,Math.round(h/(36*P))),n=document.createElement('canvas');n.width=nw;n.height=nh;const nx=n.getContext('2d'),id=nx.createImageData(nw,nh);for(let i=0;i<nw*nh;i++){const r=Math.random();id.data[i*4+3]=r>.6?Math.round(255*Math.min(1,(r-.6)/.25)):0}nx.putImageData(id,0,0);try{dx.filter=`blur(${(7*P).toFixed(0)}px)`}catch(_){}dx.drawImage(n,0,0,w,h);dx.filter='none';dx.globalCompositeOperation='source-in';dx.fillStyle=mixHex(DC,'#5a5a10',.3);dx.fillRect(0,0,w,h);dx.globalCompositeOperation='destination-in';dx.drawImage(src,0,0);bleedL.push({sid:st,c:d,x:X,y:Y,t0:t0+7000,dur:5200,a:.3,slowFD:1});src.width=0})}
function coffeeRing(s){if(INK[pen.ink]&&INK[pen.ink].etch&&ETCHABLE[s.id])return;if(demo||!stroke||!DYEINK[pen.ink]||s.absorb>.4)return;const P=dpr,pad=2,sf=stroke.sagF&&stroke.sagF.c?stroke.sagF:null;let X=Math.max(0,Math.floor((stroke.x0-pad)*P)),Y=Math.max(0,Math.floor((stroke.y0-pad)*P)),X1=Math.min(stk.c.width,Math.ceil((stroke.x1+pad)*P)),Y1=Math.min(stk.c.height,Math.ceil((stroke.y1+pad)*P));if(sf){X=Math.min(X,sf.x);Y=Math.min(Y,sf.y);X1=Math.max(X1,Math.min(stk.c.width,sf.x+sf.c.width));Y1=Math.max(Y1,Math.min(stk.c.height,sf.y+sf.c.height))}const w=X1-X,h=Y1-Y;if(w<4||h<4)return;
 const ov=pen.valve?(feltMk(pen)?Math.max(.9,clamp((pen.flow-.7)/.6)):clamp((pen.flow-.7)/.6)):pen.squeeze?(pen.tip==='round'&&!pen.metal&&pen.brand!=='REF'?Math.max(1,clamp(((pen.sat??0)-.7)/.5))/* every squeezer letter dries with the ring, not just the juiciest */:clamp(((pen.sat??0)-.7)/.5)):clamp((flowNow(null)-.6)/.6),sl=(SLICK[s.id]||.4),K=clamp((.35+.65*ov)*(.5+.5*sl)*(s.wet?.5:1)*(1-s.absorb*1.5));if(K<.05)return;/* POOLING: a wide dye film is thick and slow to dry, so far more dye is carried out to its pinned edge (reference tags BONER, VELVED): a strong dark rim, a pale patchy middle */const PW=clamp((pen.w-4)/16);
 const col=curCol(),rw=Math.max(1.6,Math.min(9+R()*.12,R()*(.16+.14*ov)))*P,/* a wide stroke's rim grows with it (reference: BONER, VELVED) */mk=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
 /* Build ONE watertight silhouette combining the letter stroke AND its sag curtain so the coffee-ring rim wraps the outer edge of both with zero seam between them */
 const wetM=carrier()==='alcohol'?null:wetMaskC(X,Y,w,h,.85),st=stroke,src=mk(),sx=src.getContext('2d');sx.drawImage(stk.c,X,Y,w,h,0,0,w,h);const idmC=mk();/* only ink that is still wet merges with this film (no rim inside it); a line drawn over dry ink still dries with its own ring */idmC.getContext('2d').drawImage(pen.dryCol?idm.c/* colour-change ink dries as one shape: no edge inside any crossing */:widC().c,X,Y,w,h,0,0,w,h);if(sf){sx.drawImage(sf.c,sf.x-X,sf.y-Y);sx.drawImage(sf.c,sf.x-X,sf.y-Y-Math.max(1,Math.round(1.5*P)))}
 const erode=(x,d)=>{x.globalCompositeOperation='destination-in';const n=12;for(let i=0;i<n;i++){const a=i/n*TAU;x.drawImage(src,Math.cos(a)*d,Math.sin(a)*d)}x.globalCompositeOperation='source-over'};
 const baseT=stroke.dryT0||performance.now(),tRim=baseT+(sf?1300:500),dRim=sf?7600:8400;
 /* 1. the rim: dye carried out to the pinned outer edge of the combined letter + sag */
 liftJob(()=>{const c=mk(),x=c.getContext('2d');const steps=[[rw*.35,.55],[rw*.7,.3],[rw,.15]];
  for(const [d,a] of steps){const t=mk(),tx=t.getContext('2d');tx.drawImage(src,0,0);erode(tx,d);const e=mk(),ex=e.getContext('2d');ex.drawImage(src,0,0);ex.globalCompositeOperation='destination-out';ex.drawImage(t,0,0);x.globalAlpha=a;x.drawImage(e,0,0);freeC(t);freeC(e)}
  x.globalAlpha=1;x.globalCompositeOperation='source-in';x.fillStyle=mixHex(col,'#000000',.30+.22*PW);x.fillRect(0,0,w,h);x.globalCompositeOperation='destination-out';x.drawImage(idmC,0,0);bleedL.push({sid:st,rim:st,c,x:X,y:Y,t0:tRim,dur:dRim,a:Math.min(.95,(.38+.38*K)*K*(1+1.3*PW)*v130Finish(s).ring)})});
 /* 2. the middle: paler interior flowing continuously from the letter into the sag */
 if(!pen.dryCol)liftJob(()=>{const c=mk(),x=c.getContext('2d');x.drawImage(src,0,0);erode(x,rw*1.1);x.globalCompositeOperation='source-in';const wall='#'+s.mean.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');x.fillStyle=dyeDeep(col,2.2)/* dries a deeper colour, not paler (reference: Brewinc alcohol inks) */;x.fillRect(0,0,w,h);if(0){const G=gDir(),g=x.createLinearGradient(w/2-G.x*w/2,h/2-G.y*h/2,w/2+G.x*w/2,h/2+G.y*h/2);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.35,'rgba(0,0,0,.7)');g.addColorStop(.6,PW>.15?'rgba(0,0,0,.45)':'rgba(0,0,0,0)');if(PW>.15)g.addColorStop(1,'rgba(0,0,0,.3)');x.globalCompositeOperation='destination-in';x.fillStyle=g;x.fillRect(0,0,w,h)}
  {/* uneven density: the dye settles in patches, not evenly */const nw=Math.max(2,Math.round(w/(20*P))),nh=Math.max(2,Math.round(h/(20*P))),n=document.createElement('canvas');n.width=nw;n.height=nh;const nx=n.getContext('2d'),id=nx.createImageData(nw,nh);for(let i=0;i<nw*nh;i++){id.data[i*4+3]=Math.round(255*Math.pow(Math.random(),1.6))}nx.putImageData(id,0,0);x.globalCompositeOperation='destination-in';x.imageSmoothingEnabled=true;try{x.filter=`blur(${(6*P).toFixed(0)}px)`}catch(_){}x.drawImage(n,0,0,w,h);x.filter='none';freeC(n)}
  bleedL.push({sid:st,c,x:X,y:Y,t0:tRim+200,dur:dRim,a:Math.min(.9,.78*Math.max(.7,K))})/* reference (fenser.one): letters from a minute ago read clearly darker than the fresh ones */});
 /* 2b. SETTLED PIGMENT: as the film dries the dye gathers into darker blotches - pooled where the ink sat thickest, uneven across the letter (reference: Brewinc alcohol tags) */
 if(!pen.dryCol)liftJob(()=>{const c=mk(),x=c.getContext('2d');const nw=Math.max(3,Math.round(w/(44*P))),nh=Math.max(3,Math.round(h/(44*P))),n=document.createElement('canvas');n.width=nw;n.height=nh;const nx=n.getContext('2d'),id=nx.createImageData(nw,nh);for(let i=0;i<nw*nh;i++){const r=Math.random();id.data[i*4+3]=r>.45?Math.round(255*Math.min(1,(r-.45)/.18)):0}nx.putImageData(id,0,0);x.imageSmoothingEnabled=true;try{x.filter=`blur(${(7*P).toFixed(0)}px)`}catch(_){}x.drawImage(n,-w*.04,-h*.04,w*1.08,h*1.08);x.filter='none';freeC(n);x.globalCompositeOperation='source-in';x.fillStyle=dyeDeep(col,3.4);x.fillRect(0,0,w,h);x.globalCompositeOperation='source-over';x.globalCompositeOperation='destination-in';const e=mk(),ex=e.getContext('2d');ex.drawImage(src,0,0);erode(ex,rw*.5);x.drawImage(e,0,0);freeC(e);bleedL.push({sid:st,c,x:X,y:Y,t0:tRim+300,dur:dRim,a:.9})});
 /* 2c. THIN PATCHES: where less ink went down (the top of a letter, where the dye drained down, and random thin spots) the film stays lighter and brighter, so the dried letter is patchy both ways (reference: Brewinc Regal Blue, Royal Berry) */
 if(!pen.dryCol)liftJob(()=>{const c=mk(),x=c.getContext('2d');const nw=Math.max(3,Math.round(w/(40*P))),nh=Math.max(3,Math.round(h/(40*P))),n=document.createElement('canvas');n.width=nw;n.height=nh;const nx=n.getContext('2d'),id=nx.createImageData(nw,nh);for(let i=0;i<nw*nh;i++){const r=Math.random(),yy=((i/nw)|0)/Math.max(1,nh-1),up=1-yy;const v=r*.75+up*.45;id.data[i*4+3]=v>.62?Math.round(255*Math.min(1,(v-.62)/.25)):0}nx.putImageData(id,0,0);x.imageSmoothingEnabled=true;try{x.filter=`blur(${(8*P).toFixed(0)}px)`}catch(_){}x.drawImage(n,-w*.04,-h*.04,w*1.08,h*1.08);x.filter='none';freeC(n);x.globalCompositeOperation='source-in';const wall='#'+s.mean.map(v=>Math.round(v).toString(16).padStart(2,'0')).join(''),lt=(()=>{/* thin film = the ink's own brighter colour (reference: Brewinc cherry is vivid where it's thin, never greyed) */const c=hex(col),m=Math.max(...c,1),k=Math.min(1.55,235/m);return '#'+c.map(v=>Math.round(Math.min(255,v*k)).toString(16).padStart(2,'0')).join('')})();x.fillStyle=lt;x.fillRect(0,0,w,h);x.globalCompositeOperation='destination-in';const e=mk(),ex=e.getContext('2d');ex.drawImage(src,0,0);erode(ex,rw*.6);x.drawImage(e,0,0);freeC(e);bleedL.push({sid:st,c,x:X,y:Y,t0:tRim+250,dur:dRim,a:.55})});
 /* 3. crossings: two wet dye films on top of each other */
 (pen.dryCol?(f=>{freeC(src);freeC(idmC)}):liftJob)(()=>{const c=mk(),x=c.getContext('2d');x.drawImage(src,0,0);x.globalCompositeOperation='destination-in';x.drawImage(idmC,0,0);const b=mk(),bx2=b.getContext('2d');try{bx2.filter=`blur(${(1.2*P).toFixed(1)}px)`}catch(_){}bx2.drawImage(c,0,0);bx2.filter='none';bx2.globalCompositeOperation='source-in';bx2.fillStyle=mixHex(col,'#000000',.42);bx2.fillRect(0,0,w,h);bx2.globalCompositeOperation='destination-in';bx2.drawImage(src,0,0);/* a crossing over still-wet dye runs together instead of doubling up */if(wetM){bx2.globalCompositeOperation='destination-out';bx2.drawImage(wetM,0,0);freeC(wetM)}freeC(c);bleedL.push({sid:st,c:b,x:X,y:Y,t0:baseT+200,dur:6000,a:.35/* a crossing reads only a little deeper */});freeC(src);freeC(idmC)})}
function sputter(x,y,r){/* air in a squeezer: queue small spits so nothing stretches them into floating ticks */if(!stroke)return;const q=stroke.sput||(stroke.sput=[]),n=3+Math.floor(Math.random()*6);for(let i=0;i<n;i++){const a=Math.random()*TAU,d=r*(.95+Math.random()*.9),rr=Math.random()<.15?1.4+Math.random()*1.6:.35+Math.random()*.8;q.push(x+Math.cos(a)*d,y+Math.sin(a)*d,rr)}}
function flushSputter(s){if(!stroke||!stroke.sput||!stroke.sput.length)return;const c=stk.x,q=stroke.sput,lc=darkSplat(lowCol(s));for(let i=0;i<q.length;i+=3){stroke.x0=Math.min(stroke.x0,q[i]-q[i+2]);stroke.y0=Math.min(stroke.y0,q[i+1]-q[i+2]);stroke.x1=Math.max(stroke.x1,q[i]+q[i+2]);stroke.y1=Math.max(stroke.y1,q[i+1]+q[i+2])}c.save();c.fillStyle=SMOOTH(s)?lc:inkPat(s,lc,0);for(let i=0;i<q.length;i+=3){c.beginPath();c.arc(q[i],q[i+1],q[i+2],0,TAU);c.fill()}c.restore();stroke.sput=null}
