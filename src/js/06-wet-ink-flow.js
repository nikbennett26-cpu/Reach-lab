/* ---------- WET-INK FLOW (thin-film model) ----------
   Ink lands as a film of some height in each 8px cell. A thin film is pinned by surface tension; anything above that
   is mobile and runs downhill, so ink collects at the bottom edges of letters, at slow spots, stroke ends and where you
   held the pen still. When a cell's surplus reaches bare wall below, it leaves as a drip — so drips start where the ink
   actually piled up. Pen speed throws some ink forward. Every cell dries on its own clock: as it dries the ink thickens
   (mobility falls with wetness²) until it freezes in place. */
let fh,fw,ft,fid,fcol,fRad,fk,fcd,fax,fay,frt,fpl,lyG,lyS,fsq,flowOn=false;const FPIN=.32;
function flowAlloc(){const n=GW*GH_;fh=new Float32Array(n);fw=new Float32Array(n);ft=new Float32Array(n).fill(3);fid=new Uint8Array(n);fcol=new Array(n);fRad=new Float32Array(n);fk=new Uint8Array(n);fcd=new Float32Array(n);fax=new Float32Array(n);fay=new Float32Array(n);frt=new Float32Array(n);fpl=new Float32Array(n);lyG=new Uint8Array(n);lyS=new Int32Array(n);fsq=new Float32Array(n);flowOn=false}
let LD=null;function ldCtx(){const w=Math.max(1,Math.ceil(baked.c.width/2)),h=Math.max(1,Math.ceil(baked.c.height/2));if(!LD||LD.width!==w||LD.height!==h){LD=document.createElement('canvas');LD.width=w;LD.height=h;const x=LD.getContext('2d');x.setTransform(dpr/2,0,0,dpr/2,0,0)}return LD.getContext('2d')}
/* INK LOAD: how much ink actually soaked into the wall at each spot — this is what a buff can't get out, so the ghost
   follows it (references: buffed stain tags). Light or fast strokes put little down and fade almost away; slow, heavy
   pressure soaks in; and where the nib lands to start a letter it floods, so letter starts stain hardest. */
/* REACHLAB-FIX 1: how much of the reference film one stamp lays. seg() spaces a chisel's stamps by its thickness and a wide round nib's more tightly than a bullet's; without this the film per cm followed the stamp count, not the nib */
/* REACHLAB-FIX C: half the width a chisel is laying across its direction of travel (a round nib: its radius) */
function chiselHW(){if(pen.tip!=='chisel'||!pen.th||!stroke)return R();const v=Math.hypot(stroke.vx||0,stroke.vy||0);if(v<.02)return R();const tx=stroke.vx/v,ty=stroke.vy/v,nx=-ty,ny=tx,a=nibBody515()?chiselContactAngle():angle*Math.PI/180,ux=Math.cos(a),uy=Math.sin(a),W=pen.w*MM/2*(1-leanNow*.28),T=Math.max(.5,pen.th*MM/2*(1-leanNow*.6));return clamp(Math.abs(W*(nx*ux+ny*uy))+Math.abs(T*(-nx*uy+ny*ux)),T,R())}
function stampK(){const k=INK[pen.ink];if(!k||k.solid)return 1;const st=pen.tip==='chisel'?Math.max(.9,pen.th*MM*.11):Math.max(.6,pen.w*MM*(pen.dauber?.18:pen.w>12?.12:.15));return clamp(st/Math.max(.6,pen.w*MM*.28),.05,1.5)}
function loadDeposit(x,y,spd,f,kS){if(demo)return;const c=ldCtx(),r=pen.w*MM/2*curScale;const pe=lastPT==='pen'?pressNow:.45+.55*pressNow;
 let st=1;if(stroke){const lp=stroke.ldP;stroke.ldL=(stroke.ldL||0)+(lp?Math.hypot(x-lp.x,y-lp.y):0);stroke.ldP={x,y};st=1+(pen.squeeze?1.3:2.4)*Math.exp(-stroke.ldL/(r*1.6+2))}
 c.globalAlpha=Math.min(.6,(.003+.2*Math.pow(pe,2.4))*Math.min(1.4,f)*st/(1+Math.min(3,spd)*1.7))*(kS||1);c.fillStyle='#fff';c.beginPath();c.arc(x,y,r*(st>1.4?(pen.squeeze?.78:1.08):1)/* a squeezer's landing dot sits inside the line */,0,TAU);c.fill();c.globalAlpha=1}
/* steel-tip paint pens lay a thick self-levelling line of enamel-like paint: glossy, with a raised edge */
function metalPaint(){return !!pen.metal&&!DYEINK[pen.ink]&&!INK[pen.ink].chrome&&!INK[pen.ink].solid}
/* a fine tip lays far too little ink to run: it never drips, whatever is in it */
const neverRuns=p=>!!p&&p.tip==='needle'&&!p.metal&&!p.squeeze;
function flowable(){const k=INK[pen.ink];return !!k&&!neverRuns(pen)&&!k.solid&&!k.etch&&!pen.dauber&&(!pen.metal||metalPrimed())}
/* a steel rollerball only feeds a run once it's fully primed — then the ball floods and it drips like any other pen, just a bit less */
function metalPrimed(){return pen.squeeze?(pen.sat??0)>=.9:flowNow(null)>=.95}
/* where the painted edge of the current nib is, below a point: walks across the tip at the given offset and returns the
   lowest point that is still ink (just inside it), using the real tip shape — a rotated chisel or a round nib */
function tipEdge(cx,cy,ox,oy,jit){const G=gDir(),vt=Math.abs(G.y)>=Math.abs(G.x),ux=vt?0:Math.sign(G.x)||1,uy=vt?Math.sign(G.y)||1:0,nx=-uy,ny=ux,sc=curScale;let dx=(ox-cx)*nx+(oy-cy)*ny+(jit||0),lo,hi;
 if(pen.tip==='chisel'){const a=nibBody515()?chiselContactAngle():angle*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a),hw=pen.w*MM*sc*(1-leanNow*.28)/2,ht=Math.max(.5,pen.th*MM*Math.max(.35,sc)*(1-leanNow*.6)/2),K=[[nx*ca+ny*sa,ux*ca+uy*sa,hw],[-nx*sa+ny*ca,-ux*sa+uy*ca,ht]],ext=hw*Math.abs(K[0][0])+ht*Math.abs(K[1][0]);
  dx=clamp(dx,-ext*.8,ext*.8);lo=-1e9;hi=1e9;for(const [na,ga,h] of K){if(Math.abs(ga)<1e-4)continue;const u=(h-dx*na)/ga,v=(-h-dx*na)/ga;lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v))}if(hi<lo||hi>1e8){lo=hi=0}}
 else{const r=pen.w*MM/2*sc*(pen.metal?1:1-leanNow*.32);dx=clamp(dx,-r*.8,r*.8);hi=Math.sqrt(r*r-dx*dx);lo=-hi}
 const sAl=hi-Math.min(1.5,(hi-lo)*.25);return [cx+dx*nx+sAl*ux,cy+dx*ny+sAl*uy]}
/* V87: silver on the ink shelf is a metallic pigment paint, not the legacy chrome ink key. */

// DRIPS ON THE iPAD, FED LIKE THE PHONE'S (the owner: "the drips on the phone are 10x better"). Two things starved them: the same hand covers
// 2-3 times more screen a second there, and a quick line is given little to drip; and a light Pencil reads 10-20% force where a finger
// always counts as a fair press. So the speed is judged against the screen, and a Pencil never feeds less than a finger does.
function padDrip616(){return calm612()&&(!playOn||pen._padDrip616===1)}
/* RUNS ON A BIG SCREEN (the owner: "way off the mark", "take forever"). Letters on an iPad are twice the size but the gaps between runs, their
   speed and the number allowed to move at once were a phone's, so a tag hung an even fence of runs that crept down in a queue for half a minute. */
function padRun621(){return padDrip616()&&(!playOn||pen._padRun621===1)}
/* The owner's letters on an iPad turned out to be about as big as on his phone, not twice (651, his pictures side by side: "the drips still look shit compared to a phone").
   The enlarged rules then cut every run to a stub. So where runs start, how big they are and how far they go is the phone's own code now; only the speed and the number
   moving at once stay an iPad's. Old recordings made with the enlarged rules still use them. */
function padBig651(){return padRun621()&&playOn&&pen._padPhone651!==1}
const PADSPEED621=3;/* how much faster runs travel there; how far they get is unchanged, because they dry on the same clock */
/* THE PHONE'S OWN RULES, ENLARGED (the owner: "can we not just make the drip mechanics copy over?"). Same gaps, same mix of sizes, same reach, all
   measured against the letters, which are about twice as big here. Lines are no wider, so a run has to go further on the same ink. */
const padScale622=()=>Math.max(1,screenPace610()*1.4);
/* a run that has finished still holds its place: without this a new one started right beside it, and the gaps filled up into a fence */
const padRoots621=[];
function padTaken621(x,y,sid,gap){const now=performance.now();for(let i=padRoots621.length-1;i>=0;i--){const r=padRoots621[i];if(r.sid===sid&&now-r.t<4e4&&Math.abs(r.y-y)<gap&&Math.hypot(r.x-x,r.y-y)<gap)return true}return false}
function padRooted621(x,y,sid){padRoots621.push({x,y,sid,t:performance.now()});if(padRoots621.length>400)padRoots621.splice(0,100)}
/* a long line holds several times the ink over any one spot, so on the phone's scale nearly every spot read as flooded and every run came out long */
const PADFEED622=4,PADGAP=.62;
/* a nib empties slower on an iPad, so it has to be squeezed a little fuller before it counts as flooded */
const denseAt622=()=>padBig651()?.62:.35;
/* a pen that is not flooded: a handful of runs, well apart, each carrying a different amount */
function padLean622(x,y){let h=(Math.imul(Math.round(x/17)+5,83492791)^Math.imul(Math.round(y/50)+11,73856093))>>>0;h=Math.imul(h^(h>>>15),0x45d9f3b)>>>0;const a=(h%997)/997,b=((h>>>10)%991)/991;return{gap:padScale622()*(1.1+1.9*a*a),size:.16+.84*b*b}}
/* stubs or long runs with little in between: that split is what makes the phone's drips look right */
const padSplit622=v=>clamp((v-.745)*3.2+.46);
/* what is left beside a run that has gone lets go as a short stub, as it does on the phone: about half the spots, once each */
function padStub622(x,y,sid){let h=(Math.imul(Math.round(x/9)+31,73856093)^Math.imul(Math.round(y/40)+7,83492791)^Math.imul((sid|0)+13,19349663))>>>0;h=Math.imul(h^(h>>>15),0x45d9f3b)>>>0;return((h>>>8)%1000)<560&&!padTaken621(x,y,sid,7.5)}
/* ROLLERBALL RUNS: a small ball at full squeeze floods every spot alike, so most runs went the same long way and hung like a comb. Same number of
   runs, but the flood is judged harder and neighbours differ, and each run has its own reach and width (rollVary623). */
function rollRun623(){return !!pen&&pen.tip==='roller'&&!!pen.squeeze&&(!playOn||pen._rollRun623===1)}
const hash623=(a,b)=>{let h=(Math.imul(a+101,73856093)^Math.imul(b+57,83492791))>>>0;h=Math.imul(h^(h>>>15),0x45d9f3b)>>>0;return((h>>>7)%1009)/1009};
const rollSplit623=(v,gx)=>clamp((v-.62)*1.7+.46+(hash623(gx,3)-.5)*.75);
function rollVary623(x,y){const a=hash623(Math.round(x/3),Math.round(y/9)),b=hash623(Math.round(x/3),Math.round(y/9)+400);return{reach:.38+1.5*a*a,wide:.78+.5*b}}
function dripPress616(probe){return !probe&&lastPT==='pen'&&pen&&pen.squeeze&&padDrip616()?Math.max(pressNow,.50+.22*pressNow):pressNow}
const DRYFULL=1.55,FULLK=1.65;function flowDeposit(x,y,spd,f,s,dwell,probe,kS){const pressNow=dripPress616(probe);if(!probe&&padDrip616()){spd/=screenPace610()*1.45;if(lastPT==='pen'&&pen?.squeeze)f*=Math.max(1,.94/(.62+.5*pressSlow))}if(!probe&&(!fh||demo||!upright||!flowable()))return;/* a pen that is running low or dry lays no pooled landing dot, lift-off bead or drip: those were the solid flat-edged blobs on its streaky lines */if(!probe&&pen&&!pen.squeeze){const _lw=Math.max(((.3-(pen.life??1))/.25),(((pen.tipDry||0)-.25)*1.4));if(_lw>.12)return;if(_lw>0)f*=1-_lw*4}if(!probe&&stroke&&stroke.gap577>0)f*=1-(calm612()?.25:.75)*stroke.gap577;/* a line stretched thin by speed has little left to drip */if(!probe&&DRY524>.004){if(DRY524>.16)return;f*=1-DRY524*5}/* unmixed squeezer ink: the wet film carries less pigment, so its pools and end dots come out as thin as the line */if(pen)f*=1-.75*unmixK(pen);/* Bernoulli nozzle discharge + speed/dwell local wetness: fast light dry strokes stay clean; slow, pressed, or paused spots pool and drip */const ink=INK[pen.ink],fl=fluidOf(pen.ink),_hw=chiselHW(),r=_hw*curScale*.9,
  dw=Math.max(0,dwell||(stroke&&stroke.dwell)||0),
  /* Kinematic turn/corner pooling: sharp bends & reversals decelerate the nib and pile up 2.4x film thickness */
  turnBoost=(()=>{if(!stroke||!stroke.pts||stroke.pts.length<6)return 1;const P=stroke.pts,n=P.length;const ax=P[n-4]-P[n-6],ay=P[n-3]-P[n-5],bx=P[n-2]-P[n-4],by=P[n-1]-P[n-3],la=Math.hypot(ax,ay),lb=Math.hypot(bx,by);if(la<1.5||lb<1.5)return 1;const dot=clamp((ax*bx+ay*by)/(la*lb),-1,1);return 1+Math.pow(clamp((.78-dot)/1.78,0,1),1.25)*1.40})(),
  /* Wide speed-to-thickness contrast (h ~ Q/v): fast whips stay lean unless heavy over-squeeze (>108%) floods the nozzle */
  sqFlood=pen.squeeze?clamp(((pen.sat??0)-1)/.5,0,1):0,/* any squeeze over 100% floods the nib a little: more the higher it goes */
  slowBase=1/(1+Math.pow(Math.min(4.0,spd)*1.85,1.62)),
  /* a full bottle (100%) still lays down a wet film at tag speed: it shouldn't take slowing down to get a few drips at the end */satFloor=pen.squeeze?(clamp(((pen.sat??0)-.9)/.1)*.55+((pen.sat??0)>1?.14:0))*(.35+.65/(1+Math.pow(Math.min(4,spd)*.8,1.5))):0,
  /* DECELERATION: ink entrained at speed is delivered where the nib slows down - it piles up at stops, hooks and the ends of strokes */decel=(()=>{if(!stroke||!(stroke.vl>.3))return 1;const dv=clamp((stroke.vl-spd)/stroke.vl,0,1);return 1+1.25*Math.pow(dv,1.3)*clamp(stroke.vl/1.4)})(),
  _spG=1.35/(1+.6*Math.pow(Math.min(4,spd),1.2)),/* REACHLAB-FIX A: an over-squeezed pen still lays more per cm when it's dragged slowly (h ~ Q/v) */slow=Math.max(slowBase,sqFlood*.68*_spG,satFloor*_spG)*turnBoost*decel,dwellBoost=1+Math.min(2.6,dw*2.15),
  dP=Math.max(.05,(pen.squeeze?(.28+pressNow*1.35)*(0.45+.55*(pen.sat??0)):pen.valve?(.22+Math.max(0,pen.flow-.4)*1.35+pressNow*.6):(.18+pressNow*.42))*(pen.adjust?Math.pow((pen.vs||3)/3,1.25):1)),
  vBern=fl.cd*Math.sqrt(2*dP/Math.max(.4,fl.rho)),
  juice=(pen.valve?.65+Math.max(0,pen.flow-.65)*1.4:1)*(pen.squeeze?.68+(pen.sat??0)*.32+pressNow*.52:1)*(pen.adjust?Math.pow((pen.vs||3)/5,1.5)*1.5:1)*clamp(.56+.44*vBern,.48,1.5),
  lvl=pen.valve?pen.flow:pen.squeeze?(pen.sat??0):0,pF=clamp((pressNow-.42)/.45),prK=clamp((lvl-.90)/.10),sqOver=pen.squeeze?Math.max(0,lvl-1):0,sqDrip=pen.squeeze?(lvl<.16?0:lvl<1?(clamp((lvl-.14)/.22,0,1)*(.56+.44*Math.pow(clamp(lvl),.85))):(1.45+sqOver*1.3)):1,
  /* on dry walls, require either real pressure, slow speed, or dwell to flood; wet walls still run freely */
  fw0=prK*(s.wet?(.65+.35*pF):(.24+.76*Math.max(pF,pen.squeeze?.3:0,clamp(sqOver*1.6),clamp(1-spd*1.4)*.55,clamp(dw/.35)*.85))),
  dryCalm=.62,/* the nib lays the same ink on a wet wall: the extra liquid there is the wall's own water (added where beads let go) */
  /* pen and finger follow the Squeeze bar exactly: 'no drips' lays none, 'some drips' a few, 'full drip' a full row, rising with the % */penPg=(!probe&&pen.squeeze)?(()=>{const dm=dripMeter();const sv=pen.sat??0,highDye=!s.wet&&isDyeInk(ink)?Math.pow(clamp((sv-1.15)/.35),1.4)*.8:0,floor=!s.wet&&localFilmEligible(s,pen.ink)?v124Floor(sv):0;if(!dm||dm.p1==null)return dm?Math.max(highDye,floor):1;if(sv<dm.p1)return Math.max(highDye,floor);const s2=dm.p2==null?dm.cap:dm.p2;const f=sv<s2?.12+.43*clamp((sv-dm.p1)/Math.max(.02,s2-dm.p1)):.55+.45*Math.pow(clamp((sv-s2)/Math.max(.05,dm.cap-s2)),.8);return Math.max(f*f,highDye,floor)})():1,
<<<<<<< Updated upstream
  dk0=(ink.drip??.6)*(.7+.6*inkProfile().runny),dk0f=(dk0+(1-dk0)*(pen.squeeze?clamp(((pen.sat??0)-1)/.25):0))*(1+1.3*paintFlood()),/* squeezing past 100% forces the excess out whatever the ink: an over-squeezed paint floods too (reference tags OSCAR, LUBER, BTM) *//* how much a drip carries: the ink type's base, scaled by the brew's Runny */amt=.078*sqDrip*dryCalm*dwellBoost*Math.pow(clamp(f,0,1.6),2)*(.55+pressNow*.85)*(.28+.72*Math.max(pF,prK*.68))*(1+prK*.38)*Math.pow(dripLife(),1.3)*juice*(dk0f+fw0*(Math.max(dk0f,.55)*FULLK*(1.2+Math.max(0,lvl-1)*1.7)-dk0f))*(1-s.absorb*.85)*slow*(_hw/7.5+.42+fw0*Math.max(0,DRYFULL-_hw/7.5-.42))*bindDripK()*(kS?Math.min(1.5,kS*R()/Math.max(.5,_hw)):1)*(1+.6*bedIn())*(ink.chrome?.5:1)*(pen.metal?.65:pen.tip==='bullet'&&!s.wet?.85:1)*(pen.squeeze&&lvl>1?1+.3*clamp(sqOver/.1):1)*penPg*(probe?1:1+.4*hardPress516()),tau=(2.2+(TAUS[pen.ink]||1.5)*2.6)*(pen.props&&pen.props.tauMul?pen.props.tauMul:1),id=Object.keys(INK).indexOf(pen.ink)+1,col=curCol(),thick=THICK()?1:0;
 /* V87: progressively feed the local film, not the rendered opacity or a fabricated run length. */
 const fullFeed=pen.squeeze&&!s.wet&&localFilmEligible(s,pen.ink)?v123Flood(lvl):0;const silverFeed=(pen.squeeze&&!s.wet&&isDyeInk(ink)?1+0.85*Math.pow(clamp((lvl-1)/.5),1.35):1);/* V109: extra dye film at deliberate over-squeeze; no change to normal flow or rendered coverage. */
 if(probe)return amt*silverFeed*(1+2.15*fullFeed);/* dripMeter asks what a stroke would lay down, without laying it */
 /* momentum: part of the ink is thrown ahead along the stroke */if(stroke){stroke.lv=Math.max(stroke.lv||0,lvl);stroke.pmax=Math.max(stroke.pmax||0,pressNow)}const S=stroke,v=S&&S.v?Math.min(2.5,S.v):0,ax=v>.05?S.vx/v:0,ay=v>.05?S.vy/v:0,ahead=Math.min(r*1.1,v*r*.7);
 const mat230=v120Field?.id===s.id&&!s.wet?v120Field.micro230:null,dry125=v125DryK(s),_pcg=probe?null:panelContactGeom();
 const tint128=thinCol(pen.ink,col,.3),local128=localFilmEligible(s,pen.ink),opaque128=silverFinishActive()||!!INK[pen.ink].chrome;
 const put=(px,py,a,rr,own)=>{for(let gy=Math.max(0,Math.floor((py-rr)/C));gy<=Math.min(GH_-1,Math.floor((py+rr)/C));gy++)for(let gx=Math.max(0,Math.floor((px-rr)/C));gx<=Math.min(GW-1,Math.floor((px+rr)/C));gx++){const dx128=gx*C+C/2-px,dy128=gy*C+C/2-py,dd128=dx128*dx128+dy128*dy128;
 if(dd128>(rr+C*.5)*(rr+C*.5))continue;const d=Math.sqrt(dd128);const i=gy*GW+gx,_has=!!(inkG[i]||fh[i]>.05);/* POOLING: every extra layer laid over wet or dry ink adds more film than the one before, so a place crossed three or four times holds a thick pool that hangs and runs */if(!_has)lyG[i]=0;const _sd=S?(S.sid||0):0,_own=!!_sd&&lyS[i]===_sd;if(!_sd||lyS[i]!==_sd){lyS[i]=_sd;lyG[i]=_has?Math.min(6,(lyG[i]||1)+1):1}/* WET OVER WET: laid across ink that has not set yet (an earlier stroke, not this one), the film is thicker where they cross and runs sooner. Thin, runny inks (low tau) gain most; a thick binder-rich paint holds and gains little *//* DAB RULE: ink laid on the same spot a third time (or more) always builds enough film to let go, even a thick ink that never runs: one run per stroke, longer for runnier ink */if(!local128&&S&&_has&&!_own&&lyG[i]>=3&&!S.dabD&&!(S.s&&S.s.absorb>.6)){S.dabD=1;try{const _rn=inkProfile().runny,_rh=rheoFor(pen.ink,pen.props,penRecipe());_rh.thx=.12+.3*_rn;drip(px,py,.9+.25*(lyG[i]-3)+.7*_rn,{force:1,lenK:.5+.6*_rn,rh:_rh})}catch(_){}}const _pw=(_has&&!_own&&fw[i]>.2)?fw[i]:0,_ov=(_has?1+(.45+.2*prK)*Math.min(4,Math.max(1,lyG[i]-1)):1)*(1+_pw*.9*(thick?.45:1)*clamp(1.15-(tau-3)/14,.35,1.15));/* DAMP PATCH: ink laid where the buff left solvent/water is thinned by it, so it holds more liquid, runs sooner and stays wet longer */const _wa=(!probe&&water)?Math.min(1,water[i]||0):0;const _pcx=gx*C+C/2,_pcy=gy*C+C/2,_pdist=_pcg&&_pcy<_pcg.end?Math.min(Math.abs(_pcx-_pcg.x),Math.abs(_pcy-(_pcg.ys[0]??Infinity)),Math.abs(_pcy-(_pcg.ys[1]??Infinity))):Infinity,_pcf=1-(pen.squeeze&&!pen.metal?.40:.72)*clamp(1-_pdist/Math.max(1,C*.65));const _localOv=local128?(1+(_pw>0?.95*_pw*Math.min(2,Math.max(1,lyG[i]-1)):0)):_ov;const mi=mat230?microSample230(s,_pcx,_pcy):-1;const dep230=mi<0?1:(mat230.dep[mi]||128)/128,dt230=mi<0?1:1-.49*mat230.matte[mi]/255;const added=dep230*a*(1-d/(rr+C))*_localOv*(1+_wa*1.3)*_pcf,oldH=fh[i],oldW=fw[i],oldT=ft[i],oldCol=fcol[i];fh[i]+=added;fw[i]=1;ft[i]=tau*(1+_wa)*dry125*dt230;fid[i]=id;fcol[i]=tint128;if(window.HSPhysicsV3&&_pw>.2&&oldH>.05){const wetMass=oldH*oldW,k=added/Math.max(.001,wetMass+added);fw[i]=clamp((wetMass+added)/Math.max(.001,oldH+added));ft[i]=oldT*(1-k)+ft[i]*k;if(oldCol&&oldCol!==fcol[i])fcol[i]=mixHex(oldCol,fcol[i],v128Mix(k,oldW,s,!!DYEINK[pen.ink],opaque128));}/* V4: bounded directional wet-film shear, once per crossing cell. */if(window.HSPhysicsV4&&_pw>.2&&oldH>.05&&v>.08&&added>0){const ox=Math.abs(ax)>=Math.abs(ay)?Math.sign(ax):0,oy=ox?0:Math.sign(ay),xx=gx+ox,yy=gy+oy;if((ox||oy)&&xx>=0&&xx<GW&&yy>=0&&yy<GH_){const j=yy*GW+xx;if(fh[j]>.05&&fw[j]>.15){const mobile=clamp((_pw-.2)/.8),move=Math.min(oldH*.22*mobile*mobile*clamp(v/1.2)*(thick?.55:1)*(1-s.absorb*.8),added*.8,fh[i]*.25);if(move>.001){const h=fh[j],total=h+move,k=move/total,wet=fw[i];fh[i]-=move;fh[j]=total;fw[j]=clamp(fw[j]*(1-k)+wet*k);ft[j]=(ft[j]||tau)*(1-k)+ft[i]*k;if(fcol[i])fcol[j]=fcol[j]&&fcol[j]!==fcol[i]?mixHex(fcol[j],fcol[i],k):fcol[i];fRad[j]=Math.max(fRad[j]||0,_hw);}}}}fRad[i]=_hw;fk[i]=thick;fsq[i]=((oldH*oldW)*(fsq[i]||0)+added*((!probe&&pen.squeeze)?(pen.sat??0):0))/Math.max(.00001,oldH*oldW+added);/* the squeeze where this bit of line was drawn, for how close its drips hang */if(own||!frt[i]||fh[i]<=a){const e=tipEdge(x,y,gx*C+C/2,gy*C+C/2,(Math.random()-.5)*C*.6);fax[i]=e[0];fay[i]=e[1];frt[i]=1}}};
=======
  dk0=(ink.drip??.6)*(.7+.6*inkProfile().runny),dk0f=(dk0+(1-dk0)*(pen.squeeze?clamp(((pen.sat??0)-1)/.25):0))*(1+1.3*paintFlood()),/* squeezing past 100% forces the excess out whatever the ink: an over-squeezed paint floods too (reference tags OSCAR, LUBER, BTM) *//* how much a drip carries: the ink type's base, scaled by the brew's Runny */amt=.078*sqDrip*dryCalm*dwellBoost*Math.pow(clamp(f,0,1.6),2)*(.55+pressNow*.85)*(.28+.72*Math.max(pF,prK*.68))*(1+prK*.38)*Math.pow(dripLife(),1.3)*juice*(dk0f+fw0*(Math.max(dk0f,.55)*FULLK*(1.2+Math.max(0,lvl-1)*1.7)-dk0f))*(1-s.absorb*.85)*slow*(_hw/7.5+.42+fw0*Math.max(0,DRYFULL-_hw/7.5-.42))*bindDripK()*(kS?Math.min(1.5,kS*R()/Math.max(.5,_hw)):1)*(1+.6*bedIn())*(ink.chrome?.5:1)*(pen.metal?.65:pen.tip==='bullet'&&!s.wet?.85:1)*(pen.squeeze&&lvl>1?1+.3*clamp(sqOver/.1):1)*penPg,tau=(2.2+(TAUS[pen.ink]||1.5)*2.6)*(pen.props&&pen.props.tauMul?pen.props.tauMul:1),id=Object.keys(INK).indexOf(pen.ink)+1,col=curCol(),thick=THICK()?1:0;
 /* V87: progressively feed the local film, not the rendered opacity or a fabricated run length. */
 const fullFeed=pen.squeeze&&!s.wet&&localFilmEligible(s,pen.ink)?v123Flood(lvl):0;const silverExtra=silverOverPrime(s),silverFeed=(1+2.2*Math.pow(silverExtra,1.2))*(pen.squeeze&&!s.wet&&isDyeInk(ink)?1+0.85*Math.pow(clamp((lvl-1)/.5),1.35):1);/* V109: extra dye film at deliberate over-squeeze; no change to normal flow or rendered coverage. */
 if(probe)return amt*silverFeed*(1+2.15*fullFeed);/* dripMeter asks what a stroke would lay down, without laying it */
 /* momentum: part of the ink is thrown ahead along the stroke */if(stroke){stroke.lv=Math.max(stroke.lv||0,lvl);stroke.pmax=Math.max(stroke.pmax||0,pressNow)}const S=stroke,v=S&&S.v?Math.min(2.5,S.v):0,ax=v>.05?S.vx/v:0,ay=v>.05?S.vy/v:0,ahead=Math.min(r*1.1,v*r*.7);
 const dry125=v125DryK(s),_pcg=probe?null:panelContactGeom();
 const tint128=thinCol(pen.ink,col,.3),local128=localFilmEligible(s,pen.ink),opaque128=!!silverExtra||silverFinishActive()||!!INK[pen.ink].chrome;
 const put=(px,py,a,rr,own)=>{for(let gy=Math.max(0,Math.floor((py-rr)/C));gy<=Math.min(GH_-1,Math.floor((py+rr)/C));gy++)for(let gx=Math.max(0,Math.floor((px-rr)/C));gx<=Math.min(GW-1,Math.floor((px+rr)/C));gx++){const dx128=gx*C+C/2-px,dy128=gy*C+C/2-py,dd128=dx128*dx128+dy128*dy128;
 if(dd128>(rr+C*.5)*(rr+C*.5))continue;const d=Math.sqrt(dd128);const i=gy*GW+gx,_has=!!(inkG[i]||fh[i]>.05);/* POOLING: every extra layer laid over wet or dry ink adds more film than the one before, so a place crossed three or four times holds a thick pool that hangs and runs */if(!_has)lyG[i]=0;const _sd=S?(S.sid||0):0,_own=!!_sd&&lyS[i]===_sd;if(!_sd||lyS[i]!==_sd){lyS[i]=_sd;lyG[i]=_has?Math.min(6,(lyG[i]||1)+1):1}/* WET OVER WET: laid across ink that has not set yet (an earlier stroke, not this one), the film is thicker where they cross and runs sooner. Thin, runny inks (low tau) gain most; a thick binder-rich paint holds and gains little *//* DAB RULE: ink laid on the same spot a third time (or more) always builds enough film to let go, even a thick ink that never runs: one run per stroke, longer for runnier ink */if(!local128&&S&&_has&&!_own&&lyG[i]>=3&&!S.dabD&&!(S.s&&S.s.absorb>.6)){S.dabD=1;try{const _rn=inkProfile().runny,_rh=rheoFor(pen.ink,pen.props,penRecipe());_rh.thx=.12+.3*_rn;drip(px,py,.9+.25*(lyG[i]-3)+.7*_rn,{force:1,lenK:.5+.6*_rn,rh:_rh})}catch(_){}}const _pw=(_has&&!_own&&fw[i]>.2)?fw[i]:0,_ov=(_has?1+(.45+.2*prK)*Math.min(4,Math.max(1,lyG[i]-1)):1)*(1+_pw*.9*(thick?.45:1)*clamp(1.15-(tau-3)/14,.35,1.15));/* DAMP PATCH: ink laid where the buff left solvent/water is thinned by it, so it holds more liquid, runs sooner and stays wet longer */const _wa=(!probe&&water)?Math.min(1,water[i]||0):0;const _pcx=gx*C+C/2,_pcy=gy*C+C/2,_pdist=_pcg&&_pcy<_pcg.end?Math.min(Math.abs(_pcx-_pcg.x),Math.abs(_pcy-(_pcg.ys[0]??Infinity)),Math.abs(_pcy-(_pcg.ys[1]??Infinity))):Infinity,_pcf=1-(pen.squeeze&&!pen.metal?.40:.72)*clamp(1-_pdist/Math.max(1,C*.65));const _localOv=local128?(1+(_pw>0?.95*_pw*Math.min(2,Math.max(1,lyG[i]-1)):0)):_ov;const added=a*(1-d/(rr+C))*_localOv*(1+_wa*1.3)*_pcf,oldH=fh[i],oldW=fw[i],oldT=ft[i],oldCol=fcol[i];fh[i]+=added;fw[i]=1;ft[i]=tau*(1+_wa)*dry125;fid[i]=id;fcol[i]=tint128;if(window.HSPhysicsV3&&_pw>.2&&oldH>.05){const wetMass=oldH*oldW,k=added/Math.max(.001,wetMass+added);fw[i]=clamp((wetMass+added)/Math.max(.001,oldH+added));ft[i]=oldT*(1-k)+ft[i]*k;if(oldCol&&oldCol!==fcol[i])fcol[i]=mixHex(oldCol,fcol[i],v128Mix(k,oldW,s,!!DYEINK[pen.ink],opaque128));}/* V4: bounded directional wet-film shear, once per crossing cell. */if(window.HSPhysicsV4&&_pw>.2&&oldH>.05&&v>.08&&added>0){const ox=Math.abs(ax)>=Math.abs(ay)?Math.sign(ax):0,oy=ox?0:Math.sign(ay),xx=gx+ox,yy=gy+oy;if((ox||oy)&&xx>=0&&xx<GW&&yy>=0&&yy<GH_){const j=yy*GW+xx;if(fh[j]>.05&&fw[j]>.15){const mobile=clamp((_pw-.2)/.8),move=Math.min(oldH*.22*mobile*mobile*clamp(v/1.2)*(thick?.55:1)*(1-s.absorb*.8),added*.8,fh[i]*.25);if(move>.001){const h=fh[j],total=h+move,k=move/total,wet=fw[i];fh[i]-=move;fh[j]=total;fw[j]=clamp(fw[j]*(1-k)+wet*k);ft[j]=(ft[j]||tau)*(1-k)+ft[i]*k;if(fcol[i])fcol[j]=fcol[j]&&fcol[j]!==fcol[i]?mixHex(fcol[j],fcol[i],k):fcol[i];fRad[j]=Math.max(fRad[j]||0,_hw);}}}}fRad[i]=_hw;fk[i]=thick;fsq[i]=((oldH*oldW)*(fsq[i]||0)+added*((!probe&&pen.squeeze)?(pen.sat??0):0))/Math.max(.00001,oldH*oldW+added);/* the squeeze where this bit of line was drawn, for how close its drips hang */if(own||!frt[i]||fh[i]<=a){const e=tipEdge(x,y,gx*C+C/2,gy*C+C/2,(Math.random()-.5)*C*.6);fax[i]=e[0];fay[i]=e[1];frt[i]=1}}};
>>>>>>> Stashed changes
 /* V83: let the existing film store the local contact history, not a global stroke score. */const contactK=local128?(.38+.62*clamp(Math.max(1-spd/1.35,pF,Math.min(1,dw/.22),(turnBoost-1)/1.4,(decel-1)/1.25))) :1;const feedK=contactK+(1-contactK)*.92*fullFeed;put(x,y,amt*.7*feedK*silverFeed*(1+2.15*fullFeed),r,1);if(ahead>1)put(x+ax*ahead,y+ay*ahead,amt*.3*feedK*silverFeed*(1+2.15*fullFeed),r*.7,0);flowOn=true}
/* A FIRM TOUCHDOWN STARTS A DRIP. Pressure at the very instant of contact is unreliable (the finger patch is still small and the reading is
   averaged with the last lift-off), so the landing is judged from the raw peak over the first ~90 ms. If it was a firm press and the nib
   has ink, a bead is seeded on the nib's lower edge, sized against this ink's own breakaway threshold (so thick paint makes a slow fat
   drop and thin ink a small one) and the thin-film solver releases it. It does NOT need the squeeze above 100%: a new letter re-grabs flow.
   A firm touchdown also tops the squeeze back up toward (never past) 100%, so a long tag doesn't run the bar flat. */
function landPulse(S){
 if(!S||S.landDone)return;S.landDone=1;
 /* RE-GRAB: every new stroke squeezes the bottle again as the finger lands. How far it pulls Squeeze % back up depends on how hard
    you press: a light touch tops it up a little, a firm one brings it most of the way back. Only ever lifts a level that has sagged. */
 /* V59: re-priming is performed once at touchdown in begin(), not on this delayed bead pulse. */
 if(demo||!fh||!upright||!S.p0||!flowable())return;
 /* how hard the nib met the wall. A phone only reports pressure from how much fingertip is on the glass, so an ordinary firm landing
    counts from about a third of the scale. On a squeezer above 100% the bottle is already pushing ink into the ball, so even a light
    touchdown puts a bead on the wall (most letters, not every one) */
 const sat=pen.squeeze?(pen.sat??0):pen.valve?pen.flow:1,pk=Math.max(S.pPeak||0,pressNow),
  hard0=Math.max(clamp((pk-.32)/.33),pen.squeeze?clamp((sat-.98)/.14)*.75:0),hard=(()=>{if(!pen.squeeze)return hard0;const dm=dripMeter();return dm&&(dm.s1==null||sat<dm.s1)?Math.min(hard0,clamp((pk-.62)/.3)):hard0})();/* REACHLAB-FIX 3: in the bar's green zone only a genuinely hard stab drips on landing */if(hard<=.05||Math.random()>.4+.6*hard)return;
 const
  load=pen.squeeze?clamp((sat-.2)/.35):pen.valve?clamp((pen.flow-.3)/.45):clamp(flowNow(null)),
  land=hard*load*dripLife()*Math.min(1.2,(INK[pen.ink].drip??.6)*(.7+.6*inkProfile().runny))*(pen.valve?.7:1)*(pen.metal?.65:1);S.land=land;
 if(land<.12)return;
 const G=gDir();if(G.flat||G.m<.14)return;
 const s=S.s||surfAt(S.p0.x,S.p0.y),fl=fluidOf(pen.ink),thick=THICK()?1:0,gEff=Math.max(.3,gEffOf(G.m)),
  pin=FPIN*(.68+.32*fl.gamma),thr=(s.wet?(thick?.74:.42):(thick?.92:.58))*fl.gamma+fl.ty*.60,
  target=pin+(thr/(fl.rho*gEff))*(1.04+.45*land)*(.94+Math.random()*.12),
  e=tipEdge(S.p0.x,S.p0.y,S.p0.x,S.p0.y,0),gx=Math.floor(e[0]/C),gy=Math.floor(e[1]/C),
  vt=Math.abs(G.y)>=Math.abs(G.x),lx=vt?1:0,ly=vt?0:1,
  tau=(2.2+(TAUS[pen.ink]||1.5)*2.6)*(pen.props&&pen.props.tauMul?pen.props.tauMul:1),id=Object.keys(INK).indexOf(pen.ink)+1,col=curCol();
 for(const k of [0,-1,1]){const x=gx+lx*k,y=gy+ly*k;if(x<0||y<0||x>=GW||y>=GH_)continue;const i=y*GW+x,t=k?target*.55:target;
  if(fh[i]<t)fh[i]=t;fw[i]=1;ft[i]=tau;fid[i]=id;fcol[i]=thinCol(pen.ink,col,.3);fRad[i]=R();fk[i]=thick;
  if(!k){fax[i]=e[0];fay[i]=e[1];frt[i]=1}}
 flowOn=true;dirty=true}
/* ...and when a firmly-landed stroke is finished without a run of its own, the ink that pooled where it touched down gutters down its own
   stroke and lets go from the lowest edge (drip() walks down the stroke's own ink to its underside) */
function landRun(S){
 if(!S||!S.land||S.landRan||demo||!upright||!S.p0||tool!=='draw'||!flowable())return;S.landRan=1;
 {const _rh=rhFor(pen.ink),_st=rheoAt(_rh,0,S.s&&S.s.wet),_s=S.s||surfAt(S.p0.x,S.p0.y),_V=Math.min(1.6,.5+.8*S.land)*VK,_g=beadGeo(_rh,_V,R()/MM*.5,_s);if(slideSpeed(_rh,_st,_V,_g,gEffOf(gDir().m),_s)<=0)return}/* the touch-down pool only runs if it's heavy enough to beat the pinning */
 if(drips.some(d=>d.sid===S.sid&&!d.soft&&!d.wash))return;
 drip(S.p0.x,S.p0.y+R()*.4,Math.min(1.6,.5+.8*S.land))}
/* film bookkeeping for moving ink q from cell i to j (colour, ink type, nib size and drying travel with it) */
function fMove(i,j,q,kw){if(window.HSPhysicsV5){q=Math.min(Math.max(0,q),fh[i]);if(q<=0)return;const h=fh[j],total=h+q,k=q/total,w=fw[i]*kw;v124Carry(i,j,q,h);fh[i]-=q;fh[j]=total;fw[j]=clamp(fw[j]*(1-k)+w*k);ft[j]=h>0?(ft[j]||ft[i])*(1-k)+ft[i]*k:ft[i];if(h<=0){fid[j]=fid[i];fcol[j]=fcol[i];fRad[j]=fRad[i];fk[j]=fk[i]}else if(fcol[i]&&fcol[j]&&fcol[i]!==fcol[j])fcol[j]=mixHex(fcol[j],fcol[i],k);return}const wasE=fh[j]<=0;v124Carry(i,j,q,fh[j]);fh[i]-=q;fh[j]+=q;fw[j]=Math.max(fw[j],fw[i]*kw);ft[j]=ft[i];fid[j]=wasE?fid[i]:(fid[j]||fid[i]);fcol[j]=wasE?fcol[i]:(fcol[j]||fcol[i]);fRad[j]=wasE?fRad[i]:(fRad[j]||fRad[i]);fk[j]=wasE?fk[i]:(fk[j]||fk[i])}
/* capillary length squared (mm^2) of an ink: l_c^2 = gamma/(rho*g) */
function capL2(ty){const rh=rhFor(ty);return rh._lc2??(rh._lc2=rh.gam/(rh.rho*9.81)*1e6)}
/* film curvature (discrete Laplacian of film height) with no-flux edges: the letter's outline holds the film in */
function lapF(x,y){const k=y*GW+x,h0=fh[k];let L=0,n;
 if(x>0){n=k-1;if(inkG[n]||fh[n]>0)L+=fh[n]-h0}if(x<GW-1){n=k+1;if(inkG[n]||fh[n]>0)L+=fh[n]-h0}
 if(y>0){n=k-GW;if(inkG[n]||fh[n]>0)L+=fh[n]-h0}if(y<GH_-1){n=k+GW;if(inkG[n]||fh[n]>0)L+=fh[n]-h0}return L}
/* V22: modest surface-specific mobility, contact-line retention and lateral levelling.
   [retained film, gravity mobility, lateral mobility, contact-angle hysteresis].
   These are empirical tuning factors, not measured material constants. */
<<<<<<< Updated upstream
const hs22Surface=Object.freeze({glass:[.91,1.10,1.16,.88],plastic:[1.02,.98,.98,1.02],wplastic:[.96,1.04,1.06,.96],door:[1.07,.94,.93,1.07],gbox:[1.04,.97,.96,1.04],rbox:[1.06,.95,.94,1.06],unit:[1.08,.93,.92,1.08],van:[1,.99,.99,1],tunnel:[.95,1.04,1.05,.95],alley:[1.12,.89,.88,1.12],tmap:[.94,1.06,1.08,.94],reddoor:[1.085,.93,.93,1.1],shop:[.94,1.04,1.06,.94],tube:[.95,1.03,1.02,.95],sticker:[1.18,.83,.89,1.18],tile:[1.05,.94,1.02,1.06],stairs:[1.15,.88,.88,1.13]});
=======
const hs22Surface=Object.freeze({glass:[.91,1.10,1.16,.88],plastic:[1.02,.98,.98,1.02],wplastic:[.96,1.04,1.06,.96],door:[1.07,.94,.93,1.07],gbox:[1.04,.97,.96,1.04],rbox:[1.06,.95,.94,1.06],unit:[1.08,.93,.92,1.08],alley:[1.12,.89,.88,1.12],tmap:[.94,1.06,1.08,.94],reddoor:[1.085,.93,.93,1.1],shop:[.94,1.04,1.06,.94],tube:[.95,1.03,1.02,.95],sticker:[1.18,.83,.89,1.18],tile:[1.05,.94,1.02,1.06],stairs:[1.15,.88,.88,1.13]});
>>>>>>> Stashed changes
const hs22Neutral=[1,1,1,1];
function hs22Factors(s){return window.HSPhysicsV22&&!s.wet?(hs22Surface[s.id]||hs22Neutral):hs22Neutral}
const hs25Neighbours=[[-1,0,1],[1,0,1],[0,-1,1],[0,1,1],[-1,-1,.7],[1,-1,.7],[-1,1,.7],[1,1,.7]];
// Below the retention threshold the film can cure in place; there is no
// mobile excess to feed a later run. Live runs retain their source film.
function pendingFilmRun209(){
 if(!flowOn||!fh)return false;
 const keys=Object.keys(INK),G=gDir();if(G.flat||G.m<.14)return false;
 for(let i=0;i<fh.length;i++){
  if(fh[i]<FPIN*.60||fw[i]<.04)continue;
  const s=surfAt(i%GW*C+C/2,Math.floor(i/GW)*C+C/2),fl=fluidOf(keys[fid[i]-1]||pen.ink);
  if(fh[i]>FPIN*(.68+.32*fl.gamma)*hs22Factors(s)[0])return true;
 }
 return false
}
function flowStep(dt){if(!flowOn||!fh)return;dt=Math.min(dt,.05);const G=gDir(),vert=Math.abs(G.y)>=Math.abs(G.x),ddx=vert?0:Math.sign(G.x),ddy=vert?Math.sign(G.y):0,ldx=-ddy,ldy=ddx,keys=Object.keys(INK),now=performance.now();let any=false;
 /* Navier-Stokes thin-film lubrication solver: flux Q ~ (rho*g*h^3)/(3*mu_eff) + lateral pressure-gradient spreading */
 const ys=ddy>0?[GH_-1,-1,-1]:[0,GH_,1],xs=ddx>0?[GW-1,-1,-1]:[0,GW,1];
 for(let gy=ys[0];gy!==ys[1];gy+=ys[2])for(let gx=xs[0];gx!==xs[1];gx+=xs[2]){const i=gy*GW+gx;if(fh[i]<=0)continue;any=true;
  fw[i]*=Math.exp(-dt/(ft[i]*clamp(fh[i]/FPIN,.5,6)));/* drying time scales with film thickness *//* a swelling bead is thick enough to hold its solvent, so it doesn't dry out while it waits to drop */if(fw[i]<.04){fh[i]=0;fsq[i]=0;fid[i]=0;fcol[i]=null;fRad[i]=0;fk[i]=0;frt[i]=0;continue}
<<<<<<< Updated upstream
  if(fastDry&&!down&&fcd[i]>now)fcd[i]=Math.max(now,fcd[i]-(window.__hs9Extra||0));
  const ty=keys[fid[i]-1]||pen.ink,fl=fluidOf(ty),s=surfAt(gx*C+C/2,gy*C+C/2),sf=hs22Factors(s),mi=microSample230(s,gx*C+C/2,gy*C+C/2),mm=mi>=0?v120Field.micro230:null,pin=FPIN*(.68+.32*fl.gamma)*sf[0]*(mm?1+.37*mm.pool[mi]/255:1);
=======
  if(window.HSPhysicsV7&&fastDry&&!down&&!window.HSPhysicsV9)continue; /* V8 only: cure film without releasing new fingers */
  if(window.HSPhysicsV9&&fastDry&&!down&&fcd[i]>now)fcd[i]=Math.max(now,fcd[i]-(window.__hs9Extra||0));
  const ty=keys[fid[i]-1]||pen.ink,fl=fluidOf(ty),s=surfAt(gx*C+C/2,gy*C+C/2),sf=hs22Factors(s),pin=FPIN*(.68+.32*fl.gamma)*sf[0];
>>>>>>> Stashed changes
  const ex=fh[i]-pin;if(ex<=0)continue;
  const muEff=fl.mu/Math.max(.08,Math.pow(fpl[i]>0?Math.max(fw[i],.6):fw[i],1.65));
  /* Phone laid flat: no downhill pull — excess wet ink pools & melts isotropically into the tag */
  if(G.flat||G.m<.14){
   if(ex>.08){
    for(const [ox,oy,wt] of (window.HSPhysicsV25?hs25Neighbours:[[-1,0,1],[1,0,1],[0,-1,1],[0,1,1],[-1,-1,.7],[1,-1,.7],[-1,1,.7],[1,1,.7]])){const lx=gx+ox,ly=gy+oy;if(lx>=0&&lx<GW&&ly>=0&&ly<GH_){const lj=ly*GW+lx;if(inkG[lj]&&fh[i]-fh[lj]>.06){const ql=(fh[i]-fh[lj])*Math.min(.14,(.34/muEff)*dt*(1-s.rough*.35))*wt;const wasE=fh[lj]<=0;v124Carry(i,lj,ql,fh[lj]);fh[i]-=ql;fh[lj]+=ql;fw[lj]=Math.max(fw[lj],fw[i]*.97);ft[lj]=ft[i];fid[lj]=wasE?fid[i]:(fid[lj]||fid[i]);fcol[lj]=wasE?fcol[i]:(fcol[lj]||fcol[i]);fRad[lj]=wasE?fRad[i]:(fRad[lj]||fRad[i]);fk[lj]=wasE?fk[i]:(fk[lj]||fk[i])}}}
   }
   continue;
  }
  /* cubic thin-film scaling (h^3) from Poiseuille/Navier-Stokes wall boundary condition */
  const hEff=Math.min(2.2,ex+.18),gEff=gEffOf(G.m),flux=(fl.rho*gEff*hEff*hEff*hEff)/(3*muEff)*(1-s.absorb*.82)*(1-s.rough*.52)*sf[1]*(mm?(mm.mob[mi]||128)/128:1);
  const noFall=flux<.008;
  /* SURFACE TENSION: capillary pressure p = -gamma*lap(h) pushes film from bumps into hollows across the letter. Measured against
     gravity with the ink's own capillary length: (dp/dx)/(rho*g) = l_c^2 * HK * d(lap h) / dx^3, dx = one cell in mm */
  const capR=capL2(ty)*HK/((C/MM)*(C/MM)*(C/MM)),lapI=lapF(gx,gy);
  for(const sd of [-1,1]){const lx=gx+ldx*sd,ly=gy+ldy*sd;if(lx<0||lx>=GW||ly<0||ly>=GH_)continue;const lj=ly*GW+lx;if(!(inkG[lj]||fh[lj]>0))continue;
   const mj=mm?microSample230(s,lx*C+C/2,ly*C+C/2):-1,bed=mj>=0?(mm.height[mi]-mm.height[mj])*.18:0;const dr=capR*(lapF(lx,ly)-lapI+bed)*(window.HSPhysicsV5?1.25:1);if(dr<=0)continue;const hm=Math.min(2.2,.5*(fh[i]+fh[lj])+.18),
    ql=ex*Math.min(.25,fl.rho*hm*hm*hm/(3*muEff)*dr*8.8*dt*(1-s.rough*.4)*sf[2]);if(ql>1e-5){const mobility=window.HSPhysicsV5&&fh[lj]>0?.2+.8*clamp((fw[lj]-.04)/.56):1;fMove(i,lj,window.HSPhysicsV5?Math.min(Math.max(0,fh[i]-pin)*.4,ql*mobility):ql,.96)}}
  const ex2=fh[i]-pin;/* what's left to sag after levelling */
  if(noFall){if(fpl[i]>0)fpl[i]=Math.max(0,fpl[i]-dt);continue}const nx=gx+ddx,ny=gy+ddy;if(nx<0||ny<0||nx>=GW||ny>=GH_){fh[i]=pin;continue}const j=ny*GW+nx,capG=(inkG[j]||fh[j]>0)?clamp(1+capR*(lapF(nx,ny)-lapI)/Math.max(.05,gEff),0,2):1;/* a bead swelling below pushes back; a hollow below pulls the film on */if(ex2<=0)continue;let q=ex2*Math.min(1,flux*capG*8.8*dt);
  /* DIAGONAL TILT: gravity has a sideways part too. Hand that share of the sag to the neighbour on the other axis (only while it's still inside the letter) */
  {const gd=vert?Math.abs(G.y):Math.abs(G.x),gs=vert?Math.abs(G.x):Math.abs(G.y);if(gs>.12){const sh=gs/(gd+gs),n2x=gx+(vert?(G.x>0?1:-1):0),n2y=gy+(vert?0:(G.y>0?1:-1));if(n2x>=0&&n2y>=0&&n2x<GW&&n2y<GH_){const j2=n2y*GW+n2x;if(inkG[j2]||fh[j2]>0){const q2=q*sh,wasE2=fh[j2]<=0;if(window.HSPhysicsV11){fMove(i,j2,q2,.98)}else{fh[i]-=q2;fh[j2]+=q2;fw[j2]=Math.max(fw[j2],fw[i]*.98);ft[j2]=ft[i];fid[j2]=wasE2?fid[i]:(fid[j2]||fid[i]);fcol[j2]=wasE2?fcol[i]:(fcol[j2]||fcol[i]);fRad[j2]=wasE2?fRad[i]:(fRad[j2]||fRad[i]);fk[j2]=wasE2?fk[i]:(fk[j2]||fk[i])}q*=1-sh}}}}
<<<<<<< Updated upstream
  const denseEdge=localFilmEligible(s,ty)&&v124Dense(fsq[i])>denseAt622()&&!!lmAt(gx*C+C/2,gy*C+C/2);if(!(inkG[j]||fh[j]>0)&&!denseEdge&&edgeSlide(i,gx,gy,ddx,ddy,ldx,ldy,ty,s,gEff,pin,q))continue;
=======
  const denseEdge=localFilmEligible(s,ty)&&v124Dense(fsq[i])>.35&&!!lmAt(gx*C+C/2,gy*C+C/2);if(!(inkG[j]||fh[j]>0)&&!denseEdge&&edgeSlide(i,gx,gy,ddx,ddy,ldx,ldy,ty,s,gEff,pin,q))continue;
>>>>>>> Stashed changes
  if(inkG[j]||fh[j]>0){/* still inside the letter: surplus sags down the wet film */const wasE=fh[j]<=0;if(wasE)frt[j]=0;if(window.HSPhysicsV5){fMove(i,j,q,.98)}else{fh[i]-=q;fh[j]+=q;fw[j]=Math.max(fw[j],fw[i]*.98);ft[j]=ft[i];fid[j]=wasE?fid[i]:(fid[j]||fid[i]);fcol[j]=wasE?fcol[i]:(fcol[j]||fcol[i]);fRad[j]=wasE?fRad[i]:(fRad[j]||fRad[i]);fk[j]=wasE?fk[i]:(fk[j]||fk[i])}}
  /* Bond-number breakaway: gravitational head rho*g*ex must overcome capillary pinning gamma + yield stress ty */
  /* POOL FIRST, THEN RUN: surplus that reaches the letter's lower edge doesn't fall the instant it arrives. It gathers into a swelling
     bead held by surface tension, and only lets go once it has sat there long enough to get heavy: a heavier overload goes sooner,
     thick or syrupy ink hangs on longer, and while it waits more ink sags down into it, so the run that finally drops is a fuller one */
<<<<<<< Updated upstream
  else if(!(denseEdge&&down&&stroke)&&now>fcd[i]&&(frt[i]>0||lmAt(gx*C+C/2,gy*C+C/2))&&flowRelease(i,gx,gy,ldx,ldy,ty,s,gEff,pin)){const F0=_fr;let ox=gx*C+C/2-ddx*C*.45,oy=gy*C+C/2-ddy*C*.45;if(frt[i]>0&&!localFilmEligible(s,ty)){ox=fax[i];oy=fay[i]}/* the next finger forms about a wavelength from one that has just left */const _curtain=s.wet?0:clamp((fh[i]/Math.max(.01,pin)-2.1)/2.4)*clamp((fw[i]-.35)/.5),gap0=Math.max(s.wet?0:C*.9,F0.lam*MM*(s.wet?.9:(1.35-.65*_curtain)*v123RunGap(fsq?fsq[i]:0)));let _sid=0,root=null;if(F0.stage){root=v124Root(ox,oy,ddx,ddy,fRad[i]);if(!root){fcd[i]=now+160;continue}ox=root.x;oy=root.y;_sid=root.sid}const pk=F0.stage&&padBig651()?padScale622():1,claim=F0.stage?runRoom512(ox/pk,oy/pk,_sid,Math.max(6,(fRad[i]||R())*.95)):null;if(pk>1){claim.room*=pk*PADGAP}const lean=!F0.stage&&!s.wet&&padBig651()?padLean622(ox,oy):null;if(lean)for(let k=0;k<=8&&!_sid;k+=2)_sid=lmAt((ox-ddx*k)|0,(oy-ddy*k)|0);const gapPx=claim?Math.max(v124Gap(fsq[i],gap0),claim.room):lean?gap0*lean.gap:gap0;let tooClose=false;for(let q=drips.length-1;q>=0;q--){const dq=drips[q];if(!dq.dead&&!dq.soft&&!dq.wash&&(!F0.stage||dq.sid===_sid)&&Math.hypot((F0.stage?(dq.ox??dq.sx??dq.x):(dq.sx??dq.x))-ox,(dq.y0s??dq.y)-oy)<gapPx){tooClose=true;break}}if(claim&&!tooClose&&padBig651()&&padTaken621(ox,oy,_sid,claim.room)){if(padStub622(ox,oy,_sid)){const v=Math.min(F0.V,.17*VK);F0.take*=v/F0.V;F0.V=v;F0.stage=Object.assign({},F0.stage,{kind:'short',r:.45,loss:2})}else tooClose=true}if(lean&&!tooClose){tooClose=padTaken621(ox,oy,_sid,gapPx);if(!tooClose){F0.V*=lean.size;F0.take*=lean.size}}if(tooClose){fcd[i]=now+220;continue}if(claim){const sx=ox+(ddy?claim.shift:0),sy=oy+(ddx?claim.shift:0);if(v126Own(sx,sy,_sid)){ox=sx;oy=sy}}for(let k=0;k<=8&&!_sid;k+=2)_sid=lmAt((ox-ddx*k)|0,(oy-ddy*k)|0);if(localFilmEligible(s,ty)&&!_sid){fcd[i]=now+120;continue}drip(ox,oy,F0.V/VK,{sid:_sid||undefined,ty,col:filmTint151(i,_sid),r:F0.stage?F0.stage.r:.6,v124Stage:F0.stage,v124Squeeze:fsq[i],rootVerified:!!root,delay:F0.stage&&F0.stage.delay,thick:!!fk[i],visc:.35+.65*fw[i],src:1,pool:1,srcCell:i,w:fRad[i],rh:F0.rh,al:F0.f>.05?1-.35*F0.f:undefined});/* an ordinary run of diluted ink (paler), not a solvent wash: it fingers and merges like any run */if(dripTook){if(claim&&padBig651()||lean)padRooted621(ox,oy,_sid);/* only the ink the run actually carried leaves the film: an over-size bead leaves the rest behind to go as the next run */for(const k of F0.cells)if(fh[k]>pin)fh[k]=pin+(fh[k]-pin)*(1-F0.take)}fcd[i]=now+(F0.stage?850:300)}}
=======
  else if(!(denseEdge&&down&&stroke)&&now>fcd[i]&&(frt[i]>0||lmAt(gx*C+C/2,gy*C+C/2))&&flowRelease(i,gx,gy,ldx,ldy,ty,s,gEff,pin)){const F0=_fr;let ox=gx*C+C/2-ddx*C*.45,oy=gy*C+C/2-ddy*C*.45;if(frt[i]>0&&!localFilmEligible(s,ty)){ox=fax[i];oy=fay[i]}/* the next finger forms about a wavelength from one that has just left */const _curtain=s.wet?0:clamp((fh[i]/Math.max(.01,pin)-2.1)/2.4)*clamp((fw[i]-.35)/.5),gap0=Math.max(s.wet?0:C*.9,F0.lam*MM*(s.wet?.9:(1.35-.65*_curtain)*v123RunGap(fsq?fsq[i]:0)));let _sid=0,root=null;if(F0.stage){root=v124Root(ox,oy,ddx,ddy,fRad[i]);if(!root){fcd[i]=now+160;continue}ox=root.x;oy=root.y;_sid=root.sid}const gapPx=F0.stage?v124Gap(fsq[i],gap0):gap0;let tooClose=false;for(let q=drips.length-1;q>=0;q--){const dq=drips[q];if(!dq.dead&&!dq.soft&&!dq.wash&&(!F0.stage||dq.sid===_sid)&&Math.hypot((F0.stage?(dq.ox??dq.sx??dq.x):(dq.sx??dq.x))-ox,(dq.y0s??dq.y)-oy)<gapPx){tooClose=true;break}}if(tooClose){fcd[i]=now+220;continue}for(let k=0;k<=8&&!_sid;k+=2)_sid=lmAt((ox-ddx*k)|0,(oy-ddy*k)|0);if(localFilmEligible(s,ty)&&!_sid){fcd[i]=now+120;continue}drip(ox,oy,F0.V/VK,{sid:_sid||undefined,ty,col:fcol[i]||curCol(),r:F0.stage?F0.stage.r:.6,v124Stage:F0.stage,v124Squeeze:fsq[i],rootVerified:!!root,delay:F0.stage&&F0.stage.delay,thick:!!fk[i],visc:.35+.65*fw[i],src:1,pool:1,srcCell:i,w:fRad[i],rh:F0.rh,al:F0.f>.05?1-.35*F0.f:undefined});/* an ordinary run of diluted ink (paler), not a solvent wash: it fingers and merges like any run */if(dripTook){/* only the ink the run actually carried leaves the film: an over-size bead leaves the rest behind to go as the next run */for(const k of F0.cells)if(fh[k]>pin)fh[k]=pin+(fh[k]-pin)*(1-F0.take)}fcd[i]=now+(F0.stage?850:300)}}
>>>>>>> Stashed changes
 flowOn=any}
let LM=new Uint16Array(1),LMW=1,LMH=1,lmSeq=1,v126GapMask=new Uint8Array(1);
function lmAlloc(){LMW=Math.ceil(W/2)+1;LMH=Math.ceil(H/2)+1;LM=new Uint16Array(LMW*LMH);v126GapMask=new Uint8Array(LMW*LMH);SM=new Uint8Array(LMW*LMH)}
/* where the letter being written right now has paint (marked as the nib goes down), so a run never shows through it */
let SM=new Uint8Array(1),smDirty=false;function markSM(x,y,r){smDirty=true;const r2=Math.max(1,r);for(let cy=Math.max(0,(y-r2)>>1);cy<=Math.min(LMH-1,(y+r2)>>1);cy++)for(let cx=Math.max(0,(x-r2)>>1);cx<=Math.min(LMW-1,(x+r2)>>1);cx++){const dx=cx*2-x,dy=cy*2-y;if(dx*dx+dy*dy<=r2*r2)SM[cy*LMW+cx]=1}}
/* mark exactly the nib's footprint (a chisel is a thin rotated bar, not a disc) so a run beside the stroke isn't hidden
   where there's no paint — that left runs starting with a gap */
function markTipSM(x,y){if(pen.tip==='chisel'){const a=angle*Math.PI/180,_d=chiselWT(curScale),w=_d.w*.92,t=Math.max(1.2,_d.t*.85),ca=Math.cos(a),sa=Math.sin(a),n=Math.max(1,Math.ceil(w/Math.max(1.5,t)));for(let i=0;i<=n;i++){const u=-w/2+w*i/n;markSM(x+ca*u,y+sa*u,t/2)}}
 else markSM(x,y,pen.w*MM/2*curScale*(pen.metal?1:1-leanNow*.32)*.88)}
const smAt=(x,y)=>smDirty&&x>=0&&y>=0&&x<W&&y<H?SM[(y>>1)*LMW+(x>>1)]:0;function clearSM(){if(smDirty){SM.fill(0);smDirty=false}}
const lmAt=(x,y)=>{const i=(y>>1)*LMW+(x>>1);return x>=0&&y>=0&&x<W&&y<H?LM[i]:0};const lmOwn=(x,y,sid)=>{const v=lmAt(x,y);return sid?v>=sid:!!v};
/* remember where this stroke's ink is (read once from the stroke layer when it's finished) */
/* V44: shared panel contact geometry, aligned with the existing seam overlay. */
function panelContactGeom(){if(!SEAMS||!(bands&&bands[0]&&bands[0].s)||bands[0].s.noGrid)return null;const w=baked.c.width,h=baked.c.height,dp=dpr;let end=h/dp;if(ledgeLive()){const sp=ledgeSpan();if(sp&&Number.isFinite(sp.y0))end=Math.min(end,Math.round(sp.y0*dp)/dp)}return {x:Math.round(w*.56)/dp,ys:[Math.round(h*.36)/dp,Math.round(h*.70)/dp].filter(y=>y<end-2/dp),end};}
/* how open the joint is at this point under paint: 0 bridged, 1 clear */
const seamOpen623=(p,at)=>sm(clamp((.74*noise522(p/17,at,29)+.26*noise522(p/4.6,at,53)-.47)*3.4));
function panelContactCut(g){if(!g||!stroke)return;const dp=dpr,X=stk.x,soft=pen.squeeze&&!pen.metal,half=soft?.65:1.05,alpha=soft?.55:.88;X.save();X.setTransform(dp,0,0,dp,0,0);X.globalCompositeOperation='destination-out';X.globalAlpha=alpha;X.fillStyle='#000';const x0=Math.max(0,stroke.x0),x1=Math.min(W,stroke.x1),y0=Math.max(0,stroke.y0),y1=Math.min(g.end,stroke.y1);
 /* paint does not break along a ruler: here it bridges the joint, there it draws back from it, and the gap wanders */
 if(y1>y0&&x1>x0&&(!playOn||pen._roughSeam623===1)){const cut=(a,b,at,hz)=>{let T=[],B=[];const lay=()=>{if(T.length>2){X.globalAlpha=alpha;X.beginPath();T.concat(B.reverse()).forEach((q,i)=>hz?X[i?'lineTo':'moveTo'](q[0],q[1]):X[i?'lineTo':'moveTo'](q[1],q[0]));X.fill()}T=[];B=[]};
   for(let p=Math.floor(a)-1;p<=b+1;p++){const k=seamOpen623(p,at);if(k<.03){lay();continue}/* each lip has its own ragged edge, where paint has gathered or drawn back */T.push([p,at-half*k*(.35+1.1*noise522(p/2.6,at,71))]);B.push([p,at+half*k*(.25+1.0*noise522(p/3.1,at,83))])}lay()};
  for(const y of g.ys)if(y+2>=y0&&y-2<=y1)cut(x0,x1,y,true);if(g.x+2>=x0&&g.x-2<=x1)cut(y0,y1,g.x,false)}
 else if(y1>y0&&x1>x0){for(const y of g.ys)if(y+half>=y0&&y-half<=y1)X.fillRect(x0,y-half,x1-x0,2*half);if(g.x+half>=x0&&g.x-half<=x1)X.fillRect(g.x-half,y0,2*half,y1-y0);}X.restore();}
/* THE VAN'S SHUTTER: a nib rides over the joints between slats, so the paint bridges most of a joint and leaves a thin crack along the rest.
   Every joint is where it really runs in the photo (WALLSHAPE hs), a little downhill on the lower ones. */
function slatCut625(){
 if(!stroke||demo||!vanWall604()||playOn&&pen._slatCut625!==1)return;const s=bands[0].s,im=phFor(s.id),S=wallShape(s);if(!im||!S||!S.hs)return;
 const q=photoRect(s.id,im,bands[0].w,bands[0].h),k=q.w/im.width,ox=bands[0].x+q.x,oy=bands[0].y+q.y,X=stk.x,x0=Math.max(0,stroke.x0),x1=Math.min(W,stroke.x1);
 X.save();X.setTransform(dpr,0,0,dpr,0,0);X.globalCompositeOperation='destination-out';X.fillStyle='#000';X.globalAlpha=DYEINK[pen.ink]?.40:.52;
 S.hs.forEach(([a,b,c,d],n)=>{const Y=x=>oy+k*(b+(d-b)*((x-ox)/k-a)/(c-a));if(Math.max(Y(x0),Y(x1))<stroke.y0-1||Math.min(Y(x0),Y(x1))>stroke.y1+1)return;
  let T=[],B=[];const lay=()=>{if(T.length>2){X.beginPath();T.concat(B.reverse()).forEach((p,i)=>X[i?'lineTo':'moveTo'](p[0],p[1]));X.fill()}T=[];B=[]};
  for(let x=Math.floor(x0)-1;x<=x1+1;x++){const o=sm(clamp((.7*noise522(x/15,n*7.3,41)+.3*noise522(x/4,n*3.1,57)-.40)*3.2));if(o<.03){lay();continue}const y=Y(x)+.15;T.push([x,y-.62*o*(.4+noise522(x/2.7,n,61))]);B.push([x,y+.55*o*(.4+noise522(x/3.2,n,67))])}lay()});
 X.restore()
}
/* a run that lands on the bar under the shutter, or on the trim under the side, spreads and sits there instead of ending in a clean cut */
function vanPool625(d){
 if(!bands[0]||bands[0].s.id!=='van'||d.pool625||d.soft||d.wash||d.et||!(d.gy>.6)||!(d.vol>.04)||typeof d.col!=='string')return;d.pool625=1;
 const e=noise522(d.x*.37,d.y*.11,73),r=Math.max(.8,d.r||1),L=r*(1.05+.6*e+Math.min(.4,d.vol*.5)),Q=r*(1.05+.6*(1-e)+Math.min(.4,d.vol*.5)),h=r*(1+.7*noise522(d.x*.21,4,79)),x=baked.x;x.save();x.setTransform(dpr,0,0,dpr,0,0);x.fillStyle=d.col;x.globalAlpha=DYEINK[d.ty]?.8:.97;
 x.beginPath();x.moveTo(d.x-L,d.y+1.5);x.bezierCurveTo(d.x-L,d.y-h*.75,d.x-r*.8,d.y-h*.35,d.x-r*.74,d.y-h*1.5);x.lineTo(d.x+r*.74,d.y-h*1.5);x.bezierCurveTo(d.x+r*.8,d.y-h*.35,d.x+Q,d.y-h*.75,d.x+Q,d.y+1.5);x.closePath();x.fill();x.restore();dirty=true
}
// Keep the source tint available when a delayed cell has lost its colour.
const strokeTints151=new Map();
function filmTint151(cell,sid){return fcol[cell]||strokeTints151.get(sid)||curCol()}
function markLetters(){if(demo||!stroke)return;
 if(stroke.sid){
  strokeTints151.set(stroke.sid,curCol());
  if(strokeTints151.size>256)strokeTints151.delete(strokeTints151.keys().next().value)
 }panelContactCut(panelContactGeom());try{slatCut625();groutCut652()}catch(_){}const P=dpr,x0=Math.max(0,Math.floor(stroke.x0)),y0=Math.max(0,Math.floor(stroke.y0)),x1=Math.min(W-1,Math.ceil(stroke.x1)),y1=Math.min(H-1,Math.ceil(stroke.y1));if(x1<=x0||y1<=y0)return;
 const X=Math.floor(x0*P),Y=Math.floor(y0*P),w=Math.max(1,Math.min(stk.c.width-X,Math.ceil((x1-x0)*P))),h=Math.max(1,Math.min(stk.c.height-Y,Math.ceil((y1-y0)*P)));let a;try{a=stk.x.getImageData(X,Y,w,h).data}catch(_){return}
 /* the letter's edge is where it visibly is: half the stroke's own strength, so a faint feathered fringe doesn't push the edge out (runs then start right at the paint) */let amx=0;for(let i=3;i<a.length;i+=16)if(a[i]>amx)amx=a[i];const thr=Math.max(22,amx*.45);
 for(let cy=y0>>1;cy<=y1>>1;cy++)for(let cx=x0>>1;cx<=x1>>1;cx++){const px=Math.floor((cx*2+1)*P)-X,py=Math.floor((cy*2+1)*P)-Y;if(px<0||py<0||px>=w||py>=h)continue;if(a[(py*w+px)*4+3]>thr){const i=cy*LMW+cx;LM[i]=stroke.sid||lmSeq;v126GapMask[i]=0}}/* low threshold: see-through dye inks are laid down faint in the stroke layer but still count as letter */
 /* close thin gaps (starved streaks, scratchy nib lines) so a run never 'comes out' through a hairline inside the letter */
 {const cy0=Math.max(0,(y0>>1)-1),cy1=Math.min(LMH-1,(y1>>1)+1),cx0=Math.max(0,(x0>>1)-1),cx1=Math.min(LMW-1,(x1>>1)+1),G=4;const add=[];
  for(let cy=cy0;cy<=cy1;cy++)for(let cx=cx0;cx<=cx1;cx++){const i=cy*LMW+cx;if(LM[i])continue;let u=0,d2=0,l=0,r=0;for(let k=1;k<=G;k++){if(!u&&cy-k>=0&&LM[i-k*LMW])u=1;if(!d2&&cy+k<LMH&&LM[i+k*LMW])d2=1;if(!l&&cx-k>=0&&LM[i-k])l=1;if(!r&&cx+k<LMW&&LM[i+k])r=1}if((u&&d2)||(l&&r))add.push(i)}for(const i of add){LM[i]=stroke.sid||lmSeq;v126GapMask[i]=1}}}
function initWater(){GW=Math.ceil(W/C)+1;GH_=Math.ceil(H/C)+1;water=new Float32Array(GW*GH_);inkG=new Uint8Array(GW*GH_);colG=new Array(GW*GH_);washG=new Float32Array(GW*GH_);buffPass=new Float32Array(GW*GH_);wg=new Float32Array(GW*GH_);wt=new Float32Array(GW*GH_).fill(1);flowAlloc();lmAlloc();waterCv.width=GW;waterCv.height=GH_;waterOn=false}
const waterAt=(x,y)=>{const i=Math.floor(y/C)*GW+Math.floor(x/C);return water[i]||0};
const surfAt=(x,y)=>{let s=bands[bands.length-1].s;for(const b of bands)if(x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h){s=b.s;break}s=zoneSurf(s,x,y);return !s.wet&&waterOn&&waterAt(x,y)>.15?wetOf(s):s};

