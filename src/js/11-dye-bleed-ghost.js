/* ---------- DYE SEPARATION: a staining dark ink on a wet wall splits — the black body sets crisp where it was drawn,
   while its violet (or blue) dye dissolves into the water film, seeps out of both edges of every line and runs down
   as a curtain of fine see-through streaks. Wetter patches bleed further and run longer. Paint blacks don't split. ---------- */
/* finished overlay layers are pressed into the wall (in order), so buffing and wiping act on them like any other ink */
/* A letter's paint layers (its rim, sag, contact shadow and bevel) fade in over a second or two, and in that time runs are already
   leaving the letter. Those layers sit on top of the wall, so they must never be laid over a run: that greyed the top of every run
   (the shadow under the letter) and the run changed colour where the layer ended. Runs are cut out of them as they're painted. */
let runlV=0;function runCut(L){if(!L.tk||!RUNL.c.width||L.rv===runlV)return;L.rv=runlV;try{const x=L.c.getContext('2d');x.save();x.globalCompositeOperation='destination-out';x.drawImage(RUNL.c,-L.x,-L.y);x.restore()}catch(_){}}
function flushBleed(all,full){for(const L of bleedL)runCut(L);if(!bleedL.length)return;const now=performance.now(),keep=[];for(const L of bleedL)if(L.live&&all)L.upd(L.t0+L.dur+1);for(const L of bleedL){const done=all||(L.top?now>L.t0+9000:now>L.t0+L.dur+300);if(done&&!keep.some(k=>!k.slow)){baked.x.save();baked.x.setTransform(1,0,0,1,0,0);if(L.comp)baked.x.globalCompositeOperation=L.comp;baked.x.globalAlpha=L.a*(L.slow&&all&&!full?sm(clamp((now-L.t0)/L.dur)):1);/* a slow bleed caught part-way keeps only what had come through so far; it no longer holds up the others */baked.x.drawImage(L.c,L.x,L.y);baked.x.restore();freeC(L.c);if(L.free)L.free();dirty=true}else keep.push(L)}bleedL.length=0;bleedL.push(...keep)}
/* (older runHaze removed: the one further down is the one that runs) */
function busyHaze(x0,y0,w,h,dye,aMax,now){
 /* translucent haze pooled inside busy loops, tight turns, and overlapping strokes (fast 1/4-res density map) */
 const sc=4,bw=Math.max(8,Math.ceil(w/sc)),bh=Math.max(8,Math.ceil(h/sc)),dc=document.createElement('canvas');dc.width=bw;dc.height=bh;const dx=dc.getContext('2d');
 try{dx.filter=`blur(${Math.max(2.2,4.8*dpr/sc)}px)`}catch(_){}
 dx.drawImage(idm.c,x0,y0,w,h,0,0,bw,bh);
 dx.drawImage(stk.c,x0,y0,w,h,0,0,bw,bh);
 dx.drawImage(stk.c,x0,y0,w,h,0,0,bw,bh);
 dx.filter='none';
 try{
  const im=dx.getImageData(0,0,bw,bh),dd=im.data,rgb=hex(dye),P=dpr;
  for(let j=0;j<bh;j++)for(let i=0;i<bw;i++){
   const q=(j*bw+i)*4,al=dd[q+3]/255;
   /* threshold out isolated lone lines; keep busy clustered/overlapping zones */
   const dens=clamp((al-.28)/.56);
   if(dens<=0){dd[q+3]=0;continue}
   const wf=wetF((x0+i*sc)/P,(y0+j*sc)/P);
   const a=Math.min(1,dens*dens*(.28+1.1*wf));
   dd[q]=rgb[0];dd[q+1]=rgb[1];dd[q+2]=rgb[2];dd[q+3]=Math.round(255*a);
  }
  dx.putImageData(im,0,0);
 }catch(_){freeC(dc);return}
 const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
 x.imageSmoothingEnabled=true;x.drawImage(dc,0,0,bw,bh,0,0,w,h);freeC(dc);
 /* the haze sits in the wet wall round the ink — never painted over letters already there */x.globalCompositeOperation='destination-out';x.drawImage(idm.c,x0,y0,w,h,0,0,w,h);
 bleedL.push({sid:stroke,c,x:x0,y:y0,t0:now+150,dur:1700,a:aMax});
}
function dyeSplit(s,col){const cast=CAST(pen.ink,col)||CAST(pen.ink,color);/* a dirty nib writes paler, but the ink's dye is still in it */if(!cast||demo||!upright)return false;buildWetField();
 /* reference wet tag: crisp black letter body on top, tight edge seep, translucent violet haze in busy overlapping parts, and patchy curtain of crisp runs */
 const wm=s.mean||[140,140,140],wl=(wm[0]*.3+wm[1]*.59+wm[2]*.11)/255,dye0=pen.ink==='stain'||pen.ink==='bleed'?'#6438b8':'#364ea8',dye=mixHex(dye0,'#000000',Math.max(0,.18-wl*.25)),P=dpr,pad=22,x0=Math.max(0,Math.floor((stroke.x0-pad)*P)),y0=Math.max(0,Math.floor((stroke.y0-pad)*P)),w=Math.min(stk.c.width-x0,Math.ceil((stroke.x1-stroke.x0+pad*2)*P)),h=Math.min(stk.c.height-y0,Math.ceil((stroke.y1-stroke.y0+pad*2)*P));if(w<4||h<4)return false;
 const now=performance.now();
 /* tight edge seep */
 {const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');try{x.filter=`blur(${2.6*P}px)`}catch(_){}x.drawImage(stk.c,x0,y0,w,h,0,0,w,h);x.filter='none';x.globalCompositeOperation='source-in';x.fillStyle=dye;x.fillRect(0,0,w,h);x.globalCompositeOperation='destination-out';x.drawImage(idm.c,x0,y0,w,h,0,0,w,h);bleedL.push({sid:stroke,c,x:x0,y:y0,t0:now+100,dur:1200,a:.14})}
 /* translucent haze pooled in busier/overlapping parts of the tag */
 busyHaze(x0,y0,w,h,dye,.64,now);
 /* once the runs have been going a while, the water they ran through carries dye out sideways: a hazy violet bloom where
    the runs are thick together, patchy because the wall is wetter in some places than others */
 
 /* patchy curtain of crisp violet/blue runs */
 wetWash(s,INK[pen.ink],col,{dye});
 /* crisp black letter body stays on top */
 {const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.drawImage(stk.c,x0,y0,w,h,0,0,w,h);x.drawImage(stk.c,x0,y0,w,h,0,0,w,h);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,w,h);
  /* but on a wet wall the dye still sinks: thin the body where settle() lightened the top, so the light top isn't buried */
  const G=stroke.settleGS;if(G&&G.a>.03){x.globalCompositeOperation='destination-out';const m=x.createLinearGradient(G.sx-x0,G.sy-y0,G.ex-x0,G.ey-y0),O=G.O;m.addColorStop(0,`rgba(0,0,0,${G.a.toFixed(2)})`);m.addColorStop(G.LM1,`rgba(0,0,0,${(G.a*Math.min(1,G.LA1)).toFixed(2)})`);m.addColorStop(G.LM2,'rgba(0,0,0,0)');x.fillStyle=m;x.fillRect(0,0,w,h)}
  bleedL.push({c,x:x0,y:y0,t0:now,dur:1,a:1,top:1})}
 {const tops=bleedL.filter(q=>q.top),rest=bleedL.filter(q=>!q.top);bleedL.length=0;bleedL.push(...rest,...tops)}
 stroke.split=1;return true}
/* strength of the broad sheet wash under wet strokes (0 = off) */
const WET_SHEET=2.5;
/* how far (CSS px) the curtain's cut-out is pulled in from the edge of letters and runs, so no bare wall shows round them */
const CUT_SHRINK=1.2;
/* how much curtain the driest patches of a wet wall still get (0 = none, 1 = same as the wettest) */
const WET_FLOOR=.35;
function wetDyeCurtain(s,ink,col,dcol,local){
 if(demo||!stroke||!upright||!s||(!s.wet&&!local)||ink.solid||ink.fluid||ink.etch)return;
 const Pt=stroke.pts||[],rr=R();if(Pt.length<4)return;
 const fl=fluidOf(pen.ink),pr=pen.props||{};
 /* Physics-driven dye split & capillary run-out:
    solK  = dye solubility in water (high for alcohol/stain/bleed dyes & penetrants; low for opaque oil/paint)
    flowK = fluidity from inverse viscosity (1/mu) + surfactant/penetrant surface-tension drop */
 const isDye=!!DYEINK[pen.ink]||pen.ink==='stain'||pen.ink==='bleed'||(pr.ghostBoost||0)>=.18;
 const solK=clamp((isDye?.95:(pen.ink==='water'?.85:.24))+(pr.bleedAdd||0)*.65+(pr.ghostBoost||0)*.55,.15,1.55);
 if(solK<.22)return;
 const flowK=clamp((1.12/Math.max(.42,fl.mu))*(1+(pr.bleedAdd||0)*.85+Math.max(0,1-fl.gamma)*.45),.42,1.95);
 const G=gDir();if(G.flat||G.m<.18)return;
 const gx=G.x/G.m,gy=G.y/G.m,nx=-gy,ny=gx;
 /* Build ragged, non-uniform tendril paths driven by local wetness wetF(x,y) & local ink load fh[ci] */
 const strands=[],baseStep=Math.max(2.2,Math.min(4.6,rr*.32));
 const wetHere=local?dampAt210:wetF;
 const long=!!(local?.long&&local.soft===1&&gy>.72);
 const airGap=(x,y)=>{const a=x*gy-y*gx;return .23+.77*sm(clamp(.51+.54*Math.sin(a*.068+s.id.length)*Math.sin(a*.026+1.25)+.27*Math.sin(a*.145+.7)))};
 const lowerEdge=(px,py,off)=>{
  const e=tipEdge(px,py,px,py,off);if(!local)return e;
  // Locate the actual stroke edge, not the estimated full nib width.
  const sid=stroke.sid,on=(x,y)=>lmAt(Math.floor(x),Math.floor(y))===sid;
  let x=e[0],y=e[1];
  const cell=2.1;let i=0;
  for(;i<Math.ceil(rr/cell)+2&&!on(x,y);i++){x-=gx*cell;y-=gy*cell}
  if(!on(x,y)||coverHit(x,y))return null;
  for(i=0;i<Math.ceil(rr/cell)+1&&on(x+gx*cell,y+gy*cell);i++){x+=gx*cell;y+=gy*cell}
  return [x,y];
 };
 const physicalLimit=(x,y)=>!local||(x>=1&&y>=1&&x<W-1&&y<H-1&&!coverHit(x,y)&&dampAt210(x,y)>.055);
 let t=baseStep*Math.random(),maxS=local?(LOWGPU?92:156):(LOWGPU?190:340);
 for(let i=2;i<Pt.length&&strands.length<maxS;i+=2){
  const ax=Pt[i-2],ay=Pt[i-1],sl=Math.hypot(Pt[i]-ax,Pt[i+1]-ay);
  for(;t<=sl&&strands.length<maxS;t+=baseStep*(.45+Math.random()*1.15)){
   const k=sl?t/sl:0,px=ax+(Pt[i]-ax)*k,py=ay+(Pt[i+1]-ay)*k;
   const wk0=wetHere(px,py);
   if(local&&wk0<.19)continue;
   const gap=long?airGap(px,py):1;
   /* Dry patches on the wet wall (<0.20) barely bleed; soaked pockets (>0.50) pour out dense ragged curtains */
   if(wk0<.18&&Math.random()>.12)continue;
   const ci=inkCell(px,py),fhLoad=(fh&&fh[ci])?clamp(fh[ci],0,2.2):0;
   const loadK=.42+fhLoad*.72+Math.min(.45,Math.max(0,(pen.sat??0)-.65)*.55);
   const prob=clamp(Math.pow(wk0,1.15)*solK*loadK*(local?1.52:.92)*(long?.50+.50*gap:1),0,.95);
   if(Math.random()>prob)continue;
   const e=lowerEdge(px,py,(Math.random()-.5)*rr*1.1);if(!e||(local&&(!physicalLimit(e[0],e[1])||wetHere(e[0],e[1])<.17)))continue;
   /* Power-law length distribution: dense ragged mid-curtains + occasional long weeping dye streams */
   const rL=Math.random();
   const lenBase=(rL<.16?(95+Math.random()*215):rL<.52?(34+Math.random()*92):(12+Math.random()*38));
   const len=clamp(local?(H*(rL<.16?.23:rL<.55?.112:.042)+lenBase*.7)*wk0*Math.min(1.6,flowK)*(.30+.78*local.soft)*(.82+fhLoad*.28):lenBase*wk0*flowK*solK*(.52+fhLoad*.55),10,H*.72);
   const w0=Math.max(local?.48:.75,Math.min(local?2.45:4.4,(.95+Math.random()*2.3)*(.55+wk0*.65)*(.7+fhLoad*.35)*(local?.74:1)));
   const al=clamp((.22+Math.random()*.42)*Math.min(1.2,solK)*(.55+wk0*.55)*(local?(local.soft===1?1.14:.78):1),local?.09:.14,.74);
   const segs=Math.max(4,Math.min(local?26:18,Math.ceil(len/(local?8:14))));
   const pts=[e[0],e[1]];
   let cx=e[0],cy=e[1],ph=Math.random()*TAU,wob=.6+Math.random()*1.6;
   for(let j=1;j<=segs;j++){
    const f=j/segs,st=len/segs;
    const drift=(Math.sin(f*6.5+ph)*.65+(Math.random()-.5)*1.1)*wob*(.35+f*.85);
    cx+=gx*st+nx*drift;cy+=gy*st+ny*drift;
    if(!physicalLimit(cx,cy))break;pts.push(cx,cy);
   }
   /* Optional fine horizontal capillary feather/wicking branch where a tendril crosses a wet bead */
   if(pts.length<4)continue;
   const tickAt=!local&&wk0>.42&&Math.random()<.34?(2+Math.floor(Math.random()*Math.max(1,segs-2))):-1;
   /* the dye travels down the wet film at the pace of the runs beside it (wet runs creep ~15-30 px/s), after the same pool-then-go wait, so curtain and drips move together */
   const vS=(13+Math.random()*13)*(.7+wk0*.5)*Math.min(1.3,flowK);
   strands.push({pts,w0,al:al*(long?.57+.43*gap:1),rootWet:wk0,dly:local?100+Math.random()*460:650+Math.random()*1900,dur:local?clamp(len*21,440,2800):Math.max(900,len/vS*1000),tickAt,tickW:(3+Math.random()*9)*(.6+wk0*.6)});
  }
  t-=sl;
 }
 /* SHEET WASH: the water film takes the dissolved dye down as a faint continuous curtain hanging from the whole stroke (its top traces the letters), breaking into broad
    translucent ribbons where the film is thicker (real wet tags: a pale curtain hangs under every stroke, the thin
    tendrils above are only its strongest threads). Strength and reach follow the wall's own wetness field. */
 const sheets=[];
 if(WET_SHEET>0&&(!local||local.soft>=.55)){let ts=0;const sStep=Math.max(2,rr*.3),maxSh=local?(LOWGPU?96:188):(LOWGPU?220:460);
  for(let i=2;i<Pt.length&&sheets.length<maxSh;i+=2){const ax=Pt[i-2],ay=Pt[i-1],sl=Math.hypot(Pt[i]-ax,Pt[i+1]-ay);
   for(;ts<=sl&&sheets.length<maxSh;ts+=sStep*(.7+Math.random()*.6)){const k=sl?ts/sl:0,px=ax+(Pt[i]-ax)*k,py=ay+(Pt[i+1]-ay)*k,wk0=local?wetHere(px,py):WET_FLOOR+(1-WET_FLOOR)*wetF(px,py);/* the whole tag is on a wet wall: drier patches give a shorter, fainter curtain, never none */
    if(Math.random()<.06||(local&&wk0<.20))continue;
    const gap=long?airGap(px,py):1;if(long&&gap<.36)continue;
    const ci=inkCell(px,py),fhLoad=(fh&&fh[ci])?clamp(fh[ci],0,2.2):0,e=local?lowerEdge(px,py,0):[px,py];
    if(!e||(local&&!physicalLimit(e[0],e[1])))continue;
    const
     len=clamp(local?(H*.095+Math.random()*95+Math.random()**2*88)*wk0*Math.min(1.5,flowK)*local.soft:(55+Math.random()*90+Math.random()*Math.random()*170)*(.45+wk0*.75)*flowK*Math.min(1.2,solK)*(.6+fhLoad*.4),14,H*.7),segs=Math.max(3,Math.min(local?24:12,Math.ceil(len/(local?9:22)))),
     w=(local?Math.min(7,Math.max(2.4,sStep*1.35)):Math.max(sStep*2.6,rr*1.3))*(.8+Math.random()*.5),al=(local?4.7:WET_SHEET)*(.016+Math.random()*.03)*Math.min(1.2,solK)*(.6+wk0*.6)*(long?gap:1),pts=[e[0],e[1]];
    let cx=e[0],cy=e[1];const ph=Math.random()*TAU;
    for(let j=1;j<=segs;j++){const f=j/segs,st=len/segs,dr=Math.sin(f*4+ph)*.15*(.3+f);cx+=gx*st+nx*dr;cy+=gy*st+ny*dr;if(!physicalLimit(cx,cy))break;pts.push(cx,cy)}
    const vS=(13+Math.random()*13)*(.7+wk0*.5)*Math.min(1.3,flowK);
    if(pts.length>=4)sheets.push({pts,w,al,dly:local?80+Math.random()*420:500+Math.random()*1500,dur:local?clamp(len*22,480,2800):Math.max(900,len/vS*1000)})}
   ts-=sl}}
 // A very small fraction of the existing threads ride the water track
 // beyond the heavy wash. Extend the very same path; never add a fork.
 if(long&&strands.length){
  const starts=[],routes=[],blocks=ledgeLive()&&!LDG().sl;
  // The iPad shutter mask also contains the narrow gaps between slats.
  // The wall compositor already hides the filament in each gap; let the
  // runoff reappear on the next slat, but still stop at the real bottom rail.
  const shutter=s.id==='unit'&&s.gapZone&&W>H&&phFor(s.id)?photoRect(s.id,phFor(s.id),W,H):null,
   Z=s.gapZone,baseY=shutter?Math.min(H-4,shutter.y+shutter.h*(Z[3]-.004)):H-4,
   blockAt=(x,y)=>shutter&&x>shutter.x+shutter.w*Z[0]&&x<shutter.x+shutter.w*Z[2]&&
     y>shutter.y+shutter.h*Z[1]&&y<=baseY?false:coverHit(x,y);
  const rootSpan=strands.reduce((a,q)=>[Math.min(a[0],q.pts[0]),Math.max(a[1],q.pts[0])],[Infinity,-Infinity]);
  const maxLong=Math.min(3,Math.max(1,Math.floor((rootSpan[1]-rootSpan[0])/57)));
  const candidates=strands.filter(q=>q.rootWet>.48&&q.pts.at(-1)-q.pts[1]>14)
   .map(q=>({q,p:q.rootWet*.6+Math.random()*.4})).sort((a,b)=>b.p-a.p);
  for(const {q,p} of candidates.slice(0,40)){
   const P=q.pts,rx=P[0],ry=P[1],cross=rx*gy-ry*gx;
   let x=P[P.length-2],y=P[P.length-1],len=Math.min(H,Math.max(0,(baseY-y)/gy));
   if(len<18)continue;
   let end=P.slice(),ph=Math.random()*TAU;
   const n=Math.ceil(len/6),dt=len/n;
   for(let i=1;i<=n;i++){
    const dx=gx*dt+nx*(.13*Math.sin(i*.27+ph)+.037*Math.sin(i*1.12)),dy=gy*dt;
    const u=x+dx,v=y+dy,lim=blocks?Math.min(baseY,ledgeY(u)-1.5):baseY;
    if(v>=lim){
     const f=clamp((lim-y)/dy);if(f>0&&!blockAt(x+dx*f,lim))end.push(x+dx*f,lim);
     break
    }
    if(u<1||u>W-1)break;
    const half=blockAt(x+dx*.5,y+dy*.5);
    if(half||blockAt(u,v)){
     // End just above the first real surface boundary rather than a full
     // simulation step short of the panel's lower rail.
     let a=0,b=half?.5:1;for(let j=0;j<5;j++){const f=(a+b)*.5;if(blockAt(x+dx*f,y+dy*f))b=f;else a=f}
     if(a>.06)end.push(x+dx*a,y+dy*a);break
    }
    x=u;y=v;end.push(x,y);
   }
   if(end.at(-1)-P.at(-1)<24)continue;
   routes.push({q,end,ry,cross,score:end.at(-1)+p*16});
  }
  // Prefer one of the routes that actually reaches the lower rail,
  // instead of using up all three on slim tracks blocked higher up.
  routes.sort((a,b)=>b.score-a.score);
  for(const {q,end,ry,cross} of routes){
   if(starts.length>=maxLong)break;
   if(starts.some(a=>Math.abs(a-cross)<31))continue;
   q.carry=q.pts.length/2-1;q.pts=end;q.dur=clamp((end.at(-1)-ry)*10.1,1500,4400);
   starts.push(cross);
  }
 }
 /* the dye curtain runs in the wall's water film and stops at the ledge: cut each tendril where it meets it */
 if(ledgeLive()&&!LDG().sl){for(let k=strands.length-1;k>=0;k--){const p=strands[k].pts;let j=0;for(;j<p.length;j+=2)if(p[j+1]>ledgeY(p[j])-1)break;if(j<p.length){if(j<4){strands.splice(k,1);continue}strands[k].pts=p.slice(0,j)}}}
 if(ledgeLive()&&!LDG().sl){for(let k=sheets.length-1;k>=0;k--){const p=sheets[k].pts;let j=0;for(;j<p.length;j+=2)if(p[j+1]>ledgeY(p[j])-1)break;if(j<p.length){if(j<4){sheets.splice(k,1);continue}sheets[k].pts=p.slice(0,j)}}}
 if(!strands.length&&!sheets.length)return;
 /* Compute tight bounding box for the curtain canvas */
 let minX=1e9,minY=1e9,maxX=-1e9,maxY=-1e9;
 for(const st of strands){
  for(let j=0;j<st.pts.length;j+=2){
   const vx=st.pts[j],vy=st.pts[j+1];
   if(vx<minX)minX=vx;if(vx>maxX)maxX=vx;if(vy<minY)minY=vy;if(vy>maxY)maxY=vy;
  }
 }
 for(const st of sheets)for(let j=0;j<st.pts.length;j+=2){const vx=st.pts[j],vy=st.pts[j+1],hw=st.w/2;if(vx-hw<minX)minX=vx-hw;if(vx+hw>maxX)maxX=vx+hw;if(vy<minY)minY=vy;if(vy>maxY)maxY=vy}
 const P=dpr,pad=12,X0=Math.max(0,Math.floor((minX-pad)*P)),Y0=Math.max(0,Math.floor((minY-pad)*P));
 const X1=Math.min(baked.c.width,Math.ceil((maxX+pad)*P)),Y1=Math.min(baked.c.height,Math.ceil((maxY+pad)*P));
 const cw=X1-X0,ch=Y1-Y0;if(cw<4||ch<4)return;
 const c=document.createElement('canvas');c.width=cw;c.height=ch;const x=c.getContext('2d');
 const now=performance.now(),totalDur=strands.concat(sheets).reduce((m,q)=>Math.max(m,q.dly+q.dur),0)+120,isDkSurf=local||s.id==='plastic';
 const baseCol=dcol||col,paleCol=local?mixHex(baseCol,washTint(baseCol),.42):washTint(baseCol);
 let cutA=null,cutB=null,shC=null,shX=null;
 /* the sheet wash is hundreds of translucent strands by design (so the wash can be dense in places and sparse in
    others), and that many overlapping strokes stack their alpha until the overlap itself goes solid — the strand
    density is what should vary, not the ceiling on how dark the wash can ever get. So they're drawn on their own
    layer, where they're free to pile up on each other, and that whole layer is then composited onto the curtain
    at one fixed, modest opacity — "faint" regardless of how many strands happen to cross the same patch of wall. */
 const SHEET_CAP=local?.31:.15;
 const L={
  free:()=>{freeC(shC);freeC(cutA);freeC(cutB);shC=cutA=cutB=null},sid:stroke,c,x:X0,y:Y0,t0:now,dur:totalDur,a:isDkSurf?.86:.92,
  comp:isDkSurf?'source-over':'multiply',live:1,lastT:0,...(local?{dampWash211:1,...(long?{longCount212:strands.filter(st=>st.carry).length}:null)}:null),
  upd(tNow){
   if(tNow-this.lastT<80&&tNow<this.t0+this.dur)return;
   this.lastT=tNow;
   x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cw,ch);
   x.setTransform(P,0,0,P,-X0,-Y0);
   if(sheets.length){if(!shC){shC=document.createElement('canvas');shC.width=cw;shC.height=ch;shX=shC.getContext('2d')}
    shX.setTransform(1,0,0,1,0,0);shX.clearRect(0,0,cw,ch);shX.setTransform(P,0,0,P,-X0,-Y0);
    shX.lineCap='butt';shX.lineJoin='round';shX.strokeStyle=paleCol;
    for(const st of sheets){const el=tNow-((local?this.t0:now)+st.dly);if(el<=0)continue;
     const u=clamp(el/st.dur,0,1),prog=u<.06?u*u/.12:1-Math.pow(1-u,1.45)*.97,nP=st.pts.length/2,mS=(nP-1)*prog,full=Math.floor(mS),fr=mS-full;
     for(let j=0;j<=full&&j<nP-1;j++){const f0=j/Math.max(1,nP-1),k1=j<full?1:fr;if(k1<=.02)break;
      shX.globalAlpha=st.al*(1-f0*.75);shX.lineWidth=st.w*(1-f0*.3);shX.beginPath();shX.moveTo(st.pts[j*2],st.pts[j*2+1]);
      shX.lineTo(st.pts[j*2]+(st.pts[(j+1)*2]-st.pts[j*2])*k1,st.pts[j*2+1]+(st.pts[(j+1)*2+1]-st.pts[j*2+1])*k1);shX.stroke()}}
    x.setTransform(1,0,0,1,0,0);x.globalAlpha=SHEET_CAP;x.drawImage(shC,0,0);x.globalAlpha=1;x.setTransform(P,0,0,P,-X0,-Y0)}
   x.lineCap='round';x.lineJoin='round';
   for(let si=0;si<strands.length;si++){
    const st=strands[si],el=tNow-((local?this.t0:now)+st.dly);
    if(el<=0)continue;
    const u=clamp(el/st.dur,0,1),prog=u<.06?u*u/.12:1-Math.pow(1-u,1.45)*.97;/* a quick start once it lets go, a steady creep, then easing to a stop like a run */
    const nPts=st.pts.length/2,maxSeg=(nPts-1)*prog,full=Math.floor(maxSeg),frac=maxSeg-full;
    /* Soft capillary outer halo along the tendril so dense clusters merge into ragged vertical dye sheets */
    x.strokeStyle=paleCol;x.globalAlpha=st.al*.32;x.lineWidth=st.w0*2.15;
    const haloEnd=st.carry?Math.min(full,st.carry):full;
    x.beginPath();x.moveTo(st.pts[0],st.pts[1]);
    for(let j=1;j<=haloEnd;j++)x.lineTo(st.pts[j*2],st.pts[j*2+1]);
    if(full<nPts-1&&frac>.02&&(!st.carry||full<st.carry)){x.lineTo(st.pts[full*2]+(st.pts[(full+1)*2]-st.pts[full*2])*frac,st.pts[full*2+1]+(st.pts[(full+1)*2+1]-st.pts[full*2+1])*frac)}
    x.stroke();
    /* Core tapering watery dye filament (richer near stroke edge, thinner & fainter further down) */
    for(let j=0;j<full;j++){
     const f0=clamp(j/Math.max(1,st.carry||nPts-1)),tail=st.carry?clamp((j-st.carry)/Math.max(1,nPts-1-st.carry)):0;
     x.strokeStyle=f0<.35?baseCol:paleCol;
     x.globalAlpha=st.carry&&f0===1?Math.max(.093,st.al*.32*(1-tail*.45)):st.al*(1-f0*.68);
     x.lineWidth=Math.max(st.carry&&f0===1?.79:.45,st.w0*(1-f0*.62)*(1-tail*.18));
     x.beginPath();x.moveTo(st.pts[j*2],st.pts[j*2+1]);x.lineTo(st.pts[(j+1)*2],st.pts[(j+1)*2+1]);x.stroke();
     if(j===st.tickAt){
      const tx0=st.pts[j*2],ty0=st.pts[j*2+1];
      x.globalAlpha=st.al*.28;x.lineWidth=.8;
      x.beginPath();x.moveTo(tx0-nx*st.tickW,ty0-ny*st.tickW);x.lineTo(tx0+nx*st.tickW,ty0+ny*st.tickW);x.stroke();
     }
    }
    if(full<nPts-1&&frac>.02){
     const f0=clamp(full/Math.max(1,st.carry||nPts-1)),tail=st.carry?clamp((full-st.carry)/Math.max(1,nPts-1-st.carry)):0,xA=st.pts[full*2],yA=st.pts[full*2+1];
     const xB=xA+(st.pts[(full+1)*2]-xA)*frac,yB=yA+(st.pts[(full+1)*2+1]-yA)*frac;
     x.strokeStyle=f0<.35?baseCol:paleCol;x.globalAlpha=st.carry&&f0===1?Math.max(.093,st.al*.32*(1-tail*.45)):st.al*(1-f0*.68);x.lineWidth=Math.max(st.carry&&f0===1?.79:.45,st.w0*(1-f0*.62)*(1-tail*.18));
     x.beginPath();x.moveTo(xA,yA);x.lineTo(xB,yB);x.stroke();
    }
   }
   /* Cut out the crisp dark letter body so letters always sit razor-sharp on top of the weeping dye curtain */
   x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='destination-out';
   if(CUT_SHRINK>0){const k=Math.max(1,Math.round(P*CUT_SHRINK));
    if(!cutA){cutA=document.createElement('canvas');cutA.width=cw;cutA.height=ch;cutB=document.createElement('canvas');cutB.width=cw;cutB.height=ch}
    const ca=cutA.getContext('2d'),cb=cutB.getContext('2d');ca.globalCompositeOperation='copy';ca.drawImage(idm.c,X0,Y0,cw,ch,0,0,cw,ch);
    cb.globalCompositeOperation='copy';cb.drawImage(cutA,0,0);cb.globalCompositeOperation='destination-in';
    for(const [ox,oy] of [[k,0],[-k,0],[0,k],[0,-k]])cb.drawImage(cutA,ox,oy);
    x.drawImage(cutB,0,0)}
   else x.drawImage(idm.c,X0,Y0,cw,ch,0,0,cw,ch);
   x.globalCompositeOperation='source-over';
  }
 };
 if(local){const queued=bleedL.filter(q=>q.dampWash211);if(queued.length>=5)queued[0].t0=now-queued[0].dur}
 L.upd(now+60);
 bleedL.push(L);
}
function wetWash(s,ink,col,o){if(ink.solid||ink.fluid||ink.etch)return;const sp=o&&o.dye;
 const Pt=stroke.pts||[],rr=R();if(Pt.length<4)return;
 const stainy=(pen.ink==='stain'||pen.ink==='bleed')&&lum(hex(col))<.3,
  dcol=sp?mixHex(o.dye,col,.12):stainy?mixHex(pen.ink==='bleed'?'#6b42c8':'#5e38b8',col,.35):col,
  runK=Math.max(.75,ink.run||.9);
 buildWetField();
 wetDyeCurtain(s,ink,col,dcol);
 /* non-black wet inks also pool a translucent haze in busy overlapping parts */
 if(!sp){const P=dpr,pad=18,x0=Math.max(0,Math.floor((stroke.x0-pad)*P)),y0=Math.max(0,Math.floor((stroke.y0-pad)*P)),w=Math.min(stk.c.width-x0,Math.ceil((stroke.x1-stroke.x0+pad*2)*P)),h=Math.min(stk.c.height-y0,Math.ceil((stroke.y1-stroke.y0+pad*2)*P));if(w>=4&&h>=4)busyHaze(x0,y0,w,h,dcol,.36,performance.now())}
 /* runs on a wet wall come from the live film at the letter's edge (flowRelease), where the wall's water joins the bead */
 /* mark the stroke area wet so it dries naturally */
 markWet((stroke.x0+stroke.x1)/2,(stroke.y0+stroke.y1)/2,Math.max(12,rr*1.5),.5,filmTau(pen.wet||pen.ink)*1.5)}
/* STAIN inks (OTR 070 etc.): the dark dye dries to a violet cast over the whole mark */
let BLOOMNZ=null;
function getBloomNoise(ctx){
 if(!BLOOMNZ){
  const s=128,c=document.createElement('canvas');c.width=s;c.height=s;
  const g=c.getContext('2d'),im=g.createImageData(s,s),d=im.data;
  /* smooth multi-octave tileable organic noise: breaks up bleed halo into wispy tendrils, never square */
  for(let y=0;y<s;y++)for(let x=0;x<s;x++){
   const u=x/s,v=y/s,n1=n(8,8,u,v),n2=n(20,20,u,v),n3=n(48,48,u,v);
   const val=clamp(.28+.54*n1+.28*n2+.18*n3-.22,0,1);
   const a=Math.round(Math.pow(val,1.15)*255),i=(y*s+x)*4;
   d[i]=255;d[i+1]=255;d[i+2]=255;d[i+3]=a;
  }
  g.putImageData(im,0,0);BLOOMNZ=c;
 }
 return ctx.createPattern(BLOOMNZ,'repeat');
}
function organicBloom(s,col){if(pen&&pen.dryCol)return;
 if(demo||!stroke||!s)return;
 const ink=INK[pen.ink];if(!ink||ink.solid||ink.etch||ink.chrome||ink.fluid)return;
 const juice=Math.max(stroke.lv||0,pen.squeeze?(pen.sat||0):pen.valve?(pen.flow||0):flowNow(null));
 const over=Math.max(0,juice-.96);
 const pr=pen.props||{};
 const chem=(pr.bleedAdd||0)+(pr.ghostBoost||0)*.55;
 let blurR=0,al=0;
 if(s.wet){
  /* wet surfaces: keep edge bloom tight & subtle so the gravity-driven wetDyeCurtain leads instead of a uniform airbrush halo */
  if(juice<.62)return;
  const wK=clamp((juice-.62)/.75);
  blurR=1.8+wK*2.2+Math.min(1.4,chem*1.8);
  al=clamp(.14+wK*.12+over*.16+chem*.12,.12,.34);
 }else{
  /* dry walls: only blooms modestly when over-juiced AND mixed with penetrating/staining chemistry */
  const hasChem=chem>=.16||pen.ink==='bleed'||(pen.ink==='stain'&&(s.absorb>.06||over>.14));
  if(over<=.04||!hasChem)return;
  /* a dry, sealed wall (plastic, glass, gloss paint) gives the dye nothing to wick into: no airbrushed halo round the letter */if(s.absorb<.15)return;
  const dK=clamp(over/.55);
  blurR=1.8+dK*3.2+Math.min(1.6,chem*2.1)+(s.absorb*1.8);
  al=clamp(.15+dK*.24+chem*.22,.14,.44);
 }
 const P=dpr,pad=Math.ceil((blurR*3.4+14)*P);
 const x0=Math.max(0,Math.floor(stroke.x0*P)-pad),y0=Math.max(0,Math.floor(stroke.y0*P)-pad);
 const w=Math.min(stk.c.width-x0,Math.ceil((stroke.x1-stroke.x0)*P)+pad*2);
 const h=Math.min(stk.c.height-y0,Math.ceil((stroke.y1-stroke.y0)*P)+pad*2);
 if(w<4||h<4)return;
 const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
 /* two-pass padded blur along true stroke silhouette (zero square grid artifacts) */
 try{
  const _gB=s.wet&&upright?gDir():{x:0,y:0,m:0},_dxB=_gB.m>.15?(_gB.x/_gB.m)*blurR*.55*P:0,_dyB=_gB.m>.15?(_gB.y/_gB.m)*blurR*.55*P:0;
  x.filter=`blur(${(blurR*P).toFixed(1)}px)`;x.globalAlpha=.72;x.drawImage(stk.c,x0,y0,w,h,_dxB,_dyB,w,h);
  x.filter=`blur(${(blurR*.42*P).toFixed(1)}px)`;x.globalAlpha=.92;x.drawImage(stk.c,x0,y0,w,h,_dxB*.45,_dyB*.45,w,h);
  x.filter='none';
 }catch(_){x.drawImage(stk.c,x0,y0,w,h,0,0,w,h)}
 x.globalAlpha=1;
 /* tint with the ink's real chemical undertone */
 const isDk=typeof col==='string'&&col[0]==='#'&&lum(hex(col))<.22;
 const tint=pr.ghostCol||(isDk&&(pen.ink==='stain'||pen.ink==='bleed')&&(s.wet||s.absorb>.3)?'#5a35a6':col);
 x.globalCompositeOperation='source-in';x.fillStyle=tint;x.fillRect(0,0,w,h);
 /* organic feathery edge breakup using randomized tile offset per stroke */
 x.save();x.globalCompositeOperation='destination-in';
 const ox=(Math.random()*128)|0,oy=(Math.random()*128)|0;
 x.translate(ox,oy);x.fillStyle=getBloomNoise(x);x.fillRect(-ox,-oy,w,h);x.restore();
 /* keep the crisp letter body clean on top — bloom only radiates outward onto the wall */
 x.globalCompositeOperation='destination-out';
 x.drawImage(stk.c,x0,y0,w,h,0,0,w,h);
 x.drawImage(idm.c,x0,y0,w,h,0,0,w,h);
 x.globalCompositeOperation='source-over';
 bleedL.push({sid:stroke,c,x:x0,y:y0,t0:performance.now()+120,dur:s.wet?1700:2600,a:al,comp:'multiply'});
}
function stainDry(){/* new ink covers the violet cast still forming underneath, so overlaps don't double up */for(const L of bleedL)if(L.stain){const x=L.c.getContext('2d');x.save();x.globalCompositeOperation='destination-out';x.drawImage(stk.c,-L.x,-L.y);x.restore()}
 if(!(pen.ink==='stain'||pen.ink==='bleed')||lum(hex(color))>.3||(stroke&&stroke.split)||(stroke&&stroke.s&&!(stroke.s.wet||stroke.s.absorb>.3)))return;/* the violet cast is dye soaking into a porous or wet wall: on dry plastic it has nowhere to go */
 const P=dpr,pad=Math.ceil(4*P),x0=Math.max(0,Math.floor(stroke.x0*P)-pad),y0=Math.max(0,Math.floor(stroke.y0*P)-pad),w=Math.min(stk.c.width-x0,Math.ceil((stroke.x1-stroke.x0)*P)+pad*2),h=Math.min(stk.c.height-y0,Math.ceil((stroke.y1-stroke.y0)*P)+pad*2);if(w<2||h<2)return;
 const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');try{x.filter=`blur(${.8*P}px)`}catch(_){}x.drawImage(stk.c,x0,y0,w,h,0,0,w,h);x.filter='none';x.globalCompositeOperation='source-in';x.fillStyle=pen.ink==='bleed'?'#4a2f90':'#3b2a7c';x.fillRect(0,0,w,h);
 bleedL.push({c,x:x0,y:y0,t0:performance.now()+TAUS[pen.ink]*dryMul()*1400,dur:5000,a:.16,stain:1})}
/* after you stop buffing, the dye works back up through the wipe: a fainter ghost of the tag returns */
const ghostRet={t:0,x0:1e9,y0:1e9,x1:-1,y1:-1,k:0,cap:0,vio:0};
/* new paint goes ON TOP of a ghost that's still coming back: cut the fresh stroke out of the returning ghost, so every
   letter written over a buff looks the same however the timing fell */

function ghostFire(force){if(!ghostRet.t||(!force&&(performance.now()-ghostRet.t<350||down)))return;const x0=Math.max(0,Math.floor(ghostRet.x0)),y0=Math.max(0,Math.floor(ghostRet.y0)),w=Math.min(baked.c.width,Math.ceil(ghostRet.x1))-x0,h=Math.min(baked.c.height,Math.ceil(ghostRet.y1))-y0,k=ghostRet.k;
 const vio=ghostRet.vio;ghostRet.t=0;ghostRet.x0=ghostRet.y0=1e9;ghostRet.x1=ghostRet.y1=-1;ghostRet.k=0;ghostRet.cap=0;ghostRet.vio=0;if(w<4||h<4||k<.02)return;
 const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');try{x.filter=`blur(${1.4*dpr}px)`}catch(_){}x.drawImage(ghost.c,x0,y0,w,h,0,0,w,h);x.filter='none';
 try{const im=x.getImageData(0,0,w,h),dd=im.data,th=(pad.th||0)+Math.PI/2,cx=Math.cos(th),sy=Math.sin(th),ph=Math.random()*9,S=3.2*dpr;for(let i=0;i<dd.length;i+=4){if(!dd[i+3])continue;const px=(i>>2)%w,py=(i>>2)/w|0,u=(px*cx+py*sy)/S;dd[i+3]*=.62+.38*(.5+.5*Math.sin(u+ph))*(.6+.4*Math.sin(u*.37+ph*2))}x.putImageData(im,0,0)}catch(_){}
 const g=ghost.x;g.save();g.setTransform(1,0,0,1,0,0);g.clearRect(x0,y0,w,h);g.restore();
 {/* a stain doesn't jump back: a faint first show, then the dye keeps wicking up through the wiped film for minutes */const c2=document.createElement('canvas');c2.width=w;c2.height=h;c2.getContext('2d').drawImage(c,0,0);const n0=performance.now();
 bleedL.push({c,x:x0,y:y0,t0:n0+150,dur:2500,a:k*.4,slow:1},{c:c2,x:x0,y:y0,t0:n0+2650,dur:11500,a:k*.6/(1-k*.4),slow:1})}/* about 15 s from the last rub to the full ghost */if(!saidGhost++)toast('The tag is ghosting back through the buff')}
setInterval(()=>ghostFire(false),500);
let saidGhost=0;
function runBleed(now){if(!bleedQ.length)return;const bx=baked.x;
 for(let i=bleedQ.length-1;i>=0;i--){const q=bleedQ[i];if(now<q.t)continue;q.t=now+220+Math.random()*120;q.k++;if(q.ghost&&q.k===1&&!saidGhost++)toast('The dye ink is ghosting back through the buff');
  {const r=q.rr*2.2*Math.min(1.5,.7+q.k*.12);bx.save();bx.globalAlpha=q.ghost?.05:.06;bx.translate(q.x+(Math.random()-.5)*4,q.y+(Math.random()-.5)*4);bx.rotate(Math.random()*TAU);bx.drawImage(feather(q.col),-r,-r,2*r,2*r);bx.restore()}if(q.k>=q.max)bleedQ.splice(i,1)}
 dirty=true}

const pad={load:0,col:null,th:0};
