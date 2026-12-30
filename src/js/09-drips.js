/* one shared curve for 'how much does gravity pull': the sag solver, the runs and the landing blob all agree on when a tilt is enough */const gEffOf=m=>Math.max(0,(m-.12)/.88);
/* FULLY JUICED RUNS (from reference photos of flooded squeezer / paint-marker tags): the runs are fat — roughly a third to
   half the stroke's width — the same solid colour as the letter, hang in a close comb under every horizontal and curve bottom,
   and most are short stubby teeth a few stroke-widths long while about a third run the full height. The more the pen is
   juiced over 100%, the closer the runs get to that look; at normal flow they stay as they were. */
/* run width from the reference prints: a run is roughly a quarter to two fifths of the line it leaves, thinner when the pen
   isn't juiced, never a hairline off a fat line */
let dripTook=false,_rsLast=null;
/* HOW FLOODED WAS THE SPOT A RUN LEAVES FROM (0 = lean, 1 = soaked). Read from what the writing actually left there: the
   nib's own pressure/speed/dwell log at that point of the stroke, the thickness of the wet film on the wall there, and how
   much ink the bead is carrying. Slow, pressed, dwelled or doubled-back spots score high; spots the nib whipped through score low. */
function dripFlood(x,y,vol,sid){let F=.7*clamp(Math.log(Math.max(vol,.05)/.3)/Math.log(6));/* a heavy bead counts, but less than what the wall shows */
 if(fh){const r=Math.max(1,Math.round((R()*.8)/C)),cx=Math.floor(x/C),cy=Math.floor(y/C);let m=0;
  for(let gy=Math.max(0,cy-r);gy<=Math.min(GH_-1,cy+r);gy++)for(let gx=Math.max(0,cx-r);gx<=Math.min(GW-1,cx+r);gx++)m=Math.max(m,fh[gy*GW+gx]);
  F=Math.max(F,clamp(Math.log(Math.max(m/FPIN,1)/3)/Math.log(12)))}/* film 3x the pinning depth = lean (any run needs that much), 36x = soaked */
 const S=(stroke&&stroke.sid===sid)?stroke:(_rsLast&&_rsLast.sid===sid)?_rsLast:null;
 if(S&&S.pts&&S.pw&&S.pw.length){const P=S.pts,n=Math.min(S.pw.length,P.length>>1);let bi=-1,bd=1e9;
  for(let k=0;k<n;k++){const d=Math.hypot(P[2*k]-x,P[2*k+1]-y);if(d<bd){bd=d;bi=k}}
  if(bi>=0&&bd<R()*2.5+12){let w=0;for(let k=Math.max(0,bi-2);k<=Math.min(n-1,bi+2);k++)w=Math.max(w,S.pw[k]);F=Math.max(F,clamp(w/1.1))}}
 return F}
/* HOW GRABBY THE WALL IS HERE (0 = slick, 1 = catches). Contact-angle hysteresis varies over the surface, but it is a property
   of the PLACE, not a dice roll per drip: smooth value noise at ~6 mm, so the same patch always catches runs the same way. */
function wallGrab(x,y){const sc=6*MM,u=x/sc,v=y/sc,i=Math.floor(u),j=Math.floor(v),fu=u-i,fv=v-j,sm=t=>t*t*(3-2*t),a=sm(fu),b=sm(fv),
 h=(p,q)=>ageHash(p+911,q+277);let g=(h(i,j)*(1-a)+h(i+1,j)*a)*(1-b)+(h(i,j+1)*(1-a)+h(i+1,j+1)*a)*b;
 const u2=u*2.7,v2=v*2.7,i2=Math.floor(u2),j2=Math.floor(v2);g=g*.72+.28*h(i2+5003,j2+71);return clamp(g)}
/* V87: locate the lower edge of the connected paint, following gravity even on slightly inclined stems.
   Every step advances downhill, and lateral movement is accepted only within the same paint mask. */
/* V126: only sampled visible paint can feed a new run. The closed occupancy mask still
   serves the existing stroke-body / hiding logic; it is not evidence of an actual root. */
function v126SnapLM(){const a=LM.slice();a.v126GapMask=v126GapMask.slice();return a}
function v126InkAt(x,y){if(x<0||y<0||x>=W||y>=H)return 0;const i=(y>>1)*LMW+(x>>1);return v126GapMask[i]?0:LM[i]}
function v126Visible(x,y){if(x<0||y<0||x>=W||y>=H)return false;return !(coverOn&&coverHit(x,y)&&!seamHere(x,y)&&!(bands[0]&&(bands[0].s.runOver||runOverHere({x,y}))))}
function v126Own(x,y,sid,live=false){return v126Visible(x,y)&&(v126InkAt(x,y)===sid||(live&&stroke&&stroke.sid===sid&&smAt(x|0,y|0)))}
function v126Find(x,y,w,G,hit){if(hit(x,y))return [x,y];const gm=Math.hypot(G.x,G.y)||1,ux=G.x/gm,uy=G.y/gm,lim=Math.min(10,Math.max(3,w*.6));
 for(let r=1;r<=lim;r++){for(const side of [0,-1,1]){const a=x-ux*r-uy*side*Math.min(2,r),b=y-uy*r+ux*side*Math.min(2,r);if(hit(a,b))return [a,b]}}return null}
function v126Attach(d,G){if(d.v126Proof)return v126Visible(d.x,d.y)?[d.x,d.y]:null;const hit=(a,b)=>v126Own(a,b,d.sid,false);return v126Find(d.x,d.y,d.w||R(),G,hit)}
function localDripExit(x,y,sid,w,G,hit){
 const gm=Math.hypot(G.x,G.y);if(gm<.05)return null;
 const ux=G.x/gm,uy=G.y/gm,nx=-uy,ny=ux,step=2;
 if(!hit(x,y)){let found=false;const reach=Math.min(12,Math.max(4,w*.65));for(let r=2;r<=reach&&!found;r+=2){for(const k of [0,-1,1]){const xx=x-ux*r+nx*k*r*.5,yy=y-uy*r+ny*k*r*.5;if(hit(xx,yy)){x=xx;y=yy;found=true;break}}}if(!found)return null;}
 const maxSteps=Math.min(100,Math.ceil(Math.max(20,w*9)/step));
 for(let k=0;k<maxSteps;k++){const xx=x+ux*step,yy=y+uy*step;if(hit(xx,yy)){x=xx;y=yy;continue}let moved=false;for(const side of [-1,1]){const a=xx+nx*side*step,b=yy+ny*side*step;if(hit(a,b)&&hit(x+nx*side*step,y+ny*side*step)){x=a;y=b;moved=true;break}}if(!moved){for(const f of [.5,1,1.5]){if(hit(x+ux*f,y+uy*f)){x+=ux*f;y+=uy*f}else break}return [x,y]}}
 /* If still buried in a long stem, wait for film transport instead of stamping a side bead. */
 return null;
}
<<<<<<< Updated upstream
// A held bead already gathered ink under the nib. Once it is lifted, let
// fuller beads leave first instead of holding every run for a full second.
function heldRunDelay228(d,now,id,replay){
 const stagger=Math.max(0,d.hs?.dl||0);
 if(replay)return (id==='night'?480:1000)+stagger;
 const volume=Math.max(.1,d.vol||.1),full=clamp(Math.log2(1+volume)/2.3);
 const oldEnough=clamp((now-(d.tc||now))/920);
 const heavy=d.thick||d.ty==='oil'||d.ty==='water';
 const gather=(heavy?395:295)-(heavy?188:157)*full-88*oldEnough;
 return Math.max(105,gather)+stagger*.85;
}
function releaseHeldRun228(d,now,id,replay){
 d.t0=now+heldRunDelay228(d,now,id,replay);d.hs=null;
 if(!replay&&!fastDry)armDripGather229(d,now,false)
}
/* A visible reservoir only for an ordinary letter-fed run, never rain,
   splat specks or hardware runoff. Its material volume stays with the solver. */
function armDripGather229(d,now,film){
 if(demo||d.soft||d.wash||d.et||d.led||d.flickSource||d.pigRun||d.fit180||d.rail182||d.pickUp||d.frc)return;
 if(film&&!d.t0)d.t0=now+Math.round((d.thick?205:165)-65*clamp(Math.log2(1+d.vol)/2));
 if(Number.isFinite(d.t0)&&d.t0>now)d.gather229={start:Math.max(now,d.t0-420),root:null};
}
let _dHold=null;function drip(x,y,vol,o){_dHold=null;/* ink already on the wall from another pen, rain and the rag still run */if(neverRuns(pen)&&!(o&&(o.wash||o.et||o.soft||o.refeed||o.pickUp||o.v126Proof||o.al!=null||o.srcCell>=0||o.ty&&o.ty!==pen.ink))){dripTook=false;return}if(DRY524>.14&&!(o&&(o.wash||o.et||o.force||o.refeed))){dripTook=false;return}/* a nib running dry has nothing to let go */if(!(o&&(o.wash||o.et||o.force||o.refeed||o.pickUp))&&(rzHolds530()||fluidPen531(pen)&&fluidLow531(fluidReal531||pen)>.25)){dripTook=false;return}const _ox=x,_oy=y;if(o&&o.col)o=Object.assign({},o,{col:darkSplat(o.col)});dripTook=false;/* tone down the spilling: fewer runs start and each carries a little less paint */if(!(o&&(o.wash||o.et||o.force||o.refeed))){/* a squeezer squeezed past full floods: more runs, and fuller ones */const _fq=pen&&pen.squeeze&&!pen.metal?clamp(((pen.sat??0)-.95)/.25):0;if(!(o&&o.srcCell>=0&&localFilmEligible(surfAt(x,y),o.ty||pen.ink)))vol*=.72*(1+(window.HSPhysicsV7?.42:.8)*_fq);if(!(o&&o.srcCell>=0&&localFilmEligible(surfAt(x,y),o.ty||pen.ink))&&Math.random()>(window.HSPhysicsV7?.82+.10*_fq:.82+.18*_fq))return}/* a flooded paint bottle pushes far more paint into each run (OSCAR, LUBER) */if(!(o&&(o.soft||o.wash||o.et||o.flickSource))&&pen&&(!(o&&o.ty)||o.ty===pen.ink)){const _pf=paintFlood();if(_pf>0&&!(o&&o.srcCell>=0&&localFilmEligible(surfAt(x,y),o.ty||pen.ink)))vol*=1+(window.HSPhysicsV7?.85:1.8)*_pf}/* correction fluid is thick: normal squeeze never runs. Only near full squeeze does the odd short hairline run start, ending in a small bead (as in real correction-pen tags) */if(!(o&&(o.wash||o.et))&&((o&&o.ty)?o.ty==='fluid':pen&&pen.ink==='fluid')){const _sq=(pen&&pen.sat)||0;if(_sq<=1.05||Math.random()>clamp((_sq-1.05)/.25)*.16)return;o=o||{};o.lenK=Math.min(o.lenK||1,.3)}if(!upright||drips.length>(o&&o.wash?130:o&&o.v124Stage?125:90)||vol<.1)return;/* thick, binder-rich paint holds on the wall: fewer drips start at all */if(!(o&&(o.wash||o.et))&&!(o&&o.ty&&pen&&o.ty!==pen.ink)&&Math.random()>bindDripK()&&!(o&&(o.force||o.refeed||o.v124Stage)))return;const dsid=(o&&o.sid)||((stroke&&stroke.sid)||lmSeq);const _localExit=!!(o&&o.srcCell>=0&&localFilmEligible(surfAt(x,y),o.ty||pen.ink));if(_localExit){if(down&&stroke)return;const hit=(a,b)=>v126Own(a,b,dsid);if(o.rootVerified){if(!hit(x,y))return}else{const pos=localDripExit(x,y,dsid,o.w||R(),gDir(),hit);if(!pos)return;x=pos[0];y=pos[1];const G=gDir(),gm=Math.hypot(G.x,G.y)||1;const ix=x-G.x/gm*1.5,iy=y-G.y/gm*1.5;if(hit(ix,iy)){x=ix;y=iy;}}}/* a run can only leave from the UNDERSIDE of its own stroke: slide down to its bottom edge, not through older tags */if(!_localExit&&!(o&&(o.soft||o.wash||o.et||o.flickSource))){/* slide downhill along the actual pull of gravity - straight down, sideways or diagonal - to where the paint ends: the lowest point of the letter for this tilt */const G=gDir(),gm=Math.hypot(G.x,G.y);if(gm>.05){const ux=G.x/gm*2,uy=G.y/gm*2;let k=0;const hit=(a,b)=>v126Own(a,b,dsid,true);if(hit(x,y))while(k<90&&hit(x+ux,y+uy)){x+=ux;y+=uy;k+=2}}}const s=surfAt(x,y);if(s.absorb>.8)return;/* a bead that has sat and swelled always goes */const ty=(o&&o.ty&&INK[o.ty])?o.ty:pen.ink/* a run with no ink named takes the pen's ink */;
=======
let _dHold=null;function drip(x,y,vol,o){if(window.HSPhysicsV7&&!window.HSPhysicsV9&&fastDry&&!down&&!(o&&(o.soft||o.wash||o.et))){dripTook=false;return}_dHold=null;const _ox=x,_oy=y;if(o&&o.col)o=Object.assign({},o,{col:darkSplat(o.col)});dripTook=false;/* tone down the spilling: fewer runs start and each carries a little less paint */if(!(o&&(o.wash||o.et||o.force||o.refeed))){/* a squeezer squeezed past full floods: more runs, and fuller ones */const _fq=pen&&pen.squeeze&&!pen.metal?clamp(((pen.sat??0)-.95)/.25):0;if(!(o&&o.srcCell>=0&&localFilmEligible(surfAt(x,y),o.ty||pen.ink)))vol*=.72*(1+(window.HSPhysicsV7?.42:.8)*_fq);if(!(o&&o.srcCell>=0&&localFilmEligible(surfAt(x,y),o.ty||pen.ink))&&Math.random()>(window.HSPhysicsV7?.82+.10*_fq:.82+.18*_fq))return}/* a flooded paint bottle pushes far more paint into each run (OSCAR, LUBER) */if(!(o&&(o.soft||o.wash||o.et||o.flickSource))&&pen&&(!(o&&o.ty)||o.ty===pen.ink)){const _pf=paintFlood();if(_pf>0&&!(o&&o.srcCell>=0&&localFilmEligible(surfAt(x,y),o.ty||pen.ink)))vol*=1+(window.HSPhysicsV7?.85:1.8)*_pf}/* correction fluid is thick: normal squeeze never runs. Only near full squeeze does the odd short hairline run start, ending in a small bead (as in real correction-pen tags) */if(!(o&&(o.wash||o.et))&&((o&&o.ty)?o.ty==='fluid':pen&&pen.ink==='fluid')){const _sq=(pen&&pen.sat)||0;if(_sq<=1.05||Math.random()>clamp((_sq-1.05)/.25)*.16)return;o=o||{};o.lenK=Math.min(o.lenK||1,.3)}if(!upright||drips.length>(o&&o.wash?130:o&&o.v124Stage?125:90)||vol<.1)return;/* thick, binder-rich paint holds on the wall: fewer drips start at all */if(!(o&&(o.wash||o.et))&&!(o&&o.ty&&pen&&o.ty!==pen.ink)&&Math.random()>bindDripK()&&!(o&&(o.force||o.refeed||o.v124Stage)))return;const dsid=(o&&o.sid)||((stroke&&stroke.sid)||lmSeq);const _localExit=!!(o&&o.srcCell>=0&&localFilmEligible(surfAt(x,y),o.ty||pen.ink));if(_localExit){if(down&&stroke)return;const hit=(a,b)=>v126Own(a,b,dsid);if(o.rootVerified){if(!hit(x,y))return}else{const pos=localDripExit(x,y,dsid,o.w||R(),gDir(),hit);if(!pos)return;x=pos[0];y=pos[1];const G=gDir(),gm=Math.hypot(G.x,G.y)||1;const ix=x-G.x/gm*1.5,iy=y-G.y/gm*1.5;if(hit(ix,iy)){x=ix;y=iy;}}}/* a run can only leave from the UNDERSIDE of its own stroke: slide down to its bottom edge, not through older tags */if(!_localExit&&!(o&&(o.soft||o.wash||o.et||o.flickSource))){/* slide downhill along the actual pull of gravity - straight down, sideways or diagonal - to where the paint ends: the lowest point of the letter for this tilt */const G=gDir(),gm=Math.hypot(G.x,G.y);if(gm>.05){const ux=G.x/gm*2,uy=G.y/gm*2;let k=0;const hit=(a,b)=>v126Own(a,b,dsid,true);if(hit(x,y))while(k<90&&hit(x+ux,y+uy)){x+=ux;y+=uy;k+=2}}}const s=surfAt(x,y);if(s.absorb>.8)return;/* a bead that has sat and swelled always goes */const ty=(o&&o.ty&&INK[o.ty])?o.ty:pen.ink/* a run with no ink named takes the pen's ink */;
>>>>>>> Stashed changes
 /* ONE BEAD, ONE RUN: ink collecting at the same low point (the foot of a stem, the bottom of a bowl) gathers into a single bead.
    A second run starting right beside one that has only just left joins it as extra volume, instead of the two running side by
    side as a wide, straight-edged curtain. And a run is never wider than about a third of the line it leaves. */
 if(!(o&&(o.soft||o.wash||o.et||o.pickUp||o.flickSource))){const Rl=Math.max(2.5,(o&&o.w)||R()),fullRoot=(_localExit&&o&&fsq)?clamp(((fsq[o.srcCell]||0)-1)/.4):0,near=o&&o.v124Stage?Math.max(2.5,Math.min(5,Rl*.30)):Math.max(3,Rl*1.05)*(1-.50*fullRoot),now=performance.now();
  for(const d of drips){if(d.dead||d.wash||d.soft||d.et||d.done||d.vol<=0)continue;if(o&&o.v124Stage){if(d.sid!==dsid||Math.hypot((d.ox??d.x)-x,(d.y0s??d.y)-y)>near)continue}else if(Math.abs(d.x-x)>near)continue;const y0=d.y0s!==undefined?d.y0s:d.y,dy=y-y0;if(dy<-Rl*2.5||dy>Rl*2.5)continue;if(d.y-y0>Rl*6||now-(d.tc||now)>2200)continue;
   dripTook=true;d.vol+=vol;if(d.v0!==undefined)d.v0+=vol;/* worked (dabbed) paint joining a bead hands it its broken-down yield */if(o&&o.rh&&o.rh.thx!=null&&d.rh){d.rh=Object.assign({},d.rh,{thx:Math.min(d.rh.thx??1,o.rh.thx)});d.lk=1}if(d.maxT)d.maxT*=1.18;const cap=Rl*.55;d.rMax=Math.min(cap,Math.max(d.rMax||d.r,d.r*1.08));return}
  if(o){const cap=Rl*.55;if(o.r>cap)o.r=Math.max(.6,cap);if(o.rMax>cap)o.rMax=cap}}
<<<<<<< Updated upstream
 if(o&&o.v126Proof&&!v126Visible(x,y))return;if(o&&o.et)etchOn=true;const _dbp=(o&&o.bp)||(!(o&&(o.soft||o.wash||o.et))?buffOf(ty,(o&&o.props)||(pen&&pen.props)||null):null);dripTook=true;const _tr=(pen&&ty===pen.ink)?inkTr():null;drips.push({silverWet213:(!playOn||pen._silverWet213===1)&&
  (silverGlassKind190(s,INK[ty],o?.col)===2||ty==='oil'&&pen?.ink===ty&&silverGlassPen190(s,INK.oil)===2),
 latch213:!playOn||pen._latch213===1,
 green214:cur.id==='gbox'&&(!playOn||pen._green214===1),
 flickSource:!!(o&&o.flickSource),v126Proof:!!(o&&o.v126Proof),v124Stage:o&&o.v124Stage, tr:0,sepC:_tr&&_tr.sepC,sepK:_tr?_tr.sep:0,dash:false/* runs stay one continuous trail: the stick-slip dashes read as a trail that keeps missing */,frc:!!(o&&o.force),spK:(pen&&ty===pen.ink)?1+(window.HSPhysicsV7?2:4)*paintFlood():1,tauR:_tr?_tr.fade:(DYEINK[ty]?4:6),tauM:(o&&o.ty&&pen&&o.ty!==pen.ink)?1:dryMul(),y0s:y,ox:x,dcol:(pen&&ty===pen.ink&&pen.dryCol)||null,pickUp:!!(o&&o.pickUp),sid:dsid,bp:_dbp,props:(o&&o.props)||(pen&&pen.props)||null,srcCell:(o&&o.srcCell!=null)?o.srcCell:-1,localFilm:!!(o&&o.srcCell>=0&&localFilmEligible(s,ty)),wash:o&&o.wash,et:o&&o.et,x,y,vol,v0:vol,wet:s.wet,t0:o&&o.delay?performance.now()+o.delay:((!o||!(o.soft||o.wash||o.et||o.led||o.refeed))?(()=>{/* a heavily squeezed letter doesn't fire all its runs at once: each bead sags and lets go in its own time */const k=pen&&pen.squeeze?clamp(((pen.sat??0)-.95)/.4)*.7+paintFlood()*.7:0,dl=k>.02?Math.random()*k*1000:0;
 /* Held heads release on lift; carry the pressure stagger so they do not all start together. */
 if(down&&stroke){_dHold={sid:stroke.sid,dl};return Infinity}return dl?performance.now()+dl:0})():0),hs:_dHold,mk640:pen&&pen.id==='white56'&&!demo?1:0,tc:performance.now(),al:(o&&o.al&&(o.wash||o.soft))?o.al:undefined,/* a run is the same ink as the letter it leaves: an under-shaken pen lays a thin, see-through film, and so do its runs */mf:(o&&o.mf!=null)?o.mf:(!(o&&(o.soft||o.wash||o.et))&&pen&&pen.shake&&ty===pen.ink?Math.max(.9,Math.min(1,mixF()*primeF())):1),thick:o?!!o.thick:THICK(),visc:o&&o.visc?o.visc:1,soft:!!(o&&o.soft),pigRun:!!(o&&o.pigRun),w:o&&o.w?o.w:R(),r:Math.min(o&&o.rMax?o.rMax:o&&o.thick?3.6:(THICK()&&(!o||!o.ty||o.ty===pen.ink)&&!(o&&(o.soft||o.wash||o.et)))?4.4/* paint runs are thick: a third to a half of the line (reference clips) */:1.9,o&&o.r?o.r:(THICK()&&(!o||!o.ty||o.ty===pen.ink)&&!(o&&(o.soft||o.wash||o.et)))?Math.max(1.6,Math.min(4.4,R()*(.13+Math.random()*.13))):DYEINK[ty]?Math.max(.5,Math.min(1.3,R()*(.025+Math.random()*.05))):Math.max(.7,Math.min(1.9,R()*(.04+Math.random()*.09)))),ek:o&&o.ek,col:(o&&o.col)?o.col:INK[ty]&&INK[ty].etch&&ETCHABLE[s.id]?underLit(color):darkSplat(underLit(color)),ink:INK[ty],comp:(o&&o.comp)?o.comp:null,wk:o?(ty==='fluid'?'fluid':ty):pen.wet||pen.ink,id:Object.keys(INK).indexOf(ty)+1,ty,ph:Math.random()*9,st0:(o&&o.st0)||(stroke&&stroke.dryT0)||performance.now(),yFrac:(wetSpan&&wetSpan.y1>wetSpan.y0+8)?clamp((y-wetSpan.y0)/Math.max(40,wetSpan.y1-wetSpan.y0)):.5,ov:pen.valve?clamp((pen.flow-.95)/.35):pen.squeeze?clamp(((pen.sat??0)-.98)/.25):clamp((flowNow(null)-.95)/.4),pts:[],/* on a wet wall each run has its own reach: some die out a short way down, most get partway, a few go the distance */lk:(s.wet?1/(.45+.55*Math.random()):Math.exp(.8*Math.sqrt(-2*Math.log(Math.random()+1e-9))*Math.cos(6.2832*Math.random())))/((o&&o.lenK)||1)*(ty===(pen&&pen.ink)&&thinRun()?(Math.random()<.25?.22:.55):1)*(ty===(pen&&pen.ink)?1-.55*paintFlood():1),/* thin runny dye: long runs, and about one in four goes the distance */ /* dry walls too: each bead carries a different amount, so lengths spread widely (reference tags: many short runs, a few that go the distance) */maxT:o&&o.maxT?o.maxT:s.wet&&Math.random()>.16?Math.max(12,(H-y)*(.07+.93*Math.pow(Math.random(),2.1))):0});
 {const d=drips[drips.length-1],k=sinkOf(ty);if(o&&o.rh)d.rh=o.rh;else if(!d.soft&&!d.wash&&!d.et)d.rh=rheoFor(ty,d.props,(pen&&ty===pen.ink)?penRecipe():null);/* a run of freshly squeezed paint keeps the thinning it got going through the nib, so an over-squeezed paint really runs */if(d.rh&&d.rh.thx==null&&((o&&o.v124Stage)||(pen&&pen.squeeze&&ty===pen.ink))){const _fk=clamp((((o&&o.v124Stage?o.v124Squeeze:pen.sat)??0)-.85)/.45);if(_fk>.02)d.rh=Object.assign({},d.rh,{thx:Math.min(d.rh.thx??1,1-.8*_fk)})}if(d.rh&&!d.et){if(!d.soft&&!d.wash)d.rh=Object.assign({},d.rh,{tev:d.rh.tev*v125DryK(s)});d.lk=1;if(!(o&&o.maxT))d.maxT=0;/* RUN CHARACTER: where a wall catches (contact-angle hysteresis varies from spot to spot) some runs lose their paint quickly and stop as short stubs, most go a medium way, and a few get free and run a long way. Thicker paint gets fewer long runs. */if(!d.soft&&!d.wash&&!d.led&&!d.pigRun){const _mu=fluidOf(ty).mu,_v=clamp((_mu-.4)/1.4),_F=dripFlood(_ox,_oy,vol,dsid),_g=wallGrab(_ox,_oy);/* reach follows how the tag was written: a flooded spot sends a long run, a lean one a short stub; a grabby patch of wall shortens it, a slick one lets it go. Thicker paint still gets fewer long runs. */const _localRun=!!(o&&o.srcCell>=0&&localFilmEligible(s,ty)),_q=_localRun?clamp(.08+.86*clamp(Math.log1p(vol/.22)/Math.log(13))-.16*(_g-.5)-.12*_v):clamp(.12+.72*_F-.42*(_g-.5)-.3*_v*(1-_F*.5)+(Math.random()-.5)*.38*(1-.4*_F));d._F=_F;d._g=_g;d.lk=Math.exp(Math.log(1.5)+(Math.log(.6)-Math.log(1.5))*_q);d.kn=_q>.62?'m':_q>.3?'d':'c'}if(d.v124Stage){d.lk*=d.v124Stage.loss;d.tauR*=d.v124Stage.kind==='short'?.53:d.v124Stage.kind==='medium'?1.05:2.1+1.3*(d.v124Stage.fraction-.85)/.15;d.rh=Object.assign({},d.rh,{tev:d.rh.tev*d.v124Stage.tau});if(rollRun623()){const v=rollVary623(d.ox??d.x,d.y0s??d.y);d.lk/=v.reach;d.rh.tev*=v.reach;d.wv623=v.wide}if(d.v124Stage&&d.v124Stage.kind==='long'&&shutterRun651(surfAt(d.x,d.y))){/* the ones that carry most cross many slats */d.lk/=1.7;d.rh.tev*=1.7}if(padBig651()){/* the same reach against bigger letters */const k=padScale622()*(d.v124Stage.kind==='long'?1.8:1);d.lk/=k;d.rh.tev*=k}}/* a physical run's reach comes from its paint and drying, not a dice roll *//* a run is about 60% as wide as the bead feeding it (reference footage: the moving tip is barely wider than its run) */const _g=beadGeo(d.rh,d.vol*VK,d.r/MM,s);if(!d.soft)d.r=Math.min(5.5,(d.w||R())*(pen&&pen.squeeze&&ty===pen.ink?.3:.4),Math.max(d.r,.6*_g.a*MM))/* and never wider than ~0.4 of the line feeding it (footage: 0.3–0.45) */}/* DYE RUNS carry the heavy settled pigment: as dark as the tag's settled bottom and rim, darker still from a flooded nib */if(!down&&!playOn&&!playTail&&!fastDry&&(_localExit||Number.isFinite(d.t0)&&d.t0>0))armDripGather229(d,performance.now(),_localExit);if(k>0&&!d.wash&&!d.et&&!d.soft&&!d.al&&typeof d.col==='string'&&d.col[0]==='#'){const kk=Math.min(.6,k*(d.wet?1.3:1)),wall='#'+s.mean.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');
=======
 if(o&&o.v126Proof&&!v126Visible(x,y))return;if(o&&o.et)etchOn=true;const _dbp=(o&&o.bp)||(!(o&&(o.soft||o.wash||o.et))?buffOf(ty,(o&&o.props)||(pen&&pen.props)||null):null);dripTook=true;const _tr=(pen&&ty===pen.ink)?inkTr():null;drips.push({v126Proof:!!(o&&o.v126Proof),v124Stage:o&&o.v124Stage, tr:_tr,sepC:_tr&&_tr.sepC,sepK:_tr?_tr.sep:0,dash:false/* runs stay one continuous trail: the stick-slip dashes read as a trail that keeps missing */,frc:!!(o&&o.force),spK:(pen&&ty===pen.ink)?1+(window.HSPhysicsV7?2:4)*paintFlood():1,tauR:_tr?_tr.fade:(DYEINK[ty]?4:6),tauM:(o&&o.ty&&pen&&o.ty!==pen.ink)?1:dryMul(),y0s:y,ox:x,dcol:(pen&&ty===pen.ink&&pen.dryCol)||null,pickUp:!!(o&&o.pickUp),sid:dsid,bp:_dbp,props:(o&&o.props)||(pen&&pen.props)||null,srcCell:(o&&o.srcCell!=null)?o.srcCell:-1,localFilm:!!(o&&o.srcCell>=0&&localFilmEligible(s,ty)),wash:o&&o.wash,et:o&&o.et,x,y,vol,v0:vol,wet:s.wet,t0:o&&o.delay?performance.now()+o.delay:((!o||!(o.soft||o.wash||o.et||o.led||o.refeed))?(()=>{/* a heavily squeezed letter doesn't fire all its runs at once: each bead sags and lets go in its own time */const k=pen&&pen.squeeze?clamp(((pen.sat??0)-.95)/.4)*.7+paintFlood()*.7:0,dl=k>.02?Math.random()*k*1000:0;
 /* and runs from the letter you're still drawing wait until a second after you lift the pen: the phone spends the whole stroke on the letter */
 if(down&&stroke){_dHold={sid:stroke.sid,dl};return Infinity}return dl?performance.now()+dl:0})():0),hs:_dHold,tc:performance.now(),al:(o&&o.al&&(o.wash||o.soft))?o.al:undefined,/* a run is the same ink as the letter it leaves: an under-shaken pen lays a thin, see-through film, and so do its runs */mf:(o&&o.mf!=null)?o.mf:(!(o&&(o.soft||o.wash||o.et))&&pen&&pen.shake&&ty===pen.ink?Math.max(.9,Math.min(1,mixF()*primeF())):1),thick:o?!!o.thick:THICK(),visc:o&&o.visc?o.visc:1,soft:!!(o&&o.soft),pigRun:!!(o&&o.pigRun),w:o&&o.w?o.w:R(),r:Math.min(o&&o.rMax?o.rMax:o&&o.thick?3.6:(THICK()&&(!o||!o.ty||o.ty===pen.ink)&&!(o&&(o.soft||o.wash||o.et)))?4.4/* paint runs are thick: a third to a half of the line (reference clips) */:1.9,o&&o.r?o.r:(THICK()&&(!o||!o.ty||o.ty===pen.ink)&&!(o&&(o.soft||o.wash||o.et)))?Math.max(1.6,Math.min(4.4,R()*(.13+Math.random()*.13))):DYEINK[ty]?Math.max(.5,Math.min(1.3,R()*(.025+Math.random()*.05))):Math.max(.7,Math.min(1.9,R()*(.04+Math.random()*.09)))),ek:o&&o.ek,col:(o&&o.col)?o.col:INK[ty]&&INK[ty].etch&&ETCHABLE[s.id]?underLit(color):darkSplat(underLit(color)),ink:INK[ty],comp:(o&&o.comp)?o.comp:null,wk:o?(ty==='fluid'?'fluid':ty):pen.wet||pen.ink,id:Object.keys(INK).indexOf(ty)+1,ty,ph:Math.random()*9,st0:(o&&o.st0)||(stroke&&stroke.dryT0)||performance.now(),yFrac:(wetSpan&&wetSpan.y1>wetSpan.y0+8)?clamp((y-wetSpan.y0)/Math.max(40,wetSpan.y1-wetSpan.y0)):.5,ov:pen.valve?clamp((pen.flow-.95)/.35):pen.squeeze?clamp(((pen.sat??0)-.98)/.25):clamp((flowNow(null)-.95)/.4),pts:[],/* on a wet wall each run has its own reach: some die out a short way down, most get partway, a few go the distance */lk:(s.wet?1/(.45+.55*Math.random()):Math.exp(.8*Math.sqrt(-2*Math.log(Math.random()+1e-9))*Math.cos(6.2832*Math.random())))/((o&&o.lenK)||1)*(ty===(pen&&pen.ink)&&thinRun()?(Math.random()<.25?.22:.55):1)*(ty===(pen&&pen.ink)?1-.55*paintFlood():1),/* thin runny dye: long runs, and about one in four goes the distance */ /* dry walls too: each bead carries a different amount, so lengths spread widely (reference tags: many short runs, a few that go the distance) */maxT:o&&o.maxT?o.maxT:s.wet&&Math.random()>.16?Math.max(12,(H-y)*(.07+.93*Math.pow(Math.random(),2.1))):0});
 {const d=drips[drips.length-1],k=sinkOf(ty);if(o&&o.rh)d.rh=o.rh;else if(!d.soft&&!d.wash&&!d.et)d.rh=rheoFor(ty,d.props,(pen&&ty===pen.ink)?penRecipe():null);/* a run of freshly squeezed paint keeps the thinning it got going through the nib, so an over-squeezed paint really runs */if(d.rh&&d.rh.thx==null&&((o&&o.v124Stage)||(pen&&pen.squeeze&&ty===pen.ink))){const _fk=clamp((((o&&o.v124Stage?o.v124Squeeze:pen.sat)??0)-.85)/.45);if(_fk>.02)d.rh=Object.assign({},d.rh,{thx:Math.min(d.rh.thx??1,1-.8*_fk)})}if(d.rh&&!d.et){if(!d.soft&&!d.wash)d.rh=Object.assign({},d.rh,{tev:d.rh.tev*v125DryK(s)});d.lk=1;if(!(o&&o.maxT))d.maxT=0;/* RUN CHARACTER: where a wall catches (contact-angle hysteresis varies from spot to spot) some runs lose their paint quickly and stop as short stubs, most go a medium way, and a few get free and run a long way. Thicker paint gets fewer long runs. */if(!d.soft&&!d.wash&&!d.led&&!d.pigRun){const _mu=fluidOf(ty).mu,_v=clamp((_mu-.4)/1.4),_F=dripFlood(_ox,_oy,vol,dsid),_g=wallGrab(_ox,_oy);/* reach follows how the tag was written: a flooded spot sends a long run, a lean one a short stub; a grabby patch of wall shortens it, a slick one lets it go. Thicker paint still gets fewer long runs. */const _localRun=!!(o&&o.srcCell>=0&&localFilmEligible(s,ty)),_q=_localRun?clamp(.08+.86*clamp(Math.log1p(vol/.22)/Math.log(13))-.16*(_g-.5)-.12*_v):clamp(.12+.72*_F-.42*(_g-.5)-.3*_v*(1-_F*.5)+(Math.random()-.5)*.38*(1-.4*_F));d._F=_F;d._g=_g;d.lk=Math.exp(Math.log(1.5)+(Math.log(.6)-Math.log(1.5))*_q);d.kn=_q>.62?'m':_q>.3?'d':'c'}if(d.v124Stage){d.lk*=d.v124Stage.loss;d.tauR*=d.v124Stage.kind==='short'?.53:d.v124Stage.kind==='medium'?.90:1.25;d.rh=Object.assign({},d.rh,{tev:d.rh.tev*d.v124Stage.tau})}/* a physical run's reach comes from its paint and drying, not a dice roll *//* a run is about 60% as wide as the bead feeding it (reference footage: the moving tip is barely wider than its run) */const _g=beadGeo(d.rh,d.vol*VK,d.r/MM,s);if(!d.soft)d.r=Math.min(5.5,(d.w||R())*(pen&&pen.squeeze&&ty===pen.ink?.3:.4),Math.max(d.r,.6*_g.a*MM))/* and never wider than ~0.4 of the line feeding it (footage: 0.3–0.45) */}/* DYE RUNS carry the heavy settled pigment: as dark as the tag's settled bottom and rim, darker still from a flooded nib */if(k>0&&!d.wash&&!d.et&&!d.soft&&!d.al&&typeof d.col==='string'&&d.col[0]==='#'){const kk=Math.min(.6,k*(d.wet?1.3:1)),wall='#'+s.mean.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');
>>>>>>> Stashed changes
  d.wall=wall;d.kk=kk;var _dk=function(h,f){return (typeof h==='string'&&h[0]==='#'&&h.length>=7)?'#'+[1,3,5].map(function(o){return Math.max(0,Math.min(255,Math.round(parseInt(h.substr(o,2),16)*f))).toString(16).padStart(2,'0')}).join(''):h};d.pg={lite:_dk(d.col,.9),deep:_dk(d.col,.78),root:d.r*4+4};}}}
/* PIGMENT IN A RUN: the heavy pigment rides down in the bulge at the front of a run, so the trail it leaves is a thinner,
   paler film (the wall shows through), the root where it hangs off the letter stays full colour, and the pigment piles
   up in the bead where the run stops — the same flow that leaves a dark ring round a dried drop. Dyes move with their
   solvent and settle less than heavy pigment paints. */
const SINK={oil:.2,alcpaint:.17,water:.2,/* paint runs stay as solid as the letter all the way down (reference photos): only a slight thinning */alcohol:.2,stain:.22,bleed:.22,flow:.24,future:.18,fluid:.16,solid:0,chrome:0,etch:0},pigQ=[];
const sinkOf=ty=>{const k=SINK[ty];if(k!==undefined)return k;const I=INK[ty];return !I||I.chrome||I.etch||I.solid?0:.3};
/* a run's colour as it is laid: its own (dcolNow), then the quickest dye in a mix taking over towards the tip (colour separation)
   and whatever it has picked up from other colours it slid over */
function runCol(d,trav,done){let c=dcolNow(d,trav,done);if(typeof c!=='string'||c[0]!=='#')return c;if(d._onL&&DYEINK[d.ty])c=dyeDeep(c,2.2)/* over another letter the run's dye stacks on that film: deeper */;if(d.sepC&&d.sepK>.02){const f=clamp((trav||0)/Math.max(90,(d.v0||1)*70));c=mixHex(c,d.sepC,Math.min(.6,d.sepK*.7)*f*f)}if(d.pk&&d.pkK>.02)c=mixHex(c,d.pk,d.pkK);return c}
// V130. Store paint properties, never a reference to a past stroke or its bitmap.
const v129Profiles=new Map(),v129Tiles=new Map();
function v129Record(st,ink,s,alpha,colour,shift){
 if(!st.sid||s.wet||!DYEINK[pen.ink]&&!shift.comp||ink.future||pen.multi||pen.dryCol||!s.mean||!/^#[0-9a-f]{6}$/i.test(colour))return;
 const wl=lum(s.mean),lift=!DYEINK[pen.ink]||wl>=.4?0:clamp(.75*inkTr().lift*Math.max(.5,clamp((lum(hex(colour))-.3)/.4))*clamp((.4-wl)/.25)*mixF());
<<<<<<< Updated upstream
 const film635=s.id==='tmap'?mapRunOf635(colour):null;/* a see-through trail on the map: it keeps its shade as it dries */
 const m={ty:pen.ink,colour,alpha,comp:ink.comp,lift,film635,key:[colour,ink.comp,alpha,lift,film635].join(),layers:[]};
 for(const L of film635?[]:[st.v129Bottom,shift])if(L){
=======
 const m={ty:pen.ink,colour,alpha,comp:ink.comp,lift,key:[colour,ink.comp,alpha,lift].join(),layers:[]};
 for(const L of [st.v129Bottom,shift])if(L){
>>>>>>> Stashed changes
  const key={a:L.a,col:L.v129Colour,comp:L.comp};
  L.v129Key=key;m.layers.push(key)
 }
 st.v129Bottom=null;
 v129Profiles.set(st.sid,m);
 if(v129Profiles.size>192)v129Profiles.delete(v129Profiles.keys().next().value)
}
function v129Source(d){
 if(d.wet||d.led||d.soft||d.wash||d.et||d.dcol)return null;
 const m=v129Profiles.get(d.sid);
 return m&&m.ty===d.ty?m:null
}
// Composite the original dye once over each patch of background. Repeated stamps
// on the same pixels then reproduce one film, including glass and chipped paint.
function v129Pattern(m,x,y,x0,y0,width){
 const P=dpr,B=bg.c,N=160,pad=32;
 if(!Number.isFinite(x+y+x0+y0+width))return null;
 const X=Math.floor(x*P/N)*N-pad,Y=Math.floor(y*P/N)*N-pad,D=N+2*pad;
 const k=grainV+'|'+P+'|'+X+'|'+Y+'|'+m.key;
 if(v129Tiles.has(k)&&Math.max(Math.abs(x-x0),Math.abs(y-y0))*P+(width+4)*P<=pad)return v129Tiles.get(k);
 const margin=(width+4)*P;
 const left=Math.floor(Math.min(X,x0*P-margin,x*P-margin)),top=Math.floor(Math.min(Y,y0*P-margin,y*P-margin));
 const w=Math.ceil(Math.max(X+D,x0*P+margin,x*P+margin)-left),h=Math.ceil(Math.max(Y+D,y0*P+margin,y*P+margin)-top);
 if(w*h>1000000)return null;
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const g=c.getContext('2d');g.drawImage(B,-left,-top);
<<<<<<< Updated upstream
 g.fillStyle=cur.id==='night'?paint145(m.colour,0,0,g,P,left,top):m.colour;g.globalCompositeOperation=m.comp;g.globalAlpha=m.alpha;g.fillRect(0,0,w,h);
 if(m.lift){g.globalCompositeOperation='source-over';g.globalAlpha=m.lift;g.fillRect(0,0,w,h)}
 if(m.film635){const f=document.createElement('canvas');f.width=w;f.height=h;const q=f.getContext('2d');q.drawImage(B,-left,-top);q.globalCompositeOperation='multiply';q.fillStyle=`rgb(${m.film635.map(v=>Math.round(v*255)).join()})`;q.fillRect(0,0,w,h);g.globalAlpha=1;g.globalCompositeOperation='lighter';g.drawImage(f,0,0);freeC(f)}
 const pattern=baked.x.createPattern(c,'no-repeat');freeC(c);/* a pattern keeps its own copy */
=======
 g.fillStyle=m.colour;g.globalCompositeOperation=m.comp;g.globalAlpha=m.alpha;g.fillRect(0,0,w,h);
 if(m.lift){g.globalCompositeOperation='source-over';g.globalAlpha=m.lift;g.fillRect(0,0,w,h)}
 const pattern=baked.x.createPattern(c,'no-repeat');
>>>>>>> Stashed changes
 if(!pattern||!pattern.setTransform||typeof DOMMatrix==='undefined')return null;
 pattern.setTransform(new DOMMatrix([1/P,0,0,1/P,left/P,top/P]));
 if(w===D&&h===D){v129Tiles.set(k,pattern);if(v129Tiles.size>24)v129Tiles.delete(v129Tiles.keys().next().value)}
 return pattern
}
// Append the run to the original settling and fading masks. Both respond to
// the same clock, quick-dry and layer eviction, even with dozens of runs.
function v129Finish(m,mask,X,Y){
 for(const key of m.layers){
  const L=bleedL.find(l=>l.v129Key===key);
  const c=document.createElement('canvas');c.width=mask.width;c.height=mask.height;
  const x=c.getContext('2d');x.drawImage(mask,0,0);x.globalCompositeOperation='source-in';x.fillStyle=key.col;x.fillRect(0,0,c.width,c.height);
  if(!L){
   const g=baked.x;g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=key.a;g.globalCompositeOperation=key.comp||'source-over';g.drawImage(c,X,Y);g.restore()
  }else{
   const left=Math.min(X,L.x),top=Math.min(Y,L.y),right=Math.max(X+c.width,L.x+L.c.width),bottom=Math.max(Y+c.height,L.y+L.c.height);
   if(left!==L.x||top!==L.y||right>L.x+L.c.width||bottom>L.y+L.c.height){
    const next=document.createElement('canvas');next.width=right-left;next.height=Math.min(baked.c.height,bottom+64)-top;
    next.getContext('2d').drawImage(L.c,L.x-left,L.y-top);
    freeC(L.c);L.c=next;L.x=left;L.y=top
   }
   const g=L.c.getContext('2d');g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='destination-over';g.drawImage(c,X-L.x,Y-L.y);g.restore()
  }
  freeC(c)
 }
 dirty=true
}
<<<<<<< Updated upstream
function dcolNow(d,trav,done){const base=(d.pg?(done&&!(DYEINK[d.ty]&&cleanRun531(d))/* the dark tip of a dye run is shaded in as it dries, not stamped on as a square */?d.pg.deep:d.col):d.col);if(!DYEINK[d.ty]||d.soft||d.et||d.wash||typeof base!=='string'||base[0]!=='#')return base;
=======
function dcolNow(d,trav,done){const base=(d.pg?(done?d.pg.deep:d.col):d.col);if(!DYEINK[d.ty]||d.soft||d.et||d.wash||typeof base!=='string'||base[0]!=='#')return base;
>>>>>>> Stashed changes
 /* on a wet wall the dye has already sunk to the bottom of the letter when the run leaves it: the run carries that settled colour */if(d.wet){const dk0=lum(hex(base))<.3,dc=d._wdc||(d._wdc=mixHex(base,dyeDeep(base,1.6+(dk0?.72:.55)*.9+.7),.62));if(d.cL===undefined)return dc;if(window.HSPhysicsV24){/* Keep the original hue while the retained pigment enriches the bead. Quantised cache avoids colour conversion every frame. */
 const q=Math.round(clamp((d.cH??1)-1,0,3)*6)/6, l=Math.round(clamp(d.cL,0,1)*8)/8;
 if(d._v24q!==q||d._v24l!==l||d._v24base!==base){d._v24q=q;d._v24l=l;d._v24base=base;d._v24c=mixHex(dc,dyeDeep(base,1.25+.30*q),.18+.28*Math.min(1,q/2)+.10*(1-l));}return d._v24c;
 }const k=Math.round(clamp((1-d.cL)*1.2)*8)/8;if(d._wk!==k){d._wk=k;const g=Math.round(255*Math.min(.42,lum(hex(dc))*.85)).toString(16).padStart(2,'0');d._wkc=mixHex(dc,'#'+g+g+g,.22*k)/* a run stays the letter's own colour: it reads as one body with it, not a grey film */}return d._wkc}/* the dye leaves the core as it goes: what stays is the pigment */const pDry=sm(clamp((performance.now()-((d.st0||0)+500))/8600));if(pDry<=.01)return base;const O=Math.min(1,d.ov||0),dk=lum(hex(base))<.3,deep=dyeDeep(base,1.45+((dk?.72:.55)+.25*O)*.7);/* the run leaves the letter in the letter's own colour and deepens smoothly towards its end, by about as much as the letter itself settles on a dry wall (wet-wall runs carry their colour differently) */const f=clamp((trav||0)/Math.max(120,(d.v0||1)*90)),loc=f*f*(3-2*f),str=.4;if(d._wl===undefined){try{const sm_=surfAt(d.x,d.y);d._wl=sm_&&sm_.mean?lum(sm_.mean):.85}catch(_){d._wl=.85}}/* the run dries to the same deeper colour as its letter: the letter is a see-through film (darker over a dark wall), the run a dense bead, so it is deepened to match */const _dd=mixHex(base,'#000000',.32+.3*clamp((.6-d._wl)/.45));return mixHex(mixHex(base,_dd,pDry*.85),deep,pDry*loc*str*Math.min(1,.95+.05*O))}
/* where a run drains out of a letter, the paint just above it has gone with it: a paler patch fading up into the letter */
const wetQ=[];
function wetReact(rc,gain=1){const FW=baked.c.width,FH=baked.c.height,keys=Object.keys(INK);let id,bk;
 const X0=rc?Math.max(0,Math.floor(rc.x*dpr)):0,Y0=rc?Math.max(0,Math.floor(rc.y*dpr)):0,W2=rc?Math.min(FW-X0,Math.ceil(rc.w*dpr)):FW,H2=rc?Math.min(FH-Y0,Math.ceil(rc.h*dpr)):FH;if(W2<1||H2<1)return;
 try{id=idm.x.getImageData(X0,Y0,W2,H2).data;bk=baked.x.getImageData(X0,Y0,W2,H2).data}catch(_){return}
 const wets=Object.keys(WET).filter(k=>WET[k].active).map(k=>WET[k].x.getImageData(X0,Y0,W2,H2).data),st=Math.round((rc?9:15)*dpr);if(!rc)wetQ.length=0;const n0=wetQ.length;
 for(let y=0;y<H2;y+=st)for(let x=0;x<W2;x+=st){const j=(y*W2+x)*4;if(rc&&(Math.random()>.55||Math.hypot(x-W2/2,y-H2/2)>W2/2))continue;if(id[j+3]<80)continue;const ty=keys[Math.round(id[j]/20)-1];if(!ty)continue;
  let w=0;for(const d of wets)w=Math.max(w,d[j+3]/255);const ink=INK[ty],str=w>.05?(1-ink.wrep)*Math.min(1,w*1.5)*.85+.15:(ty==='water'?.32:0);
  if(str>0)wetQ.push({x:(X0+x)/dpr+(Math.random()-.5)*6,y:(Y0+y)/dpr+(Math.random()-.5)*6,str:str*gain,ty,col:`rgb(${bk[j]},${bk[j+1]},${bk[j+2]})`})}
 if(rc)return wetQ.length>n0;
 for(let i=wetQ.length-1;i>0;i--){const k=Math.floor(Math.random()*(i+1));[wetQ[i],wetQ[k]]=[wetQ[k],wetQ[i]]}
 const wv=Object.keys(WET).some(k=>WET[k].active);
 toast(wetQ.length?(wv?'Water hits the wet ink, so it thins and runs':'Dry water-based paint softens and runs'):'All the ink is dry and waterproof. Nothing moves')}
function wetStep(){if(!wetQ.length)return;const n=Math.max(4,Math.ceil(wetQ.length/90));
 for(const q of wetQ.splice(0,n)){const s=surfAt(q.x,q.y),ink=INK[q.ty],p={x:q.x,y:q.y};
  restoreBg(p,q.str*.06,9);smear(baked,p,{x:q.x+(Math.random()-.5)*2,y:q.y+2+q.str*3*(1-s.absorb*.6)},q.str*.25,8);
  {const V=Math.min(40,q.str*6),rh=dilute(rhFor(q.ty),.6),st=rheoEv(rh,0),sW=Object.assign({},s,{wet:true});if(s.absorb<.6&&V>=.1*VK&&slideSpeed(rh,st,V,beadGeo(rh,V,.3,sW),gEffOf(gDir().m),sW)>0)drip(q.x,q.y+2,V/VK,{ty:q.ty,col:q.col,al:.55,r:.45,rh})}/* bleeding ink + water: runs only if heavy enough */}
 dirty=true}
const blooms=[],feathC={};
let feathM=null;function feather(col){if(feathC[col])return feathC[col];const S=96;
 if(!feathM){feathM=document.createElement('canvas');feathM.width=feathM.height=S;const x=feathM.getContext('2d'),im=x.createImageData(S,S);
  for(let j=0;j<S;j++)for(let i=0;i<S;i++){const dx=(i-S/2)/(S/2),dy=(j-S/2)/(S/2),d=Math.hypot(dx,dy),a=(Math.atan2(dy,dx)/TAU+1)%1,edge=Math.min(.84,.48+.24*n(18,1,a,.5)+.12*n(64,64,i/S,j/S)),v=clamp(1-d/edge)*clamp((.94-d)/.22),k=(j*S+i)*4;
   im.data[k]=im.data[k+1]=im.data[k+2]=255;im.data[k+3]=255*v*v*(.55+.45*n(32,32,i/S,j/S))}
  x.putImageData(im,0,0)}
 const ks=Object.keys(feathC);if(ks.length>48)delete feathC[ks[0]];
 const c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');x.drawImage(feathM,0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,S,S);return feathC[col]=c}
function runBlooms(now){if(!blooms.length)return;const bx=baked.x;let k=0;
 for(let i=blooms.length-1;i>=0;i--){const b=blooms[i];if(now<b.t0)continue;const p=(now-b.t0)/b.life;if(p>=1){blooms.splice(i,1);continue}
  if(now<b.next)continue;b.next=now+110+Math.random()*80;if(++k>70)break;const ink=INK[b.ty],s=surfAt(b.x,b.y);
  const rad=b.r*(1.2+p*(b.drip?2.9:3.6))*(s.absorb>.3?.8:1),cy=b.y+b.r*(.3+p*(b.drip?1.8:2.6))*(1-s.absorb*.5);
  bx.save();bx.globalCompositeOperation=(s.id==='plastic'?'source-over':(ink.comp==='multiply'||b.drip?'multiply':'source-over'));bx.globalAlpha=(b.al||.022)*(1-p)*(1-ink.wrep*.7);
  bx.translate(b.x+(Math.random()-.5)*b.r*.55,cy);bx.scale(b.sx||1,1+p*(b.drip?.9:.7));bx.rotate(Math.random()*TAU);bx.drawImage(feather(qh(...hex(b.col))),-rad,-rad,2*rad,2*rad);bx.restore();
  if(!b.dripped&&p>.15&&s.absorb<.6){/* the bloom's liquid (the wall's water and the ink it took up) gathers at its lower edge, and drips once that bead is heavy enough to beat the pinning on a wet surface */const rMm=rad/MM,V=Math.min(40,Math.PI*rMm*rMm*.08*Math.max(.2,wetF(b.x,b.y))*.5),rh=dilute(rhFor(b.ty),.7),st=rheoEv(rh,0),sW=Object.assign({},s,{wet:true});if(V>=.1*VK&&slideSpeed(rh,st,V,beadGeo(rh,V,.3,sW),gEffOf(gDir().m),sW)>0){b.dripped=1;drip(b.x,cy+rad*.6,V/VK,{ty:b.ty,col:b.col,r:.6,al:.75,rh})}}}
 dirty=true}
const bleedQ=[],ghostSeen=new Set(),qh=(r,g,b)=>'#'+[r,g,b].map(v=>Math.min(255,Math.round(v/16)*16).toString(16).padStart(2,'0')).join('');
const bleedL=[],_bleedL=bleedL;
function queueBleed(){if(waxStick637()&&!demo)return;/* dry wax seals: nothing comes up through it */if(INK[pen.ink].comp==='multiply'||INK[pen.ink].etch)return;/* etch doesn't bleed — no extra overlay layers on it */const light=lum(hex(color))>=.68,x0=Math.max(0,Math.floor(stroke.x0*dpr)),y0=Math.max(0,Math.floor(stroke.y0*dpr)),w=Math.min(stk.c.width-x0,Math.ceil((stroke.x1-stroke.x0)*dpr)),h=Math.min(stk.c.height-y0,Math.ceil((stroke.y1-stroke.y0)*dpr));if(w<2||h<2)return;
 let a,id,bk;try{id=idm.x.getImageData(x0,y0,w,h).data;{const K=Object.keys(INK),up=new Uint8Array(256);for(let v=0;v<256;v++)up[v]=bleedK(pen.ink,K[Math.round(v/20)-1])?1:0;let any=0;for(let i=0;i<id.length;i+=4)if(id[i+3]>=60&&up[id[i]]){any=1;break}if(!any)return}a=stk.x.getImageData(x0,y0,w,h).data;bk=baked.x.getImageData(x0,y0,w,h).data}catch(_){return}
 const keys=Object.keys(INK),out=new ImageData(w,h),o=out.data;let nh=0,nd=0,nb=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const j=(y*w+x)*4;if(a[j+3]<40||id[j+3]<60)continue;const ty=keys[Math.round(id[j]/20)-1],bkk=bleedK(pen.ink,ty);if(!bkk)continue;/* how strongly this dye comes up through this top ink (LAYER table) */const hard=(ty==='stain'||ty==='bleed')&&lum(hex(color))>=.4;const r=bk[j],g=bk[j+1],bb=bk[j+2];
  const mx0=Math.max(r,g,bb),ch=mx0-Math.min(r,g,bb);if(!hard&&ch<16)continue;/* any coloured dye comes through, dark reds included — not just bright ones */
  const gr=.5+.32*n(48,48,(x0+x)/TS,(y0+y)/TS)+.18*Math.random();
  if(ty==='bleed'){o[j]=r*.78+52;o[j+1]=g*.62+44;o[j+2]=bb*.72+62;nh++;nb++}else if(hard){const L=(r+g+bb)/3;o[j]=72+L*.28+(r-L)*.25;o[j+1]=56+L*.22;o[j+2]=168+L*.22;nh++}else{const k=Math.min(3.2,215/Math.max(20,mx0));o[j]=Math.min(255,r*k);o[j+1]=Math.min(255,g*k*.92);o[j+2]=Math.min(255,bb*k);nd++}
  o[j+3]=Math.min(255,(a[j+3]/255)*(id[j+3]/255)*255*gr*bkk*(hard?1:Math.min(1,.35+ch/70)))}
 if(nh+nd<30)return;const c0=document.createElement('canvas');c0.width=w;c0.height=h;c0.getContext('2d').putImageData(out,0,0);
 const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
 try{x.filter=`blur(${7*dpr}px)`;x.globalAlpha=.5;x.drawImage(c0,0,0);x.filter=`blur(${1.1*dpr}px)`;x.globalAlpha=1;x.drawImage(c0,0,0);x.filter='none'}catch(_){x.drawImage(c0,0,0)}freeC(c0);
 const st=nh>nd?(nb>nh/2?(pen.ink==='oil'?.85:.7):.68):.38;bleedL.push({c,x:x0,y:y0,t0:performance.now()+2500,dur:26000,a:st,slow:1});/* bleed-through takes time: it creeps up over the next while, not in a flash */
 setTimeout(()=>toast(nh>nd?'The violet stain will creep back up through the paint':'The dye underneath will slowly bleed up through the paint'),2200)}
/* WET WALL: the fresh mark's ink slides down with the water film as a soft curtain — densest at the mark,
   fading into uneven vertical fringes (like ink on wet canvas). A little of the mark itself goes with it. */
