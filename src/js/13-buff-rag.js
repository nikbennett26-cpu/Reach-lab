/* the buff's smear colour: same hue as the ink, lifted towards a clean mid shade (a thin film of dissolved dye over a light wall) */
function smearLift(c){try{const [r,g,b]=hex(c).map(v=>v/255),mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn;if(d<.04||l>.5)return c;
 let h=0;const sa=d/(1-Math.abs(2*l-1));if(mx===r)h=((g-b)/d)%6;else if(mx===g)h=(b-r)/d+2;else h=(r-g)/d+4;h*=60;if(h<0)h+=360;
 const L=l+(.5-l)*.42,S=Math.min(1,sa*1.04),C=(1-Math.abs(2*L-1))*S,X=C*(1-Math.abs((h/60)%2-1)),m=L-C/2;
 const [R,G,B]=h<60?[C,X,0]:h<120?[X,C,0]:h<180?[0,C,X]:h<240?[0,X,C]:h<300?[X,0,C]:[C,0,X];
 return '#'+[R,G,B].map(v=>Math.round((v+m)*255).toString(16).padStart(2,'0')).join('')}catch(_){return c}}
let buffMark=new Int32Array(1),buffGain=new Float32Array(1);
/* share of the rag's lift a recessed grout joint is shielded from, per hit (one pass hits a spot ~15 times); and how much of the
   dissolved ink the rag carries soaks into the joints it passes over, per hit */
const GROUT_KEEP=.96,GROUT_STAIN=0;
function ghostLift202(pass,bm,smooth,por){
 const hold=clamp(bm?.hold||0),bite=clamp(bm?.bite||0);
 const late=clamp((pass-1.4)/3.4);
 // Violet stainer (hold .99, nothing else goes past .95): the dye is in the wall, so rubbing barely thins it.
 const stain=clamp((hold-.95)/.03);
 return clamp((.035+.19*late)*(.74+.26*(1-por))*(1-hold*.49)*(1-(smooth?bite*.23:bite*.12)),.014,.24)*(1-.93*stain)
}
// Material response is based on the wiping footprint, not its centre.
// Only subtract from deposited paint/ghost: a clean grout joint stays clean.
function buffGain215(pass,bm){
 const next=clamp((pass-1.42)/2.05),bite=clamp(bm?.bite||0),hold=clamp(bm?.hold||0);
 return {next,glass:next*(1-bite*.86)*(1-hold*.43)}
}
function buffGround215(s,X,Y,D,M,keep){
 const gg=tcan(D,'ragGrout215'),gx=gg.x;
 gx.setTransform(1,0,0,1,0,0);gx.clearRect(0,0,D,D);
 gx.setTransform(dpr,0,0,dpr,-X,-Y);
 const l=X/dpr,t=Y/dpr,r=(X+D)/dpr,b=(Y+D)/dpr;
 if(tiled652(s.id)){
  const j=joint142(l,t);if(!j){gx.setTransform(1,0,0,1,0,0);return null}
  const {ys,xs}=grid142,k=j.hw;
  // Same courses and staggered joints (including mirrored side tiles) as
  // the depth/grout physics. Soft shoulders avoid screen-perfect lines.
  for(const [w,a] of [[k*2.7,.28],[k*1.6,.94]]){
   gx.strokeStyle='#000';gx.globalAlpha=a;gx.lineWidth=w;gx.lineCap='butt';gx.beginPath();
   for(const y of ys)if(y>=t-w&&y<=b+w){gx.moveTo(l,y);gx.lineTo(r,y)}
   for(let j=0;j<xs.length;j++){if(ys[j+1]<t-w||ys[j]>b+w)continue;
    for(const x of xs[j])if(x>=l-w&&x<=r+w){gx.moveTo(x,ys[j]);gx.lineTo(x,ys[j+1])}}
   gx.stroke()
  }
  gx.globalAlpha=1;
 }else{
  const gp=gx.createPattern(tileJointMaskC(s),'repeat');gp.setTransform(new DOMMatrix([1/dpr,0,0,1/dpr,0,0]));
  gx.fillStyle=gp;gx.fillRect(l-4,t-4,D/dpr+8,D/dpr+8)
 }
 gx.setTransform(1,0,0,1,0,0);
 const m=tcan(D,'ragProtect215'),mx=m.x;
 mx.globalCompositeOperation='copy';mx.drawImage(M.c,0,0);
 mx.globalCompositeOperation='destination-out';mx.globalAlpha=keep;mx.drawImage(gg.c,0,0);
 mx.globalAlpha=1;mx.globalCompositeOperation='source-over';return {mask:m.c,joint:gg.c}
}
function buffGlass215(s,X,Y,D,M){
 // Both standalone glass surfaces and the photo-mapped panes are supported.
 // Shop Window/Red Door casings and sills are not accelerated glass.
 let z;
 if(s.id==='glass'){
  const band=bands[0],im=phFor('glass');if(!band||!im)return M.c;
  const q=photoRect('glass',im,band.w,band.h);
  // The freestanding glass image also includes a metal track and stone sill
  // below the pane. They can still be buffed at the old rate.
  z=[[band.x+q.x,band.y+q.y,band.x+q.x+q.w,band.y+q.y+q.h*778/1024]];
 }else if(s.id==='shop'||s.id==='reddoor')z=material206Geometry(s)?.z;
 if(!z?.length)return null;
 const f=1.5,l=X/dpr,t=Y/dpr,r=(X+D)/dpr,b=(Y+D)/dpr;
 if(!z.some(q=>q[0]+f<r&&q[2]-f>l&&q[1]+f<b&&q[3]-f>t))return null;
 const m=tcan(D,'ragGlass215'),g=m.x;
 g.globalCompositeOperation='copy';g.drawImage(M.c,0,0);
 g.globalCompositeOperation='destination-in';g.setTransform(dpr,0,0,dpr,-X,-Y);g.beginPath();
 for(const [a,t,c,b] of z)if(c-a>2*f&&b-t>2*f)g.rect(a+f,t+f,c-a-2*f,b-t-2*f);
 g.fillStyle='#fff';g.fill();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';return m.c
}
function buffAt(a,b){
 if(silverWet213.length)clearSilverWet213();
 const _nowB=performance.now();
 if(_nowB-_bfT>3500){_bfT=_nowB;lForce=true;g3Dirty=true;slForce=true}/* glare, glass and subway light read back from the GPU: once a second mid-buff, fully when the rag lifts */
 const R2=36,dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy),s=surfAt(b.x,b.y);
 {const r=30;for(let cy=Math.max(0,(b.y-r)>>1);cy<=Math.min(LMH-1,(b.y+r)>>1);cy++)for(let cx=Math.max(0,(b.x-r)>>1);cx<=Math.min(LMW-1,(b.x+r)>>1);cx++)if((cx*2-b.x)**2+(cy*2-b.y)**2<r*r){LM[cy*LMW+cx]=0;v126GapMask[cy*LMW+cx]=0}}
 if(bleedL.length)flushBleed(true);
 {const R3=38;for(let i=drips.length-1;i>=0;i--){const d=drips[i];if(d.t0&&_nowB<d.t0)continue;if(Math.hypot(d.x-b.x,d.y-b.y)<R3){if(d.col&&d.col[0]==='#'){pad.col=pad.col?mixHex(pad.col,d.col,.35):d.col;pad.load=Math.min(1.8,(pad.load||0)+.24)}drips.splice(i,1)}}
  if(fh){for(let gy=Math.max(0,Math.floor((b.y-R3)/C));gy<=Math.min(GH_-1,Math.floor((b.y+R3)/C));gy++)for(let gx=Math.max(0,Math.floor((b.x-R3)/C));gx<=Math.min(GW-1,Math.floor((b.x+R3)/C));gx++){const i=gy*GW+gx;if(fh[i]>0){fh[i]*=.22;fw[i]*=.55}}}}
 stripSheen(b,R2*1.25);

 const samp=sampleInkRGB(b.x,b.y,R2*.95),ty=samp?samp[4]:inkAt(b.x,b.y),dyeB=!!(ty&&typeof DYEINK!=='undefined'&&DYEINK[ty]);
 const bm=buffMapAt(b.x,b.y,R2*.95)||(ty?buffOf(ty,null):null);
 /* the rag carries the smear character of whatever ink it has been lifting (from the brew's stats), blending as it moves between inks */
 if(bm){if(bm.body==null){const d=SMB[ty]||SMB.alcohol;bm.body=d[0];bm.spread=d[1];bm.drag=d[2]}const o=pad.sb;pad.sb=o?{body:o.body+(bm.body-o.body)*.35,spread:o.spread+(bm.spread-o.spread)*.35,drag:o.drag+(bm.drag-o.drag)*.35}:{body:bm.body,spread:bm.spread,drag:bm.drag}}
 const SB=pad.sb||{body:.5,spread:.5,drag:.3};
 if(bm&&samp){
  if(bm.lift<=.01)buffSay('etch','Etched — that’s damage to the surface, the rag can’t lift it');
  else if(bm.stick>=.55)buffSay('stick','Greasy binder — the rag skates and drags a sticky haze');
  else if(bm.lift<.4)buffSay('lift','Stubborn film — the solvent only softens it a little each pass');
  else if(bm.ghost>=.55&&bm.hold>=.45)buffSay('ghost','Staining dye — each pass thins it, but the stain bites deep');
  if(bm.bite>=.4&&(s.id==='glass'||s.id==='plastic'||s.id==='wplastic'))buffSay('bite','Chemical bite — the ghost is etched into the surface');
 }

 const st600=stains600();
 if(st600&&L>2.5){const u=dx/L,v=dy/L,q=pad.way600;if(q&&q[0]*u+q[1]*v<-.2){pad.passId++;pad.way600=[u,v]}else pad.way600=q?[q[0]*.6+u*.4,q[1]*.6+v*.4]:[u,v]}
 /* Track local buff layer count (how many chemical passes have scrubbed this patch) */
 let passAvg=0,passCnt=0;
 if(buffPass&&GW>1){
  const gy0=Math.max(0,Math.floor((b.y-R2*.75)/C)),gy1=Math.min(GH_-1,Math.floor((b.y+R2*.75)/C));
  const gx0=Math.max(0,Math.floor((b.x-R2*.75)/C)),gx1=Math.min(GW-1,Math.floor((b.x+R2*.75)/C));
  for(let gy=gy0;gy<=gy1;gy++)for(let gx=gx0;gx<=gx1;gx++){
   const i=gy*GW+gx;/* a PASS is one swipe of the rag over a spot: crossing it counts once, scrubbing back and forth on it in the same swipe adds a little more (capped) */
   if(buffMark.length!==buffPass.length){buffMark=new Int32Array(buffPass.length);buffGain=new Float32Array(buffPass.length)}
   if(buffMark[i]!==pad.passId){buffMark[i]=pad.passId;buffGain[i]=0;buffPass[i]=Math.min(12,(buffPass[i]||0)+1)}
   else if(buffGain[i]<.7){buffGain[i]+=.035;buffPass[i]=Math.min(12,buffPass[i]+.035)}
   passAvg+=buffPass[i];passCnt++;
  }
 }
 const layerN=passCnt?passAvg/passCnt:1;
 const bc=v123BuffCurve(layerN),dyeFirst=bc.first; /* V111: retain the first-wipe character through overlapping rag stamps. */
 const layerDecay=bc.retain; /* 1.0 on pass 1 -> ~0.71 pass 2 -> ~0.50 pass 3 -> fainter each layer */

 
 const smCol=sampleSmearRGB(b.x,b.y,R2*.85);
 if(samp){
  if(ty)pad.dyeWash=!!DYEINK[ty];
  let rgbHex='#'+[samp[0],samp[1],samp[2]].map(v=>v.toString(16).padStart(2,'0')).join('');
  /* (the rag carries the ink's own colour: a brew's separate ghost tint no longer recolours the wash) */
  /* If wiping across an existing coloured smudge (e.g. red over blue), blend both colours via Kubelka-Munk */
  if(smCol&&!pad.dyeWash){rgbHex=mixHex(rgbHex,smCol,.12)}

  const gain=.28*(bm?.28+.82*bm.smear:1)*(.45+.55*layerDecay)*(.55+.9*SB.body)*(1+1.3*clamp(1.38-layerN*.54,0,1)*clamp((bm?bm.ghost:.5)*1.4)),/* the first swipe grabs a rich load of wet dissolved dye straight away */cap=1.65+(bm?bm.stick*.55:0);
  if(pad.col){
   const bW=clamp(.18+.14*(bm?bm.smear:1),.18,.34);
   pad.col=mixHex(pad.col,rgbHex,bW);
  }else pad.col=rgbHex;
  pad.load=Math.min(cap,(pad.load||0)+gain*(pad.dyeWash?1+.85*dyeFirst:1));pad.stick=bm?bm.stick:0;
 }else if(smCol){
  if(dyeB)pad.dyeWash=true;
  /* Rag wiping over an existing smudge picks up & blends that colour into the rag */
  if(pad.col){pad.col=pad.dyeWash?pad.col:mixHex(pad.col,smCol,.20)}
  else{pad.col=smCol}
  pad.load=pad.dyeWash?Math.max(pad.load||0,.08)*(.72+.24*dyeFirst):Math.max(pad.load||0,.28)*(.95+.03*(pad.stick||0));
 }else{
  pad.load=Math.max(0,(pad.load||0)*(pad.dyeWash?.88+.095*dyeFirst:.92+.05*(pad.stick||0)));
 }

 /* SMOOTH FEATHERED RAG FOOTPRINT (round caps + soft multi-stop cross-fade + blur — zero boxy rectangular edges) */
 const nowR=performance.now(),p0=(pad.lp&&nowR-pad.lt<160&&Math.hypot(b.x-pad.lp.x,b.y-pad.lp.y)<95)?pad.lp:{x:b.x-dx,y:b.y-dy};pad.lp={x:b.x,y:b.y};pad.lt=nowR;
 const sl=Math.hypot(b.x-p0.x,b.y-p0.y),th=sl>.5?Math.atan2(b.y-p0.y,b.x-p0.x):(pad.th||0);pad.th=th;
 const slowSq=sl<22?clamp((22-sl)/22,0,1)*.48:0,pSq=clamp(Math.max((pressNow-.20)/.55,pad.holdSq||0,slowSq),0,1),RW=Math.round(50+pSq*24),RD=14,ux=Math.cos(th),uy=Math.sin(th),nx=-uy,ny=ux,P=dpr;
 const qa={x:p0.x-ux*RD*.35,y:p0.y-uy*RD*.35},qb={x:b.x+ux*RD*.35,y:b.y+uy*RD*.35},mx=(qa.x+qb.x)/2,my=(qa.y+qb.y)/2;
 const D=Math.ceil(((sl+RD)+RW+36)*P/32)*32,X0=Math.round(mx*P-D/2),Y0=Math.round(my*P-D/2);
 const M=tcan(D,'ragM'),mk=M.x,toL=(q)=>[q.x*P-X0,q.y*P-Y0];
 const skate=clamp((sl-16)/50,0,1)*(1-pSq),stK=clamp((.72+.4*skate)*(1-.2*pSq)*(.55+.45*clamp(pad.load,0,1)),.3,1);
 if(!pad.stk||Math.random()<.015)pad.stk=Array.from({length:18},()=>({o:Math.random()*2-1,w:.7+Math.random()*Math.random()*3.2,g:Math.random()<.6,a:.3+Math.random()*.6}));/* fast light swipe skates over the ink; slow firm scrub digs in */
 if(!pad.fib||Math.random()<.02)pad.fib=Array.from({length:10},()=>({o:Math.random()*2-1,w:.8+Math.random()*2.0,a:.08+Math.random()*.28}));
 {
  const [ax,ay]=toL(qa),[bx2,by2]=toL(qb),cx=(ax+bx2)/2,cy=(ay+by2)/2;
  const g=mk.createLinearGradient(cx-nx*RW*P*.55,cy-ny*RW*P*.55,cx+nx*RW*P*.55,cy+ny*RW*P*.55);
  if(st600)for(const [o,a] of [[0,0],[.05,.35],[.12,.92],[.2,1],[.8,1],[.88,.92],[.95,.35],[1,0]])g.addColorStop(o,`rgba(255,255,255,${a})`);
  else{g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.26,'rgba(255,255,255,.72)');
  g.addColorStop(.5,'rgba(255,255,255,1)');g.addColorStop(.74,'rgba(255,255,255,.72)');
  g.addColorStop(1,'rgba(255,255,255,0)')}
  try{mk.filter=`blur(${((st600?1.3:4.5)*P).toFixed(1)}px)`}catch(_){}
  mk.strokeStyle=g;mk.lineCap='round';mk.lineJoin='round';mk.lineWidth=RW*P;
  mk.beginPath();mk.moveTo(ax,ay);mk.lineTo(bx2,by2);mk.stroke();mk.filter='none';
  /* threads of cloth that reach a little past the edge */if(st600){mk.lineCap='butt';mk.strokeStyle='#fff';for(const f of pad.fib){const o=(f.o<0?-1:1)*(.475+.05*Math.abs(f.o))*RW*P;mk.globalAlpha=f.a*.9;mk.lineWidth=f.w*.7*P;mk.beginPath();mk.moveTo(ax+nx*o,ay+ny*o);mk.lineTo(bx2+nx*o,by2+ny*o);mk.stroke()}mk.globalAlpha=1}
  /* subtle cloth-fibre texture inside the soft centre */
  mk.globalCompositeOperation='destination-out';mk.lineCap='round';
  for(const f of pad.fib){const o=f.o*RW*P*.36;mk.globalAlpha=f.a*.42;mk.lineWidth=f.w*P;mk.beginPath();mk.moveTo(ax+nx*o,ay+ny*o);mk.lineTo(bx2+nx*o,by2+ny*o);mk.stroke()}
  /* the rag doesn't wipe evenly: fibre tracks and folds leave lines along the rub where it lifts less */
  for(const f of pad.stk){if(!f.g)continue;const o=f.o*RW*P*.42,e=st600?RW*P:8*P;mk.globalAlpha=Math.min(st600?.5:.9,f.a*stK*(st600?.5:1));mk.lineWidth=(f.w*1.2+.7)*P;mk.beginPath();mk.moveTo(ax-ux*e+nx*o,ay-uy*e+ny*o);mk.lineTo(bx2+ux*e+nx*o,by2+uy*e+ny*o);mk.stroke()}
  mk.globalAlpha=1;mk.globalCompositeOperation='source-over';
 }
 if(st600){const [ax,ay]=toL(p0),[bx3,by3]=toL(b);wipeEven600(mk,ax,ay,bx3,by3,ux,uy,RW,sl,P,D)}
 rag138(mk,s,bm,dyeB,X0,Y0,D,pSq);
 const band=(ctx,comp,al,src)=>{ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation=comp;ctx.globalAlpha=al;ctx.drawImage(src||M.c,X0,Y0);ctx.restore()};
 gvMark(mx-(sl+RW)/2-14,my-(sl+RW)/2-14,mx+(sl+RW)/2+14,my+(sl+RW)/2+14);

 /* 1. PROGRESSIVE TAG THINNING: pass 1 only lifts the surface crust (~26-34%) so letters stay deep, dark & saturated;
    subsequent passes ramp up lift to thin them into lighter chromatic shades (never neutral grey). */
 const firstK=clamp(1.38-layerN*.54,0,1);
 const baseLift=bm?clamp(bm.lift*.68,0,.68):.58;
 /* pass 1 only shears the dry crust and dissolves the dye into a wet film: the letters stay ~88-95% as dark, edges blur and rag tracks cut faint streaks */
 /* how stubborn this ink is, from the brew's own stats: a staining, deep-bitten dye barely moves on pass 1; a non-staining ink wipes most of the way off */
 const stub=bm?clamp((bm.ghost||0)*.95+(bm.hold||0)*.55+(1-(bm.lift??.8))*.6):.5;
 const passCurve=(firstK>.15?((.12+.6*(1-stub))+(1-firstK)*.62):(.82+.24*clamp((layerN-2)/2.5,0,1)))*(firstK>.15?1:1-.6*stub);/* a very stubborn ink stays stubborn on every pass, not just the first */
 /* staining dyes hold their dark core on the early passes: ghost (stain) and hold (bite) resist the lift, easy-lift inks still wipe clean */
 const early=clamp((2.6-layerN)/1.6,0,1),resist=bm?clamp(1-(bm.ghost*.45+bm.hold*.35)*early,.25,1):1;
 let lift=clamp(baseLift*passCurve*resist*(.86+.30*pSq)*(1-.42*skate),0,.88);if(!isFinite(lift))lift=.3;
 /* V104: lift the mobile dye film while preserving the separately stored ghost. */
 if(dyeB&&baseLift>0){
  /* V111: overlapping footprints must not each count as a complete first wipe. */
  const exposure=clamp((sl+1.5)/Math.max(1,RW*.38),.055,1);
  lift=clamp((lift*(.38+.95*(1-dyeFirst)+.18*pSq)+baseLift*.16*(1-dyeFirst))*exposure*(1+.24*dyeFirst),0,.78);
 }
 // Small recesses retain a fraction of the stain during a wipe.
<<<<<<< Updated upstream
 if(lift>0&&bm)lift=Math.min(.94,lift*scrub136(s,bm,dyeB,layerN,wg[inkCell(b.x,b.y)]))*(1-.17*v128Tooth(v120Relief(s,b.x,b.y),s.rough)*clamp(bm.ghost+bm.hold));
 if(st600&&dyeB&&baseLift>0)lift=wipeShare600(sl,RW,1-wipeLift600(layerN,bm,s));
 else if(st600&&!dyeB)lift*=layerN<2?.55:.8;/* paint: the first scrub smears it and leaves the letters standing in the smudge */
 const materialBuff=(!playOn||pad.surfaceBuff215===1)&&(!bm||bm.lift>.01);
 const gain215=materialBuff?buffGain215(layerN,bm):null;
 const tile215=!!gain215&&lift>0&&(tiled652(s.id)||s.id==='tile'||s.base==='tile');
 const glass215=gain215?.glass>.01&&!(st600&&(dyeB||pad.dyeWash))?buffGlass215(s,X0,Y0,D,M):null;
=======
 if(lift>0&&bm)lift*=1-.17*v128Tooth(v120Relief(s,b.x,b.y),s.rough)*clamp(bm.ghost+bm.hold);
>>>>>>> Stashed changes
 let idmSrc=null;
 if(lift>0){
  const T=tcan(D,'ragB'),tx=T.x;
  tx.globalCompositeOperation='copy';tx.drawImage(bg.c,X0,Y0,D,D,0,0,D,D);
  if(st600&&dyeB&&pad.col)thinDye600(tx,M,X0,Y0,D,wetDye600(bm,pad),.40+.22*clamp((bm?.ghost||0)+(bm?.hold||0)*.5));
  tx.globalCompositeOperation='destination-in';tx.drawImage(M.c,0,0);tx.globalCompositeOperation='source-over';
  if(tile215){
   const keep=tiled652(s.id)?.27+.43*gain215.next:.54+.20*gain215.next;
   const joint=buffGround215(s,X0,Y0,D,M,keep);
   if(joint){
    tx.globalCompositeOperation='destination-out';tx.globalAlpha=keep;tx.drawImage(joint.joint,0,0);
    tx.globalAlpha=1;tx.globalCompositeOperation='source-over';idmSrc=joint.mask
   }
   lift=Math.min(.91,lift*(1+.25*gain215.next));
  }else if(s.id==='tile'||s.base==='tile'){
   /* a rag wipes the glazed face clean but can't fully reach into a recessed grout line: ink lifts there
      much more slowly, so repeated buffing leaves the joints visibly dirtier than the tile faces around them */
   const gg=tcan(D,'ragGG'),gx=gg.x;gx.setTransform(dpr,0,0,dpr,-X0,-Y0);
   const gp=gx.createPattern(tileJointMaskC(s),'repeat');gp.setTransform(new DOMMatrix([1/dpr,0,0,1/dpr,0,0]));
   gx.fillStyle=gp;gx.fillRect(X0/dpr-4,Y0/dpr-4,D/dpr+8,D/dpr+8);gx.setTransform(1,0,0,1,0,0);
   tx.globalCompositeOperation='destination-out';tx.globalAlpha=GROUT_KEEP;tx.drawImage(gg.c,0,0);tx.globalAlpha=1;tx.globalCompositeOperation='source-over';
   const M2=tcan(D,'ragM2'),mx2=M2.x;mx2.globalCompositeOperation='copy';mx2.drawImage(M.c,0,0);mx2.globalCompositeOperation='destination-out';mx2.globalAlpha=GROUT_KEEP;mx2.drawImage(gg.c,0,0);mx2.globalAlpha=1;mx2.globalCompositeOperation='source-over';idmSrc=M2.c;
   /* the solvent the rag is pushing around runs into the porous grout and stains it with whatever ink it's carrying */
   if(GROUT_STAIN>0&&pad.col&&pad.col[0]==='#'&&(pad.load||0)>.05){/* reuses the joint mask's own canvas (done with it now): no new scratch canvas */gx.globalCompositeOperation='destination-in';gx.drawImage(M.c,0,0);gx.globalCompositeOperation='source-in';gx.fillStyle=washTint(pad.col);gx.fillRect(0,0,D,D);gx.globalCompositeOperation='source-over';band(ghostC.x,'source-over',clamp(GROUT_STAIN*pad.load,0,GROUT_STAIN*1.6),gg.c)}
  }
  band(baked.x,'source-over',lift,T.c);
  // Lift the existing film toward the photographed wall; don't paint a
  // light replacement silhouette on top, especially on repeated passes.
  band(idm.x,'destination-out',st600&&dyeB?lift*.30:Math.min(.72,lift*(firstK>.2?.78:1.12)),idmSrc);
  if(glass215){
   // Fade the film toward the background using just the pane subsection.
   const G=tcan(D,'ragGlassWall215'),gx=G.x;
   gx.globalCompositeOperation='copy';gx.drawImage(bg.c,X0,Y0,D,D,0,0,D,D);
   gx.globalCompositeOperation='destination-in';gx.drawImage(glass215,0,0);gx.globalCompositeOperation='source-over';
   band(baked.x,'source-over',Math.min(.36,lift*.80*gain215.glass),G.c);
   band(idm.x,'destination-out',Math.min(.29,lift*.58*gain215.glass),glass215);
  }
 }

 if(overOn&&overL.c.width)band(overL.x,'destination-out',Math.min(.84,.28+lift*.60));
 /* 2. LAYERED GHOST EVOLUTION: early buff passes drive/soften dissolved dye into the ghost; later passes gradually erode & shift it */
 const smooth=s.id==='glass'||s.id==='plastic'||s.id==='wplastic'||s.id==='door'||s.id==='gbox'||s.id==='rbox'||s.id==='unit'||s.id==='van'||s.id==='tube'||s.id==='tmap'||s.id==='shop'||s.id==='alley';
 const por=Math.max(surfPorosity(s),bm?(bm.bite||0):0);
 // Do not re-ink the ghost on each rub. Actual dye remains more stubborn
 // than ordinary pigment, but early cloth contact and later passes both lift it.
 const gErode=ghostLift202(layerN,bm,smooth,por)*(st600&&dyeB?clamp((sl+.6)/(RW*.5),.04,1):1);
 band(ghostC.x,'destination-out',gErode*(tile215?1+.40*gain215.next:1),idmSrc||undefined);
 if(glass215)band(ghostC.x,'destination-out',Math.min(.31,gErode*1.53*gain215.glass),glass215);

 /* 3. SMOOTH, LAYERED CLOUDY CHEMICAL WASH ON smearC:
    First solvent contact smears a darker, concentrated dissolved-ink layer; subsequent passes smear lighter
    and blend smoothly into the darker base layers instead of wiping them out abruptly. */
 const stk2=pad.stick||0,dyeWash=dyeB||!!pad.dyeWash;
 const smErode=(layerN<1.6?.07:layerN<3.2?.16:.24)*(1-.52*stk2)*(1-.4*SB.drag)*(1-.3*SB.body);/* a heavy, tacky smear is harder to wipe back off */
 smearOn=true;smWet=1;{const r=[X0,Y0,X0+M.c.width,Y0+M.c.height];smB=smB?[Math.min(smB[0],r[0]),Math.min(smB[1],r[1]),Math.max(smB[2],r[2]),Math.max(smB[3],r[3])]:r}const wipe600=st600?Math.min(.9,wipeShare600(sl,RW,.06)):0;band(smearC.x,'destination-out',st600?wipe600:dyeWash?clamp((.012+.28*(1-dyeFirst))*clamp((sl+1.5)/Math.max(1,RW*.38),.055,1),0,.32):Math.min(.48,smErode*(1+.45*clamp((layerN-2)/3))));
 if(glass215&&!st600)band(smearC.x,'destination-out',.16*gain215.glass,glass215);
 if(st600){if((pad.load||0)>.012&&pad.col){
  const T=tcan(D,'ragW'),tx=T.x,[sax,say]=toL(qa),[sbx,sby]=toL(qb);
  tx.globalCompositeOperation='copy';tx.drawImage(M.c,0,0);tx.globalCompositeOperation='source-in';tx.fillStyle=dyeWash?wetDye600(bm,pad):pad.col;tx.fillRect(0,0,D,D);
  tx.globalCompositeOperation='source-over';grainLock(tx,X0,Y0,D,D);
  /* the stain goes on the wall: laid over the letters as well, it made a thin or pale line darker instead of lighter */
  if(idm.c.width===smearC.c.width){tx.globalCompositeOperation='destination-out';tx.globalAlpha=.85;tx.drawImage(idm.c,X0,Y0,D,D,0,0,D,D);tx.globalAlpha=1;tx.globalCompositeOperation='source-over'}
  /* folds of the cloth wipe thinner lines through the stain, along the rub */
  tx.save();tx.globalCompositeOperation='destination-out';tx.lineCap='round';for(const f of pad.stk){const o=f.o*RW*P*.44;tx.globalAlpha=Math.min(.42,f.a*(f.g?.42:.18)*stK);tx.lineWidth=(f.w*1.5+.6)*P;tx.beginPath();tx.moveTo(sax-ux*RW*P+nx*o,say-uy*RW*P+ny*o);tx.lineTo(sbx+ux*RW*P+nx*o,sby+uy*RW*P+ny*o);tx.stroke()}tx.restore();
  /* what was wiped off a moment ago is replaced by what the rag leaves, so it settles at one strength */
  band(smearC.x,'lighter',wipe600*stainTarget600(layerN,bm,dyeWash,pad.load)*stainPatch600(b.x,b.y,layerN),T.c);
  if(!samp)pad.load=Math.max(0,pad.load*(1-.11*wipe600))
 }}else if((pad.load||0)>.025&&pad.col&&(samp||layerN<2.1)){
  const wc=pad.col,deepSrc=smearLift(wc);
  const smK=bm?.35+.65*bm.smear:.85;
<<<<<<< Updated upstream
  const dep=(dyeWash?(.035+1.65*dyeFirst)*(1-.16*dyeFirst)*clamp((sl+2)/Math.max(1,RW*.24),.12,1):1)*clamp((.032+.088*pad.load*smK)*(.42+.45*layerDecay+.78*firstK)*(1+.28*stk2)*(1+.45*skate)*(.45+1.05*SB.body)*(1.18-.45*SB.spread)*(1+.85*firstK*clamp((bm?bm.ghost:.5)*1.4))*(bm?.45+.55*clamp(bm.ghost*1.2+.2):1),0,.58);/* pass 1 drags a dark ink-and-solvent smear out from the letter edges */
=======
  const dep=(dyeWash?(.035+1.65*dyeFirst)*clamp((sl+2)/Math.max(1,RW*.24),.12,1):1)*clamp((.032+.088*pad.load*smK)*(.42+.45*layerDecay+.78*firstK)*(1+.28*stk2)*(1+.45*skate)*(.45+1.05*SB.body)*(1.18-.45*SB.spread)*(1+.85*firstK*clamp((bm?bm.ghost:.5)*1.4))*(bm?.45+.55*clamp(bm.ghost*1.2+.2):1),0,.58);/* pass 1 drags a dark ink-and-solvent smear out from the letter edges */
  if(dyeWash){wc=mixHex(pad.col,'#ffffff',.04+.30*bc.dilute);} /* pigment keeps its hue; alpha supplies most dilution */
>>>>>>> Stashed changes
  const T=tcan(D,'ragW'),tx=T.x;
  tx.globalCompositeOperation='copy';tx.drawImage(M.c,0,0);
  tx.globalCompositeOperation='source-in';tx.fillStyle=wc;tx.fillRect(0,0,D,D);
  tx.globalCompositeOperation='source-over';
  grainLock(tx,X0,Y0,D,D);
  /* RAG STREAKS: fibre tracks and darker ridges where the rag edge pushes dissolved ink — lined along the rub, never an even haze */
  {const [sax,say]=toL(qa),[sbx,sby]=toL(qb),ridge=dyeWash?pad.col:mixHex(deepSrc,'#10081a',.1);
   tx.save();tx.lineCap='round';
   for(const f of pad.stk){const o=f.o*RW*P*.4,e=8*P;tx.beginPath();tx.moveTo(sax-ux*e+nx*o,say-uy*e+ny*o);tx.lineTo(sbx+ux*e+nx*o,sby+uy*e+ny*o);tx.lineWidth=f.w*.9*P;
    if(f.g){tx.globalCompositeOperation='destination-out';tx.globalAlpha=Math.min(.85,f.a*stK*(dyeWash?.25:1))}else{tx.globalCompositeOperation='source-over';tx.strokeStyle=ridge;tx.globalAlpha=f.a*(dyeWash?.027:.5)*stK}
    tx.stroke()}
   tx.restore()}
  band(smearC.x,'source-over',dep,T.c);
   /* V106: faint displaced cloth residue, only from loaded dye, no circular halo. */
   if(dyeWash&&sl>2&&pad.load>.04){const vx=smearC.x,off=Math.min(RW*.48,sl*1.15)*P;vx.save();vx.setTransform(1,0,0,1,0,0);vx.globalCompositeOperation='source-over';vx.globalAlpha=Math.min(.22,dep*(.20+.60*dyeFirst));vx.drawImage(T.c,X0+ux*off,Y0+uy*off);vx.restore();}
  /* DRAG: a tacky smear trails out behind the rag in the direction of the rub — further and heavier the more binder/oil/tar there is */
  if(SB.drag>.22&&sl>2){const off=(6+26*SB.drag)*P,sx2=smearC.x;sx2.save();sx2.setTransform(1,0,0,1,0,0);sx2.globalAlpha=clamp(dep*.6*SB.drag,0,.3);sx2.drawImage(T.c,X0+ux*off,Y0+uy*off);if(SB.drag>.55){sx2.globalAlpha=clamp(dep*.3*SB.drag,0,.16);sx2.drawImage(T.c,X0+ux*off*2,Y0+uy*off*2)}sx2.restore()}
  /* soft organic mist cloud: denser & tighter on pass 1, airier on later passes */
  const sx=smearC.x,rx=R2*(1.25+Math.random()*.75)*(.8+.9*SB.spread)*(dyeB?1.32:1),ry=rx*(dyeB?.40+Math.random()*.18:.36+Math.random()*.2)*(.8+.5*SB.spread);/* alcohol dye (reference: rag over a purple tag) floods the whole rubbed patch as an even veil, not flat bands *//* thin, runny brews spread the dissolved colour into a wide haze */
  if(!dyeWash&&ty){sx.save();sx.globalCompositeOperation='source-over';
  sx.globalAlpha=clamp(dep*(.48+.24*firstK)*(.15+.75*SB.spread)*(1.1-.5*SB.body)*(dyeB?.68:1),0,dyeB?.095:.16);
  sx.translate(mx+ux*rx*.13+(Math.random()-.5)*6,my+uy*rx*.13+(Math.random()-.5)*6);
  sx.rotate(th+(Math.random()-.5)*.35);
  sx.drawImage(feather(qh(...hex(wc))),-rx,-ry,2*rx,2*ry);
  sx.restore();}
  /* V41: include the entire feathered wash and directional drag in the drying bounds. */
  {const reach=Math.ceil((Math.max(rx,ry)+12)*P),cx0=Math.round(mx*P),cy0=Math.round(my*P),dragPad=Math.ceil((SB.drag>.22?(6+26*SB.drag)*(SB.drag>.55?2:1):0)*P);smB=[Math.max(0,Math.min(smB[0],cx0-reach,X0-dragPad)),Math.max(0,Math.min(smB[1],cy0-reach,Y0-dragPad)),Math.min(smearC.c.width,Math.max(smB[2],cx0+reach,X0+D+dragPad)),Math.min(smearC.c.height,Math.max(smB[3],cy0+reach,Y0+D+dragPad))];}
  pad.load=Math.max(0,pad.load-dep*(dyeWash?.22+.48*(1-dyeFirst):.28));
 }

 /* 4. PRESSURE-DRIVEN CHEMICAL BUFF RUN-OFF: balanced wash-off that ramps up cleanly when pressing harder or dwelling */
 /* solvent builds up in the wet patch while you work and only lets go from its LOWER EDGE, a few runs bunched where you dwelled or pressed:
    most are short and stall, a few go the distance; they're fat-headed and varied, and paler than the tag */
{const dtP=pad.ptT?Math.min(.3,Math.max(0,(_nowB-pad.ptT)/1000)):0;pad.ptT=_nowB;const soak=clamp(.35+waterAt(b.x,b.y)*.9,.3,1);pad.pool=(pad.pool||0)+dtP*(.16+1.9*pSq)*soak*(.5+.5*clamp(pad.load,0,1))*(samp?1:.45)*(dyeB?(st600?1.3:2.4):1)}/* solvent soaks in with TIME on the spot: stay put and it builds fast, a quick wipe barely wets it enough to run */
 if(upright&&pad.pool>(dyeB?.85:1.25)/.7/* 30% fewer buff runs */&&pad.col&&(!bm||bm.lift>.05)&&_nowB-(pad.dripT||0)>(dyeB?270:340)){/* alcohol dye in solvent is thin: the wet patch sheds a whole fringe of coloured runs from its bottom edge */
  const baseCol=pad.col;
  const dripCol=baseCol;/* solvent runs thin via alpha, not by adding white */
  const dripAl=clamp((.62*layerDecay+(.1*pad.load))*(samp?1.05:.8)*(.9+.2*pSq),(dyeB||pad.dyeWash)?.18:.28,(dyeB||pad.dyeWash)?.48:.8);
  pad.pool-=(dyeB?.85:1.25)/.7;pad.dripT=_nowB;
  /* find the bottom edge of the damp patch below the rag (follows gravity) */
  const Gd=gDir(),gm2=Math.hypot(Gd.x,Gd.y)||1,gx2=Gd.x/gm2,gy2=Gd.y/gm2;
  let sx0=b.x,sy0=b.y;
  if(pad.runX&&pad.runX.length&&Math.random()<.55){const rx0=pad.runX[Math.floor(Math.random()*pad.runX.length)];sx0=rx0+(Math.random()-.5)*10}else sx0=b.x+(Math.random()-.5)*RW*.5;
  let ex=sx0,ey=b.y,k2=0;while(k2<110&&waterAt(ex+gx2*3,ey+gy2*3)>.12){ex+=gx2*3;ey+=gy2*3;k2+=3}
  ex-=gx2*12;ey-=gy2*12;/* start a little inside the patch so the run crosses the dye above its edge */
  let stained=false;try{const px=Math.round(ex*P),py=Math.round(ey*P),rr0=Math.max(1,Math.round(3*P));if(px>=rr0&&py>=rr0&&px+rr0<smearC.c.width&&py+rr0<smearC.c.height){const a=smearC.x.getImageData(px-rr0,py-rr0,2*rr0+1,2*rr0+1).data;for(let j=3;j<a.length;j+=4)if(a[j]>28){stained=true;break}}}catch(_){}
  if(stained){
  if(!pad.runX)pad.runX=[];pad.runX.push(ex);if(pad.runX.length>3)pad.runX.shift();
  const stall=Math.random()<(dyeB?.25:.58);
  const rr=Math.random();
  const dr=stall?.7+rr*.45:.75+rr*rr*.9+pSq*.2;
  const vol=(stall?.4+Math.random()*.5:.9+Math.random()*.9+pSq*.4)*(dyeB?1.5:1);
  drip(ex,ey,Math.max(.12,vol*(.6+.4*clamp(pad.load,0,1.15))*.25)/* a pressed rag lets go of a few mm³ of solvent per streak (more the longer it stays put) */,{ty:ty||'stain',col:dripCol,al:dripAl,r:dr,soft:1,wash:1,pickUp:1,delay:60+Math.random()*260,rh:solventRh()});
  }
 }

 /* 5. Leave the scrubbed patch damp with solvent — harder press squeezes more cleaning agent onto the wall */
 const solvAmt=.20+pSq*.34;
 for(let k=0,n=Math.max(1,Math.ceil(sl/10));k<=n;k++){const f=k/n;addWater({x:p0.x+(b.x-p0.x)*f,y:p0.y+(b.y-p0.y)*f},RW*(.46+.12*pSq),solvAmt)}pad.dampT=nowR;gRet=Math.max(0,gRet-.08)/* fresh solvent hides it again */;
 dirty=true;
}


