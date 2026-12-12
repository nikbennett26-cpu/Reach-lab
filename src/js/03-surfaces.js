/* ---------- surfaces ---------- */
/* shared per-tile hash for the Bathroom tile wall: which of the NxN tiles in one texture repeat are
   flush/glossy enough to throw a hard streak, and that streak's own angle/width. Hashed off the tile's
   own grid index (not continuous noise) so it's identical whether read once while baking the static
   texture (sunk/shadow for the matte tiles) or read every frame by the tilt-reactive gloss overlay
   (the moving highlight on the flush ones) — both need the exact same "which tiles are glossy" answer. */
function tileHash3(ti,tj){
 const h1=((Math.sin(ti*12.9898+tj*78.233)*43758.5453)%1+1)%1,
  h2=((Math.sin(ti*39.3468+tj*11.135)*24634.6345)%1+1)%1,
  h3=((Math.sin(ti*4.898+tj*7.23)*53758.5453)%1+1)%1,
  h4=((Math.sin(ti*93.989+tj*67.345)*12934.8415)%1+1)%1;
 return{gloss:Math.pow(h1,4),streakW:.1+h3*.14,aF:.3+h4*.75,seed:h2};
}
/* real handmade tile is never an even NxN grid: rows and columns vary a little in width, not a uniform
   repeat. Shared boundary positions (as fractions of the texture, 0..1) so the baked texture, the grout
   mask and the gloss overlay all line up on the same irregular grid instead of drifting apart. */
let _tgbN=-1,_tgb=null;
/* GROUT: exact joint geometry — the same lines gen() draws: one texture repeat is TS/dpr CSS px, tiles are uneven
   (tileGridB), and each joint is GROUT_HW of a tile wide on each side. dx/dy: signed distance (px) from the nearest
   vertical/horizontal joint's centre line; xj/yj: that line; hw: half the joint's width; jr/jc: which joint it is */
const GROUT_HW=.04,GROUT_DEPTH=1.5/* mm: a recessed bathroom grout line */;
function groutAt(x,y,s){const N=(s&&s.tileN)||5,{colB,rowB}=tileGridB(N),P=TS/dpr,u=x/P,v=y/P,fu=u-Math.floor(u),fv=v-Math.floor(v);
 let dx=1e9,dy=1e9,jr=0,jc=0;
 for(let i=0;i<=N;i++){const a=(fu-colB[i])*P,b=(fv-rowB[i])*P;
  if(Math.abs(a)<Math.abs(dx)){dx=a;jc=(Math.floor(u)+(i===N?1:0))*N+(i%N)}
  if(Math.abs(b)<Math.abs(dy)){dy=b;jr=(Math.floor(v)+(i===N?1:0))*N+(i%N)}}
 return {dx,dy,xj:x-dx,yj:y-dy,hw:GROUT_HW*P/N,jr,jc}}
/* ink soaking along a groove: capillary wicking goes as sqrt(surface tension / viscosity), so runny ink travels further */
function groutWick(ctx,x0,y0,horiz,L,w,col,a){if(L<1.5||!ctx||typeof col!=='string'||col[0]!=='#')return;ctx.save();
 const g=horiz?ctx.createLinearGradient(x0-L,0,x0+L,0):ctx.createLinearGradient(0,y0-L,0,y0+L),c0=rgbaOf(col,0),c1=rgbaOf(col,a);
 g.addColorStop(0,c0);g.addColorStop(.3,c1);g.addColorStop(.5,c1);g.addColorStop(.7,c1);g.addColorStop(1,c0);ctx.fillStyle=g;ctx.globalCompositeOperation='source-over';
 ctx.beginPath();if(horiz)ctx.rect(x0-L,y0-w/2,2*L,w);else ctx.rect(x0-w/2,y0-L,w,2*L);ctx.fill();ctx.restore()}
function tileGridB(N){if(_tgb&&_tgbN===N)return _tgb;_tgbN=N;const jit=.3,
  pos=(i,seed)=>{if(i<=0)return 0;if(i>=N)return 1;const h=((Math.sin(i*12.9898+seed)*43758.5453)%1+1)%1-.5;return i/N+h*jit/N};
 const colB=[],rowB=[];for(let i=0;i<=N;i++){colB.push(pos(i,3.1));rowB.push(pos(i,47.7))}
 return _tgb={colB,rowB}}
/* RUST STREAKS (reference photo of real grotty tile): rust bleeds out of a vertical grout joint and runs
   straight down for several tiles, fading and thickening unevenly along its length — a thin streaky band
   hugging one joint, not a blotch spread across the whole face. A handful of fixed bands, each anchored
   just off one of tileGridB's own joint positions so it reads as leaking from that joint. */
let _rustB=null,_rustBN=-1;
function rustBands(N,colB){if(_rustB&&_rustBN===N)return _rustB;_rustBN=N;const bands=[],hs=(k,seed)=>((Math.sin(k*12.9898+seed)*43758.5453)%1+1)%1;
 /* cream-white tile reference: a couple of faint, short water-stain trickles, not a bold rust bleed
    down every joint — narrower and shorter-lived than the earlier rust-wall version */
 for(let k=0;k<2;k++){const j=1+Math.floor(hs(k,7.7)*(N-1)),side=hs(k,19.3)<.5?-1:1,jit=hs(k,31.1)-.5,
   xc=clamp(colB[j]+side*.018+jit*.014,.02,.98),w=.016+hs(k,41.9)*.018,seed=k*53.7+9.1;
  bands.push({xc,w,seed})}
 return _rustB=bands}
const SURF=[
 {id:'glass',name:'Glass window',absorb:0,rough:0,repel:.8,flex:0,gx:1,gen(u,v){const k=n(32,32,u,v),f=n(128,128,u,v);return[k,104+6*f,110+6*f,114+6*f]},
  scene(x,X,Y,W,H){let r=11;const Q=()=>(r=(Math.imul(r,1103515245)+12345)>>>0)/4294967296;x.save();
   const g=x.createLinearGradient(X,Y,X,Y+H);g.addColorStop(0,'#c3c8ca');g.addColorStop(.42,'#8b9295');g.addColorStop(1,'#33383b');x.fillStyle=g;x.fillRect(X,Y,W,H);
   for(let i=0;i<16;i++){const cx=X+Q()*W,cy=Y+H*(.2+Q()*.8),rr=Math.min(W,H)*(.08+Q()*.3),warm=Q()<.25,rg=x.createRadialGradient(cx,cy,0,cx,cy,rr);
    rg.addColorStop(0,warm?'rgba(255,238,205,.32)':'rgba(18,22,25,.38)');rg.addColorStop(1,warm?'rgba(255,238,205,0)':'rgba(18,22,25,0)');x.fillStyle=rg;x.fillRect(cx-rr,cy-rr,2*rr,2*rr)}
   x.globalCompositeOperation='screen';for(let i=0;i<4;i++){const sx=X+Q()*W*1.2,wd=40+Q()*140;x.globalAlpha=.05+Q()*.08;x.fillStyle='#fff';x.beginPath();x.moveTo(sx,Y);x.lineTo(sx+wd,Y);x.lineTo(sx+wd-H*.55,Y+H);x.lineTo(sx-H*.55,Y+H);x.fill()}
   x.globalAlpha=.35;const e=x.createLinearGradient(X,Y,X,Y+H*.06);e.addColorStop(0,'rgba(255,255,255,.5)');e.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=e;x.fillRect(X,Y,W,H*.06);x.restore()}},
 {id:'plastic',name:'Black plastic',absorb:0,rough:.02,repel:.7,flex:.2,gx:1,gen(u,v){const k=n(128,128,u,v);return[n(20,20,u,v),38+5*k,40+5*k,45+5*k]}},
 {id:'wplastic',name:'White plastic',absorb:0,rough:.02,repel:.7,flex:.2,gx:1,gen(u,v){const k=n(128,128,u,v),m=n(16,16,u,v);return[n(20,20,u,v),238+6*k-4*m,238+6*k-4*m,234+6*k-4*m]}},
 /* painted steel street furniture (reference photos): enamel over sheet steel, so ink sits on top like plastic,
    but the paint is old — scraped, buffed and scratched, with ghosts of earlier tags and grime that collects low */
 {id:'gmetal',name:'Grey utility box',absorb:.01,rough:.05,repel:.65,flex:0,gx:1,gen(u,v){
   const k=n(128,128,u,v),m=n(12,12,u,v),dirt=clamp(Math.pow(n(3,3,u,v),1.3)*.9),
    /* scratches: thin streaks keyed into the paint, mostly sideways from keys and buffing pads */
    sc=Math.pow(n(5,90,u+.3,v),10)*.9+Math.pow(n(70,6,u,v+.7),12)*.6,
    /* old white scuffs and half-buffed tag ghosts sitting in the paint */
    sf=Math.pow(n(7,9,u+1.7,v+2.2),5)*.8,gh=Math.pow(n(10,4,u+4.1,v+.9),6)*.5,
    b=150+5*k-6*m-26*dirt+34*sf-12*gh+16*sc;
   return[.35+.08*k-.25*sc,b-1,b+1,b-1]}},
 {id:'gbox',name:'Green electric box',absorb:.005,rough:.03,repel:.7,flex:0,gx:1,gen(u,v){
   /* satin green enamel: fine orange-peel texture, a soft sun-faded wash and the odd chip down to grey primer */
   const k=n(128,128,u,v),op=n(48,48,u,v),fade=n(2,3,u,v),chip=Math.pow(n(26,26,u+2.3,v+5.1),14),sc=Math.pow(n(6,60,u+.5,v),14)*.5,
    l=1+.04*op+.03*k+.1*fade+.25*sc;
   const r=46*l,g=106*l,bl=80*l;return[.4+.1*op-.3*chip,r+(150-r)*chip*.8,g+(156-g)*chip*.8,bl+(150-bl)*chip*.8]}},
 {id:'tile',name:'Bathroom tile',absorb:.04,rough:.08,repel:.6,flex:0,gx:1,tileN:5,noLedge:1,
  /* tile runs floor to ceiling in the reference photos — no sill/shelf across it, so drips just run out past the bottom of the view */
  /* square ceramic tile with recessed grout joints: TILE_N tiles per texture repeat, each tile a touch
     different in shade/gloss (real tile is never perfectly uniform), grout a shade darker with a soft
     bevel so it reads as a recessed line rather than a painted stripe. Matched against the cream-white
     bathroom-tile reference photo: tile faces stay close to clean off-white (the grime there is mild),
     while the grout itself carries most of the dirt — fine black specks baked into the recessed line
     (mineral/mould grit that never fully washes out) plus a couple of faint, patchy tan water-stains
     bleeding a short way down from a joint, not a bold rust bleed. runDrips() snaps its seam-catch to
     this same TILE_N so drips actually pause/pool right at the joints, the way they do in a real tag. */
  gen(u,v){const N=5,{colB,rowB}=tileGridB(N);
    let ti=0;while(ti<N-1&&u>=colB[ti+1])ti++;let tj=0;while(tj<N-1&&v>=rowB[tj+1])tj++;
    const fu0=(u-colB[ti])/(colB[ti+1]-colB[ti]),fv0=(v-rowB[tj])/(rowB[tj+1]-rowB[tj]),gw=.04,
    /* a sine wobble along the joint's length read as a literal wavy squiggle rather than "less even" —
       the irregular tile sizing from tileGridB (uneven colB/rowB spacing) is what actually gives the
       "movement in the vertices" look; keep the joint itself a plain straight line */
    fu=fu0,fv=fv0,
    onJoint=fu<gw||fu>1-gw||fv<gw||fv>1-gw,
    /* which tiles are flush (glossy) vs a hair lower (matte) is a FIXED physical trait of each tile —
       baked here as a sunk depth + soft shadow. The actual bright streak itself is drawn live, over the
       top, by the tilt-reactive overlay below (buildTileGloss/compose), so the glint moves with the
       phone instead of being painted on; gen() only needs to know whether this tile is a candidate. */
    gloss=tileHash3(ti,tj).gloss,
    sunk=1-gloss,cornerD=Math.min(fu0,fv0),
    innerShadow=Math.pow(Math.max(0,1-cornerD/.14),1.4)*sunk*.8,
    /* grottiness: a smooth low wash, a sharper higher-contrast octave, and each tile's own random grime
       bias — real grime collects unevenly, some tiles noticeably worse than the one next to them, not a
       smooth gradient drifting across the whole wall */
    grime=n(3,3,u,v),gr2=n(7,7,u,v),gr3=n(17,17,u,v),tileGrime=tileHash3(ti,tj).seed,
    dirt=clamp(Math.pow(grime,1.15)*.38+gr2*.28+Math.pow(gr3,1.7)*.32+(tileGrime-.4)*.5,0,1.3),
    du=Math.min(fu0,1-fu0),dv=Math.min(fv0,1-fv0),edgeD=Math.min(du,dv),bleed=Math.pow(Math.max(0,1-edgeD/.12),1.5),
    /* a rust streak's own strength: near-zero off its band, uneven (never flat) along its length, and a
       little heavier right under each joint it crosses before thinning on its way to the next one */
    rust=(()=>{let r=0;for(const bnd of rustBands(N,colB)){const d=Math.min(Math.abs(u-bnd.xc),Math.abs(u-bnd.xc+1),Math.abs(u-bnd.xc-1)),f=Math.max(0,1-d/bnd.w);if(f<=0)continue;
     const along=.55+.55*n(1,26,.5,v*5+bnd.seed),joint=.6+.4*Math.pow(1-fv0,1.8);r=Math.max(r,Math.pow(f,1.3)*along*joint)}return clamp(r)})();
   /* the grout line is recessed and darker, but it's still a flat, fully-reachable groove — a nib or
      spray gets ink into it just as easily as the glazed face (more easily, being porous), so its height
      sits in the same working range as the tile face rather than the near-zero "unreachable pit" value
      used elsewhere for things like rough concrete bumps. That old near-zero value was rejecting ink
      almost entirely (inkPat() skips depositing colour below a per-stroke height threshold), which is
      why painted letters showed clean, unpainted grout lines cutting through solid colour. */
   /* a short, pale tan trickle — not the earlier saturated rust bleed — pulled in over whatever's
      already there; kept distinct from gold ink's own bright metallic look (that's a live chrome
      render, this is a flat matte stain), so a gold drip crossing one still reads as gold */
   const rustTint=(r,g,b)=>rust<=0?[r,g,b]:[r+(176-r)*rust*.6,g+(150-g)*rust*.62,b+(120-b)*rust*.65];
   /* fine black grit baked into the recessed line — the mineral/mould speckling that collects in real
      grout and never fully washes out, read against the cream-tile reference photo. High-frequency
      noise pushed through a steep power reads as sparse dark flecks rather than a smooth gradient */
   const fleck=Math.pow(n(64,58,u+3.1,v+7.4),7)*.85+Math.pow(n(23,21,u+11.2,v+2.6),5)*.3;
   if(onJoint){const lit=fu<gw||fv<gw,b=(lit?162:134)-42*dirt-72*fleck;/* grimy grout reads as dirty/mildewed (a flat, slightly cool dark grey), not warm amber — kept well clear of golds and
      other warm ink colours so a gold or brass drip doesn't melt into a similarly-toned "rust" stain */const[jr,jg,jb]=rustTint(b-2*dirt,b-4-6*dirt,b-5-7*dirt);return[.42-.08*dirt,jr,jg,jb]}
   const shade=n(N,N,u,v),fine=n(96,96,u,v),rtint=9*dirt+7*bleed,/* kept close to neutral grey rather than warm amber, for the same reason as the grout above */
    /* cream-white tile reference: a lighter, warmer base than the old grey ceramic, with a touch less
       all-over dirt on the face since the grime here collects mostly in the grout, not the glaze */
    b=228+14*shade+5*fine-(22*dirt+12*bleed)-16*innerShadow-6*sunk,[fr,fg,fb]=rustTint(b+rtint*.1+5,b-1-6*innerShadow+1,b-5-rtint*.45-10*innerShadow-6);
   return[.5+.16*fine-.3*dirt-.1*sunk,fr,fg,fb]},
  scene(x,X,Y,W,H){let r=19;const Q=()=>(r=(Math.imul(r,1103515245)+12345)>>>0)/4294967296;x.save();
   const g=x.createLinearGradient(X,Y,X,Y+H);g.addColorStop(0,'rgba(255,255,252,.14)');g.addColorStop(.4,'rgba(255,255,252,.02)');g.addColorStop(1,'rgba(0,0,0,.1)');x.fillStyle=g;x.fillRect(X,Y,W,H);
   /* broader grime/water-stain blotches, rust-brown, multiplied in so they read as dirt sitting
      on the glaze rather than a flat colour change. the glossy streaks themselves are a tilt-reactive
      overlay (see buildTileGloss/compose), not drawn here. Mixed sizes and a few sharper, darker spots
      (not just the same soft wash repeated) reads as real patchy grime rather than one even tint. */
   x.globalCompositeOperation='multiply';for(let i=0;i<12;i++){const cx=X+Q()*W,cy=Y+Q()*H,sharp=Q()<.3,
     rr=Math.min(W,H)*(sharp?.03+Q()*.07:.07+Q()*.2),rg=x.createRadialGradient(cx,cy,0,cx,cy,rr);
    rg.addColorStop(0,`rgba(${sharp?'126,104,86':'152,146,134'},${(sharp?.16:.08)+Q()*.14})`);rg.addColorStop(1,'rgba(152,146,134,0)');x.fillStyle=rg;x.fillRect(cx-rr,cy-rr,2*rr,2*rr)}
   x.globalCompositeOperation='source-over';
   x.restore()}},
 {id:'stairs',name:'Subway stairwell',absorb:.06,rough:.28,repel:.15,flex:0,gx:1,
  /* ribbed grey panel lining an underground stairwell: fine vertical ribs, panel seams, grime that's been rubbed and rained on */
  gen(u,v){const rib=.5+.5*Math.cos(u*40*TAU+Math.sin(v*3*TAU)*.15),seam=(u*2%1)<.01||(v*2%1)<.008,g1=n(6,6,u,v),g2=n(24,48,u,v),f=n(128,128,u,v),dirt=Math.pow(g1,1.6)*.7+g2*.3,
    base=150-32*dirt+16*rib-10*(1-rib)+6*f;if(seam)return[.0,88+10*f,90+10*f,94+10*f];return[.25+.55*rib+.2*f,base,base+2,base+6]},
  scene(x,X,Y,W,H){x.save();/* overhead strip light: bright near the top, falling off down the wall */const g=x.createLinearGradient(X,Y,X,Y+H);g.addColorStop(0,'rgba(255,255,250,.22)');g.addColorStop(.35,'rgba(255,255,250,.05)');g.addColorStop(1,'rgba(0,0,0,.28)');x.globalCompositeOperation='soft-light';x.fillStyle=g;x.fillRect(X,Y,W,H);
   /* old buffed stains and water marks run down between the ribs */let r=7;const Q=()=>(r=(Math.imul(r,1103515245)+12345)>>>0)/4294967296;x.globalCompositeOperation='multiply';for(let i=0;i<40;i++){const cx=X+Q()*W,cy=Y+Q()*H*.6,w=6+Q()*46,h=H*(.15+Q()*.55),lg=x.createLinearGradient(0,cy,0,cy+h);lg.addColorStop(0,'rgba(60,62,66,0)');lg.addColorStop(.2,`rgba(60,62,66,${(.1+Q()*.2).toFixed(2)})`);lg.addColorStop(1,'rgba(60,62,66,0)');x.fillStyle=lg;x.fillRect(cx,cy,w,h)}x.restore()}}];
let wetSet=new Set();
function wetOf(s){ensure(s);if(!s.wv){s.wv=Object.create(s);Object.assign(s.wv,{name:'Wet '+s.name.toLowerCase(),wet:1,absorb:s.absorb>.3?Math.min(.8,s.absorb+.25):0})}return s.wv}
function V(s){return wetSet.has(s.id)?wetOf(s):s}
function ensure(s){if(s.tile)return s;const c=document.createElement('canvas');c.width=c.height=TS;const x=c.getContext('2d'),im=x.createImageData(TS,TS),h=new Float32Array(TS*TS);
 let mn=9,mx=-9,m=[0,0,0];
 for(let y=0;y<TS;y++)for(let i=0;i<TS;i++){const r=s.gen(i/TS,y/TS),k=y*TS+i;h[k]=r[0];if(r[0]<mn)mn=r[0];if(r[0]>mx)mx=r[0];
  im.data[k*4]=r[1];im.data[k*4+1]=r[2];im.data[k*4+2]=r[3];im.data[k*4+3]=255;m[0]+=r[1];m[1]+=r[2];m[2]+=r[3]}
 const sp=mx-mn||1;for(let k=0;k<h.length;k++)h[k]=(h[k]-mn)/sp;
 x.putImageData(im,0,0);s.tile=c;s.h=h;s.mean=m.map(v=>v/(TS*TS));s.pats={};return s}

/* ---------- Bathroom tile wall: tilt-reactive glint + ink-in-the-grout staining ----------
   Both read the same grid/hash as gen() above (tileN, tileHash3) so they line up with the baked texture. */
function tileJointMaskC(s){if(s.jointC)return s.jointC;const N=s.tileN||5,{colB,rowB}=tileGridB(N),cell=TS/N,gw=.04,bw=Math.max(1,gw*cell),
  c=document.createElement('canvas');c.width=c.height=TS;const x=c.getContext('2d');x.fillStyle='#000';
 for(let i=0;i<=N;i++){const p=colB[i]*TS,q=rowB[i]*TS;for(const off of[-TS,0,TS]){x.fillRect(p-bw+off,0,2*bw,TS);x.fillRect(0,q-bw+off,TS,2*bw)}}
 return s.jointC=c}
let _tgCv=null,_tgTilt=[9,9],_tgPat=null;
function tileGlossPattern(s){const N=s.tileN||5,{colB,rowB}=tileGridB(N),cell=TS/N,
  changed=!_tgPat||Math.abs((tileTilt.x||0)-_tgTilt[0])+Math.abs((tileTilt.y||0)-_tgTilt[1])>.004;
 if(!changed)return _tgPat;
 _tgTilt=[tileTilt.x||0,tileTilt.y||0];
 if(!_tgCv){_tgCv=document.createElement('canvas');_tgCv.width=_tgCv.height=TS}
 const x=_tgCv.getContext('2d');x.clearRect(0,0,TS,TS);
 for(let tj=0;tj<N;tj++)for(let ti=0;ti<N;ti++){
  const{gloss,streakW,aF}=tileHash3(ti,tj);if(gloss<.1)continue;
  /* reference photos of real glazed tile show a broad, soft wash of sheen across the face — not a thin
     glinting line — that slides a little within the tile and holds wherever you tilt to (tileTilt, not the
     chrome-ink tilt, which keeps re-centring to whatever angle you're currently holding) */
  const tx0=colB[ti]*TS,ty0=rowB[tj]*TS,tw=(colB[ti+1]-colB[ti])*TS,th=(rowB[tj+1]-rowB[tj])*TS,
   dx=(aF-.5)*2,dy=(.5-aF)*2*1.2,
   px=tw*.5+dx*cell*.2+(tileTilt.x||0)*cell*.62,py=th*.5+dy*cell*.2+(tileTilt.y||0)*cell*.62,
   rx=cell*(.58+streakW*.55),ry=rx*(.64+aF*.3),peak=Math.min(.8,gloss*.95);
  x.save();x.beginPath();x.rect(tx0,ty0,tw,th);x.clip();
  x.translate(tx0+px,ty0+py);x.scale(1,ry/rx);
  const rg=x.createRadialGradient(0,0,0,0,0,rx);
  rg.addColorStop(0,`rgba(255,255,255,${peak})`);rg.addColorStop(.55,`rgba(255,255,255,${peak*.4})`);rg.addColorStop(1,'rgba(255,255,255,0)');
  x.fillStyle=rg;x.beginPath();x.arc(0,0,rx,0,TAU);x.fill();x.restore()}
 _tgPat=dctx.createPattern(_tgCv,'repeat');_tgPat.setTransform(new DOMMatrix([1/dpr,0,0,1/dpr,0,0]));return _tgPat}
/* tile grout stain + glaze glint, kept between frames: the stain follows the committed ink (idm/baked), so it's rebuilt
   at most every 90 ms (a catch-up frame is scheduled when one is skipped); the glint also follows the tilt */
let tfxS=null,tfxG=null,tfxAt=-1e9,tfxKey='',tfxGT=null,tfxTO=0;
function drawTileWallFX(x){if(!bands||!bands.length)return;
 const tb=bands.filter(b=>b.s&&(b.s.id==='tile'||b.s.base==='tile'));if(!tb.length)return;
 const BW=baked.c.width,BH=baked.c.height;if(!BW||!BH)return;
 const now=performance.now(),key=BW+'x'+BH+'|'+tb.map(b=>[b.x,b.y,b.w,b.h,b.s.id].join(',')).join(';');
 const mk=c=>{if(!c)c=document.createElement('canvas');if(c.width!==BW||c.height!==BH){c.width=BW;c.height=BH}return c};
 const fresh=!tfxS||!tfxG||key!==tfxKey,ink=fresh||now-tfxAt>=90;
 const tl=[tileTilt.x||0,tileTilt.y||0],tiltCh=!tfxGT||Math.abs(tl[0]-tfxGT[0])+Math.abs(tl[1]-tfxGT[1])>.004;
 if(!ink&&!tfxTO)tfxTO=setTimeout(()=>{tfxTO=0;dirty=true},95);
 tfxS=mk(tfxS);tfxG=mk(tfxG);
 if(ink){tfxKey=key;tfxAt=now;
  /* stain the grout darker wherever ink actually sits on it (idm.c is the "where's ink" mask) — rebuilt from the current
     ink each time, so there's no risk of it darkening further each frame */
  const tx=tfxS.getContext('2d');tx.save();tx.setTransform(1,0,0,1,0,0);tx.globalCompositeOperation='source-over';tx.globalAlpha=1;tx.clearRect(0,0,BW,BH);
  tx.setTransform(dpr,0,0,dpr,0,0);
  for(const b of tb){const jp=tx.createPattern(tileJointMaskC(b.s),'repeat');jp.setTransform(new DOMMatrix([1/dpr,0,0,1/dpr,0,0]));tx.fillStyle=jp;tx.globalAlpha=.6;tx.fillRect(b.x,b.y,b.w,b.h)}
  tx.setTransform(1,0,0,1,0,0);tx.globalAlpha=1;tx.globalCompositeOperation='destination-in';tx.drawImage(idm.c,0,0);
  /* soaked grout is a deeper shade of the ink in it: multiply the inked joint by its own colour instead of by black */tx.globalCompositeOperation='source-in';tx.drawImage(baked.c,0,0);
  tx.restore()}
 if(ink||tiltCh){tfxGT=tl;
  /* the glazed glint itself, tied to the phone's tilt — only on bare tile: cut fully under glossy ink (which carries its
     own wet-look highlight) and by just over half under matte ink, which still reads a touch sheeny over bright glaze */
  const gx=tfxG.getContext('2d');gx.save();gx.setTransform(1,0,0,1,0,0);gx.globalCompositeOperation='source-over';gx.globalAlpha=1;gx.clearRect(0,0,BW,BH);
  gx.setTransform(dpr,0,0,dpr,0,0);
  for(const b of tb){gx.fillStyle=tileGlossPattern(b.s);gx.fillRect(b.x,b.y,b.w,b.h)}
  gx.setTransform(1,0,0,1,0,0);gx.globalCompositeOperation='destination-out';
  if(glL.c.width){gx.globalAlpha=1;gx.drawImage(glL.c,0,0)}
  gx.globalAlpha=.55;gx.drawImage(idm.c,0,0);gx.restore()}
 x.save();x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='multiply';x.globalAlpha=1;x.drawImage(tfxS,0,0);
 x.globalCompositeOperation='screen';x.globalAlpha=.85;x.drawImage(tfxG,0,0);x.restore();
 x.setTransform(1,0,0,1,0,0)}

/* Glass window is held back for now (sold later as an extra): hidden from the wall picker, nothing else about it changes. Remove 'glass' here to bring it back. */
const HIDE_SURF=new Set(['glass','tile','stairs']);/* tile & subway stairwell pulled from the wall picker for now — plain black/white plastic only */
const SURF_UI=SURF.filter(s=>!HIDE_SURF.has(s.id));
