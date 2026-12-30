/* FELT MARKERS: the empty chisel and bullet markers share one look (solid when fresh, fibre streaks when dry, torn when worn) */function feltMk(p){return !!p&&(p.tip==='chisel'||p.tip==='bullet'||p.tip==='needle')&&!p.metal&&!p.squeeze&&p.brand!=='REF'&&p.ink!=='fluid'}
// Lean, landing and lift-off share one nib shape. Versioned so tags recorded
// before it replay exactly as they were drawn.
function nibBody515(){return !playOn||!!pen&&pen._nibBody515===1}
// How starved the felt is, on the same scale as the dry fibre pass.
function nibDry515(p){if(DRY524>.004)return clamp(DRY524*2.2);return clamp(Math.max((.3-(p.life??1))/.25,((p.tipDry||0)-.25)*1.4,p.valve?(.42-(p.flow??1))/.32:0))}
// Current dry felt behaviour, versioned so old stroke recordings remain intact.
function markerContact500(p,replaying=false){
 return !!p&&!p.squeeze&&!p.metal&&(p.tip==='chisel'||p.tip==='bullet')&&(!replaying||p._markerContact500===1)
}
function broadWear500(p,replaying=false){
 return p?.id==='bpm85'&&markerContact500(p,replaying) ? .28 : 1
}
function feltWearFilm500(p){
 // A well-fed, worn felt still coats; its smooth corner and partial fibre
 // relief matter more than any lost transfer. No solid knockout shapes.
 const abrasion=clamp(Math.max(((p.fray||0)-.24)*1.25,((p.round||0)-.33)*1.05,((p.mush||0)-.30)*.70));
 const fed=clamp(((p.flow??1)-.40)/.52)*clamp(((p.life??1)-.20)/.25);
 return abrasion*(1-.58*fed)
}

/* one rule for every pen with a mixing ball: under-shaken ink is thinner, fully mixed is deep */function unmixK(p){p=p||pen;return p&&p.shake&&p.ink!=='fluid'&&!(INK[p.ink]&&(INK[p.ink].solid||INK[p.ink].chrome))?clamp((.97-mixE(p))/.27):0}
/* V37: transient contact supply, separate from physical wear and the legacy fibre mask.
   A small reservoir responds to simulated travel time, not event frequency. */
const hs37Supply=new WeakMap();
/* V101: bounded material-dependent contact supply. No input drag, no new texture pass. */
function hs101Grip(s){if(!s)return 0;switch(s.id){case 'glass':case 'shop':case 'mirror':case 'tmap':return .03;case 'wplastic':return .12;case 'plastic':case 'tube':return .18;case 'door':case 'gbox':case 'rbox':return .32;case 'unit':return .42;case 'van':return .2;case 'tunnel':return .15;case 'alley':return .78;default:return Math.max(.12,Math.min(.85,(s.rough||0)*5));}}
function hs37Step(a,ms,speed,feed,dry,visc,pressure,foam,grip=0){
 const c=(v)=>Math.max(0,Math.min(1,v));
 const available=c(feed)*(1-.65*c(dry));
 const slow=1-c(speed/.85), flooded=c((feed-.85)/.40);
 const draw=Math.pow(c((speed-.48)/1.85),1.35)*(foam?.80:1)*visc*(1+grip*(foam?.23:.42));
 const refill=(.0012+.0032*available+.0034*slow+.0018*c(pressure))*(1-.65*c(dry))*(1+flooded*(foam?.85:.42));
 const drain=.013*draw*(1-(foam?.88:.68)*available)*(1-flooded*(foam?.72:.38));
 const rate=refill+drain,target=rate>0?refill*available/rate:available;
 return c(target+(a-target)*Math.exp(-Math.max(0,ms)*rate));
}
function hs37Contact(x,y,spd,f,s){
 if(demo||!stroke||!pen||pen.metal||pen.dauber||pen.ink==='fluid'||INK[pen.ink].solid||INK[pen.ink].etch||INK[pen.ink].chrome||silverFinishActive())return 1;
 let q=hs37Supply.get(pen);const now=performance.now(),feed=clamp(f,0,1.5),base=clamp(feed),dry=clamp(pen.tipDry||0),foam=!!pen.squeeze,visc=DYEINK[pen.ink]?.82:1.12,grip=hs101Grip(s);
 if(!q){q={a:base,t:now,s:null,x,y};hs37Supply.set(pen,q)}
 if(q.s!==stroke.sid){q.a=hs37Step(q.a,Math.min(3000,Math.max(0,now-q.t)),0,feed,dry,visc,pressNow,foam,grip);q.s=stroke.sid;q.x=x;q.y=y;}
 else{const dist=Math.hypot(x-q.x,y-q.y);const ms=dist>.05?Math.min(100,dist/Math.max(.06,spd)):0;q.a=hs37Step(q.a,ms,spd,feed,dry,visc,pressNow,foam,grip);q.x=x;q.y=y;}
 q.t=now;
 const short=clamp((base-q.a-.055)/.42);return 1-(foam?.30:.52)*short;
}


// V132. Only the visible contact patch spreads. The flow grid keeps its original radius.
function v132Spread(st,p,pressure,feed){
<<<<<<< Updated upstream
 const goal=(st.tip137?st.tip137.flex:1)*clamp((pressure-.48)/.52)*(p.dauber?.10:p.squeeze?.075:.042)*(.55+.45*clamp(feed));
=======
 const goal=clamp((pressure-.48)/.52)*(p.dauber?.10:p.squeeze?.075:.042)*(.55+.45*clamp(feed));
>>>>>>> Stashed changes
 const old=st.v132Flex||0;
 return st.v132Flex=old+(goal-old)*(goal>old?.38:.19)
}
function v132Drag(st,s,speed,feed,pressure){
 const rough=clamp(((s.rough||0)-.10)*2.4),fast=clamp((speed-.85)/1.8);
<<<<<<< Updated upstream
 const goal=clamp(fast*(1-clamp((feed-.52)/.60))*(.6+.4*rough)*(1-.35*pressure)*(st.tip137?st.tip137.drag:1));
 const old=st.v132Dry||0;
 return st.v132Dry=old+(goal-old)*(goal>old?.12:(st.tip137?st.tip137.refill:.22))
=======
 const goal=fast*(1-clamp((feed-.52)/.60))*(.6+.4*rough)*(1-.35*pressure);
 const old=st.v132Dry||0;
 return st.v132Dry=old+(goal-old)*(goal>old?.12:.22)
>>>>>>> Stashed changes
}
function v132Pool(x,y,amount){
 const st=stroke,r=R()*curScale;
 if(!(r>1)||!Number.isFinite(r)||amount<=0||!st||st.v132Count>=48)return;
 if(st.v132PoolX!=null&&Math.hypot(st.v132PoolX-x,st.v132PoolY-y)<r*.8)return;
 st.v132PoolX=x;st.v132PoolY=y;st.v132Count=(st.v132Count||0)+1;
 const o=ovl.x,g=o.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,'rgba(0,0,0,'+clamp(amount)+')');g.addColorStop(1,'rgba(0,0,0,0)');
 o.fillStyle=g;o.fillRect(x-r,y-r,2*r,2*r);st.ov=1
}
function v132Finish(st,s){
 if(!st.ov||demo||!DYEINK[pen.ink]||pen.multi||pen.dryCol||s.wet||pen.metal||st.ink.future)return;
 const x=stk.x;x.save();x.setTransform(1,0,0,1,0,0);sClip(x);
 x.globalCompositeOperation='source-atop';x.globalAlpha=.16;
 x.drawImage(ovl.c,0,0);x.restore()
}
<<<<<<< Updated upstream
function stamp(x,y,spd,e){if(!demo)liveMark649(x,y,x,y,R()*Math.max(1,curScale||1)*1.8+18);const _k=stampK();/* REACHLAB-FIX D: random per-stamp events scaled to the stamp spacing */g3Mark(x,y,x,y,R()*1.8+8);if(stroke){stroke.pk=Math.max(stroke.pk||0,pressNow);if(!stroke.p0t)stroke.p0t=performance.now()}if(stroke&&stroke.air&&performance.now()<stroke.air&&Math.random()<.65)return;if(!demo&&pen.props&&pen.props.clog>0&&Math.random()<pen.props.clog*.32*_k){if(!stamp._clogT++){toast('The mix is too thick and is clogging the nib. Thin it out or shake hard')}if(stroke)stroke.clogP=.9}/* a clogged nib starves in bursts (thin, streaky, dry patches) - it doesn't leave clean gaps */if(stroke&&stroke.clogP)stroke.clogP*=Math.pow(.93,_k);if(!demo&&pen.props&&pen.props.curdle>0&&Math.random()<pen.props.curdle*.26*_k){if(Math.random()<.35)sputter(x,y,R()*.65);return}if(pen.multi&&stroke)stroke.mDist=(stroke.mDist||0)+1;const s=surfAt(x,y),ink=INK[pen.ink];
 /* a new paint stick is shaped to a bullet point: thin line at first, wearing to a flat circle the full stick width */
 const rel125=demo?0:v120Relief(s,x,y),f=flowNow(e),localSupply=hs37Contact(x,y,spd,f,s)*(demo?1:doorContact(x,y,s)*v123Transfer(rel125,pressNow,pen.squeeze&&!pen.metal?1:0)*v125Contact(s,rel125,pressNow,spd,!pen.metal)*microNib230(s,ink,x,y)),starve=clamp(((stroke&&stroke.clogP)||0)+(.55-f)*1.8+pen.tipDry*.95+(ink.solid?s.rough*1.2:0)+(pen.metal||ink.solid||pen.squeeze?0:Math.pow(clamp(spd/3),2)*.25*clamp((1.05-f)/.4))),fast=clamp(spd/3);/* a fast stroke outruns the nib's flow: thinner and a little starved */
 curScale=tipScale*(pen.tip==='needle'&&pen.w<=2&&!(pen.metal&&pen.squeeze&&pen.ink!=='fluid')?1.1-.2*clamp(spd/2.5):pen.metal||ink.solid?1:pen.squeeze?(evenPencil607()?pencilWidth607(.98,.28,2.9):1.22-.74*clamp(spd/2.3))+.22*(stroke&&stroke.gap577||0)/* starved, not lifted: the foam still touches its full width and leaves gaps in it */:evenPencil607()?pencilWidth607(.98,.27,3.2):1.1-.56*clamp(spd/3)/* REACHLAB: a real marker/mop swells where the hand slows and at turns, and thins out on fast strokes - the line was nearly constant width before, which read as digital */)*(pen.adjust?.9+clamp(f-.5,0,.8)*.22:1)*(pen.ink==='alcohol'&&!pen.squeeze?1-fast*.12:1)*(pen.dauber?.38+pressNow*.55:!pen.metal?(lastPT==='pen'?.96+pressSlow*.28/* Pencil: the line's width follows the press slowly and only a little - a hand's pressure keeps drifting, and following it closely made sausage-wobbly lines */:.74+pressNow*.72):1)/* harder press spreads the nib: about +60% from a light to a hard press (reference tags) */*(spd<.12&&f>.7&&s.absorb<.3&&!pen.metal?1.05:1)*(1+(pen.mush||0)*.35)*(ink.solid?stickWear648(pen.sw||0,W>H):1)*(pen.ink==='fluid'||(pen.metal&&pen.squeeze)?(stroke?(stroke.fw=(stroke.fw||1.15)*.94+((c=>pen.ink==='fluid'?1.32-.72*c:1.32-.56*c)(clamp(((stroke.v||0)*.7+Math.min(spd,3)*.3-.06)/.9)))*.06)/* REACHLAB-FIX B: a steel ball or needle squeezer narrows ~10% when whipped, not 40%; correction fluid keeps its strong thinning */:1.15):1);if(pen.squeeze&&!pen.metal&&pen.tip==='round'&&stroke){if(nibBody515()){const k=sm(clamp((stroke.len||0)/Math.max(6,R()*2.4)));if(k<1){const land=Math.min(curScale*.84,.82);curScale=land+(curScale-land)*k}}else if(!stroke.pts||stroke.pts.length<10)curScale=Math.min(curScale*.84,.82)}/* the nib's first touch: the landing dot was too fat */;if(feltMk(pen)&&pen.tip==='bullet')curScale*=1+.3*Math.max(pen.round||0,pen.fray||0)/* a flattened, splayed bullet lays a wider line */;/* V71: contact character, independent of flow, permanent wear and rigid-tip spread. A chisel holds its blade width better at speed; a soft mop follows speed more readily. */if(!demo&&!pen.metal&&!pen.dauber&&!ink.solid&&!ink.etch&&!ink.chrome){const k=clamp(spd/2.5);if(pen.tip==='chisel')curScale*=1+.14*k;else if(pen.squeeze&&pen.tip==='round')curScale*=1+.07*(1-k)-.035*k;else if(!pen.squeeze&&pen.tip==='bullet')curScale*=1+.065*k;}if(!demo&&!ink.solid&&!ink.etch&&!ink.chrome&&!pen.dauber)curScale*=v123NibScale(pen.tip,pen.squeeze,pen.metal,spd,pressNow);if(!demo&&!pen.metal&&!ink.solid)curScale*=1+(pen.tip==='chisel'?.06:pen.squeeze?.14:.12)*hardPress516();if(localSupply<1)curScale*=.86+.14*localSupply;/* V50: reversible contact deformation, independent of permanent mush/wear. Distance-based response avoids input-rate dependence. */if(stroke&&!demo&&!pen.metal&&!pen.dauber&&!ink.solid&&pen.ink!=='fluid'&&((pen.squeeze&&pen.tip==='round')||feltMk(pen))){const foam=pen.squeeze&&pen.tip==='round',pr=clamp(lastPT==='pen'?pressSlow:pressNow),dx=stroke._v50x==null?0:x-stroke._v50x,dy=stroke._v50y==null?0:y-stroke._v50y,ds=Math.hypot(dx,dy),target=clamp((pr-.35)/.65)* (1-.45*clamp(spd/2.3)),old=stroke._v50c??target,k=1-Math.exp(-ds/Math.max(1.5,R()*(target>old?.38:.85)));stroke._v50c=old+(target-old)*k;stroke._v50x=x;stroke._v50y=y;curScale*=1+(foam?.12:pen.tip==='chisel'?.035:.055)*stroke._v50c;}/* V66: liquid spreading on rigid needle, rollerball and correction tips; replace the weak double-smoothed width response. */if(stroke&&!demo&&pen.metal&&(pen.tip==='needle'||pen.tip==='roller')&&!ink.solid&&!ink.etch){const slow=1-clamp(spd/1.05),pressure=clamp(lastPT==='pen'?pressSlow:pressNow),feed=clamp(f,0,1.5),load=clamp(feed/.8),profile=pen.ink==='fluid'?.88:pen.tip==='roller'?.72:1,target=(pen.ink==='fluid'?.68:pen.tip==='roller'?.82:.74)+profile*load*(.92*slow*slow+.48*pressure*slow+.18*pressure)*(1-.45*clamp(s.absorb||0));const dist=stroke._n64x==null?0:Math.hypot(x-stroke._n64x,y-stroke._n64y),old=stroke._n64k??target,k=1-Math.exp(-Math.max(.30,dist)/Math.max(.75,pen.w*.42));stroke._n64k=old+(target-old)*k;stroke._n64x=x;stroke._n64y=y;curScale=tipScale*stroke._n64k;}if(pen.brand==='REF'&&!pen.metal)curScale=Math.max(.74,Math.min(1.16,curScale))/* a hand-held marker swells a little where it lands, it never balloons into a bulb */;
=======
function stamp(x,y,spd,e){const _k=stampK();/* REACHLAB-FIX D: random per-stamp events scaled to the stamp spacing */g3Mark(x,y,x,y,R()*1.8+8);if(stroke){stroke.pk=Math.max(stroke.pk||0,pressNow);if(!stroke.p0t)stroke.p0t=performance.now()}if(stroke&&stroke.air&&performance.now()<stroke.air&&Math.random()<.65)return;if(!demo&&pen.props&&pen.props.clog>0&&Math.random()<pen.props.clog*.32*_k){if(!stamp._clogT++){toast('Thick/incompatible mix is clogging the nib — thin it out or shake hard')}if(stroke)stroke.clogP=.9}/* a clogged nib starves in bursts (thin, streaky, dry patches) - it doesn't leave clean gaps */if(stroke&&stroke.clogP)stroke.clogP*=Math.pow(.93,_k);if(!demo&&pen.props&&pen.props.curdle>0&&Math.random()<pen.props.curdle*.26*_k){if(Math.random()<.35)sputter(x,y,R()*.65);return}if(pen.multi&&stroke)stroke.mDist=(stroke.mDist||0)+1;const s=surfAt(x,y),ink=INK[pen.ink];
 /* a new paint stick is shaped to a bullet point: thin line at first, wearing to a flat circle the full stick width */
 const rel125=demo?0:v120Relief(s,x,y),f=flowNow(e),localSupply=hs37Contact(x,y,spd,f,s)*(demo?1:doorContact(x,y,s)*v123Transfer(rel125,pressNow,pen.squeeze&&!pen.metal?1:0)*v125Contact(s,rel125,pressNow,spd,!pen.metal)),starve=clamp(((stroke&&stroke.clogP)||0)+(.55-f)*1.8+pen.tipDry*.95+(ink.solid?s.rough*1.2:0)+(pen.metal||ink.solid||pen.squeeze?0:Math.pow(clamp(spd/3),2)*.25*clamp((1.05-f)/.4))),fast=clamp(spd/3);/* a fast stroke outruns the nib's flow: thinner and a little starved */
 curScale=tipScale*(pen.tip==='needle'&&pen.w<=2&&!(pen.metal&&pen.squeeze&&pen.ink!=='fluid')?1.1-.2*clamp(spd/2.5):pen.metal||ink.solid?1:pen.squeeze?1.22-.74*clamp(spd/2.3):1.1-.56*clamp(spd/3)/* REACHLAB: a real marker/mop swells where the hand slows and at turns, and thins out on fast strokes - the line was nearly constant width before, which read as digital */)*(pen.adjust?.9+clamp(f-.5,0,.8)*.22:1)*(pen.ink==='alcohol'&&!pen.squeeze?1-fast*.12:1)*(pen.dauber?.38+pressNow*.55:!pen.metal?(lastPT==='pen'?.96+pressSlow*.28/* Pencil: the line's width follows the press slowly and only a little - a hand's pressure keeps drifting, and following it closely made sausage-wobbly lines */:.74+pressNow*.72):1)/* harder press spreads the nib: about +60% from a light to a hard press (reference tags) */*(spd<.12&&f>.7&&s.absorb<.3&&!pen.metal?1.05:1)*(1+(pen.mush||0)*.35)*(ink.solid?.42+.58*Math.sqrt(pen.sw||0):1)*(pen.ink==='fluid'||(pen.metal&&pen.squeeze)?(stroke?(stroke.fw=(stroke.fw||1.15)*.94+((c=>pen.ink==='fluid'?1.32-.72*c:1.32-.56*c)(clamp(((stroke.v||0)*.7+Math.min(spd,3)*.3-.06)/.9)))*.06)/* REACHLAB-FIX B: a steel ball or needle squeezer narrows ~10% when whipped, not 40%; correction fluid keeps its strong thinning */:1.15):1);if(pen.squeeze&&!pen.metal&&pen.tip==='round'&&stroke&&(!stroke.pts||stroke.pts.length<10))curScale=Math.min(curScale*.84,.82)/* the nib's first touch: the landing dot was too fat */;if(feltMk(pen)&&pen.tip==='bullet')curScale*=1+.3*Math.max(pen.round||0,pen.fray||0)/* a flattened, splayed bullet lays a wider line */;/* V71: contact character, independent of flow, permanent wear and rigid-tip spread. A chisel holds its blade width better at speed; a soft mop follows speed more readily. */if(!demo&&!pen.metal&&!pen.dauber&&!ink.solid&&!ink.etch&&!ink.chrome){const k=clamp(spd/2.5);if(pen.tip==='chisel')curScale*=1+.14*k;else if(pen.squeeze&&pen.tip==='round')curScale*=1+.07*(1-k)-.035*k;else if(!pen.squeeze&&pen.tip==='bullet')curScale*=1+.065*k;}if(!demo&&!ink.solid&&!ink.etch&&!ink.chrome&&!pen.dauber)curScale*=v123NibScale(pen.tip,pen.squeeze,pen.metal,spd,pressNow);if(localSupply<1)curScale*=.86+.14*localSupply;/* V50: reversible contact deformation, independent of permanent mush/wear. Distance-based response avoids input-rate dependence. */if(stroke&&!demo&&!pen.metal&&!pen.dauber&&!ink.solid&&pen.ink!=='fluid'&&((pen.squeeze&&pen.tip==='round')||feltMk(pen))){const foam=pen.squeeze&&pen.tip==='round',pr=clamp(lastPT==='pen'?pressSlow:pressNow),dx=stroke._v50x==null?0:x-stroke._v50x,dy=stroke._v50y==null?0:y-stroke._v50y,ds=Math.hypot(dx,dy),target=clamp((pr-.35)/.65)* (1-.45*clamp(spd/2.3)),old=stroke._v50c??target,k=1-Math.exp(-ds/Math.max(1.5,R()*(target>old?.38:.85)));stroke._v50c=old+(target-old)*k;stroke._v50x=x;stroke._v50y=y;curScale*=1+(foam?.12:pen.tip==='chisel'?.035:.055)*stroke._v50c;}/* V66: liquid spreading on rigid needle, rollerball and correction tips; replace the weak double-smoothed width response. */if(stroke&&!demo&&pen.metal&&(pen.tip==='needle'||pen.tip==='roller')&&!ink.solid&&!ink.etch){const slow=1-clamp(spd/1.05),pressure=clamp(lastPT==='pen'?pressSlow:pressNow),feed=clamp(f,0,1.5),load=clamp(feed/.8),profile=pen.ink==='fluid'?.88:pen.tip==='roller'?.72:1,target=(pen.ink==='fluid'?.68:pen.tip==='roller'?.82:.74)+profile*load*(.92*slow*slow+.48*pressure*slow+.18*pressure)*(1-.45*clamp(s.absorb||0));const dist=stroke._n64x==null?0:Math.hypot(x-stroke._n64x,y-stroke._n64y),old=stroke._n64k??target,k=1-Math.exp(-Math.max(.30,dist)/Math.max(.75,pen.w*.42));stroke._n64k=old+(target-old)*k;stroke._n64x=x;stroke._n64y=y;curScale=tipScale*stroke._n64k;}if(pen.brand==='REF'&&!pen.metal)curScale=Math.max(.74,Math.min(1.16,curScale))/* a hand-held marker swells a little where it lands, it never balloons into a bulb */;
>>>>>>> Stashed changes
 /* the nib catches the recessed grout line the same way a drip does (same TS/tileN period as the drip's
    seam-catch in runDrips) — a brief fattening right as the tag crosses a joint, as if the
    tip dipped into the groove and left a touch more ink there, not just the live colour-darkening stain */
 const wallJoint142=tiled652(s.id)?joint142(x,y):null;if(!ink.solid&&(wallJoint142||s.id==='tile')){const _g=wallJoint142||groutAt(x,y,s),inH=Math.abs(_g.dy)<_g.hw+1,inV=Math.abs(_g.dx)<_g.hw+1;if(!pen.metal){if(pen.tip==='chisel'){
   /* a chisel is slanted: check each END of the nib, and grow only the end that's over a joint (lengthen by .22 of a
      half-length = scale x1.11 and slide the centre toward that end), so the nick lands on the joint itself */
   const _a=chiselContactAngle(),_ux=Math.cos(_a),_uy=Math.sin(_a),_hl=chiselWT(curScale).w/2;let _sh=0,_n=0;
   for(const _sg of [1,-1]){const _e=(wallJoint142?joint142:groutAt)(x+_ux*_hl*_sg,y+_uy*_hl*_sg,s);if(Math.abs(_e.dx)<_e.hw+1||Math.abs(_e.dy)<_e.hw+1){_sh+=_sg;_n++}}
   if(wallJoint142&&wallJoint142.fine<1&&_n){curScale*=1+.02*_n;_n=0}/* small tiles: hardly a nick */if(_n===2)curScale*=1.22;else if(_n===1){curScale*=1.11;x+=_ux*_hl*.11*_sh;y+=_uy*_hl*.11*_sh}}
  else if(inH||inV)curScale*=1+(wallJoint142?.16*(wallJoint142.fine<1?.5:1):1)*Math.min(.22,1/pen.w)}/* a felt nib dips into the groove; a steel ball rolls over it: capped as a small fixed addition to the nib's radius, not a flat percentage, so a wide squeeze nib doesn't read as wavy along the whole line */
  /* a deep joint fills: wet ink (from any tip) runs into the groove under the nib and soaks a little way along it, once per joint the stroke crosses */
  if(stroke&&!demo&&flowable()&&f>.45){const key=(inH?'h'+_g.jr:inV?'v'+_g.jc:'')+(wallJoint142&&(inH||inV)?':'+Math.floor((inH?x:y)/Math.max(10,2*R())):'');if(key&&!(stroke.gw||(stroke.gw=new Set())).has(key)){stroke.gw.add(key);
   const fl=fluidOf(pen.ink),run=1/Math.sqrt(Math.max(.4,fl.mu)),L=R()*clamp((f-.4)*2.2,0,1.6)*run*(1.1+GROUT_DEPTH*.35)*(1-s.absorb*.5);
   groutWick(tipCtx||stk.x,inH?x:_g.xj,inH?_g.yj:y,inH,R()+(wallJoint142?Math.min(5.5,L*.37)*(wallJoint142.fine<1?.45:1):L),_g.hw*1.8,curCol(),.82)}}}
 if(!demo&&!pen.metal&&!ink.solid&&pressNow>.72){const m0=pen.mush||0;pen.mush=Math.min(1,m0+(pressNow-.72)*.0011*.7*broadWear500(pen,playOn)/* dense broad felt resists compression */*(1+s.rough)*_k);if(m0<.3&&pen.mush>=.3&&!saidMush++)toast('Pressing hard has mushed the nib. Lines stay fatter now')}
 if(!demo&&pen.squeeze&&!pen.dauber&&!stroke.sunk){const _fg=lastPT!=='pen',_now=performance.now();/* a held, deliberate press: a finger's pressure is only a contact-patch estimate, so it must be held longer and harder */if(pressNow>(_fg?.97:.92)&&_now-downT>250){if(!stroke.hard0)stroke.hard0=_now}else stroke.hard0=0;if(stroke.hard0&&_now-stroke.hard0>(_fg?700:450)){stroke.sunk=_now;blob(x,y,R()*1.3,s);if(!saidSunk++)toast('Pressed too hard. The nib sank in, so it blots and then runs dry')}}
 let t=pen.ink==='fluid'?Math.round(clamp((spd-1.8)*.15)*4)/4:leanNow*(pen.metal?.05:.2)+s.rough*(pen.ruff?.3:1)*(starve*.42+leanNow*.3)/* Ruff Stuff grips rough walls */+(pen.ink==='alcohol'?s.rough*Math.min(spd/2,1)*.08:0);
 const soft132=!demo&&stroke&&!pen.metal&&!pen.multi&&!ink.chrome&&!ink.etch&&!ink.future&&!ink.fluid&&!ink.solid&&!pen.smooth&&pen.brand!=='REF'&&pen.tip!=='roller'&&pen.tip!=='needle';
<<<<<<< Updated upstream
 if(soft132&&!stroke.tip137)stroke.tip137=tip137(pen);
 if(soft132&&playOn&&pen._roughSkip215===1&&roughNibSurface215(s))roughNibSample215(stroke,s,ink,x,y,spd,f,R()*curScale,rel125);
=======
>>>>>>> Stashed changes
 const drag132=soft132?v132Drag(stroke,s,spd,f,pressNow):0;
 if(soft132&&!SMOOTH(s)&&!s.glassZone&&s.rough>.1){
  t+=clamp((s.rough-.1)*2.4)*(.09+.28*v128Tooth(rel125,s.rough)+.22*drag132)*(1-.65*pressNow)*(1-.65*clamp(f-.6))
 }
 const q=SMOOTH(s)||(pen.tip==='bullet'&&!pen.metal&&f>=.98)?0:Math.min(.95,Math.round(t*12)/12);
 if(starve>.35)stroke.low=1;
 const b=(ink.bleed+(pen.props&&pen.props.bleedAdd?pen.props.bleedAdd:0))*s.absorb+(pen.ink==='alcohol'?s.wick||0:0)+(pen.props&&pen.props.bleedAdd>.15?pen.props.bleedAdd*.18*(s.absorb>.25?1:sm(clamp((n(6,6,((x/260)%1+1)%1,((y/260)%1+1)%1)-.42)/.22))):0)/* on a slick wall a runny dye only creeps out in patches, not as an even airbrushed glow round every line */+(s.wet?(1-ink.wrep)*.5:0)+(demo?0:v125Wick(s,rel125,!!DYEINK[pen.ink]));if(b>.03&&(stroke.n++,(stroke.bA=(stroke.bA||0)+_k)>=1&&(stroke.bA-=2,true)))s.wet?bleedAt(x,y+R()*.45,R()*(1+b*1.3),b*.045,1,1.7):bleedAt(x,y,R()*(1+b*1.1),b*.05,s.gx);
 
 if(s.wet&&!demo){stroke.wp=stroke.wp||[];if(!stroke.lw||Math.hypot(x-stroke.lw.x,y-stroke.lw.y)>4){stroke.lw={x,y};if(stroke.wp.length<500)stroke.wp.push({x,y})}}

<<<<<<< Updated upstream
 /* smooth walls take a solid film: a flat colour fill is far cheaper on the GPU than a texture pattern */const lc=rollerCrossInk186(ink,x,y,lowCol(s));stk.x.fillStyle=pen.multi?multiFill(x,y):SMOOTH(s)||waxStick637()?alcoholGlassColor192(s,ink,lc):inkPat(s,lc,q);
 if(!demo)curScale*=cabinetNib515(s,x,y,spd,pressNow,pen.squeeze&&!pen.metal);
 const base132=curScale;
 if(soft132&&pen.tip==='round'&&(hardware173.length||s.id==='night'||s.id==='reddoor'||s.id==='shop'||s.id==='glass')){
  const r=R()*curScale,prev=stroke.touch172;
  if(!prev||Math.hypot(x-prev.x,y-prev.y)>Math.max(1,r*.35)){
   stroke.touch172={x,y};
   const load=clamp(f*.7+pressNow*.3);
   if(hardware173.length&&!s.wet)edge173(stk.x,x,y,r,load);
   if(s.id!=='gbox'&&s.id!=='rbox')contact172(stk.x,s,x,y,r,load)
  }
 }
 // Surface response is visual only. Flow deposit, squeeze and spacing are unchanged.
 const boundary206=!ink.etch&&!ink.solid&&!ink.chrome&&!ink.future&&!ink.fluid?material206Contact(s,x,y):null;
 if(boundary206&&pen.tip!=='chisel')curScale*=boundary206.scale;
 const coat140=(soft132&&!s.wet&&!s.glassZone&&pen.ink!=='oil'?
  1-.18*speck138(s,x,y)*(1-.5*clamp(f))-.055*clamp((buffPass[inkCell(x,y)]||0)*.33)*(1-.5*clamp(f)):1)*(boundary206?.coat??1);
 if(soft132&&pen.tip!=='chisel')curScale*=1+v132Spread(stroke,pen,lastPT==='pen'?pressSlow:pressNow,f);
 if(stroke?.chiselCorner206&&pen.tip==='chisel'&&!pen.metal)chiselAdvanceContact(stroke,x,y,pen.w*MM,chiselContactAngle());
 tipPath(0,x,y,ipad152&&lastPT==='pen'&&stroke&&!pen.metal&&!pen.multi&&!ink.solid&&pen.tip!=='needle'&&pen.tip!=='roller',soft132&&pen.tip==='round'&&(pen.squeeze||pen.dauber||penKind(pen)==='mop')?flex171(stroke,x,y,R()):0);curScale=base132;if(pen.tip==='chisel')chiselSweep(x,y);if(waxStick637())waxStamp637(x,y,s,spd,lc);else if(fluidLay531(x,y,spd)){}else if(!demo&&DYEINK[pen.ink]&&!pen.multi){/* fast flicks thin out to bright translucent dye; slow turns & overlaps pool deep */const vThin=clamp((spd-.45)/2.4),isDkInk=typeof lc==='string'&&lc[0]==='#'&&lum(hex(lc))<.22,dA=isDkInk?clamp(1-vThin*.14,.86,1):clamp(1-vThin*(.36-.12*clamp(f-.8,0,.6)),.56,1);stk.x.globalAlpha=dA*localSupply*coat140*(1-.23*drag132);stk.x.fill();stk.x.globalAlpha=1;}else{const alpha132=localSupply*coat140*(1-.2*drag132);if(alpha132<1)stk.x.globalAlpha=alpha132;stk.x.fill();if(alpha132<1)stk.x.globalAlpha=1;}if(!demo&&pen.squeeze&&!ink.solid){const ov=Math.max(0,f-1),low=clamp((.18-(pen.life??1))/.18);if(f>1.08&&Math.random()<ov*.008*_k)sputter(x,y,R()*curScale)/* flooding spits now and then; stray dots off every letter read as dirt */}if(!demo)markTipSM(x,y);if(ink.solid&&pen.tip!=='chisel'&&!waxStick637())stickDrag(x,y,s,fast);{const _kS=_k;flowDeposit(x,y,spd,f*localSupply,s,undefined,undefined,_kS);loadDeposit(x,y,spd,f*localSupply,_kS)}rewet(x,y);
=======
 /* smooth walls take a solid film: a flat colour fill is far cheaper on the GPU than a texture pattern */const lc=lowCol(s);stk.x.fillStyle=pen.multi?multiFill(x,y):SMOOTH(s)?lc:inkPat(s,lc,q);
 const base132=curScale;
 if(soft132&&pen.tip!=='chisel')curScale*=1+v132Spread(stroke,pen,lastPT==='pen'?pressSlow:pressNow,f);
 tipPath(0,x,y);curScale=base132;if(pen.tip==='chisel')chiselSweep(x,y);if(!demo&&DYEINK[pen.ink]&&!pen.multi){/* fast flicks thin out to bright translucent dye; slow turns & overlaps pool deep */const vThin=clamp((spd-.45)/2.4),isDkInk=typeof lc==='string'&&lc[0]==='#'&&lum(hex(lc))<.22,dA=isDkInk?clamp(1-vThin*.14,.86,1):clamp(1-vThin*(.36-.12*clamp(f-.8,0,.6)),.56,1);stk.x.globalAlpha=dA*localSupply*(1-.23*drag132);stk.x.fill();stk.x.globalAlpha=1;}else{const alpha132=localSupply*(1-.2*drag132);if(alpha132<1)stk.x.globalAlpha=alpha132;stk.x.fill();if(alpha132<1)stk.x.globalAlpha=1;}if(!demo&&pen.squeeze&&!ink.solid){const ov=Math.max(0,f-1),low=clamp((.18-(pen.life??1))/.18);if(f>1.08&&Math.random()<ov*.008*_k)sputter(x,y,R()*curScale)/* flooding spits now and then; stray dots off every letter read as dirt */}if(!demo)markTipSM(x,y);if(ink.solid&&pen.tip!=='chisel')stickDrag(x,y,s,fast);{const _kS=_k;flowDeposit(x,y,spd,f*localSupply,s,undefined,undefined,_kS);loadDeposit(x,y,spd,f*localSupply,_kS)}rewet(x,y);
>>>>>>> Stashed changes
 if(!demo&&DYEINK[pen.ink]){const n=stroke.sn=(stroke.sn||0)+_k,ck=((x/5)|0)*4099+((y/5)|0),cm=stroke.cm||(stroke.cm=new Map()),gap=R()*2.6/Math.max(.6,pen.w*MM*.28)+10,o=cm.get(ck);if(o===undefined)cm.set(ck,n);else if(n-o>gap){tipCtx=ovl.x;ovl.x.fillStyle='rgba(0,0,0,.58)';tipPath(0,x,y);ovl.x.fill();tipCtx=null;stroke.ov=1}}if(soft132&&DYEINK[pen.ink]&&!s.wet&&!pen.dryCol){
 const wet132=wg[inkCell(x,y)]||0;
 if(wet132>.18)v132Pool(x,y,.68*wet132);
 else if(spd<.12&&f>.55)v132Pool(x,y,.38*clamp(f))
 }if(stroke.ink.future)poolAt(x,y,R(),stroke.v);
<<<<<<< Updated upstream
 /* super-juiced nib (flow over ~95%): excess ink sheds as drips along the line, more the wetter it is */if(!stroke.lp||Math.abs(x-stroke.lp.x)+Math.abs(y-stroke.lp.y)>3){stroke.lp={x,y};(stroke.pts=stroke.pts||[]).push(x,y);if(stroke.dragOn189??=((stroke.dragKind191=streakKind191(ink,s))||chromeDragEnabled189(ink))){(stroke.drag189??=[]).push(spd||0,Math.max(1.1,R()*curScale*(1-.32*leanNow)))}/* how hard and slow the nib was pressed here — where the sag will happen */_rsLast=stroke;(stroke.pw=stroke.pw||[]).push(clamp((pressNow-.56)/.36)*(1/(1+Math.min(3,spd||0)*1.1))+(stroke.dwell>.40?.72:0));(stroke.sqz=stroke.sqz||[]).push(pen.sat??0)/* the Squeeze % at this point of the line, so drips can follow where you pressed */}{const r=R()*3+6;stroke.x0=Math.min(stroke.x0,x-r);stroke.y0=Math.min(stroke.y0,y-r);stroke.x1=Math.max(stroke.x1,x+r);stroke.y1=Math.max(stroke.y1,y+r)}
=======
 /* super-juiced nib (flow over ~95%): excess ink sheds as drips along the line, more the wetter it is */if(!stroke.lp||Math.abs(x-stroke.lp.x)+Math.abs(y-stroke.lp.y)>3){stroke.lp={x,y};(stroke.pts=stroke.pts||[]).push(x,y);/* how hard and slow the nib was pressed here — where the sag will happen */_rsLast=stroke;(stroke.pw=stroke.pw||[]).push(clamp((pressNow-.56)/.36)*(1/(1+Math.min(3,spd||0)*1.1))+(stroke.dwell>.40?.72:0));(stroke.sqz=stroke.sqz||[]).push(pen.sat??0)/* the Squeeze % at this point of the line, so drips can follow where you pressed */}{const r=R()*3+6;stroke.x0=Math.min(stroke.x0,x-r);stroke.y0=Math.min(stroke.y0,y-r);stroke.x1=Math.max(stroke.x1,x+r);stroke.y1=Math.max(stroke.y1,y+r)}
>>>>>>> Stashed changes
 /* thick squeeze paint barely drips on a normal squeeze — it only lets go once you've pressed well past what the line needs */
 }
/* AIR IN THE BOTTLE: squeeze markers suck air back in when you let go. Next squeeze, the trapped bubble reaches the nib
   first and the pen 'burps' — a spit of paint with a spray of droplets round it. More likely after a pause, and the emptier
   the bottle (more air inside) */
let lastUpT=0,saidBurp=0;
/* HARD TAP: slam the nib into the wall and the ink bursts — a ragged splat with a crown of spikes, a spray of droplets
   thrown out all round (stretched along their flight, smaller the further they go) and runs from the heavy middle.
   Juicier pens and fatter nibs burst bigger. */
/* DOTS AND SPLATS ARE POOLED INK: they're a heavy puddle, not a thin film, so when the letter settles they take the deep, dried colour (not the pale thinned top) */
function poolNote(x,y,r){if(!stroke)return;const a=stroke.pools||(stroke.pools=[]);if(a.length<80)a.push([x,y,r])}
<<<<<<< Updated upstream
function airSplatChance218(impact,k,squeeze,tip){
 return impact&&squeeze&&tip!=='roller'&&k>=.38?.15+.33*clamp((k-.38)/.62):0
}
function pickSplat218(impact,k){
 const chance=(!playOn||pen._airSplat218===1)?airSplatChance218(impact,k,pen.squeeze,pen.tip):0;
 const r=Math.random();
 if(chance<=0)return _SPL[(r*_SPL.length)|0];
 // The oriented marks carry no drips. Divide one random draw between the
 // old bank and the loaded hard-hit variants without changing held splats.
 let used=0;
 if(_AIR218.i.complete&&_AIR218.i.naturalWidth){used=chance;if(r<used)return _AIR218}
 if(!playOn||pen._impactSplat219===1){
  const each=.11+.06*clamp((k-.38)/.62);
  for(const p of _SLAM219)if(p.i.complete&&p.i.naturalWidth){used+=each;if(r<used)return p}
 }
 return _SPL[Math.min(_SPL.length-1,Math.floor((r-used)/(1-used)*_SPL.length))]
}
function splatBurst(x,y,s,k,impact=false){let rootMask=null;const X=stk.x,r=R()*(1+.60*k)*(pen.squeeze?1.15:1)*(.65+.4*clamp(flowNow(null))),col=darkSplat(curCol());if(stroke){const e=r*(2.9/.35)*(1+.2*k)/2+6;stroke.x0=Math.min(stroke.x0,x-e);stroke.y0=Math.min(stroke.y0,y-e);stroke.x1=Math.max(stroke.x1,x+e);stroke.y1=Math.max(stroke.y1,y+e)}/* REAL SPLATS: a hard tap stamps one of three photographed ink splats (dense core, torn rim, flung spray and tear-drop spits), turned and flipped at random and tinted the ink's darker splat shade. The hand-drawn crown of spikes and round beads looked fake */const P=pickSplat218(impact,k),compact=P===_AIR218||!!P?.slam219,heavy=P?.slam219===2;{if(P&&P.i.complete&&P.i.naturalWidth){const H=r/P.f*(1+.2*k),D=2*H,dp=dpr,n=Math.max(8,Math.ceil(D*dp)),c=_splC(n),cx=c.getContext('2d');cx.setTransform(1,0,0,1,0,0);cx.globalCompositeOperation='source-over';cx.clearRect(0,0,n,n);cx.globalAlpha=1;cx.imageSmoothingEnabled=true;cx.save();cx.translate(n/2,n/2);const vx=stroke?.vx||0,vy=stroke?.vy||0,vm=Math.hypot(vx,vy);cx.rotate(vm>.35?Math.atan2(vy,vx)+(Math.random()-.5)*1.7:Math.random()*TAU);if(Math.random()<.5)cx.scale(-1,1);cx.drawImage(P.i,-n/2,-n/2,n,n);cx.restore();cx.globalCompositeOperation='source-in';cx.fillStyle=col;cx.fillRect(0,0,n,n);if(upright&&flowable()&&s.absorb<.6){try{const t=tcan(32,'splatRoot');t.x.setTransform(1,0,0,1,0,0);t.x.globalCompositeOperation='copy';t.x.drawImage(c,0,0,32,32);t.x.globalCompositeOperation='source-over';rootMask={a:t.x.getImageData(0,0,32,32).data,H,D}}catch(_){}}X.save();X.globalCompositeOperation='source-over';X.globalAlpha=pen?1-.6*unmixK(pen)/* unmixed ink: the end dots are thin too */:1;X.drawImage(c,0,0,n,n,x-H,y-H,D,D);X.restore();/* keep a copy so the paint-thickness pass leaves it flat: a rim, sag and shadow sized for a stroke turned every fleck of spray into a raised bead */if(stroke){const m=document.createElement('canvas');m.width=m.height=n;m.getContext('2d').drawImage(c,0,0,n,n,0,0,n,n);(stroke.flatSpl=stroke.flatSpl||[]).push({c:m,x:x-H,y:y-H,d:D,t:X.getTransform()})}}}
 if(upright&&flowable()&&s.absorb<.6){/* K-60 splat reel: a hard splat dumps a pool, and its lower rim and spikes send several runs down at once */const n=compact?(heavy?2:1)+Math.round(Math.random()*.7):1+Math.round(Math.random()*2+k*3);let rn=.5,vs=1,_rh=null;try{rn=inkProfile().runny;vs=inkProfile().visc;_rh=rheoFor(pen.ink,pen.props,penRecipe());_rh.thx=Math.min(_rh.thx??1,.2+.35*(1-k))}catch(_){}for(let i=0;i<n;i++){let ox=(Math.random()-.5)*r*(compact?1.18:1.4+1.2*k),oy=r*(.7+.5*Math.random())*(1+.6*k*Math.random());if(!rootMask)continue;const {a,H,D}=rootMask;const ix=Math.round((ox+H)/D*31),iy=Math.round((oy+H)/D*31);let hit=-1;if(ix>=0&&ix<32)for(let j=Math.min(31,iy+3);j>=Math.max(0,iy-7);j--){if(a[(j*32+ix)*4+3]>200&&(!compact||Math.hypot((ix+.5)/32*D-H,(j+.5)/32*D-H)<r*1.13)){hit=j;break}}if(hit<0)continue;ox=(ix+.5)/32*D-H;oy=(hit+.5)/32*D-H;const v=(.5+Math.random()*.8+k*(.6+.6*rn))*(1-.45*clamp(s.absorb||0));if(k>.35&&_rh&&vs<1.9)drip(x+ox,y+oy,v,{force:1,lenK:.55+.5*rn,rh:_rh,col:curCol(),flickSource:1,v126Proof:1});else drip(x+ox,y+oy,v,{flickSource:1,v126Proof:1})}}
 if(!splatBurst.said++)toast('Splat! Hold the nib still for longer to make a bigger one');dirty=true}
splatBurst.said=0;
const _AIR218={i:(()=>{const i=new Image();i.src='@@DATAURI:image/png:stroke-tex-air-splat.png@@';return i})(),f:.36};
const _SLAM219=[
 {i:(()=>{const i=new Image();i.src='@@DATAURI:image/png:stroke-tex-offcentre.png@@';return i})(),f:.263,slam219:1},
 {i:(()=>{const i=new Image();i.src='@@DATAURI:image/png:stroke-tex-heavy-contact.png@@';return i})(),f:.326,slam219:2}
];
const _SPL=[{i:(()=>{const i=new Image();i.src='@@DATAURI:image/png:stroke-tex-1.png@@';return i})(),f:0.42},{i:(()=>{const i=new Image();i.src='@@DATAURI:image/png:stroke-tex-2.png@@';return i})(),f:0.3},{i:(()=>{const i=new Image();i.src='@@DATAURI:image/png:stroke-tex-3.png@@';return i})(),f:0.46},{i:(()=>{const i=new Image();i.src='@@DATAURI:image/png:stroke-tex-4.png@@';return i})(),f:0.54},{i:(()=>{const i=new Image();i.src='@@DATAURI:image/png:stroke-tex-5.png@@';return i})(),f:0.35},{i:(()=>{const i=new Image();i.src='@@DATAURI:image/png:stroke-tex-6.png@@';return i})(),f:0.45}];let _splCv=null;function _splC(n){if(!_splCv)_splCv=document.createElement('canvas');if(_splCv.width<n||_splCv.height<n){_splCv.width=_splCv.height=Math.max(_splCv.width,n)}return _splCv}
=======
function splatBurst(x,y,s,k){let rootMask=null;const X=stk.x,r=R()*(1+.60*k)*(pen.squeeze?1.15:1)*(.65+.4*clamp(flowNow(null))),col=darkSplat(curCol());if(stroke){const e=r*(2.9/.35)*(1+.2*k)/2+6;stroke.x0=Math.min(stroke.x0,x-e);stroke.y0=Math.min(stroke.y0,y-e);stroke.x1=Math.max(stroke.x1,x+e);stroke.y1=Math.max(stroke.y1,y+e)}/* REAL SPLATS: a hard tap stamps one of three photographed ink splats (dense core, torn rim, flung spray and tear-drop spits), turned and flipped at random and tinted the ink's darker splat shade. The hand-drawn crown of spikes and round beads looked fake */{const P=_SPL[(Math.random()*_SPL.length)|0];if(P&&P.i.complete&&P.i.naturalWidth){const H=r/P.f*(1+.2*k),D=2*H,dp=dpr,n=Math.max(8,Math.ceil(D*dp)),c=_splC(n),cx=c.getContext('2d');cx.setTransform(1,0,0,1,0,0);cx.globalCompositeOperation='source-over';cx.clearRect(0,0,n,n);cx.globalAlpha=1;cx.imageSmoothingEnabled=true;cx.save();cx.translate(n/2,n/2);const vx=stroke?.vx||0,vy=stroke?.vy||0,vm=Math.hypot(vx,vy);cx.rotate(vm>.35?Math.atan2(vy,vx)+(Math.random()-.5)*1.7:Math.random()*TAU);if(Math.random()<.5)cx.scale(-1,1);cx.drawImage(P.i,-n/2,-n/2,n,n);cx.restore();cx.globalCompositeOperation='source-in';cx.fillStyle=col;cx.fillRect(0,0,n,n);if(upright&&flowable()&&s.absorb<.6){try{const t=tcan(32,'splatRoot');t.x.setTransform(1,0,0,1,0,0);t.x.globalCompositeOperation='copy';t.x.drawImage(c,0,0,32,32);t.x.globalCompositeOperation='source-over';rootMask={a:t.x.getImageData(0,0,32,32).data,H,D}}catch(_){}}X.save();X.globalCompositeOperation='source-over';X.globalAlpha=pen?1-.6*unmixK(pen)/* unmixed ink: the end dots are thin too */:1;X.drawImage(c,0,0,n,n,x-H,y-H,D,D);X.restore();/* keep a copy so the paint-thickness pass leaves it flat: a rim, sag and shadow sized for a stroke turned every fleck of spray into a raised bead */if(stroke){const m=document.createElement('canvas');m.width=m.height=n;m.getContext('2d').drawImage(c,0,0,n,n,0,0,n,n);(stroke.flatSpl=stroke.flatSpl||[]).push({c:m,x:x-H,y:y-H,d:D,t:X.getTransform()})}}}
 if(upright&&flowable()&&s.absorb<.6){/* K-60 splat reel: a hard splat dumps a pool, and its lower rim and spikes send several runs down at once */const n=1+Math.round(Math.random()*2+k*3);let rn=.5,vs=1,_rh=null;try{rn=inkProfile().runny;vs=inkProfile().visc;_rh=rheoFor(pen.ink,pen.props,penRecipe());_rh.thx=Math.min(_rh.thx??1,.2+.35*(1-k))}catch(_){}for(let i=0;i<n;i++){let ox=(Math.random()-.5)*r*(1.4+1.2*k),oy=r*(.7+.5*Math.random())*(1+.6*k*Math.random());if(!rootMask)continue;const {a,H,D}=rootMask;const ix=Math.round((ox+H)/D*31),iy=Math.round((oy+H)/D*31);let hit=-1;if(ix>=0&&ix<32)for(let j=Math.min(31,iy+3);j>=Math.max(0,iy-7);j--){if(a[(j*32+ix)*4+3]>200){hit=j;break}}if(hit<0)continue;ox=(ix+.5)/32*D-H;oy=(hit+.5)/32*D-H;const v=(.5+Math.random()*.8+k*(.6+.6*rn))*(1-.45*clamp(s.absorb||0));if(k>.35&&_rh&&vs<1.9)drip(x+ox,y+oy,v,{force:1,lenK:.55+.5*rn,rh:_rh,col:curCol(),flickSource:1,v126Proof:1});else drip(x+ox,y+oy,v,{flickSource:1,v126Proof:1})}}
 if(!splatBurst.said++)toast('Splat — hold the nib still, then lift. Hold longer for a bigger splat');dirty=true}
splatBurst.said=0;const _SPL=[{i:(()=>{const i=new Image();i.src='@@DATAURI:image/png:stroke-tex-1.png@@';return i})(),f:0.42},{i:(()=>{const i=new Image();i.src='@@DATAURI:image/png:stroke-tex-2.png@@';return i})(),f:0.3},{i:(()=>{const i=new Image();i.src='@@DATAURI:image/png:stroke-tex-3.png@@';return i})(),f:0.46},{i:(()=>{const i=new Image();i.src='@@DATAURI:image/png:stroke-tex-4.png@@';return i})(),f:0.54},{i:(()=>{const i=new Image();i.src='@@DATAURI:image/png:stroke-tex-5.png@@';return i})(),f:0.35},{i:(()=>{const i=new Image();i.src='@@DATAURI:image/png:stroke-tex-6.png@@';return i})(),f:0.45}];let _splCv=null;function _splC(n){if(!_splCv)_splCv=document.createElement('canvas');if(_splCv.width<n||_splCv.height<n){_splCv.width=_splCv.height=Math.max(_splCv.width,n)}return _splCv}
>>>>>>> Stashed changes

function burp(x,y,s){if(fluidPen531(pen))return;if(pen&&(pen.tip==='roller'||pen.id==='otr8001'))return;/* a steel rollerball never burps blobs mid-line */const pr=clamp(pressNow||.5),r=R()*(.75+pr*.6),X=stk.x;poolNote(x,y,r*1.9);/* squeeze harder and the bubble blows out a bigger splat and more spray */X.save();X.fillStyle=inkPat(s,curCol(),0);X.beginPath();puddlePath(X,x,y,r*(1.2+Math.random()*.7),upright?.25:0,(Math.random()*1e6)|0,.16,.22);X.fill();if(stroke)stroke.air=performance.now()+110+Math.random()*120;/* air through the nib: the line sputters for a moment after */
 const n=Math.round((5+Math.random()*10)*(.6+pr*.8)),G=gDir(),bx=G.x*.35,by=G.y*.35,a0=Math.random()*TAU,gs=()=>(Math.random()+Math.random()+Math.random()-1.5)*1.1;X.beginPath();
 /* the bubble bursts one way: the spray fans out in a cone, not all round */for(let i=0;i<n;i++){const a=a0+gs(),d=r*(1.3+Math.pow(Math.random(),.7)*2.6),cx=x+Math.cos(a)*d+bx*d*.3,cy=y+Math.sin(a)*d+by*d*.3,h=Math.max(.35,r*(.05+Math.random()*Math.random()*.2)),el=1+Math.min(1.6,d/r*.35);/* flying droplets stretch along their flight */X.moveTo(cx+Math.cos(a)*h*el,cy+Math.sin(a)*h*el);X.ellipse(cx,cy,h*el,h/Math.sqrt(el),a,0,TAU)}
 X.fill();/* the odd streaky spit flung further out along the burst */for(let i=0,ns=Math.random()<.5?1:Math.random()<.5?2:0;i<ns;i++){const a=a0+gs()*.6,d0=r*1.5,d1=r*(2+Math.random()*1.1),w=Math.max(.4,r*.1),ca=Math.cos(a),sa=Math.sin(a),nx=-sa,ny=ca;/* a tapered tear-drop spit, fat end outward */X.beginPath();X.moveTo(x+ca*d0,y+sa*d0);X.quadraticCurveTo(x+ca*(d1-w*2)+nx*w*1.4,y+sa*(d1-w*2)+ny*w*1.4,x+ca*d1,y+sa*d1);X.quadraticCurveTo(x+ca*(d1-w*2)-nx*w*1.4,y+sa*(d1-w*2)-ny*w*1.4,x+ca*d0,y+sa*d0);X.fill();X.beginPath();X.arc(x+ca*d1,y+sa*d1,w*1.3,0,TAU);X.fill()}
 X.restore();if(upright&&flowable()&&s.absorb<.6&&Math.random()<.6)drip(x,y+r*1.1,.6+Math.random()*.6);if(!saidBurp++)toast('Air in the bottle made it burp. Squeeze the air out to stop it spitting');dirty=true}
/* NEARLY EMPTY SQUEEZER: air and ink come out in turns — the line breaks into dashes with dry gaps, and it spits */
function sputterCut(){if(!stroke||fluidPen531(pen)||!pen.squeeze||pen.dauber||pen.life>=.22||demo)return;const P=stroke.pts||[];if(P.length<8)return;/* AIR SPUTTER: a nearly empty squeezer coughs air, so the line breaks up for a stretch. Each break is one slice of the Faded Bullet swatch's streaky end laid along the line, never wider than the nib, easing in and out at both ends (they used to be blurred discs bigger than the line) */const k=clamp((.22-pen.life)/.17),hw=R(),im0=_WEAR.faded,im=im0&&im0.complete&&im0.naturalWidth?im0:null;let off=0,bx=[],gs=null;const G=[];
 for(let i=2;i<P.length;i+=2){const dx=P[i]-P[i-2],dy=P[i+1]-P[i-1],dd=Math.hypot(dx,dy);if(off>0){const t=Math.min(1,off/Math.max(.01,dd));off-=dd;if(off<=0){G.push([gs[0],gs[1],P[i-2]+dx*t,P[i-1]+dy*t]);if(Math.random()<.12)bx.push(P[i],P[i+1])}}else if(Math.random()<dd*.016*k){off=6+Math.random()*20*k;const t=Math.random();gs=[P[i-2]+dx*t,P[i-1]+dy*t];off-=dd*(1-t);if(off<=0)G.push([gs[0],gs[1],P[i],P[i+1]])}}
 if(off>0&&gs)G.push([gs[0],gs[1],P[P.length-2],P[P.length-1]]);
 const x=stk.x,dp=dpr;for(const g of G){const L=Math.hypot(g[2]-g[0],g[3]-g[1]);if(L<2)continue;const cw=Math.max(2,Math.ceil(L*dp)),chh=Math.max(2,Math.ceil(2*hw*dp)),c=tcanS(cw,chh),cx=c.getContext('2d');cx.setTransform(1,0,0,1,0,0);cx.globalCompositeOperation='source-over';cx.clearRect(0,0,cw,chh);cx.globalAlpha=1;if(im){const tw=im.naturalWidth,th=im.naturalHeight,sw=Math.min(tw*.4,Math.max(24,L/(2*hw)*th)),u=tw*.55+Math.random()*Math.max(1,tw*.45-sw);cx.imageSmoothingEnabled=true;cx.drawImage(im,u,0,sw,th,0,0,cw,chh)}else{cx.fillStyle='rgba(0,0,0,.7)';cx.fillRect(0,0,cw,chh)}cx.globalCompositeOperation='destination-in';const gr=cx.createLinearGradient(0,0,cw,0);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.35,'#000');gr.addColorStop(.65,'#000');gr.addColorStop(1,'rgba(0,0,0,0)');cx.fillStyle=gr;cx.fillRect(0,0,cw,chh);x.save();x.setTransform(dp,0,0,dp,0,0);x.globalCompositeOperation='destination-out';x.translate(g[0],g[1]);x.rotate(Math.atan2(g[3]-g[1],g[2]-g[0]));/* a foam squeezer coughing air still drags a thin film: a faded stretch, not a white bar */const _fs=!pen.metal&&pen.tip==='round';x.globalAlpha=_fs?.45+.25*k:1;for(let n=0;n<(_fs?1:2);n++)x.drawImage(c,0,0,cw,chh,0,-hw*(_fs?1.6:1),L,2*hw*(_fs?1.6:1));x.restore()}
 for(let i=0;i<bx.length;i+=2)burp(bx[i],bx[i+1],stroke.s)}
let _spC=null;function tcanS(w,h){if(!_spC)_spC=document.createElement('canvas');if(_spC.width<w||_spC.height<h){_spC.width=Math.max(_spC.width,w);_spC.height=Math.max(_spC.height,h)}return _spC}
/* every full-size layer is drawn in CSS pixels through a dpr transform set when the wall is laid out. If anything leaves one at
   1:1 (a failed stroke end used to reset the stroke layer and never put it back, an unbalanced save/restore, Android restoring a
   lost canvas) every later mark lands shrunk toward the top-left corner, away from the finger. Each new stroke puts them right. */
function layerXf(){/* the stroke layer is cleared anyway: reset() also drops any save() a failed end left open */try{if(stk.x.reset)stk.x.reset()}catch(_){}
 for(const o of [stk,baked,idm,ghostC,smearC,ovl,bg]){try{if(o&&o.c&&o.c.width>1)o.x.setTransform(dpr,0,0,dpr,0,0)}catch(_){}}}
function layerXfCheck(){try{const t=stk.x.getTransform(),b=baked.x.getTransform();if(Math.abs(t.a-dpr)>1e-3||Math.abs(t.e)>1e-3||Math.abs(b.a-dpr)>1e-3||Math.abs(b.e)>1e-3){for(const o of [stk,baked,idm,ghostC,smearC,ovl,bg]){try{if(o&&o.c&&o.c.width>1)o.x.setTransform(dpr,0,0,dpr,0,0)}catch(_){}}}}catch(_){}}
function begin(p,e,chiselCorner206=!playOn){if(fluidPen531(pen)){DRY524=0;return fedFluid531(()=>begin0(p,e,chiselCorner206))}DRY524=dryPen524(pen)?dryLevel524(pen):0;return fed524(()=>begin0(p,e,chiselCorner206))}
function begin0(p,e,chiselCorner206){p=point134(p);layerXfCheck();if(tool==='draw'&&pad.dampT&&performance.now()-pad.dampT<30000&&waterAt(p.x,p.y)>.15)buffSay('damp','Still damp from the buff — fresh ink feathers and runs');ageDrop();/* SITTING NIB: between strokes the ink keeps feeding the felt; after a long pause the first touch blots */{const idle=(performance.now()-(lastUpT||performance.now()))/1000;if(lastUpT&&idle>SIT_BLOT_S&&!pen.squeeze&&!pen.metal&&!INK[pen.ink].solid&&!INK[pen.ink].etch&&(pen.valve?pen.flow>.8:true)&&tiltFeed()>.9)setTimeout(()=>{if(stroke)blob(p.x,p.y,R()*(1+Math.min(.3,(idle-SIT_BLOT_S)/120)),stroke.s)},0)}/* a leaning Pencil is already leaning when it lands */if(!(nibBody515()&&lastPT==='pen')){leanSen=0;leanNow=leanSet}lmSeq=(lmSeq>=65000?1:lmSeq+1);rhGen++;stroke={chiselCorner206,pick:nibCarryIn(),dirt0:pen.dirtAmt||0,dirtCol0:pen.dirtCol,sid:lmSeq,p0:{x:p.x,y:p.y},x0:1e9,y0:1e9,x1:-1e9,y1:-1e9,ink:INK[pen.ink],n:0,s:surfAt(p.x,p.y),dwell:0,bead:0,low:0,gaps:[...Array.from({length:Math.max(3,Math.min(pen.dauber?18:pen.w>12?28:16,Math.round(R()/(pen.dauber?5:pen.w>12?1.6:2.2))))},()=>({o:Math.random()*2-1,w:.5+Math.random()*1.4,s:.4+Math.random()*.6}))]};downT=performance.now();lastMove=downT;
 saidSolv=0;if(pen.capped){pen.capped=false;renderCap()}pen.idle=0;if(pen.tipDry>.25)toast(pen.tipDry>.7?'Left uncapped, so the tip dried out. Keep drawing to wet it again':'The tip has started to dry. The first strokes will be scratchy');
 if(pen.valve&&pen.tip==='bullet'&&!demo&&pen.life>0){if(pen.id==='otr4001e'){const f0=pen.flow,cap=f0>1.05?1.5:1.05;pen.flow=Math.min(cap,f0+(f0>1.05?.025:.075)*lifeF())}else if(pen.flow<1.05)pen.flow=Math.min(1.05,pen.flow+.045*lifeF());showFlow()}
 if(pen.valve&&pen.flow>1.1&&!(pen.tip==='bullet'&&pen.id==='otr4001e')){blob(p.x,p.y,R()*(1.05+Math.min(.2,(pen.flow-1.1)*.6)),stroke.s);if(upright)drip(p.x,p.y+R()*.5,(.6+(pen.flow-1.1)*2)*(pen.tip==='bullet'?.75:1));toast('Primed too much. The tip flooded');pen.flow=1;showFlow()}
 /* V59: each genuine new drawing contact re-grips and primes the bottle, including short strokes and overfill. */
 if(pen.squeeze&&!demo&&pen.life>0&&!stroke.reprimeDone){stroke.reprimeDone=1;const s0=pen.sat??0,cap=satCap(),pK=lastPT==='pen'?Math.max(clamp(pressNow),padDrip616()?.45:0):.45,bump=(.055+.11*pK)*lifeF();pen.sat=spen866()?Math.max(s0,Math.min(WRITE866+(pen._push866||0),s0+bump)):Math.min(cap,s0+bump);stroke.regrab=pen.sat-s0;if(stroke.regrab>0)showFlow()}
 if(pen.squeeze&&!demo&&(pen.sat??0)<.14&&!pen._saidPrime0){pen._saidPrime0=1;toast('Squeeze is at 0%. Tap the wall or drag Squeeze % to prime the nib')}
 if(pen.squeeze&&!pen.metal&&pen.tip==='round')curScale=Math.min(curScale,.95)/* the landing dot: no fatter than the line it starts */;stamp(p.x,p.y,0,e);stroke.vx=stroke.vy=stroke.v=0;
 /* FIRM LANDING: judged ~90 ms after touchdown, when the finger's contact patch has grown — see landPulse */{const S0=stroke;S0.pPeak=Math.max(S0.pPeak||0,pressNow);S0.tDown=(e&&e.timeStamp)||performance.now();setTimeout(()=>{if(stroke===S0)landPulse(S0)},160)}
 /* Nib landing contact spike: initial touchdown deposits a brief meniscus pulse into fh */
 if(!demo&&upright&&flowable()){const _fL=flowNow(e),_jL=pen.valve?pen.flow:pen.squeeze?(pen.sat??0):0,_jK=clamp((_jL-.88)/.12,0,1);if(_fL>.35)flowDeposit(p.x,p.y,.03,_fL*(1.14+.34*_jK)*(pen.metal?.12:pen.squeeze?.55:1)/* a smaller landing pool: the start dot was too big */,stroke.s,(.24+.22*_jK)*(pen.squeeze?.5:1))}
 /* correction-fluid pens lay a thick dollop wherever the tip first presses down — the rounded "blob start" seen in real correction-pen tags */
 if(pen.ink==='fluid'&&!demo)blob(p.x,p.y,R()*(1.15+Math.random()*.25),stroke.s);
 if(pen.squeeze&&!pen.dauber&&!demo&&!INK[pen.ink].solid&&(pen.sat||0)>1.05){const ch=Math.min(.09,((pen.sat??0)-1.05)*.16);if(lastUpT&&Math.random()<ch)burp(p.x,p.y,stroke.s)}
 dirty=true}
function feed(p,ev){const S=stroke;if(!S.sp){S.sp={x:p.x,y:p.y,t:p.t};S.q0=S.q1=S.sp;S.cp=point134(S.sp);return}
 S.sp={x:p.x,y:p.y,t:p.t};const q0=S.q0,q1=S.q1,q2=S.sp,m1={x:(q0.x+q1.x)/2,y:(q0.y+q1.y)/2},m2={x:(q1.x+q2.x)/2,y:(q1.y+q2.y)/2};
 const L=Math.hypot(q1.x-m1.x,q1.y-m1.y)+Math.hypot(m2.x-q1.x,m2.y-q1.y);if(L<.4){S.q0=q1;S.q1=q2;return}/* V75: simplify straight touch curves on alley only; preserve tighter subdivisions around corners and fine tips. Stamp spacing itself is unchanged. */const _al=cur&&cur.id==='alley'&&lastPT==='touch',_ax=q1.x-q0.x,_ay=q1.y-q0.y,_bx=q2.x-q1.x,_by=q2.y-q1.y,_turn=1-(_ax*_bx+_ay*_by)/Math.max(.001,Math.hypot(_ax,_ay)*Math.hypot(_bx,_by)),_sub=_al?(_turn>.18||pen.w<=3?3.8:6.5):2.5;const n=Math.max(1,Math.ceil(L/_sub)),dt=Math.max(4,q2.t-q1.t);let prev=S.cp;
 /* pressure eases from the last reading to this one along the curve, so the line's width and flow never step at a sample */const pA=S.pp===undefined?pressNow:S.pp,pB=pressNow;
 for(let i=1;i<=n;i++){const t=i/n,A=(1-t)*(1-t),B=2*(1-t)*t,Cc=t*t,pt={x:A*m1.x+B*q1.x+Cc*m2.x,y:A*m1.y+B*q1.y+Cc*m2.y,t:q1.t+dt*t};pressNow=pA+(pB-pA)*t;const pos134=point134(pt);seg(prev,pos134,ev,dt/n);prev=pos134}
 pressNow=pB;S.pp=pB;S.cp=prev;S.q0=q1;S.q1=q2}
function feedEnd(){const S=stroke;if(!S||!S.sp||!S.cp)return;const e=point134(S.sp);if(Math.hypot(e.x-S.cp.x,e.y-S.cp.y)>.3)seg(S.cp,e,null,8);last={x:e.x,y:e.y,t:e.t}}
/* V2: persistent, independent fibre supply; bounded work per segment. */
const v2Nib=new WeakMap();
<<<<<<< Updated upstream
function freshChisel157(p){return !!(p&&p.tip==='chisel'&&p.valve&&!p.metal)}
function primeChisel157(p){
 p.flow=clamp((p.life??1)*3);p.mix=1;p.tipDry=0;p.idle=0;p.drain=0;
 hs37Supply.delete(p);v2Nib.delete(p)
}
function resetNibSupply(p){if(freshChisel157(p))primeChisel157(p);hs37Supply.delete(p);if(!window.HSPhysicsV19)return;v2Nib.delete(p);if(window.HSPhysicsV20){p.drain=0;p._wn=0;p._wt=0;if(feltMk(p)&&p.tip==='bullet'&&p.valve){p.flow=Math.min(.85,.85*clamp(p.life*3));if(p.shake)p.mix=1;}}if(stroke){stroke.v2Def=0;}}
=======
function resetNibSupply(p){hs37Supply.delete(p);if(!window.HSPhysicsV19)return;v2Nib.delete(p);if(window.HSPhysicsV20){p.drain=0;p._wn=0;p._wt=0;if(feltMk(p)&&p.tip==='bullet'&&p.valve){p.flow=Math.min(.85,.85*clamp(p.life*3));if(p.shake)p.mix=1;}}if(stroke){stroke.v2Def=0;}}
>>>>>>> Stashed changes
function v2Supply(d,spd,f){if(!window.HSPhysicsV2||!pen||pen.metal||INK[pen.ink].solid)return 0;let n=v2Nib.get(pen);if(!n){n={a:new Float32Array(8).fill(1),t:performance.now()};v2Nib.set(pen,n)}const now=performance.now(),rest=Math.min(3000,Math.max(0,now-n.t-100));n.t=now;const feed=clamp(f)*clamp(pen.life*3),dry=clamp(pen.tipDry||0), demand=clamp(spd/2.2);const bias=Math.round((pen.v128Bias||0)*32)/32;
 if(!n.rates||bias!==n.bias){n.rates=v128Rates(bias);n.bias=bias}
 const recover=1-Math.exp(-rest*.003/(1+.6*dry));
 let deficit=0;for(let j=0;j<8;j++){const rate=n.rates[j];let a=n.a[j];a+=(feed-a)*recover;a-=dry*Math.min(.4,rest*.0002)*rate;a+=(feed*(1-dry*.65)-a)*Math.min(.3,d*.012);a-=d*(window.HSPhysicsV3?.006:.0035)*demand*rate*(1-feed*.7);n.a[j]=clamp(a);deficit=Math.max(deficit,1-n.a[j])}return deficit}
<<<<<<< Updated upstream
function streaks(a,b,sv){if(!stroke||!stroke.gaps||fluidPen531(pen))return;
 // Felt paint uses the controlled fibre finish, never full-strength carved rails.
 if(penFilm507()&&markerContact500(pen,playOn)&&overlapPaint506(INK[pen.ink]))return;
 // A fed chisel keeps its fibre channels filled. Worn, low and deliberately
 // throttled markers keep their normal streaks.
 if(markerContact500(pen,playOn)&&pen.id==='bpm85'&&pen.life>.34&&pen.flow>=.70&&pen.mix>=.75&&pen.tipDry<.15)return;
 if(freshChisel157(pen)&&pen.life>.32&&pen.flow>=.62&&pen.mix>=.72&&pen.tipDry<.15&&
    (pen.fray||0)<.15&&(pen.round||0)<.25&&(pen.mush||0)<.22&&pen.drain<4800)return;
 /* V20: felt bullet uses its existing felt wear pass, not the extra channel-carving pass. */if(window.HSPhysicsV20&&feltMk(pen)&&pen.tip==='bullet')return;if(pen&&feltMk(pen)&&!window.HSPhysicsV2)return;/* chisel markers: their dry/worn look is the CHISEL WEAR pass */if(pen.squeeze&&pen.tip==='round'&&!pen.metal&&pen.ink!=='fluid'&&pen.brand!=='REF')return;/* squeezer mops: no fibre-drag lines (they read as white scratches). Low ink and wear are drawn by the worn-nib pass instead */if(pen.smooth)return;/* smooth presets lay one clean full line */if(pen.tip==='bullet'&&!pen.metal&&flowNow(null)>=.98&&pen.tipDry<.15&&pen.life>.3&&((window.HSPhysicsV19&&pen.fray<.08&&pen.mush<.08)||!window.HSPhysicsV2||(stroke.v2Def||0)<.18))return;/* a bullet nib at full flow is saturated end to end: solid, no streaks */const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d<.3)return;const nx=-dy/d,ny=dx/d;
 const blade=pen.tip==='chisel'?chiselWT(curScale):null,face=blade?chiselContactAngle():null;
 const ux=blade?Math.cos(face):nx,uy=blade?Math.sin(face):ny;
 const hw=blade?chiselContactExtent(blade.w,blade.t,blade.rr,nx*ux+ny*uy,-nx*uy+ny*ux):pen.w*MM/2*curScale;
 const rail=(pen.metal||pen.dauber||INK[pen.ink].solid||pen.w<4)?0:clamp((.3-pen.life)/.3*1.1+(pen.valve?(.42-pen.flow)*1.8:0)+(pen.squeeze?clamp((.72-(pen.sat??0))/.45)*1.15:0)+(pen.props&&pen.props.curdle?pen.props.curdle*.75:0)+(pen.tipDry>.4?(pen.tipDry-.4):0));
 (stroke.sq=stroke.sq||[]).push({a,b,nx:ux,ny:uy,span158:blade?blade.w*.5:hw,hw,sv,rail,drag132:stroke.v132Dry||0});flushStreaks(b,false)}
=======
function streaks(a,b,sv){if(!stroke||!stroke.gaps)return;/* V20: felt bullet uses its existing felt wear pass, not the extra channel-carving pass. */if(window.HSPhysicsV20&&feltMk(pen)&&pen.tip==='bullet')return;if(pen&&feltMk(pen)&&!window.HSPhysicsV2)return;/* chisel markers: their dry/worn look is the CHISEL WEAR pass */if(pen.squeeze&&pen.tip==='round'&&!pen.metal&&pen.ink!=='fluid'&&pen.brand!=='REF')return;/* squeezer mops: no fibre-drag lines (they read as white scratches). Low ink and wear are drawn by the worn-nib pass instead */if(pen.smooth)return;/* smooth presets lay one clean full line */if(pen.tip==='bullet'&&!pen.metal&&flowNow(null)>=.98&&pen.tipDry<.15&&pen.life>.3&&((window.HSPhysicsV19&&pen.fray<.08&&pen.mush<.08)||!window.HSPhysicsV2||(stroke.v2Def||0)<.18))return;/* a bullet nib at full flow is saturated end to end: solid, no streaks */const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d<.3)return;const nx=-dy/d,ny=dx/d;let hw;
 if(pen.tip==='chisel'){const an=angle*Math.PI/180,w=pen.w*MM*curScale/2,t=pen.th*MM/2,ux=Math.cos(an),uy=Math.sin(an);hw=Math.abs(w*(nx*ux+ny*uy))+Math.abs(t*(-nx*uy+ny*ux))}else hw=pen.w*MM/2*curScale;
 const rail=(pen.metal||pen.dauber||INK[pen.ink].solid||pen.w<4)?0:clamp((.3-pen.life)/.3*1.1+(pen.valve?(.42-pen.flow)*1.8:0)+(pen.squeeze?clamp((.72-(pen.sat??0))/.45)*1.15:0)+(pen.props&&pen.props.curdle?pen.props.curdle*.75:0)+(pen.tipDry>.4?(pen.tipDry-.4):0));
 (stroke.sq=stroke.sq||[]).push({a,b,nx,ny,hw,sv,rail,drag132:stroke.v132Dry||0});flushStreaks(b,false)}
>>>>>>> Stashed changes
function flushStreaks(cur,all){if(!stroke||!stroke.sq)return;const depth=(pen.tip==='chisel'?Math.max(pen.w,pen.th):pen.w)*MM*.6+2,x=stk.x;
 while(stroke.sq.length&&(all||Math.hypot(stroke.sq[0].b.x-cur.x,stroke.sq[0].b.y-cur.y)>depth)){const q=stroke.sq.shift();
  if(q.sv<.15){for(const g of stroke.gaps)g.lx=undefined;continue}
  /* streaks wander, swell and fade along the stroke like real starved/unshaken ink; erased at full strength
     with round caps so overlapping pieces never double up into a hatch pattern */
  x.save();x.globalCompositeOperation='destination-out';x.lineCap='round';x.lineJoin='round';x.globalAlpha=1;
  const sl=Math.hypot(q.b.x-q.a.x,q.b.y-q.a.y);
  for(const g of stroke.gaps){if(g.ph===undefined){g.ph=Math.random()*6.283;g.f1=1/(18+Math.random()*30);g.f2=1/(30+Math.random()*50);g.dist=0}g.dist+=sl;
<<<<<<< Updated upstream
   const o=clamp(g.o+.22*(1-.85*clamp((stroke.fibK||0)*2))*Math.sin(g.dist*g.f1+g.ph),-1,1)*q.span158*.7,/* fibre streaks hold their place across the nib: straight and parallel, not wandering *//* kept off the very edge so a streak never reads as an outline */ex=q.b.x+q.nx*o,ey=q.b.y+q.ny*o,sx=g.lx===undefined?q.a.x+q.nx*o:g.lx,sy=g.lx===undefined?q.a.y+q.ny*o:g.ly;g.lx=ex;g.ly=ey;
=======
   const o=clamp(g.o+.22*(1-.85*clamp((stroke.fibK||0)*2))*Math.sin(g.dist*g.f1+g.ph),-1,1)*q.hw*.7,/* fibre streaks hold their place across the nib: straight and parallel, not wandering *//* kept off the very edge so a streak never reads as an outline */ex=q.b.x+q.nx*o,ey=q.b.y+q.ny*o,sx=g.lx===undefined?q.a.x+q.nx*o:g.lx,sy=g.lx===undefined?q.a.y+q.ny*o:g.ly;g.lx=ex;g.ly=ey;
>>>>>>> Stashed changes
   const vn=window.HSPhysicsV2?v2Nib.get(pen):null, lane=vn?1-vn.a[Math.min(7,Math.max(0,Math.floor((g.o+1)*4)))]:0;const fade=Math.max(0,Math.sin(g.dist*g.f2+g.ph*1.7)*.6+.4),w=g.w*(.25+q.sv*1.3+.62*(q.drag132||0))*g.s*(vn?Math.max(fade*.65,window.HSPhysicsV3?clamp(lane*1.45):lane):fade)*(vn?1+lane*.9:1);if(w<.35)continue;
   x.globalAlpha=clamp(.35+q.sv*.65+fade*.15);x.lineWidth=Math.min(q.hw*.5,w);x.beginPath();x.moveTo(sx,sy);x.lineTo(ex,ey);x.stroke()}
  if(q.rail>.04){const S=stroke;x.globalAlpha=clamp(q.rail*1.1);x.lineWidth=q.hw*2*(.35+.45*q.rail);x.lineCap='round';x.beginPath();x.moveTo(S.rlx===undefined?q.a.x:S.rlx,S.rlx===undefined?q.a.y:S.rly);x.lineTo(q.b.x,q.b.y);x.stroke();S.rlx=q.b.x;S.rly=q.b.y}else stroke.rlx=undefined;
  x.restore()}}
/* V102: occasional contact spits; pressure and wet feed increase probability. No extra canvas layers. */
function hs102ContactSpit(b,d,spd){
 const S=stroke,I=INK[pen.ink];if(!S||demo||tool!=='draw'||markerContact500(pen,playOn)||!I||I.solid||I.etch||pen.dauber||pen.ink==='fluid')return;
 const f=flowNow(null);if(f<.42)return;
 const now=performance.now(),p=clamp(pressNow),hard=clamp((p-.42)/.48),load=clamp((f-.55)/.85),speed=clamp(spd/2.1);
 S.spitDist=(S.spitDist||0)+d;if(S.spitDist<Math.max(7,R()*.65))return;
 const dist=Math.min(45,S.spitDist);S.spitDist=0;
 if((S.spitCount||0)>=12||now-(S.spitT||0)<(hard>.55?95:220))return;
 const surge=clamp((p-(S.spitP??p))/.22);S.spitP=p;
 const chance=1-Math.exp(-dist*(.00045+.0025*hard+.0017*load+.0024*surge+.0007*speed)*(.45+.55*clamp(f)));
 if(Math.random()>=chance)return;
 S.spitT=now;S.spitCount=(S.spitCount||0)+1;
 const X=stk.x,r=Math.max(.7,R()),ang=Math.random()*TAU,n=1+Math.floor(Math.random()*(2+hard*4+load*2));
 X.save();X.fillStyle=darkSplat(curCol());X.globalAlpha=.8+.2*clamp(f);
 for(let j=0;j<n;j++){const a=ang+(Math.random()-.5)*1.8,dist=r*(1.06+Math.random()*(.9+hard*1.7+load)),rr=Math.max(.35,Math.min(3.4,r*(.035+Math.random()*.10)*(1+.55*hard))),x=b.x+Math.cos(a)*dist,y=b.y+Math.sin(a)*dist;
 X.beginPath();X.ellipse(x,y,rr*(1+speed*.5),rr,a,0,TAU);X.fill();S.x0=Math.min(S.x0,x-rr*2);S.y0=Math.min(S.y0,y-rr*2);S.x1=Math.max(S.x1,x+rr*2);S.y1=Math.max(S.y1,y+rr*2);g3Mark(x,y,x,y,rr*2+2);}
 X.restore();dirty=true;
}

/* PENCIL WIDTH: with a Pencil a slow hand drew a line two and a half times as fat as a quick one, so every small slowdown swelled
   it and the owner saw lines getting fatter for no reason. Now it varies by about a third, and only follows the hand's speed over
   a few nib widths. A finger keeps the wider range. */
function evenPencil607(){return lastPT==='pen'&&!demo&&!!stroke&&(!playOn||pen._evenPencil607===1)}
function pencilWidth607(top,drop,v){return top-drop*sm(clamp((stroke.wv607??.9)/v))}
function widthSpeed607(a,b,dt){if(!stroke)return;const d=Math.hypot(b.x-a.x,b.y-a.y);if(!(d>0))return;
 const v=Math.min(4,d/Math.max(dt,1))/Math.max(1,Math.sqrt(Math.min(W,H)/390)),o=stroke.wv607??.9;stroke.wv607=o+(v-o)*(1-Math.exp(-d/Math.max(14,R()*4.5)))}
function seg(a,b,e,dt){widthSpeed607(a,b,dt);segBody601(a,b,e,dt);thinTrack601(a,b);bodyTrack624(a,b)}
function segBody601(a,b,e,dt){if(fluidPen531(pen)){DRY524=0;return fedFluid531(()=>seg0(a,b,e,dt))}DRY524=dryPen524(pen)?dryLevel524(pen):0;if(!(DRY524>.004)&&!(stroke&&stroke.dry524)){seg0(a,b,e,dt);if(trackGap577(a,b)>.004)drySeg524(a,b,dt);return}fed524(()=>seg0(a,b,e,dt),Math.hypot(b.x-a.x,b.y-a.y));trackGap577(a,b);drySeg524(a,b,dt)}
function seg0(a,b,e,dt){const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d<.01)return;g3Mark(a.x,a.y,b.x,b.y,R()*1.8+8);if(!demo)liveMark649(a.x,a.y,b.x,b.y,R()*Math.max(1,curScale||1)*1.8+18);if(!demo&&INK[pen.ink].solid)pen.sw=Math.min(1,(pen.sw||0)+d*.00009*(.35+pressNow)*(1+surfAt(b.x,b.y).rough*2));
 const step=pen.tip==='chisel'?Math.max(.9,pen.th*MM*.11):Math.max(.6,INK[pen.ink].solid?pen.w*MM*.1*(.42+.58*Math.sqrt(pen.sw||0)):pen.w*MM*(pen.dauber?.18:pen.w>12?.12:.15)),spd=d/Math.max(dt,1);
 const ivx=dx/Math.max(dt,1),ivy=dy/Math.max(dt,1);const va=1-Math.exp(-Math.max(1,Math.min(dt,50))/14);stroke.vx+=(ivx-stroke.vx)*va;stroke.vy+=(ivy-stroke.vy)*va;stroke.v=Math.hypot(stroke.vx,stroke.vy);if(!demo&&pen.tip==='chisel'&&!pen.metal){const roll=v125NibRoll(angle,ivx,ivy,leanNow);stroke.v125Roll=(stroke.v125Roll||0)*.8+(roll+3*(pen.v128Bias||0))*.2}cornerFling(b,ivx,ivy);hs102ContactSpit(b,d,spd);stroke.vl=stroke.vl===undefined?stroke.v:stroke.vl*.93+stroke.v*.07;
 if(!demo){const sf=surfAt(b.x,b.y);fricS=sf;fricV=fricV*.7+spd*.3;
  if(sf.id==='stairs'){const _smS=TS*.5/dpr,rk=Math.floor(b.x/_smS)+','+Math.floor(b.y/_smS);if(v125Haptic&&stroke.ridge!==undefined&&rk!==stroke.ridge&&performance.now()-(stroke.v125Vib||0)>150){stroke.v125Vib=performance.now();try{navigator.vibrate&&navigator.vibrate(4)}catch(_){}}stroke.ridge=rk}
  if(v125Haptic&&sf.rough>.15&&Math.abs(v120Relief(sf,b.x,b.y))>.20&&performance.now()-(stroke.v125Vib||0)>150){stroke.v125Vib=performance.now();try{navigator.vibrate&&navigator.vibrate(4)}catch(_){}}stroke.wd=(stroke.wd||0)+d;if(stroke.wd>(sf.id==='alley'||sf.id==='sticker'?12:9)){stroke.wd=0;const w=wg[inkCell(b.x,b.y)]||0; /* V114: prior completed ink, not the active nib film. */
   if(w>.25&&stroke.n>6&&!INK[pen.ink].chrome&&!INK[pen.ink].solid&&!INK[pen.ink].etch&&!INK[pen.ink].future&&!pen.metal){const sol=['alcohol','alcpaint','flow','chrome','fluid','oil'].includes(pen.ink);smear(baked,a,b,w*(sol?.5:.32)+v125Mix(w,sf.absorb,sol,sf.rough)*.32,R()*1.1);if(sol){restoreBg(b,w*.05,R()*.8);if(!saidSolv++)toast('The solvent is lifting the wet ink underneath')}}
   const wc=colG[inkCell(b.x,b.y)],ownDye=!!CAST(pen.ink,color);if(w>.22&&wc&&wc[0]==='#'&&!pen.metal&&!INK[pen.ink].chrome&&!INK[pen.ink].solid&&!INK[pen.ink].etch&&!INK[pen.ink].future&&!(ownDye&&stroke&&stroke.s&&stroke.s.wet)){const d0=hex(wc),C=hex(color),dist=Math.abs(d0[0]-C[0])+Math.abs(d0[1]-C[1])+Math.abs(d0[2]-C[2]);
<<<<<<< Updated upstream
    if(dist>65&&!sameHue(d0,C)){const hx='#'+[d0[0],d0[1],d0[2]].map(v=>Math.min(255,Math.round(v/6)*6).toString(16).padStart(2,'0')).join('');pen.dirtCol=pen.dirtAmt>.05?mixHex(pen.dirtCol,hx,.14):hx;/* small steps so the picked-up colour drifts, it doesn't jump */const a0=pen.dirtAmt||0,a1=Math.min(carrier()==='alcohol'?.25:.55,a0+(silverFinishActive()?.36:1)*w*(carrier()==='alcohol'?.04:.08)*(1+v125Mix(w,sf.absorb,carrier()==='alcohol',sf.rough)));if(wetMoveMode518())pen._dirtIn=a1-a0;else pen.dirtAmt=a1;
     if(a0<.2&&pen.dirtAmt>=.2)toast('The nib picked up wet colour. It runs clean as you keep drawing')}}}
  /* colour soaks up into the felt along the line, not in jumps */if(pen._dirtIn>0){const t=pen._dirtIn*(1-Math.exp(-d/6));pen._dirtIn-=t;pen.dirtAmt=(pen.dirtAmt||0)+t}if(pen.dirtAmt>0)pen.dirtAmt=Math.max(0,pen.dirtAmt-d*(.00085+.0006*clamp(pen.squeeze?pen.sat:pen.flow??.8)));pen.idle=0;if(pen.tipDry>0)pen.tipDry=Math.max(0,pen.tipDry-d*.0035);
  if(pen.tip==='chisel'&&!pen.metal){const r0=pen.round||0;pen.round=Math.min(1,r0+.7*d*broadWear500(pen,playOn)*(1+sf.rough*2)*v125WearFactor(sf.rough,v120Relief(sf,b.x,b.y),pressNow,spd)/((pen.ink==='oil'&&pen.valve?7000:18000)*(feltMk(pen)?4:1)));if(r0<.4&&pen.round>=.4)toast((pen.ink==='oil'&&pen.valve?'The nib is wearing rounder and fatter. ':'')+'The chisel corners are rounding off, so thick-to-thin is fading')}}
=======
    if(dist>65&&!sameHue(d0,C)){const hx='#'+[d0[0],d0[1],d0[2]].map(v=>Math.min(255,Math.round(v/6)*6).toString(16).padStart(2,'0')).join('');pen.dirtCol=pen.dirtAmt>.05?mixHex(pen.dirtCol,hx,.14):hx;/* small steps so the picked-up colour drifts, it doesn't jump */const a0=pen.dirtAmt||0;pen.dirtAmt=Math.min(carrier()==='alcohol'?.25:.55,a0+(silverFinishActive()?.36:1)*w*(carrier()==='alcohol'?.04:.08)*(1+v125Mix(w,sf.absorb,carrier()==='alcohol',sf.rough)));
     if(a0<.2&&pen.dirtAmt>=.2)toast('The nib picked up wet colour — it runs clean as you keep drawing')}}}
  if(pen.dirtAmt>0)pen.dirtAmt=Math.max(0,pen.dirtAmt-d*(.00085+.0006*clamp(pen.squeeze?pen.sat:pen.flow??.8)));pen.idle=0;if(pen.tipDry>0)pen.tipDry=Math.max(0,pen.tipDry-d*.0035);
  if(pen.tip==='chisel'&&!pen.metal){const r0=pen.round||0;pen.round=Math.min(1,r0+.7*d*(1+sf.rough*2)*v125WearFactor(sf.rough,v120Relief(sf,b.x,b.y),pressNow,spd)/((pen.ink==='oil'&&pen.valve?7000:18000)*(feltMk(pen)?4:1)));if(r0<.4&&pen.round>=.4)toast((pen.ink==='oil'&&pen.valve?'The nib is wearing — rounder and fatter now. ':'')+'The chisel corners are rounding off — thick-to-thin is fading')}}
>>>>>>> Stashed changes
 if(!demo){const ux=dx/d,uy=dy/d;if(stroke.pdx!==undefined&&DYEINK[pen.ink]&&!pen.multi&&!pen.metal&&!stroke.s.wet&&stroke.n>3){
 const bend=clamp((.64-ux*stroke.pdx-uy*stroke.pdy)/1.28);
 if(bend>.14)v132Pool(a.x,a.y,.82*bend*clamp(flowNow(null)))
 }if(stroke.pdx!==undefined&&ux*stroke.pdx+uy*stroke.pdy<-.25&&stroke.n>4)stroke.rev=30;stroke.pdx=stroke.pdx===undefined?ux:stroke.pdx*.7+ux*.3;stroke.pdy=stroke.pdy===undefined?uy:stroke.pdy*.7+uy*.3;
  if(stroke.rev>0&&!stroke.ink.solid){stroke.rev-=d;const w=wetAt(b.x,b.y);if(w>.15){smear(baked,a,b,.55*w,R()*1.2);if(!saidRev++)toast('Going back over wet ink drags it along')}}}
 const carry=stroke.acc||0;stroke.acc=carry+d;stroke.len=(stroke.len||0)+d;let k=-carry;
 /* speed (which swells or thins the line) is smoothed over about a centimetre of line, not taken fresh at every sample */const priorSp=stroke.spS;const response=1-Math.exp(-d/(priorSp!==undefined&&spd<priorSp?10:18));stroke.spS=priorSp===undefined?spd:priorSp+(spd-priorSp)*response;const spdS=stroke.spS;
 while(stroke.acc>=step){stroke.acc-=step;k+=step;const t=Math.min(1,k/d);stamp(a.x+dx*t,a.y+dy*t,spdS,e)}
 {const f=flowNow(e),s2=surfAt(b.x,b.y),ik=INK[pen.ink],fs=clamp(spd/3);/* streaks only when the pen genuinely needs it: under-shaken (<65% mixed), starved of ink, running dry or a dried tip — and a really fast hand (15p2-speed-gaps.js) */
 pen.drain=(pen.drain||0)+d;if(pen.squeeze&&!demo){const sp8=spen866(),q8=sp8?pen._push866||0:0,sCur=Math.max(0,(pen.sat??0)-q8)/* the push of a hard press is kept apart (866) */,wK=Math.max(.55,Math.min(1.8,Math.pow(pen.w/10,.65))),pd616=padDrip616(),dr=(pd616?1/(screenPace610()*1.45):1)/* the same letter is a longer line on an iPad: it must not empty the nib sooner */*(d*(sCur>1?.00007:.00006)*wK+(sCur>1.02?d*(lastPT==='pen'&&!pd616?.001:.00025)*(sCur-1.02):0))*(pen.tip==='bullet'?(pen.id==='otr4001e'?.085:.18):1);/* a finger can't press to top the bottle back up, so its flood lasts about four times as long: a maxed squeeze stays drippy across several letters *//* slow, steady use below 100%; a flooded bottle (over 100%) gives up its excess quickly over the first few marks *//* a bottle pushed right up to 150% gives up its squeeze 20% more slowly (scaled in from 100%) */let sNext=Math.max(0,sCur-dr*(sCur>1?1-.2*clamp((sCur-1)/.5):1));/* a stylus: easing off lets a juiced bar settle back, so the bar (and the drips) follow how hard you press */if(!sp8&&lastPT==='pen'&&sNext>.6&&pressNow<.4)sNext=Math.max(.6,sNext-d*.0011*(pen.tip==='bullet'?(pen.id==='otr4001e'?.085:.18):1)*(1-pressNow/.4));/* pressing harder on the screen squeezes the bottle and pushes Squeeze % back up */{const pCap=sp8?WRITE866:.75+.55*clamp((pressNow-.2)/.75);/* how far a squeeze can push it: a medium press holds about 100%, only a hard press goes on towards 130% */if(pressNow>.32&&pen.life>0&&sNext<pCap){const pk=Math.pow(clamp((pressNow-.32)/.6),1.05),room=clamp((pCap-sNext)/.25);sNext=Math.min(pCap,sNext+d*(sNext<1.05?.0026:.0016)*(lastPT==='pen'?1.4:1)*pk*room*lifeF())}}/* squeezing as you draw pushes it up: quickly to about full, then more slowly towards 130%. Going higher than that takes juicing the bottle again */pen.sat=Math.min(satCap(),sNext+q8);const nowF=performance.now();if(!pen._sfT||nowF-pen._sfT>60){pen._sfT=nowF;showFlow()}}
 /* the nib drains as you draw and refills while it's off the wall: about one and a half tags of non-stop
    drawing before it starts to starve. Felt starves a little sooner; low ink starves much sooner */
 const L0=(DYEINK[pen.ink]?4200:pen.dauber?5000:pen.valve?5600:pen.squeeze?6000:4800)*(.3+Math.min(1,pen.life)*.7),runS=clamp((pen.drain-L0)/(L0*.6))*.28*(pen.valve?clamp((.7-f)/.4):1),/* a primed valve keeps pumping paint into the nib: no drain streaks at full flow */
  wornS=pen.metal?0:clamp(pen.fray-.3)*.75*(pen.tip==='chisel'?1:.5);/* a round bullet wears evenly: far less streaking than a chisel's corners */
 /* JUICED: a marker running wet (high flow, plenty in the barrel, nib not starved) floods its fibres, so the fibre lines and
    wear streaks fill in and it lays a solid line. It only streaks again once it runs low, starves or the tip dries */
 const juiced=pen.metal||pen.squeeze?0:clamp((f-.45)/.35)*clamp((pen.life-.2)/.2)*(1-clamp(runS/.12)),
  nibWear=pen.metal?0:Math.max(pen.fray||0,(pen.round||0)*.75,(pen.mush||0)*.65),unmix=(pen.shake?clamp(.72-mixE())*1.65:0)+runS+wornS*(1-.6*juiced)+nibWear*.45*(1-.85*juiced),dryT=clamp((pen.tipDry-.15)*1.35)*1.25,low=pen.life<.35?(.35-pen.life)*1.6:0;
 {/* a squeezed body pushes paint into the nib the whole time: it lays one solid block, it can't starve — only a
   slight bead-streak on glass, where paint pulls back off the very smooth face */const sqF=pen.squeeze?clamp((1.02-(pen.sat??0))/.32):1,gl=pen.squeeze&&!ik.fluid&&!ik.chrome&&(s2.id==='glass'||s2.id==='bus'||s2.id==='mirror')?.075:0;
 /* FIBRE DRAG (reference tags WOSABI, DIE LIVE TO DIE, CESK): a wide felt or foam nib dragged quickly lays less ink than its fibres can carry, so it leaves fine lines along the stroke with dry gaps between them. Wider nib, faster stroke and thicker ink all streak more; a flooded squeeze hides it. Bullets, needles, rollers and metal tips don't */const fib=(pen.metal||pen.dauber||ik.solid||ik.fluid||pen.tip==='needle'||pen.tip==='roller')?0:clamp((pen.w-5)/12)*clamp(fs*1.7-.15)*(.75+.35*clamp((inkProfile().visc||1)-1))*(pen.squeeze?1-.75*clamp(((pen.sat??0)-.95)/.35):1)*(1-.9*juiced)*.95;if(stroke)stroke.fibK=Math.max(fib,(stroke.fibK||0)*.9);
 if(!demo&&!INK[pen.ink].solid&&!INK[pen.ink].etch)v128Wear(pen,d,pressNow,stroke.s.rough,ivx,ivy,angle);
 const v2Def=v2Supply(d,spd,f);if(window.HSPhysicsV2)stroke.v2Def=Math.max(v2Def,(stroke.v2Def||0)*Math.exp(-d*(spd<.65&&f>.55?.065:.003)));streaks(a,b,(window.HSPhysicsV2?clamp((v2Def-.15)*1.8):0)+fib+gl+sqF*(pen.dauber?clamp(.45-pen.life)*1.4+clamp(.4-f)*1.4+dryT+unmix:ik.fluid?dryT+unmix+low:clamp((.32-f)*2.4)+(pen.metal?0:clamp(leanNow-.25)*.6)+(ik.solid?s2.rough*1.5:0)+dryT+unmix+low)+(1-sqF)*(dryT+unmix))}}
 if(!demo){const s=surfAt(b.x,b.y),use=d*Math.sqrt(R()/6)*(.5+s.absorb*1.4)*(1+s.rough*.5);
<<<<<<< Updated upstream
  if(pen.valve){pen.flow=Math.max(0,pen.flow-use*.0004*(freshChisel157(pen)&&pen.flow>=.62?.28:(pen.vdr||1))*(pen.tip==='bullet'?(pen.id==='otr4001e'?(pen.flow>1.05?.06:.12):.35):1));{/* the valve only tops the tip up slowly while you write: flow runs down and you pump to bring it back. A heavy-duty paint marker (vtg/vdr) has a bigger valve: it holds its flow much better */const tg=(pen.adjust?.4+pen.vs*.13:(freshChisel157(pen)&&pen.flow>=.62?.94:(pen.vtg||.6)))+(pressNow-.35)*.4;if(pen.flow<tg)pen.flow+=(tg-pen.flow)*Math.min(1,d*.003)*lifeF();else if(pen.adjust&&pen.flow>tg)pen.flow=Math.max(tg,pen.flow-d*.002*(pen.tip==='bullet'&&pen.id==='otr4001e'?(pen.flow>1.05?.025:.22):1))}}
  const L0=pen.life;pen.life=Math.max(0,pen.life-use/(7500*(pen.cap||10)));if(L0>.15&&pen.life<=.15)toast('Running low. The barrel is nearly empty');if(L0>0&&pen.life===0)toast('Empty. Time for a new pen');
  if(!pen.metal){const F0=pen.fray;pen.fray=Math.min(1,pen.fray+.7*broadWear500(pen,playOn)*(stroke.tip137?stroke.tip137.wear:1)*(d*s.rough*s.rough*Math.min(spd,3)/2000+d*(1+Math.min(spd,3)*.25)*(DYEINK[pen.ink]?6e-6:pen.dauber?2.5e-6:pen.squeeze?3e-6:4e-6)*(1+pressNow*.6))*(feltMk(pen)?.25:1)*v125WearFactor(s.rough,v120Relief(s,b.x,b.y),pressNow,spd)/* a chisel's felt takes many tags to chew up */);if(F0<.3&&pen.fray>=.3)toast('The tip is starting to fray');if(F0<.7&&pen.fray>=.7)toast('Tip badly frayed. Lines go ragged')}}
=======
  if(pen.valve){pen.flow=Math.max(0,pen.flow-use*.0004*(pen.vdr||1)*(pen.tip==='bullet'?(pen.id==='otr4001e'?(pen.flow>1.05?.06:.12):.35):1));{/* the valve only tops the tip up slowly while you write: flow runs down and you pump to bring it back. A heavy-duty paint marker (vtg/vdr) has a bigger valve: it holds its flow much better */const tg=(pen.adjust?.4+pen.vs*.13:(pen.vtg||.6))+(pressNow-.35)*.4;if(pen.flow<tg)pen.flow+=(tg-pen.flow)*Math.min(1,d*.003)*lifeF();else if(pen.adjust&&pen.flow>tg)pen.flow=Math.max(tg,pen.flow-d*.002*(pen.tip==='bullet'&&pen.id==='otr4001e'?(pen.flow>1.05?.025:.22):1))}}
  const L0=pen.life;pen.life=Math.max(0,pen.life-use/(7500*(pen.cap||10)));if(L0>.15&&pen.life<=.15)toast('Running low — the barrel is nearly empty');if(L0>0&&pen.life===0)toast('Empty. Time for a new pen');
  if(!pen.metal){const F0=pen.fray;pen.fray=Math.min(1,pen.fray+.7*(d*s.rough*s.rough*Math.min(spd,3)/2000+d*(1+Math.min(spd,3)*.25)*(DYEINK[pen.ink]?6e-6:pen.dauber?2.5e-6:pen.squeeze?3e-6:4e-6)*(1+pressNow*.6))*(feltMk(pen)?.25:1)*v125WearFactor(s.rough,v120Relief(s,b.x,b.y),pressNow,spd)/* a chisel's felt takes many tags to chew up */);if(F0<.3&&pen.fray>=.3)toast('The tip is starting to fray');if(F0<.7&&pen.fray>=.7)toast('Tip badly frayed — lines go ragged')}}
>>>>>>> Stashed changes
 dirty=true}
const chromes=[],CHQ={glass:1,plastic:.95,wplastic:.95,door:.85,gbox:.9,unit:.85,van:.95,tunnel:.95,rbox:.9,tube:.95,shop:1,tmap:.95,alley:.8};
function makeChrome(s){const pad=4,x0=Math.max(0,Math.floor((stroke.x0-pad)*dpr)),y0=Math.max(0,Math.floor((stroke.y0-pad)*dpr)),x1=Math.min(stk.c.width,Math.ceil((stroke.x1+pad)*dpr)),y1=Math.min(stk.c.height,Math.ceil((stroke.y1+pad)*dpr)),w=x1-x0,h=y1-y0;if(w<2||h<2)return;
 const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.drawImage(stk.c,x0,y0,w,h,0,0,w,h);
 x.globalCompositeOperation='source-in';const gw=baked.c.width,gh=baked.c.height,shX=(tilt&&tilt.x?clamp(tilt.x,-.6,.6):grav.live?clamp(grav.x,-.5,.5):0)*gw*.12,shY=(tilt&&tilt.y?clamp(tilt.y,-.6,.6):grav.live?clamp(grav.y-1,-.5,.5):0)*gh*.14,g=x.createLinearGradient(-x0+shX,-y0+shY,gw*.14-x0+shX,gh-y0+shY);
 /* this gradient IS the stroke's body colour (source-in replaces the whole stamped shape with it), and it was
    a fixed neutral grey/blue "mercury" palette for every chrome-kind ink — the actual root of "gold dries
    silver": a gold brew's drips kept their colour (different code path) but the letter body itself was never
    anything but silver. Tint each stop toward the ink's own hue (normalised so the light/dark mirror banding
    that makes it read as chrome is unchanged) so gold reads gold and silver still reads silver. */
 const icRaw=typeof curCol==='function'?curCol():color,ic=icRaw&&icRaw[0]==='#'?hex(icRaw):[180,186,194],
  mxI=Math.max(ic[0],ic[1],ic[2],24),trI=ic[0]/mxI,tgI=ic[1]/mxI,tbI=ic[2]/mxI,twI=.55,
  tint=h=>{const v=hex(h);return '#'+[v[0]*((1-twI)+trI*twI),v[1]*((1-twI)+tgI*twI),v[2]*((1-twI)+tbI*twI)].map(n=>Math.max(0,Math.min(255,Math.round(n))).toString(16).padStart(2,'0')).join('')};
 [[0,'#e9edf0'],[.22,'#cdd4da'],[.42,'#a6aeb6'],[.475,'#e9edf0'],[.535,'#50565e'],[.60,'#666e76'],[.74,'#9fa6ad'],[.88,'#dce1e5'],[1,'#858c93']].forEach(([o,k])=>g.addColorStop(o,tint(k)));x.fillStyle=g;x.fillRect(0,0,w,h);
 const t=document.createElement('canvas');t.width=w;t.height=h;const tx=t.getContext('2d'),d=Math.max(2,Math.round(2*dpr));
 const layer=(fill,al,mask)=>{x.globalCompositeOperation='source-atop';x.globalAlpha=al;try{x.filter=`blur(${dpr}px)`}catch(_){}x.drawImage(t,0,0);x.filter='none';x.globalAlpha=1};
 const inv=(dx,dy,col)=>{tx.globalCompositeOperation='source-over';tx.clearRect(0,0,w,h);tx.fillStyle=col;tx.fillRect(0,0,w,h);tx.globalCompositeOperation='destination-out';tx.drawImage(stk.c,x0,y0,w,h,dx,dy,w,h)};
 inv(-d,-d,'#000');layer(0,.34);inv(d,d,'#fff');layer(0,.56);
 let wetUnder=0;{const P=stroke.pts||[];let n=0,w=0;for(let i=0;i<P.length;i+=2){n++;const t=inkAt(P[i],P[i+1]);if(t&&t!=='chrome'&&wetAt(P[i],P[i+1])>.3)w++}wetUnder=n?w/n:0}/* chrome over wet ink can't align: dull where it crossed */
 const q=(CHQ[s.id]??clamp(.88-.95*(s.rough||0)-.6*(s.absorb||0),.2,.95))/* smooth tile or gloss paint still mirrors; brick and concrete scatter it to dull silver */*(pen.shake?.25+.75*mixE():1)*(s.wet?.35:1)*(1-.65*wetUnder);
 x.globalCompositeOperation='source-atop';x.globalAlpha=(1-q)*.88;x.fillStyle='#8e9398';x.fillRect(0,0,w,h);x.globalAlpha=1;
 tx.globalCompositeOperation='source-over';tx.clearRect(0,0,w,h);tx.drawImage(idm.c,x0,y0,w,h,0,0,w,h);tx.globalCompositeOperation='source-in';tx.fillStyle='#8a8f95';tx.fillRect(0,0,w,h);
 x.globalCompositeOperation='source-atop';x.globalAlpha=pen.ink==='chrome'||pen.fill==='mcp'?.06:.85;/* thick mercury gel levels over what's under it and stays mirror-bright */x.drawImage(t,0,0);
 /* MERCURY TEXTURE (Grog MCP, from reference clips): a thick gel that stands proud — a bright rolled edge just inside
    both sides of the line with a dark lip outside it, a frosty grey film where it's laid thin, lumpy edge, small air
    bubbles caught in it, and the edge of a stroke underneath still showing as a ridge where it's crossed */
 if(pen.ink==='chrome'||pen.fill==='mcp'){try{const A=x.getImageData(0,0,w,h),ad=A.data,sk=document.createElement('canvas');sk.width=w;sk.height=h;const sx=sk.getContext('2d');sx.drawImage(stk.c,x0,y0,w,h,0,0,w,h);
   const bl=document.createElement('canvas');bl.width=w;bl.height=h;const bx=bl.getContext('2d');try{bx.filter=`blur(${2.4*dpr}px)`}catch(_){}bx.drawImage(sk,0,0);bx.filter='none';
   const S=sx.getImageData(0,0,w,h).data,B=bx.getImageData(0,0,w,h).data,old=(()=>{try{return idm.x.getImageData(x0,y0,w,h).data}catch(_){return null}})(),G=gDir();
   let sd=(x0*73856093^y0*19349663)>>>0;const rnd=()=>(sd=(Math.imul(sd,1664525)+1013904223)>>>0)/4294967296;const nz=new Float32Array(Math.ceil(w/8+2)*Math.ceil(h/8+2)).map(()=>rnd()),nw=Math.ceil(w/8+2),N=(i,j)=>{const fx=i/8,fy=j/8,ix=fx|0,iy=fy|0,tx=fx-ix,ty=fy-iy;return nz[iy*nw+ix]*(1-tx)*(1-ty)+nz[iy*nw+ix+1]*tx*(1-ty)+nz[(iy+1)*nw+ix]*(1-tx)*ty+nz[(iy+1)*nw+ix+1]*tx*ty};
   /* REAL CHROME (K-60 / mercury chrome reels): a mirror reflects the room, so what you see follows the shape of the paint. Each line
      is a rounded bead: the face nearest the light shows the bright sky, a dark horizon band sits just past the crown, the lower slope
      picks up the darker floor, and a thin bright rim catches light right at the far edge. The flat middle of a fat line keeps the
      broad room reflection from the gradient. */
   const b2=document.createElement('canvas');b2.width=w;b2.height=h;const b2x=b2.getContext('2d');try{b2x.filter=`blur(${Math.max(1.5,R()*.55)*dpr}px)`}catch(_){}b2x.drawImage(sk,0,0);b2x.filter='none';const B2=b2x.getImageData(0,0,w,h).data;freeC(b2);
   const tR=trI*twI+(1-twI),tG=tgI*twI+(1-twI),tB=tbI*twI+(1-twI),txL=(tilt&&tilt.x)||0,tyL=(tilt&&tilt.y)||0,env=t=>{/* t: how far the reflection points up (1 sky, 0 horizon, -1 floor) */const sky=[246,249,252],hz=[38,43,50],fl=[118,126,136],mid=[196,203,211];let c;if(t>.18){const u=Math.min(1,(t-.18)/.5);c=[mid[0]+(sky[0]-mid[0])*u,mid[1]+(sky[1]-mid[1])*u,mid[2]+(sky[2]-mid[2])*u]}else if(t>-.12){const u=1-Math.abs(t-.03)/.15;c=[hz[0]+(mid[0]-hz[0])*(1-u),hz[1]+(mid[1]-hz[1])*(1-u),hz[2]+(mid[2]-hz[2])*(1-u)]}else{const u=Math.min(1,(-t-.12)/.6);c=[fl[0]*(1-.25*u),fl[1]*(1-.25*u),fl[2]*(1-.25*u)]}return c};
   for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){const k=(j*w+i)*4;if(S[k+3]<13)continue;const gx=(B2[k+4+3]-B2[k-4+3])/510,gy=(B2[k+w*4+3]-B2[k-w*4+3])/510,sl=Math.min(.97,Math.hypot(gx,gy)*Math.max(2,R()*dpr*.9));if(sl<.04)continue;const gl=Math.hypot(gx,gy)||1,nx=-gx/gl*sl,ny=-gy/gl*sl,nz=Math.sqrt(1-sl*sl),ry=2*nz*ny,rx=2*nz*nx,t=-(ry+.25*tyL)+.2*(rx*-.3+txL*.3),c=env(t),wgt=Math.min(1,sl*1.6),rim=sl>.85?(sl-.85)/.12:0;
    ad[k]=ad[k]+(c[0]*tR-ad[k])*wgt;ad[k+1]=ad[k+1]+(c[1]*tG-ad[k+1])*wgt;ad[k+2]=ad[k+2]+(c[2]*tB-ad[k+2])*wgt;if(rim>0&&ny>0){ad[k]+=(255-ad[k])*rim*.5;ad[k+1]+=(255-ad[k+1])*rim*.5;ad[k+2]+=(255-ad[k+2])*rim*.5}}
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=(j*w+i)*4,a=S[k+3]/255;if(a<.05)continue;const b=B[k+3]/255,edge=Math.max(0,Math.min(1,(.92-b)/.4)),n=N(i,j);
    /* thin film: frosty, a little see-through */const thin=Math.max(0,.55-n)*.28*(1-edge);let r=ad[k],g=ad[k+1],bb=ad[k+2];r+= (176-r)*thin;g+=(184-g)*thin;bb+=(192-bb)*thin;ad[k+3]=Math.round(ad[k+3]*(1-thin*.16));
    /* rolled edge: bright just inside, a dark lip right at the rim (lit from the upper left) */const lit=.55+.45*Math.sign((i-w/2)*-0.3+(j-h/2)*-0.7+1e-6)*Math.min(1,edge*1.5);if(edge>.05){const hi=edge*(1-edge)*4;r+=(255-r)*hi*.55*lit;g+=(255-g)*hi*.55*lit;bb+=(255-bb)*hi*.55*lit;if(edge>.75){const dk=(edge-.75)*2.2;r*=1-dk*.45;g*=1-dk*.45;bb*=1-dk*.4}}
    /* ridge where it crosses dry ink from an earlier stroke */if(old&&old[k+3]>40&&edge<.3){const ob=old[k+3]/255;r+=(240-r)*.018*ob;g+=(244-g)*.018*ob;bb+=(248-bb)*.018*ob}
    ad[k]=r;ad[k+1]=g;ad[k+2]=bb}
   x.putImageData(A,0,0);
   /* air bubbles: a dark ring with a pinpoint highlight, more where the gel is thick */const nb=Math.round(w*h/(dpr*dpr)/900);x.globalCompositeOperation='source-atop';for(let n=0;n<nb;n++){const i=rnd()*w|0,j=rnd()*h|0,k=(j*w+i)*4;if(S[k+3]<200||B[k+3]<215)continue;const rr=(.5+rnd()*rnd()*1.8)*dpr;
    x.globalAlpha=.55;x.strokeStyle='rgba(60,66,74,.9)';x.lineWidth=Math.max(.6,rr*.45);x.beginPath();x.arc(i,j,rr,0,TAU);x.stroke();x.fillStyle='rgba(255,255,255,.95)';x.beginPath();x.arc(i-rr*.35,j-rr*.35,Math.max(.5,rr*.35),0,TAU);x.fill()}x.globalAlpha=1;x.globalCompositeOperation='source-over';freeC(sk);freeC(bl)}catch(_){}}
 chromes.push({c,x:x0,y:y0,w,h,t0:performance.now(),dur:TAUS.chrome*3000,q});if(chromes.length>24){/* too many curing at once: hurry the oldest along, but still as a fade */const o=chromes[0],nw=performance.now();o.dur=Math.min(o.dur,Math.max(0,nw-o.t0)+1200)}
 if(q<.5)toast(s.wet?'Water on the surface breaks the chrome, so it stays dull':s.absorb>.3||s.rough>.3?'This wall is too rough for a mirror finish. The silver stays dull':'Not shaken enough. The chrome will stay dull')}
/* GLASS SHADOW: paint sits on the front of a clear pane, so light coming through throws a faint, soft copy of the
   tag onto what's behind — offset down and away from the light, never on top of paint */
function glassShadow(s){if(INK[pen.ink]&&INK[pen.ink].etch&&ETCHABLE[s.id])return;if(demo||!stroke||!(s.id==='bus'||s.id==='stairs'))return;const st=s.id==='stairs',P=dpr,o=st?{x:1.4,y:5.2}:{x:2.6,y:3.6},pad=10,x0=Math.max(0,Math.floor((stroke.x0-pad)*P)),y0=Math.max(0,Math.floor((stroke.y0-pad)*P)),x1=Math.min(stk.c.width,Math.ceil((stroke.x1+pad+o.x)*P)),y1=Math.min(stk.c.height,Math.ceil((stroke.y1+pad+o.y)*P)),w=x1-x0,h=y1-y0;if(w<2||h<2)return;
 const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');try{x.filter=`blur(${2.2*P}px)`}catch(_){}x.drawImage(stk.c,x0,y0,w,h,o.x*P,o.y*P,w,h);x.filter='none';
 x.globalCompositeOperation='source-in';x.fillStyle='#000';x.fillRect(0,0,w,h);x.globalCompositeOperation='destination-out';x.drawImage(stk.c,x0,y0,w,h,0,0,w,h);x.drawImage(idm.c,x0,y0,w,h,0,0,w,h);
 const b=baked.x;b.save();b.setTransform(1,0,0,1,0,0);b.globalAlpha=(INK[pen.ink].chrome?.13:.1)*(st?1.9:1);b.drawImage(c,x0,y0);b.restore();freeC(c)}
function finChrome(p){const b=baked.x;b.save();b.setTransform(1,0,0,1,0,0);b.drawImage(p.c,p.x,p.y);b.restore();freeC(p.c)}
function ruinChrome(pt){const X=pt.x*dpr,Y=pt.y*dpr;for(let i=chromes.length-1;i>=0;i--){const p=chromes[i];if(X>=p.x&&X<p.x+p.w&&Y>=p.y&&Y<p.y+p.h){chromes.splice(i,1);toast('Touched before it dried. The mirror is ruined')}}}
/* The stroke-end passes only change the area around the letter just finished, so they are clipped to its box.
   Full-screen passes were what made lifting the pen hitch. */
function sBox(){const P=dpr,p=R()*3+14,X=Math.max(0,Math.floor((stroke.x0-p)*P)),Y=Math.max(0,Math.floor((stroke.y0-p)*P));return [X,Y,Math.ceil((stroke.x1+p)*P)-X,Math.ceil((stroke.y1+p*1.6)*P)-Y]}
function sClip(c){if(!stroke||!isFinite(stroke.x0)||!isFinite(stroke.x1))return;const b=sBox();c.beginPath();c.rect(b[0],b[1],b[2],b[3]);c.clip()}
/* WET DYE INTO WET DYE: a see-through ink drawn over a line that is still wet doesn't sit on top as a second film (that is what
   makes dried crossings darker). Its solvent opens up the wet ink and the two run together, so the crossing only darkens a
   little. The stroke is baked with its density cut back where it lies over still-wet ink, in proportion to how wet that is. */
function sameHue(a,b){/* the same colour, just lighter or darker (your own runs and pools): picking it up doesn't change the nib's colour */const hs=c=>{const r=c[0]/255,g=c[1]/255,bb=c[2]/255,mx=Math.max(r,g,bb),mn=Math.min(r,g,bb),d=mx-mn;if(d<.06)return [0,0];let h=mx===r?((g-bb)/d)%6:mx===g?(bb-r)/d+2:(r-g)/d+4;return [(h*60+360)%360,d/(mx||1)]};const A=hs(a),B=hs(b);if(A[1]<.12&&B[1]<.12)return true;if(A[1]<.12||B[1]<.12)return false;const dh=Math.abs(A[0]-B[0]);return Math.min(dh,360-dh)<28}
/* what the ink is carried in: decides how long it stays wet and what happens when you cross it wet.
   Alcohol flashes off in seconds and re-dissolves; oil stays open for ages and really mixes; water paint is in between. */
function carrier(){const p=pen.props;if(p&&p.base)return p.base;const m=/homemade: (\w+) base/.exec(pen.inkLabel||'');if(m)return m[1];return pen.ink==='oil'?'oil':pen.ink==='water'?'water':pen.ink==='fluid'?'solvent':'alcohol'}
const CARRY_WET={oil:4,water:1.6,paint:1.6,alcohol:1,solvent:1.4};
