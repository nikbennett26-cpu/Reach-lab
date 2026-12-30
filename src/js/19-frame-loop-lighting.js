/* ---------- frame loop: dwell bleed, drying sheen ---------- */
let prev=performance.now(),bgTick=0;
let mixT=0,uiDirty=false,uiT=0,fricS=null,fricV=0;let lastSnapAt=0;
/* once the tag is finished (pen off the wall ~1 s), the wet look (sheen and wet patches) dries DRYK x faster — drips keep running in real time; touching the wall again puts it straight back to real time */
const DRYK=4.5;let DRYALL=2.8;/* all inks dry this much quicker than their base times; drips keep running at their own pace */let upT=0;
var gRet=0,gRetT=0;
/* STYLUS PRESSURE, every pen: pushing harder on a stylus works the pen like squeezing it in the hand. A squeezer's
   Squeeze % climbs while you press (moving or still) up to a level set by how hard you push; a valve marker pumps more
   paint; a felt marker's flow follows the pressure. The bar shows it live. Easing off lets it settle back as before. */
let _spT=0,_spF=0;function stylusPress(now){const dt=Math.min(.05,Math.max(0,(now-(_spT||now))/1000));_spT=now;if(press866(now,dt)&&now-_spF>60){_spF=now;try{showFlow()}catch(_){}}
 if(!down||!stroke||tool!=='draw'||lastPT!=='pen'||demo||!pen||pen.life<=0)return;let shown=false;
 if(pen.squeeze&&spen866());else if(pen.squeeze){const pd=padDrip616(),pr=clamp(pd?(pressNow-.66)/.34:(pressNow-.72)/.28)/* only a deliberate hard press squeezes: normal Pencil writing pressure left it climbing to drip level and beading the line */,cap=Math.min(satCap(),pd?.75+.7*pr:.6+.75*pr),s0=pen.sat??0;if(pr>0&&s0<cap){pen.sat=Math.min(cap,s0+dt*(.3+1.1*pr)*(.25+.75*Math.pow(clamp(pen.life),.7)));shown=true}}
 else if(pen.valve){shown=true}/* (paint markers: pumping from pressure flooded them into grey blots; their normal flow already follows pressure) */
 else shown=true;
 if(shown&&now-_spF>60){_spF=now;try{showFlow()}catch(_){}}}
/* THE BUFF'S WASH DRIES: the colour a buff drags out sits in wet solvent; as that dries it settles a shade lighter (about a third
   fades out) over ~20 s, or in a second or two when the wall is dried with the Dry button. Only where buffing happened. */
let smWet=0,smB=null,_smT=0;function smearDry(now){const dt=Math.min(.1,Math.max(0,(now-(_smT||now))/1000));_smT=now;if(smWet<=0||!smB||!smearC||!smearC.c.width)return;if(down&&tool==='buff')return;
 const fast=fastDry||now<dryHold,d=Math.min(smWet,dt*(fast?1.35:.05));if(d<=0)return;smWet-=d;/* V111: smearC contains pigment, not solvent. Drying must not erase it. Existing water/solvent animation handles evaporation. */dirty=true;if(smWet<=0){smWet=0;smB=null}}
function alleyLivePriority(){return !!(down&&stroke&&tool==='draw'&&cur&&((cur.id==='alley'&&(lastPT==='touch'||lastPT==='pen'))||(cur.id==='sticker'&&(lastPT==='touch'||lastPT==='pen')))&&performance.now()-lastMove<120)}
<<<<<<< Updated upstream
/* THE WALL RESTS BEHIND A WINDOW (646): the pen screen covers the whole phone, yet the wall was still drawn in full sixty times a second behind it, which made the
   pens and bottles stutter in. Covered completely it is not drawn at all; behind a window with the wall dimmed round it, twelve times a second. Runs and drying
   carry on either way, and the first frame after it closes (or is pulled down) shows the wall as it is by then. */
let sheetAt646=0,wallAt646=0;
function wallRests646(now){const e=document.getElementById('scrim');if(!e||!e.classList.contains('on')||down||playOn||playTail||now-sheetAt646<520)return false;const p=document.getElementById('penSheet');
 if(p&&p.classList.contains('open')&&!p.style.transform&&!(innerWidth>=760&&innerWidth>innerHeight))return true;if(now-wallAt646<80)return true;wallAt646=now;return false}
function frameBody(now){if(!down&&now-lastUpT>250)try{warmAlleyCache()}catch(_){}try{smearDry(now)}catch(_){}try{flushPen();tipRest614(performance.now())}catch(_){}try{stylusPress(now)}catch(_){}{const _gd=Math.min(.1,Math.max(0,(now-(gRetT||now))/1000));gRetT=now;const _tg=(typeof pad!=='undefined'&&pad&&pad.dampT)?2.6:0;if(gRet<_tg&&!down){gRet=Math.min(_tg,gRet+_gd*((fastDry||now<dryHold)?3.5:.22));dirty=true}}rhGen++;const dt=(now-prev)/1000;prev=now;{const _l=fastDry||now<dryHold;if(_l!==dryLit){dryLit=_l;const _b=document.getElementById('dryBtn');if(_b){_b.classList.toggle('on',dryLit);_b.setAttribute('aria-pressed',dryLit?'true':'false')}document.body.classList.toggle('hsDryActive',dryLit);for(const el of document.querySelectorAll('#fsDry,.tools .dup.dry'))el.setAttribute('aria-pressed',dryLit?'true':'false')}}const alleyBusy=cur&&(cur.id==='alley'||cur.id==='night')&&(down||now-lastUpT<320);
 const look128=lookQ.length&&!down&&!alleyBusy&&(cur.id!=='night'||now-lastUpT>48);
 if(look128)lookStep();
 if(liftQ.length&&!down&&!alleyBusy&&!look128&&now-lastUpT>(cur&&cur.id==='sticker'?220:140))runLiftJob();if(stopRuns.length&&down)try{refeedRuns()}catch(_){}if(!down&&drips.length)for(const d of drips)if(d.t0===Infinity)releaseHeldRun228(d,performance.now(),cur.id,playOn||!!playTail);/* (safety: a held run is always let go once the pen is up) */if(down){upT=now;fastDry=false}else if(!upT)upT=now;const fd=fastDry?(window.HSPhysicsV9?4:12):1,dryDone=(!down&&!drips.length)?2.6:1,dk=(1+(DRYK-1)*clamp((now-upT-500)/500))*fd,ddt=dt*dk*dryDone;tickSilverWet213(dt,fastDry&&!down,now);if(!down&&wgOn2)glossFade(dk*DRYALL*dryDone);let anyW=false;for(const k in WET)if(WET[k].active&&k!=='etch'){if((dryDone>1||fastDry)&&WET[k].until>now)WET[k].until-=dt*(fastDry?(window.HSPhysicsV9?3000:9000):1650);anyW=true}if(fastDry&&!down){const adv=dt*10000;for(const L of bleedL)L.t0-=L.slowFD?dt*1500/* a colour change still fades, just quicker */:adv;for(const c of chromes)c.t0-=adv;for(const p of shifts)p.t0-=adv;for(const p of etches)p.t0-=adv;if(etS)etS.e=(etS.e||0)+dt*5;for(const p of spreads)p.t0-=adv;for(const b of blooms)b.t0-=adv}if(!down&&(wgOn2||anyW)&&lightOn&&now-lAt>(LOWGPU?65:42))dirty=true;/* smoothly melt the wet sheen while drying */if(!down&&!drips.length&&now-lastSnapAt>1400&&(etches.length||shifts.length||spreads.length||chromes.length||bleedL.length)){lastSnapAt=now;prepSnap()}if(!down||((++bgTick&1)===0)){if((!fastDry||down)&&!alleyLivePriority())flowStep(down?dt*2:dt);if(!alleyLivePriority()&&!(down&&cur.id==='night')){runSpreads(now);runShifts(now);runEtches(now)}}stepTilt(now);
=======
function frameBody(now){if(!down&&now-lastUpT>250)try{warmAlleyCache()}catch(_){}try{smearDry(now)}catch(_){}try{flushPen()}catch(_){}try{stylusPress(now)}catch(_){}{const _gd=Math.min(.1,Math.max(0,(now-(gRetT||now))/1000));gRetT=now;const _tg=(typeof pad!=='undefined'&&pad&&pad.dampT)?2.6:0;if(gRet<_tg&&!down){gRet=Math.min(_tg,gRet+_gd*((fastDry||now<dryHold)?3.5:.22));dirty=true}}rhGen++;const dt=(now-prev)/1000;prev=now;{const _l=fastDry||now<dryHold;if(_l!==dryLit){dryLit=_l;const _b=document.getElementById('dryBtn');if(_b){_b.classList.toggle('on',dryLit);_b.setAttribute('aria-pressed',dryLit?'true':'false')}document.body.classList.toggle('hsDryActive',dryLit);for(const el of document.querySelectorAll('#fsDry,.tools .dup.dry'))el.setAttribute('aria-pressed',dryLit?'true':'false')}}const alleyBusy=cur&&cur.id==='alley'&&(down||now-lastUpT<320);
 const look128=lookQ.length&&!down&&!alleyBusy;
 if(look128)lookStep();
 if(liftQ.length&&!down&&!alleyBusy&&!look128&&now-lastUpT>(cur&&cur.id==='sticker'?220:140))runLiftJob();if(stopRuns.length&&down)try{refeedRuns()}catch(_){}if(!down&&drips.length)for(const d of drips)if(d.t0===Infinity){d.t0=performance.now()+1000+(d.hs?d.hs.dl:0);d.hs=null}/* (safety: a held run is always let go once the pen is up) */if(down){upT=now;fastDry=false}else if(!upT)upT=now;const fd=fastDry?(window.HSPhysicsV9?4:12):1,dryDone=(!down&&!drips.length)?2.6:1,dk=(1+(DRYK-1)*clamp((now-upT-500)/500))*fd,ddt=dt*dk*dryDone;if(!down&&wgOn2)glossFade(dk*DRYALL*dryDone);let anyW=false;for(const k in WET)if(WET[k].active&&k!=='etch'){if((dryDone>1||fastDry)&&WET[k].until>now)WET[k].until-=dt*(fastDry?(window.HSPhysicsV9?3000:9000):1650);anyW=true}if(fastDry&&!down){const adv=dt*10000;for(const L of bleedL)L.t0-=L.slowFD?dt*1500/* a colour change still fades, just quicker */:adv;for(const c of chromes)c.t0-=adv;for(const p of shifts)p.t0-=adv;for(const p of etches)p.t0-=adv;if(etS)etS.e=(etS.e||0)+dt*5;for(const p of spreads)p.t0-=adv;for(const b of blooms)b.t0-=adv}if(!down&&(wgOn2||anyW)&&lightOn&&now-lAt>(LOWGPU?65:42))dirty=true;/* smoothly melt the wet sheen while drying */if(!down&&!drips.length&&now-lastSnapAt>1400&&(etches.length||shifts.length||spreads.length||chromes.length||bleedL.length)){lastSnapAt=now;prepSnap()}if(!down||((++bgTick&1)===0)){if(fastDry&&!down){if(!window.HSPhysicsV9)for(let _k=0;_k<4;_k++)flowStep(Math.min(dt,.035))}else if(!alleyLivePriority())flowStep(down?dt*2:dt);if(!alleyLivePriority()){runSpreads(now);runShifts(now);runEtches(now)}}stepTilt(now);
>>>>>>> Stashed changes
 for(const p of PENS)if(p.shake&&p.mix>.25){const heavy=['alcpaint','oil','water'].includes(p.ink)||!!p.gloss;/* pigment settles out over many minutes, not seconds: a shaken pen stays usable for a good while, and writing keeps it stirred */const rate=heavy?1/1500:1/2600;p.mix=Math.max(.25,p.mix-dt*(down&&p===pen?rate*.05:rate))};mixT+=dt;if(mixT>.25){mixT=0;showMix()}
 /* a chisel dye squeezer (Duzee, Remar) keeps a dense line: letting the squeeze level sink starved it to a pale grey after the first stroke */if(pen&&pen.squeeze&&pen.tip==='chisel'&&(pen.sat??0)<.9)pen.sat=.9;
 /* the rag is applied once per frame, just before the picture is composed (not inside the touch handler), and no more often than it can keep up with: it was a heavy job run mid-touch every 24 ms, which starved the touch input and made the wipe stutter */if(buffQ&&down&&tool==='buff'){const gap=Math.max(16,Math.min(80,_bfCost*1.15));if(now-(toolMove._bt||0)>=gap){const q=buffQ;buffQ=null;toolMove._bt=now;const _t0=performance.now();buffAt(q.a,q.b);_bfCost=_bfCost*.6+(performance.now()-_t0)*.4}}
 if(down&&tool==='buff'&&last){const idleMs=now-(pad.lt||now);pad.holdT=(pad.holdT||0)+dt;if(idleMs>140){pad.holdSq=clamp((pad.holdSq||0)+dt*1.35,0,1);pad.sqAcc=(pad.sqAcc||0)+dt;if(pad.sqAcc>.19){pad.sqAcc=0;buffAt(last,{x:last.x+(Math.random()-.5)*1.5,y:last.y+(Math.random()-.5)*1.5})}}else{pad.holdSq=Math.max(0,(pad.holdSq||0)-dt*.9);pad.sqAcc=0}}
 if(waterOn)v125WaterDebt+=Math.min(.20,Math.max(0,dt));else v125WaterDebt=0;if(waterOn&&(v125WaterDebt>=(down?.085:.042)||fastDry)){/* V112: the low-resolution water grid represents temporary cleaning solvent only. Render it independently of deposited pigment. */
  let any=false;const drying=fastDry||now<dryHold,elapsed=Math.max(0,Math.min(v125WaterDebt,drying?.065:.20)),k=elapsed*(drying?20:1)*(bands[0]&&bands[0].s.absorb>.3?.06:.04);
  const im=(water._im&&water._im.width===GW&&water._im.height===GH_)?water._im:(water._im=wctx.createImageData(GW,GH_)),data=im.data;
  const m=cur&&cur.mean,light=!m||(m[0]+m[1]+m[2])/3>=135,red=light?42:224,green=light?47:231,blue=light?52:236,peak=light?64:46;
  for(let i=0,j=0;i<water.length;i++,j+=4){const w=water[i]=Math.max(0,water[i]-k);if(w>0)any=true;data[j]=red;data[j+1]=green;data[j+2]=blue;data[j+3]=Math.round(peak*Math.pow(Math.min(1,w),.82));}
  v125WaterDebt=0;waterOn=any;wctx.putImageData(im,0,0);dirty=true;
 }
 if(mist.length){for(let i=mist.length-1;i>=0;i--)if(now-mist[i].t0>420)mist.splice(i,1);dirty=true}
 if(down&&stroke&&now-lastMove<=220&&stroke.pool)stroke.pool=0;/* moving again drags the pooled paint into the stroke */ if(down&&stroke&&now-lastMove>220&&last&&upright&&tool==='draw'&&flowable()&&!stroke.ink.solid&&!pen.dauber&&stroke.s.absorb<.6){const _rh=rhFor(pen.ink),_st=rheoAt(_rh,0,stroke.s.wet);stroke.pool=(stroke.pool||0)+nibFlow(_rh,_st)*dt;const _g=beadGeo(_rh,stroke.pool,R()/MM*.5,stroke.s);if(stroke.pool>=.1*VK&&_rh.rho*9.81*gEffOf(gDir().m)*stroke.pool*1e-9>_rh.gam*(R()/MM*1e-3)*(1+Math.cos(_g.th))/* the nib still holds it through the liquid bridge: it only drops once its weight beats that too */&&slideSpeed(_rh,_st,stroke.pool,_g,gEffOf(gDir().m),stroke.s)>0){drip(last.x,last.y+R()*.5,stroke.pool/VK,{ty:pen.ink,col:curCol(),r:.6,src:1,w:R()});stroke.pool=0}}/* the pooled bead under a still nib */
 if(down&&stroke&&now-lastMove>220&&last){stroke.dwell+=dt;if(tool==='draw'&&!stroke.ink.solid&&!stroke.ink.etch&&!stroke.ink.fluid&&now-(stroke.wbT||0)>90){stroke.wbT=now;if(!demo&&DYEINK[pen.ink]&&!pen.multi&&!pen.metal&&!stroke.s.wet&&flowNow(null)>.35)v132Pool(last.x,last.y,.8);wetBleed(last.x,last.y,stroke.dwell)}if(tool==='draw'&&stroke.dwell<3){const f0=flowNow(null);if(f0>.3)flowDeposit(last.x,last.y,0,f0*1.15*(pen.metal?.1:pen.squeeze?.45:1)/* a squeezer held still pools less: no giant end blobs */,surfAt(last.x,last.y),stroke.dwell)}/* BLOB WHEN YOU PAUSE: hold the nib still and ink keeps wicking out of it — the dot grows (fast at first, then slower, like
   a capillary spread ~ sqrt(time)), sags downward on an upright wall, and once it's heavy enough it lets go as a run */
if(tool==='draw'&&pen.brand!=='REF'&&!pen.squeeze&&!stroke.ink.solid&&!pen.dauber&&stroke.dwell>.25&&stroke.dwell<4.5){const f=flowNow(null);if(f>.35){const ty=pen.ink,cap=(stroke.ink.fluid?.08:pen.metal?.3:{alcohol:.95,stain:.95,bleed:.95,flow:.9,future:.85,water:.75,alcpaint:.6,oil:.38,chrome:.45,etch:.7}[ty]??.6)*Math.min(1.3,f)*(1-stroke.s.absorb*.6),g=cap*Math.sqrt(Math.min(1,(stroke.dwell-.25)/2.6)),sg=upright?R()*g*.22:0;
  tipScale=1+Math.min(g,.15);stamp(last.x,last.y,0,null);tipScale=1;if(g>.06){if(!stroke.bseed||Math.hypot(last.x-stroke.bx,last.y-stroke.by)>2){stroke.bseed=(Math.random()*1e6)|0;stroke.bx=last.x;stroke.by=last.y}const X=stk.x;X.save();X.fillStyle=inkPat(stroke.s,curCol(),0);X.beginPath();if(pen.tip==='chisel'){/* a held chisel pools along its own edge: the dab swells mostly across the thin side and sags a little, it never turns into a round ball the width of the whole nib */const {w,t}=chiselWT(curScale),ww=w*(1+g*.18),tt=t*(1+g*1.1),an=angle*Math.PI/180;X.translate(last.x,last.y+sg*.5);X.rotate(an);if(X.roundRect)X.roundRect(-ww/2,-tt/2,ww,tt,Math.min(tt,ww)*.48);else X.rect(-ww/2,-tt/2,ww,tt)}else puddlePath(X,last.x,last.y+sg*.5,R()*(1+g),upright?g*.55:0,stroke.bseed,.06+g*.05,0);X.fill();X.restore()}
  }}if(pen.valve){stroke.priming=1;stroke.primeAcc=(stroke.primeAcc||0)+dt;if(stroke.primeAcc>(stroke.pumped?.28:.3)){stroke.primeAcc=0;stroke.pumped=1;pump(last)}dirty=true}const s=surfAt(last.x,last.y),ink=stroke.ink,b=ink.bleed*s.absorb;
  if(b>.03&&stroke.dwell<4){bleedAt(last.x,last.y,R()*(1+b*(1.1+stroke.dwell*1.4)),b*.035,s.gx);dirty=true}
  if(ink.future)poolAt(last.x,last.y,R()*1.25,0);if(pen.squeeze&&!pen.dauber&&!stroke.bu&&stroke.dwell>.8&&Math.random()<dt*(.03+clamp(1-pen.life)*.12)){stroke.bu=1;burp(last.x,last.y,s)}if(pen.squeeze&&!demo&&pen.life>0&&stroke.dwell>.12&&!spen866()){const lScale=.25+.75*Math.pow(clamp(pen.life),.7);pen.sat=Math.min(satCap(),(pen.sat??0)+dt*((.2+.16*clamp(pressNow/.45))+Math.max(0,pressNow-.30)*1.15)*lScale);const nowF=performance.now();if(!pen._sfT||nowF-pen._sfT>60){pen._sfT=nowF;showFlow()}}if(pen.squeeze&&stroke.dwell>.6&&stroke.dwell<2.5){blob(last.x,last.y,R()*(pen.dauber?Math.min(.45,.25+stroke.dwell*.1):ink.fluid?Math.min(.95,.6+stroke.dwell*.25):pen.w>8?.55+stroke.dwell*.35:1+stroke.dwell*1.6),s);if(!ink.fluid&&(!FLOWDRIPS||!flowable())&&Math.random()<dt*ink.drip*(.4+Math.pow(Math.max(0,pressNow-.35)/.65,1.6)*3.4))drip(last.x+(Math.random()-.5)*R(),last.y+R()*.5,.6+stroke.dwell*.5);dirty=true}}
 if(!down)for(const k in WET){const w=WET[k];if(!w.active)continue;w.acc+=ddt*DRYALL;w.until-=(dk*DRYALL-1)*dt*1000;const kk=1-Math.exp(-w.acc/(TAUS[k]*(bands[0]&&bands[0].s.wet?2.5:1)));
  if(kk>(LOWGPU&&drips.length?.1:.035)){w.x.save();w.x.setTransform(1,0,0,1,0,0);w.x.globalCompositeOperation='destination-out';w.x.globalAlpha=kk;w.x.fillRect(0,0,w.c.width,w.c.height);w.x.restore();w.acc=0;dirty=true}
  if(now>w.until){/* the last of the wet sheen fades out over half a second rather than vanishing */w.fo=(w.fo||0)+1;w.x.save();w.x.setTransform(1,0,0,1,0,0);w.x.globalCompositeOperation='destination-out';w.x.globalAlpha=.14;w.x.fillRect(0,0,w.c.width,w.c.height);w.x.restore();dirty=true;if(w.fo>=30){w.fo=0;w.c.width=w.c.height=1;w.active=false}}else w.fo=0}
 if(fastDry&&!down)wetFastCredit504+=Math.max(0,Math.min(.2,dt))*10;
 if(wgOn){let any=false;for(let i=0;i<wg.length;i++){if(wg[i]>0){wg[i]*=Math.exp(-ddt/wt[i]);/* on the same drying clock as the ink film (filmTau), no extra speed-up */if(wg[i]<.02)wg[i]=0;else any=true}}wgOn=any}
 if(uiDirty&&now-uiT>140){uiDirty=false;uiT=now;showFlow()}if(down&&stroke&&fricS)friction(true,fricV,fricS);
 /* CURING STAGE: a letter's finishing looks (darker edges, sag, shadow, glow) don't come in while you're still tagging or its runs
    are still going: the paint stays plain and wet, and once you've stopped (1.2 s after the last letter) and the runs have settled
    they cure in over their usual time. Up to 20 s after the last letter at most, and straight away with the Dry button. Nothing
    waiting is drawn, so the phone isn't drawing them while you write. */
 if(bleedL.length&&bleedL.some(L=>L.dampWash211?now-L.lastT>=80:L.wet624?now-L.lastT>=(down?260:110):!L.live&&now>L.t0&&now<L.t0+L.dur+80))dirty=true;
 if(bleedL.length&&!fastDry){const runsOn=drips.some(d=>!d.soft&&!d.wash&&!d.et&&!d.led&&!d.dead),since=now-lastUpT;if(down||since<1200||(runsOn&&since<7000)/* the ring shows soon even while runs are still falling */)for(const L of bleedL)if(!L.live&&!L.slowFD/* a colour change keeps developing while you write: holding it reset it and made it jump */&&L.t0<now+60)L.t0=now+60}
 if(fastDry&&!down&&bleedL.length)for(const L of bleedL)if(!L.live&&!L.slowFD)L.t0-=Math.min(.1,dt)*1000*11/* quick dry is a time-lapse: the drying ring forms at the same 12x speed */;
 for(let i=bleedL.length-1;i>=0;i--){const L=bleedL[i];if(now-L.t0>=L.dur&&!(L.top&&(now-L.t0<9000||bleedL.some(q=>!q.top&&q.t0<=L.t0)))){if(L.dampWash211)L.upd(now);const g=baked.x;g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=L.a;if(L.comp)g.globalCompositeOperation=L.comp;g.drawImage(L.c,L.x,L.y);g.restore();bleedL.splice(i,1);freeC(L.c);if(L.free)L.free()}dirty=true}
 /* (a top layer waits only for OLDER layers under it: waiting for every layer meant that while you kept tagging they never settled,
    and dozens piled up, each redrawn every frame) — and a hard limit: past 14 layers being drawn, or about 6 screens of them in memory, the oldest settle
    into the wall early, at their finished strength */
 {let activeN=0,px=0;for(const L of bleedL){if(L.wet624)continue;if(L.live||L.t0<=now)activeN++;px+=L.c.width*L.c.height}const act=()=>activeN;const lim=6*baked.c.width*baked.c.height;if(act()>14||px>lim)
  for(let i=0;i<bleedL.length&&(act()>14||px>lim);){const L=bleedL[i];if(L.live||(L.top&&bleedL.some(q=>!q.top&&q.t0<=L.t0&&q!==L))){i++;continue}
   const g=baked.x;g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=L.a;if(L.comp)g.globalCompositeOperation=L.comp/* (a soft-light texture layer baked as plain paint turned cured dye milky grey) */;g.drawImage(L.c,L.x,L.y);g.restore();px-=L.c.width*L.c.height;if(L.live||L.t0<=now)activeN--;bleedL.splice(i,1);freeC(L.c);if(L.free)L.free();dirty=true}}
 if(pickQ.length&&!stroke&&!down&&!bleedL.some(L=>!L.top&&!L.slow))layPick();runAcc+=dt;
 if(fastDry&&!down){
  runAcc=0;advanceFastRuns209(dt);runBlooms(now);runBleed(now);
 }else if(!down||(cur.id==="night"&&drips.length)||((down&&stroke&&tool==="draw"&&!playOn?liveDue649(now):(bgTick&1)===0)&&(!alleyLivePriority()||drips.some(d=>d._run&&!d.dead)))){
  if(QA.lvl>=2&&!down&&!padRun621()/* a tablet's steps are as long as they can be already: skipping frames saves it nothing */&&!liveRunCadence228(now)){if((QA.ft=(QA.ft||0)+1)&1)stepRuns()}else stepRuns();runBlooms(now);runBleed(now)
 }
 if(fastDry&&!down){
 const busy=drips.length||falls.length||spills.length||ledFeed.length||flowOn||wgOn||wgOn2||anyW||
  bleedL.length||chromes.length||shifts.length||etches.length||etS||spreads.length||blooms.length||
  wetQ.length||waterOn||bleedQ.length||liftQ.length||lookQ.length||pickQ.length;
 if(!fastDryRunWork209()&&(!busy||now>=dryDeadline208))finishFastDry209(now);
}
 for(const p of PENS){if(p.drain&&!(down&&p===pen))p.drain=Math.max(0,p.drain-dt*900)}/* no cap button: the pen in your hand has its cap off (its tip dries if you leave it sitting), every other pen is capped */for(const p of PENS)if(p===pen&&!down){p.idle=(p.idle||0)+dt;if(p.idle>8){const heavyP=['alcpaint','oil','water','fluid'].includes(p.ink)||!!p.gloss;p.tipDry=Math.min(1,p.tipDry+dt*(p.humect?.35:1)*(heavyP?1.4:1)/(p.metal?450:p.squeeze?65:55))}}if(FLK.length&&(Math.abs(tilt.x-flkTx)>.004||Math.abs(tilt.y-flkTy)>.004))dirty=true;for(let i=chromes.length-1;i>=0;i--){if(now-chromes[i].t0>=chromes[i].dur){finChrome(chromes[i]);chromes.splice(i,1)}dirty=true}if(dirty&&!wallRests646(now)){composeLive649(now);dirty=false}}
/* ROTATION CHECK: Android can quietly drop a canvas's drawing surface under memory pressure (no error is raised — the wall
   just stops updating while the buttons carry on). Watch for that, recover it, and after a rotation show a small readout
   of what the wall sees for the next couple of touches so a stuck state can be diagnosed from a screenshot. */
let ctxLost=0,dgN=0,dgT=0;
try{cv.addEventListener('contextlost',()=>{ctxLost++});cv.addEventListener('contextrestored',()=>{dirty=true;try{toast('Your phone ran low on memory, so the wall was redrawn')}catch(_){}})}catch(_){}
function lostList(){const L=[];try{for(const [n,o] of [['cv',{x:dctx}],['baked',baked],['idm',idm],['bg',bg],['stk',stk]])if(o.x&&o.x.isContextLost&&o.x.isContextLost())L.push(n)}catch(_){}return L}
function dgArm(){dgN=2;dgT=performance.now();setTimeout(()=>{const L=lostList();if(L.length){try{toast('Display layers lost after rotating: '+L.join(', '))}catch(_){}}},900)}
addEventListener('orientationchange',dgArm);try{screen.orientation&&screen.orientation.addEventListener('change',dgArm)}catch(_){}
/* the animation loop must never die: one bad frame (e.g. a drip caught mid-rotation) used to stop everything — drips froze and the wall
   stopped taking ink while the buttons still worked. Now a failing frame is skipped, and if it keeps failing the stuck drips are cleared */
/* FRAME TIME readout (More > Physics): how long each frame takes to work out, how often frames come, the worst one, and how much
   canvas memory the wall is holding — so slow spots on a real phone can be measured, not guessed */
/* SAFETY NET: watches how long frames really take. If they run long it quietly eases off the extras — the shine refreshes
   less often, then the wet-ink/run steps run every other frame with a double step (same physics, half the work), then the
   shine pauses while runs move — and brings each back once frames are smooth again. Nothing the ink does changes. */
const QA={ema:16.7,lvl:0,last:0,chk:0,good:0,period:16.7,work:0};
function qaTick(now){if(window.HSPhysicsV28){
 const d=QA.last?now-QA.last:0;QA.last=now;
 // Ignore idle/hidden gaps rather than interpreting the 5 Hz idle timer as GPU overload.
 if(document.hidden||rlSleeping||d>180||d<=0){QA.ema=QA.period;QA.chk=now;QA.good=0;return}
 if(d>=4&&d<25&&d<QA.period*.88)QA.period+=(d-QA.period)*.2;
 // Slowly follow a changed display cadence when the renderer has ample headroom.
 if(d>=4&&d<36&&QA.work<d*.35&&d>QA.period*1.15)QA.period+=(d-QA.period)*.025;
 QA.ema+=(d-QA.ema)*.1;
 if(now-QA.chk<500)return;QA.chk=now;
 const budget=Math.max(7.5,QA.period),busy=QA.work>budget*.82||QA.ema>budget*1.35;
 if(busy&&QA.lvl<3){QA.lvl++;QA.good=0}else if(!busy&&QA.work<budget*.65&&QA.ema<budget*1.18){if(++QA.good>=4&&QA.lvl>0){QA.lvl--;QA.good=0}}else QA.good=0;
 return}if(QA.last){const d=Math.min(250,now-QA.last);QA.ema+=(d-QA.ema)*.08}QA.last=now;if(document.hidden)return;if(now-QA.chk<500)return;QA.chk=now;
 if(QA.ema>21&&QA.lvl<3){QA.lvl++;QA.good=0}else if(QA.ema<17.5){if(++QA.good>=4&&QA.lvl>0){QA.lvl--;QA.good=0}}else QA.good=0}
/* RUN CLOCK: runs used to get at most 0.05 s of movement per update, however long the frame really took, and while the pen is
   down they're only updated every other frame. So any slow patch (starting or lifting a letter, a busy wall) cost them real
   time and they visibly stalled. They now catch up on all the time that passed, in steps of 0.05 s at most (what keeps them
   stable), up to 0.15 s per update (a long hitch is only partly made up rather than jumping). */
// Keep the regular fluid solver. Small steps preserve contact with thin hardware
// and grout; the per-frame work cap yields to the UI, never truncates the run.
// A tablet wall holds several times the runs of a phone, so each step costs more.
// Rather than doing fewer steps there (and barely speeding up at all), take longer
// ones, up to the same 0.05 s the ordinary run clock already uses.
const FAST_DRY_RATE230=8,FAST_DRY_PAD621=30;let dryStepMs230=1.5;
function fastDryPlan230(dt,ms,big){
 const goal=Math.min(big?.9:.32,Math.max(0,dt)*(big?FAST_DRY_PAD621:FAST_DRY_RATE230)),most=Math.max(1,Math.ceil(goal/.016)),least=Math.max(1,Math.ceil(goal/.05));
 const steps=Math.max(least,Math.min(most,Math.floor((big?20:11)/Math.max(.2,ms))));
 return {steps,step:goal/steps}
}
function advanceFastRuns209(dt){
 if(!(dt>0)||!fastDryRunWork209())return;
 const {steps,step}=fastDryPlan230(dt,dryStepMs230,padRun621()),extra=step*1000*.875,beg=performance.now();let done=0;
 window.__hs9Extra=extra;
 try{
  for(let i=0;i<steps;i++){
   const now=performance.now(),advance=t=>Number.isFinite(t)&&t>now?Math.max(now,t-extra):t;
   for(const d of drips){d.t0=advance(d.t0);d.stl=advance(d.stl);d.pz=advance(d.pz);d.stlN=advance(d.stlN)}
   for(const f of ledFeed)f.next=advance(f.next);
   flowStep(step);runDrips(step);wetStep();done++;
   if(performance.now()-beg>34||!fastDryRunWork209())break;
  }
 }finally{window.__hs9Extra=0;if(done)dryStepMs230+=((performance.now()-beg)/done-dryStepMs230)*.35}
}
/* EVERY RUN AT ITS OWN SPEED (709, the owner: "the drips are different compared to chrome"). An iPad that could not keep up moved all its runs a little at a time and threw the rest of
   the time away: they crept, and they dried short, so the same tag dripped differently from one day to the next. What one run costs on this iPad is measured now, and only as many move
   at once as it can move at full speed. The others start as those finish. */
let padRunMs709=.1,padSteps709=1;
function padBudget709(){return Math.max(12,Math.min(48,Math.floor((down?10:20)/(padRunMs709*padSteps709))))}
let runAcc=0;function stepRuns(){let t=Math.min(runAcc,.15);runAcc=0;const big=padRun621(),b=performance.now();if(big){t*=PADSPEED621;padSteps709+=(Math.max(1,t/.05)-padSteps709)*.1}while(t>1e-4){const h=Math.min(t,.05),n709=big?drips.reduce((n,d)=>n+(d._run&&!d.dead?1:0),0):0,m709=n709>2?performance.now():0;runDrips(h);if(m709)padRunMs709+=(Math.min(4,(performance.now()-m709)/n709)-padRunMs709)*.12;wetStep();t-=h;if(big&&performance.now()-b>(down?12:22)){runAcc=Math.min(.12,t/PADSPEED621);break}/* the Pencil comes first, and the runs catch up on the next step instead of losing the time and creeping (651) */}}
/* With the pens open on an iPad the wall behind stands still (651). Any redraw of it made Safari paint the whole shelf on top again, a third of a second a time even with nobody
   touching it, so every tap waited. Runs stop where they are and carry on when the pens are closed: the clock is moved along, so nothing jumps. */
function restsBehind651(now){if(down||playOn||playTail||!WIDE.matches||!document.getElementById('penSheet').classList.contains('open'))return false;prev=now;return true}
let frErr=0,frSaid=0;function frame(now){if(restsBehind651(now)){rlSchedule(now);return}const _qaStart=window.HSPhysicsV28?performance.now():0;try{qaTick(now)}catch(_){}try{frameBody(now);frErr=0}catch(e){frErr++;try{prev=now;console.error('FRAME',e&&e.stack)}catch(_){}
 if(frErr===4){try{drips.length=0;falls.length=0;bleedL.length=0;resetPointerState()}catch(_){}dirty=true}
 if(frErr>12){frErr=0;/* still failing after clearing the runs: rebuild the wall layers at the current size (what's drawn is kept where possible) */try{const w0=W;W=0;H=0;W=w0;H=1;doLayout()}catch(_){}dirty=true}
 if(!frSaid++)try{toast('Recovered from a glitch: '+(e&&e.message||e))}catch(_){}}if(window.HSPhysicsV28)QA.work+=(performance.now()-_qaStart-QA.work)*.1;rlSchedule(now)}
/* IDLE THROTTLE: when nothing on the wall is moving, drying or animating, the loop drops from every screen refresh to
   5 frames a second (sim time still uses real elapsed time, so slow things like a pen tip drying out keep their pace).
   Any touch, key, tap or a real tilt brings it straight back to full rate. */
/* same test stepTilt() uses: only these layers follow the light */
const rlTiltLive=()=>metalOn||fjOn||glossOn||shiftOn||(lightOn&&(satOn||wgOn2))||isTileSurf();
let rlStill=0,rlSleeping=false,rlTO=0,rlRaf=0;
function rlBusy(){try{
 if(down||stroke||dirty||playOn||playTail||playRecMR||fastDry||waterOn||flowOn||wgOn||wgOn2||performance.now()<dryHold||dryLit)return true;
<<<<<<< Updated upstream
 if(silverWet213.length||drips.length||falls.length||bleedL.length||chromes.length||shifts.length||etches.length||etS||spreads.length||blooms.length||wetQ.length||mist.length||lookQ.length||liftQ.length||pickQ.length||pigQ.length)return true;
=======
 if(drips.length||falls.length||bleedL.length||chromes.length||shifts.length||etches.length||spreads.length||blooms.length||wetQ.length||mist.length||lookQ.length||liftQ.length||pickQ.length||pigQ.length)return true;
>>>>>>> Stashed changes
 if(typeof shelfLive==='function'&&shelfLive())return true;for(const k in WET)if(WET[k].active)return true;
 if(rlTiltLive()&&Math.abs(tilt.tx-tilt.x)+Math.abs(tilt.ty-tilt.y)>.005)return true;
 /* unconditional, not gated by how much tilt has changed: a slow, gentle hold is a real motion too, and the
    glazed glint should track it continuously rather than only catching up in bursts when something else
    (a tap, a pen change) happens to force a frame */
 if(isTileSurf())return true;
 return false}catch(_){return true}}
function rlSchedule(now){
 rlRaf=0;
 if(rlBusy()){rlStill=now}
 rlSleeping=now-rlStill>600;
 if(rlSleeping){rlTO=setTimeout(()=>{rlTO=0;rlRaf=requestAnimationFrame(frame)},200)}
 else rlRaf=requestAnimationFrame(frame)}
function rlWake(){if(!rlSleeping)return;if(window.HSPhysicsV28){QA.last=0;QA.ema=QA.period;QA.work=0;QA.good=0;QA.chk=performance.now()}rlSleeping=false;rlStill=performance.now();if(rlTO){clearTimeout(rlTO);rlTO=0;if(!rlRaf)rlRaf=requestAnimationFrame(frame)}}
for(const ev of ['pointerdown','pointermove','keydown','input','click','wheel'])document.addEventListener(ev,rlWake,{capture:true,passive:true});
for(const ev of ['deviceorientation','devicemotion'])addEventListener(ev,()=>{if(rlSleeping&&(isTileSurf()||(rlTiltLive()&&Math.abs(tilt.tx-tilt.x)+Math.abs(tilt.ty-tilt.y)>.005)))rlWake()},{passive:true});
addEventListener('resize',rlWake);document.addEventListener('visibilitychange',()=>{if(!document.hidden)rlWake()});
/* LIGHT & REFLECTIONS (preview): the wall sits in a street. Smooth walls mirror a soft street scene — bright sky and windows,
   dark buildings — which slides as you tilt the phone. Glossy/thick paint and chrome catch the bright parts as sharp highlights.
   A broad light falls from the upper left, so the wall is never lit flat. */
let ENV=null,ENVB=null,LIT=null,litKey='';
function buildEnv(){const w=Math.ceil(W*1.5/2),h=Math.ceil(H*1.3/2),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');let sd=7;const r=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
 let g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#cfd8e2');g.addColorStop(.38,'#8e9aa6');g.addColorStop(.55,'#2a2e33');g.addColorStop(1,'#121416');x.fillStyle=g;x.fillRect(0,0,w,h);
 /* no street scene (it read as a blocky pattern on the walls): just open sky over a soft horizon, so paint and chrome still catch smooth highlights */
 /* soft bright window reflection — the big catch-light */g=x.createRadialGradient(w*.22,h*.18,0,w*.22,h*.18,w*.25);g.addColorStop(0,'rgba(255,255,255,.60)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h);
 const b=document.createElement('canvas');b.width=w;b.height=h;const bx2=b.getContext('2d');try{bx2.filter='blur(1.6px)'}catch(e){}bx2.drawImage(c,0,0);ENV=b;
 /* bright-only copy for speculars on paint */const s=document.createElement('canvas');s.width=w;s.height=h;const sx=s.getContext('2d');sx.drawImage(b,0,0);const im=sx.getImageData(0,0,w,h),d=im.data;for(let i=0;i<d.length;i+=4){const l=(d[i]+d[i+1]+d[i+2])/765,row=((i>>2)/w|0)/h,k=Math.max(0,(l-.56)/.44)*(row<.42?.12:1);d[i]=d[i+1]=d[i+2]=255;d[i+3]=255*k*k}sx.putImageData(im,0,0);ENVB=s;freeC(c)}
function buildLit(){const c=document.createElement('canvas');c.width=Math.ceil(W/2);c.height=Math.ceil(H/2);const x=c.getContext('2d'),w=c.width,h=c.height;
 let g=x.createRadialGradient(w*.15,h*.05,0,w*.15,h*.05,Math.hypot(w,h)*1.05);g.addColorStop(0,'rgba(255,250,240,.10)');g.addColorStop(.4,'rgba(255,250,240,0)');g.addColorStop(.62,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.26)');x.fillStyle=g;x.fillRect(0,0,w,h);LIT=c}

let lightOn=(()=>{try{return localStorage.getItem('rlLight')!=='0'}catch(e){return true}})();/* wet gloss lives on the strokes themselves (not on the runs), and fades as each stroke dries */
let GLW=null,wgT2=0,wgOn2=false;/* CURING: fresh ink is wet-glossy; the solvent flashes off fast for alcohol dyes (matte in seconds) but paint takes
   minutes to skin and cure, settling to its own lasting finish — satin/gloss for paint markers, matte for dye inks */
/* SHEEN = how glossy each ink stays once it has dried (the wet glare on top of this fades as it dries). Oil enamel and high-gloss
   inks dry shiny, alcohol paint dries satin, correction fluid semi-gloss, resin-carrying stains a soft sheen, plain alcohol dye
   fairly flat, and water-based acrylic matte. Soaked into a porous wall, any ink dries flatter. */
const SHEEN={oil:.68,flow:.69,alcpaint:.36,fluid:.26,stain:.16,bleed:.13,alcohol:.11,water:.08,chrome:0,etch:0,solid:.12},CURE={oil:1.3,alcpaint:1,water:1,fluid:1.2,flow:.9,solid:1};let SAT=null,satOn=false;
function satC(){const BW=baked.c.width,BH=baked.c.height;if(!SAT||SAT.width!==BW||SAT.height!==BH){SAT=document.createElement('canvas');SAT.width=BW;SAT.height=BH;SAT.getContext('2d').setTransform(dpr,0,0,dpr,0,0);satOn=false}return SAT}
let sheenOf646=null;/* whose levelled shape is on the scratch sheet */
function stampFlowSheen(ctx,kBase,pts,rad){/* Build high-contrast, stroke-directional specular texture unique to each stroke */ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation='source-over';const bb=sBox();ctx.clearRect(bb[0],bb[1],bb[2],bb[3]);ctx.globalCompositeOperation='source-over';/* the shine follows the letter's SHAPE, not the lumps where the nib's dabs overlap: the stroke's coverage is levelled out first
   (stacked on itself, so a 50% patch reads ~94% and a 90% one ~100%) — otherwise every lump catches its own glint and the
   whole letter sparkles like bubble wrap */const _fl=glScr(2,stk.c.width,stk.c.height),_fx=_fl.getContext('2d');/* only the line's own box, and once for both kinds of shine */const cut=(x,c)=>x.drawImage(c,bb[0],bb[1],bb[2],bb[3],bb[0],bb[1],bb[2],bb[3]);if(sheenOf646!==stroke){sheenOf646=stroke;_fx.setTransform(1,0,0,1,0,0);_fx.globalAlpha=1;_fx.globalCompositeOperation='source-over';_fx.clearRect(bb[0],bb[1],bb[2],bb[3]);cut(_fx,stk.c);for(let q=0;q<(window.HSPhysicsV18?1:3);q++)cut(_fx,_fl)}ctx.globalAlpha=Math.min(1,kBase*1.15);cut(ctx,_fl);if(pts&&pts.length>=4&&!((pen.squeeze&&pen.tip==='round'&&!pen.metal)||pen.tip==='roller'||feltMk(pen))){const P=dpr,sd=Math.random()*99;ctx.setTransform(P,0,0,P,0,0);ctx.lineCap='round';ctx.lineJoin='round';/* carve subtle organic nib-flow grooves out of the sheen so glare breaks up along the letter direction */ctx.globalCompositeOperation='destination-out';ctx.strokeStyle='#000';const nCut=2+((Math.random()*3)|0);for(let r=0;r<nCut;r++){const lat=(Math.random()-.5)*rad*1.15,wCut=Math.max(.6,rad*(.09+Math.random()*.16));ctx.lineWidth=wCut;ctx.globalAlpha=.1+Math.random()*.12;/* faint flow lines only: strong cuts read as a rope pattern */ctx.beginPath();for(let i=2;i<pts.length;i+=2){const ax=pts[i-2],ay=pts[i-1],bx=pts[i],by=pts[i+1],dx=bx-ax,dy=by-ay,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;const jit=Math.sin(i*.05+sd+r*2.3)*rad*.08,ox=nx*(lat+jit),oy=ny*(lat+jit);if(i===2)ctx.moveTo(ax+ox,ay+oy);ctx.lineTo(bx+ox,by+oy)}ctx.stroke()}/* boost bright flow-following specular ribs inside the stroke */ctx.globalCompositeOperation='source-over';ctx.strokeStyle='#fff';const nRib=feltMk(pen)?0:1+((Math.random()*2)|0);for(let r=0;r<nRib;r++){const lat=(Math.random()-.5)*rad*1.05,wRib=Math.max(.8,rad*(.14+Math.random()*.22));ctx.lineWidth=wRib;ctx.globalAlpha=Math.min(1,kBase*(.14+Math.random()*.1));/* a few soft streaks along the nib's path, in broken runs like a real marker's shine (they used to wiggle, and every wiggle caught its own glint) */let on=Math.random()<.6,run=0,len=(on?30:20)+Math.random()*60;ctx.beginPath();for(let i=2;i<pts.length;i+=2){const ax=pts[i-2],ay=pts[i-1],bx=pts[i],by=pts[i+1],dx=bx-ax,dy=by-ay,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;const jit=Math.cos(i*.045+sd+r*1.9)*rad*.07,ox=nx*(lat+jit),oy=ny*(lat+jit);run+=l;if(run>len){run=0;on=!on;len=(on?30:20)+Math.random()*60;if(on)ctx.moveTo(ax+ox,ay+oy)}if(on){if(i===2)ctx.moveTo(ax+ox,ay+oy);ctx.lineTo(bx+ox,by+oy)}}ctx.stroke()}}ctx.restore()}
/* scratch canvases for the stroke-end sheen, kept between strokes instead of allocating two full-screen canvases every lift */
const _glScr=[null,null,null];function glScr(k,w,h){let c=_glScr[k];if(!c){c=_glScr[k]=document.createElement('canvas')}if(c.width!==w||c.height!==h){c.width=w;c.height=h}return c}
// Reuse stroke scratch briefly instead of reallocating its backing stores after every lift.
let glScratchTimer=0;
function freeGlossScratch(){glScratchTimer=0;for(const c of _glScr)if(c)freeC(c)}
function releaseGlossScratch(){
 clearTimeout(glScratchTimer);glScratchTimer=0;
 const pixels=_glScr.reduce((n,c)=>n+(c?.width||0)*(c?.height||0),0);
 if(!pixels)return;
 if(document.hidden||pixels>6_000_000){freeGlossScratch();return}
 glScratchTimer=setTimeout(()=>{if(down)releaseGlossScratch();else freeGlossScratch()},700);
}
function clearGlossScratch(){clearTimeout(glScratchTimer);freeGlossScratch()}
addEventListener('pagehide',clearGlossScratch);
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearGlossScratch()});
/* V18: optical response only; independent of fluid movement and cure time. */
function wetShineK(ty){return ({oil:.94,alcpaint:.86,fluid:.78,water:.54,solid:.56,alcohol:.47,stain:.57,bleed:.52,flow:.89,future:.7,chrome:0,etch:0})[ty]??.65}
<<<<<<< Updated upstream
function glossAdd(){sheenOf646=null;if(INK[pen.ink]&&INK[pen.ink].etch)return;if(waxStick637()&&!demo){/* a dry stick has no wet shine; it only covers the shine of a line under it */for(const c of [satOn&&SAT,wgOn2&&GLW]){if(!c)continue;const x=c.getContext('2d');x.save();x.setTransform(1,0,0,1,0,0);sClip(x);x.globalCompositeOperation='destination-out';x.drawImage(stk.c,0,0);x.restore()}return}const pts=stroke&&stroke.pts,rad=R(),kSheen=(SHEEN[pen.ink]||0)*(((pen.squeeze&&pen.tip==='round'&&!pen.metal)||pen.tip==='roller')?0:1)*(pen.gloss?1.25:1)*(pen.sheen!=null?pen.sheen:1)*(1-.85*clamp((stroke&&stroke.s&&stroke.s.absorb)||0));if(kSheen>0&&!demo){const c=satC().getContext('2d'),tmpS=glScr(0,stk.c.width,stk.c.height);const tx=tmpS.getContext('2d');tx.save();tx.setTransform(1,0,0,1,0,0);sClip(tx);stampFlowSheen(tx,Math.min(1,kSheen*(INK[pen.ink].gloss?1:.9)),pts,rad);tx.setTransform(1,0,0,1,0,0);tx.globalCompositeOperation='destination-in';tx.drawImage(stk.c,0,0);microGloss230(tx,stroke.s);tx.restore();c.save();c.setTransform(1,0,0,1,0,0);sClip(c);c.globalCompositeOperation='destination-out';c.drawImage(stk.c,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=1;c.drawImage(tmpS,0,0);c.restore();satOn=true}if(!lightOn)return;const BW=baked.c.width,BH=baked.c.height;if(!GLW||GLW.width!==BW||GLW.height!==BH){GLW=document.createElement('canvas');GLW.width=BW;GLW.height=BH}const g=GLW.getContext('2d'),tmpG=glScr(1,BW,BH);const gx=tmpG.getContext('2d');gx.save();gx.setTransform(1,0,0,1,0,0);sClip(gx);stampFlowSheen(gx,window.HSPhysicsV18?v130Shine(pen.ink,stroke.s)*(1-.45*clamp((stroke&&stroke.s&&stroke.s.absorb)||0))*(((pen.squeeze&&pen.tip==='round'&&!pen.metal)||pen.tip==='roller')?.88:1):(((pen.squeeze&&pen.tip==='round'&&!pen.metal)||pen.tip==='roller')?0:1),pts,rad*1);gx.setTransform(1,0,0,1,0,0);if(stroke&&paintBody624(stroke.ink,stroke.s)){/* the stretched reflection takes over from these round blobs */gx.globalCompositeOperation='destination-out';gx.globalAlpha=.72;gx.drawImage(stk.c,0,0);gx.globalAlpha=1}gx.globalCompositeOperation='destination-in';gx.drawImage(stk.c,0,0);microGloss230(gx,stroke.s);gx.restore();g.save();g.setTransform(1,0,0,1,0,0);sClip(g);g.globalCompositeOperation='destination-out';g.globalAlpha=1;g.drawImage(stk.c,0,0);g.globalCompositeOperation='source-over';g.drawImage(tmpG,0,0);g.restore();wgT2=performance.now();GLW.age=0;GLW.fade=1;GLW.tau=v130GlossTime(pen.ink,stroke.s,stroke)*dryMul()/* the wet shine fades on the brew's own drying clock */;wgOn2=true;lForce=true;slForce=true}
function v130Shine(k,s){
 const spec=wetShineK(k);
 return Math.min(1.12,spec*v130Finish(s||{}).gloss*1.16)
=======
function glossAdd(){if(INK[pen.ink]&&INK[pen.ink].etch)return;const pts=stroke&&stroke.pts,rad=R(),kSheen=(SHEEN[pen.ink]||0)*(((pen.squeeze&&pen.tip==='round'&&!pen.metal)||pen.tip==='roller')?0:1)*(pen.gloss?1.25:1)*(pen.sheen!=null?pen.sheen:1)*(1-.85*clamp((stroke&&stroke.s&&stroke.s.absorb)||0));if(kSheen>0&&!demo){const c=satC().getContext('2d'),tmpS=glScr(0,stk.c.width,stk.c.height);const tx=tmpS.getContext('2d');tx.save();tx.setTransform(1,0,0,1,0,0);sClip(tx);stampFlowSheen(tx,Math.min(1,kSheen*(INK[pen.ink].gloss?1:.9)),pts,rad);tx.setTransform(1,0,0,1,0,0);tx.globalCompositeOperation='destination-in';tx.drawImage(stk.c,0,0);tx.restore();c.save();c.setTransform(1,0,0,1,0,0);sClip(c);c.globalCompositeOperation='destination-out';c.drawImage(stk.c,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=1;c.drawImage(tmpS,0,0);c.restore();satOn=true}if(!lightOn)return;const BW=baked.c.width,BH=baked.c.height;if(!GLW||GLW.width!==BW||GLW.height!==BH){GLW=document.createElement('canvas');GLW.width=BW;GLW.height=BH}const g=GLW.getContext('2d'),tmpG=glScr(1,BW,BH);const gx=tmpG.getContext('2d');gx.save();gx.setTransform(1,0,0,1,0,0);sClip(gx);stampFlowSheen(gx,window.HSPhysicsV18?v130Shine(pen.ink,stroke.s)*(1-.45*clamp((stroke&&stroke.s&&stroke.s.absorb)||0))*(((pen.squeeze&&pen.tip==='round'&&!pen.metal)||pen.tip==='roller')?.88:1):(((pen.squeeze&&pen.tip==='round'&&!pen.metal)||pen.tip==='roller')?0:1),pts,rad);gx.setTransform(1,0,0,1,0,0);gx.globalCompositeOperation='destination-in';gx.drawImage(stk.c,0,0);gx.restore();g.save();g.setTransform(1,0,0,1,0,0);sClip(g);g.globalCompositeOperation='destination-out';g.globalAlpha=1;g.drawImage(stk.c,0,0);g.globalCompositeOperation='source-over';g.drawImage(tmpG,0,0);g.restore();wgT2=performance.now();GLW.age=0;GLW.fade=1;GLW.tau=v130GlossTime(pen.ink,stroke.s,stroke)*dryMul()/* the wet shine fades on the brew's own drying clock */;wgOn2=true;lForce=true;slForce=true}
function v130Shine(k,s){
 const spec=wetShineK(k);
 return Math.min(1,spec*v130Finish(s||{}).gloss)
>>>>>>> Stashed changes
}
function v130GlossTime(k,s,st){
 const mass=clamp(((st.lv||0)-.84)/.66)*.65+.35*clamp((st.dwell||0)/.35);
 return (.9+(TAUS[k]||1.5)*.7)*(CURE[k]||1)*(1+.24*mass)*(1-.32*clamp(s.absorb||0))
}
<<<<<<< Updated upstream
function wetEnv(w,now){if(!w||!w.active)return 0;const dur=Math.max(400,(w.until||now)-(w.t0||now-1000)),rem=clamp(((w.until||now)-now)/dur,0,1);return sm(clamp(rem/.62))*(.66+.34*sm(rem))}
=======
function wetEnv(w,now){if(!w||!w.active)return 0;const dur=Math.max(400,(w.until||now)-(w.t0||now-1000)),rem=clamp(((w.until||now)-now)/dur,0,1);return rem>=.45?1:sm(rem/.45)}
>>>>>>> Stashed changes
function glossFade(rate){if(!wgOn2||!GLW)return;const now=performance.now(),dt=(now-wgT2)/1000;if(dt<.016)return;wgT2=now;const r=rate||DRYALL,ddt=dt*r,tau=GLW.tau||((.9+(TAUS[pen.ink]||1.5)*.7)*(CURE[pen.ink]||1)),maxAge=tau*4.2;GLW.age=(GLW.age||0)+ddt;const t=clamp(GLW.age/maxAge,0,1);GLW.fade=Math.exp(-GLW.age/(tau*1.15))*(1-sm(clamp((t-.55)/.45,0,1)));const g=GLW.getContext('2d'),k=1-Math.exp(-ddt/(tau*1.4));if(k>.035){g.globalCompositeOperation='destination-out';g.globalAlpha=Math.min(.5,k);g.fillRect(0,0,GLW.width,GLW.height);g.globalAlpha=1;g.globalCompositeOperation='source-over'}if(GLW.fade<.008||GLW.age>=maxAge){g.clearRect(0,0,GLW.width,GLW.height);GLW.fade=0;wgOn2=false}}
let LCOMB=null,LMASK=null,lAt=0,lTilt=[9,9],lForce=true;
/* one combined light layer at half resolution: wall reflection + catch-lights, added in one draw */
/* GPU SHINE: the overhead glare is the same physics as paintOverheadGlare below (blurred film height -> normal -> Fresnel +
   Blinn-Phong highlight under a tilt-driven light), run as one WebGL fragment shader instead of a per-pixel JS loop with a
   GPU->CPU read-back every refresh. Falls back to the JS path if WebGL isn't available or fails. */
const GLG={ok:null,c:null,gl:null,pr:null,tex:null,u:{}};
function glGlareInit(){if(GLG.ok!==null)return GLG.ok;try{if(window.__noGLG)throw 0;const c=document.createElement('canvas'),gl=c.getContext('webgl',{premultipliedAlpha:true,alpha:true,antialias:false,preserveDrawingBuffer:true});if(!gl)throw 0;
 const vs='attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
 const fs=`precision highp float;varying vec2 v;uniform sampler2D m;uniform vec2 px;uniform vec2 sz;uniform vec3 H;uniform vec2 G;uniform vec2 invR;uniform float st;uniform vec3 tone;
 float A(vec2 q){return texture2D(m,q).a;}
 float B(vec2 q){
  vec2 d=px*1.3730788130;vec2 x=vec2(d.x,0.),y=vec2(0.,d.y);
  return 0.0737073357*A(q)+0.0988918069*(A(q+x)+A(q-x)+A(q+y)+A(q-y))
   +0.1326813591*(A(q+d)+A(q-d)+A(q+x-y)+A(q-x+y));
 }
 void main(){float a=B(v);if(a<5./255.){gl_FragColor=vec4(0.);return;}
  float dhx=B(v+vec2(px.x,0.))-B(v-vec2(px.x,0.));float dhy=B(v+vec2(0.,px.y))-B(v-vec2(0.,px.y));
  vec3 n=normalize(vec3(-dhx*4.2,-dhy*4.2,.58));float om=1.-clamp(n.z,0.,1.);float fres=.04+.96*om*om*om*om*om;
  float ndh=max(0.,dot(n,H));float p2=ndh*ndh,p4=p2*p2,p8=p4*p4;float p32=p8*p8*p8*p8;float spec=p32*p32;
  vec2 xy=v*sz;vec2 dL=(xy-G)*invR;float d2=dot(dL,dL);float fall=d2<2.2?exp(-d2*1.45):0.;
  float val=min(1.,(spec*.96+fres*.6)*(.1+1.04*fall)*st*min(1.,a*1.2495));if(val<=.012)val=0.;
  float mk=A(v);float o=val*mk;gl_FragColor=vec4(tone/255.*o,o);}`;
 const sh=(t,src)=>{const o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o};
 const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw 0;gl.useProgram(pr);
 const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
 const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
 for(const k of ['m','px','sz','H','G','invR','st','tone'])GLG.u[k]=gl.getUniformLocation(pr,k);gl.uniform1i(GLG.u.m,0);
 c.addEventListener('webglcontextlost',e=>{e.preventDefault();GLG.ok=false});Object.assign(GLG,{c,gl,pr,tex,ok:true})}catch(e){GLG.ok=false}return GLG.ok}
/* LIGHT ON THE PAINT, PER WALL: what lights the wall decides the shape of the shine on wet paint.
   lamp (night alley): a small, hot spot; daylight: a broad soft sheen; fluorescent tubes (Underground): long thin streaks. */
const LPROF={reddoor:{rx:2.1,ry:2.4,k:.72},alley:{rx:.72,ry:.72,k:1.25},shop:{rx:.8,ry:.8,k:1.15},tmap:{rx:3.4,ry:.38,k:1.1},tube:{rx:3.4,ry:.38,k:1.1},tunnel:{rx:3.4,ry:.38,k:1.15}/* striplights along the ceiling */,unit:{rx:2.1,ry:2.4,k:.72},van:{rx:2,ry:2.2,k:.76},gbox:{rx:2.1,ry:2.4,k:.72},rbox:{rx:2.1,ry:2.4,k:.72},door:{rx:2.1,ry:2.4,k:.72},plastic:{rx:1.8,ry:2,k:.8},wplastic:{rx:1.8,ry:2,k:.8},stairs:{rx:1.6,ry:1.8,k:.8}},LP0={rx:1,ry:1,k:1};
const lprof=()=>(cur&&LPROF[cur.id])||LP0;
function glGlare(cw,ch,maskCanvas,strength){if(!glGlareInit())return null;const lamp=lamp139(),LP=lprof();strength*=LP.k;try{const {gl,c,u}=GLG;if(c.width!==cw||c.height!==ch){c.width=cw;c.height=ch}gl.viewport(0,0,cw,ch);
 gl.bindTexture(gl.TEXTURE_2D,GLG.tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,maskCanvas);
 const tx=v125LightX(tilt&&tilt.x),ty=clamp((tilt&&tilt.y)||0,-1,1);let lx=-tx*1.35+.12,ly=-ty*1.35-1.05,lz=.62;const lL=Math.hypot(lx,ly,lz)||1;lx/=lL;ly/=lL;lz/=lL;let hx=lx,hy=ly,hz=lz+1;const hL=Math.hypot(hx,hy,hz)||1;
<<<<<<< Updated upstream
 gl.uniform2f(u.px,1/maskCanvas.width,1/maskCanvas.height);gl.uniform2f(u.sz,cw,ch);gl.uniform3f(u.H,hx/hL,hy/hL,hz/hL);gl.uniform2f(u.G,cw*(lamp.x+tx*.82),ch*(lamp.y+ty*.72));gl.uniform2f(u.invR,1/Math.max(1,cw*.15*1.1*LP.rx),1/Math.max(1,ch*.11*1.1*LP.ry));gl.uniform1f(u.st,strength);gl.uniform3f(u.tone,236+18*lamp.warm,232-6*lamp.warm,226-36*lamp.warm);
=======
 gl.uniform2f(u.px,1/maskCanvas.width,1/maskCanvas.height);gl.uniform2f(u.sz,cw,ch);gl.uniform3f(u.H,hx/hL,hy/hL,hz/hL);gl.uniform2f(u.G,cw*(.5+tx*.82),ch*(.36+ty*.72));gl.uniform2f(u.invR,1/Math.max(1,cw*.15*1.1*LP.rx),1/Math.max(1,ch*.11*1.1*LP.ry));gl.uniform1f(u.st,strength);
>>>>>>> Stashed changes
 gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);return c}catch(e){GLG.ok=false;return null}}
/* The glare can be drawn by the graphics chip (WebGL) or by the processor. Which is quicker depends on the phone (a phone with no
   real graphics chip runs WebGL in software, where it's the slower of the two), so the app times both on this device and keeps
   whichever is faster, rechecking now and then. Both draw the same glare. */
const GLQ={g:0,c:0,ng:0,nc:0,n:0};
function paintOverheadGlare(ctx,cw,ch,maskCanvas,strength,sc){const canGL=(!sc||sc===1)&&maskCanvas.width===cw&&maskCanvas.height===ch&&!window.__noGLG;
 let useGL=canGL;if(canGL&&GLQ.ng>=4){if(GLQ.nc<4)useGL=false;else{useGL=GLQ.g<=GLQ.c*1.2;if((++GLQ.n%150)===0)useGL=!useGL}}
 const t0=performance.now();let done=false;if(useGL){const g=glGlare(cw,ch,maskCanvas,strength);if(g){ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation='copy';ctx.drawImage(g,0,0);ctx.globalCompositeOperation='source-over';done=true}}
 if(!done)paintGlareCPU(ctx,cw,ch,maskCanvas,strength,sc);
 if(canGL){const dt=performance.now()-t0;if(done){GLQ.g=GLQ.ng?GLQ.g*.7+dt*.3:dt;GLQ.ng++}else if(!useGL){GLQ.c=GLQ.nc?GLQ.c*.7+dt*.3:dt;GLQ.nc++}}}
function paintGlareCPU(ctx,cw,ch,maskCanvas,strength,sc){sc=sc||1;/* sc<1: work at reduced resolution (the glare is soft; far fewer pixels to read back and shade) */
 const tx=v125LightX(tilt&&tilt.x),ty=clamp((tilt&&tilt.y)||0,-1,1);
<<<<<<< Updated upstream
 const lamp=lamp139(),gx=Math.ceil(cw*sc)*(lamp.x+tx*.82),gy=Math.ceil(ch*sc)*(lamp.y+ty*.72);
=======
 const gx=Math.ceil(cw*sc)*(.50+tx*.82),gy=Math.ceil(ch*sc)*(.36+ty*.72);
>>>>>>> Stashed changes
 const LP=lprof();strength*=LP.k;const rx=Math.ceil(cw*sc)*.15*LP.rx,ry=Math.ceil(ch*sc)*.11*LP.ry;
 /* Full cw x ch height-field with tight 1.05px dome blur so thin 1-3px drips keep sharp 3D meniscus normals,
    accelerated by a coarse stride-4 bounding-box pass so blank wall pixels cost almost zero CPU */
 const nw=Math.max(16,Math.ceil(cw*sc)),nh=Math.max(16,Math.ceil(ch*sc));
 if(!paintOverheadGlare._h){paintOverheadGlare._h=document.createElement('canvas');paintOverheadGlare._o=document.createElement('canvas')}
 const hc=paintOverheadGlare._h,oc=paintOverheadGlare._o;
 if(hc.width!==nw||hc.height!==nh){hc.width=nw;hc.height=nh;oc.width=nw;oc.height=nh}
 const hx=hc.getContext('2d',{willReadFrequently:true}),ox2=oc.getContext('2d');
 hx.setTransform(1,0,0,1,0,0);hx.globalCompositeOperation='copy';hx.clearRect(0,0,nw,nh);
 try{hx.filter='blur(1.7px)'}catch(_){}/* a little rounder so each stroke reads as a raised bead with a highlight along its upper edge */
 hx.drawImage(maskCanvas,0,0,maskCanvas.width,maskCanvas.height,0,0,nw,nh);
 hx.filter='none';
 ox2.setTransform(1,0,0,1,0,0);ox2.clearRect(0,0,nw,nh);
 /* Overhead light direction vector L driven by phone tilt + view vector V=(0,0,1) -> half-vector H */
 let lx=-tx*1.35+.12,ly=-ty*1.35-1.05,lz=.62;/* light from above, as in real life: a flat paint film reflects it away from you and stays deep, only the rounded edge of a stroke that faces up catches a clean highlight (reference tags ERICC, ARKS, SLATO) */
 const lLen=Math.hypot(lx,ly,lz)||1;lx/=lLen;ly/=lLen;lz/=lLen;
 let hxV=lx,hyV=ly,hzV=lz+1.0;const hLen=Math.hypot(hxV,hyV,hzV)||1;hxV/=hLen;hyV/=hLen;hzV/=hLen;
 const invRx=1/Math.max(1,rx*1.1),invRy=1/Math.max(1,ry*1.1);
 try{
  const lb=lightBox646&&sc===1&&nw===LCOMB.width?lightBox646:null,R0=lb?Math.max(0,lb[1]-2):0,R1=lb?Math.min(nh,lb[1]+lb[3]+2):nh,src=hx.getImageData(0,R0,nw,R1-R0).data;/* only the rows that have ink */
  /* Fast stride-4 bounding box scan to skip blank wall */
  let xMin=nw,yMin=nh,xMax=-1,yMax=-1;
  for(let y=1;y<nh-1;y+=4){
   if(y<R0+1||y>=R1-1)continue;const row=(y-R0)*nw;
   for(let x=1;x<nw-1;x+=4){
    if(src[(row+x)*4+3]>=5){if(x<xMin)xMin=x;if(x>xMax)xMax=x;if(y<yMin)yMin=y;if(y>yMax)yMax=y}
   }
  }
  if(xMax>=xMin){
   xMin=Math.max(1,xMin-4);yMin=Math.max(1,yMin-4);
   xMax=Math.min(nw-2,xMax+4);yMax=Math.min(nh-2,R1-2,yMax+4);yMin=Math.max(yMin,R0+1);
   const bw=xMax-xMin+1,bh=yMax-yMin+1;
   const out=ox2.createImageData(bw,bh),od=out.data;
   const F0=0.04; /* physical dielectric Fresnel reflectance for liquid ink/resin */
   for(let y=yMin;y<=yMax;y++){
    const row=(y-R0)*nw,oRow=(y-yMin)*bw;
    for(let x=xMin;x<=xMax;x++){
     const idx=(row+x)*4,aC=src[idx+3];
     if(aC<5)continue;
     const dhx=(src[idx+7]-src[idx-1])/255;
     const dhy=(src[idx+nw*4+3]-src[idx-nw*4+3])/255;
     let nx=-dhx*4.2*sc,ny=-dhy*4.2*sc,nz=0.58;
     /* same maths as before, written for speed: this runs for every ink pixel several times a second, so hypot/pow
        (slow in JS engines) are replaced by sqrt and repeated multiplies — identical result */
     const nInv=1/Math.sqrt(nx*nx+ny*ny+nz*nz);nx*=nInv;ny*=nInv;nz*=nInv;
     const om=1-(nz<0?0:nz>1?1:nz),om2=om*om,fres=F0+(1-F0)*om2*om2*om;
     const ndh=Math.max(0,nx*hxV+ny*hyV+nz*hzV),p2=ndh*ndh,p4=p2*p2,p8=p4*p4,p32=p8*p8*p8*p8;
     const spec=p32*p32;
     const dxL=(x-gx)*invRx,dyL=(y-gy)*invRy,d2=dxL*dxL+dyL*dyL;
     const fall=d2<2.2?Math.exp(-d2*1.45):0;
     let val=(spec*.96+fres*.6)*(0.1+1.04*fall)*strength*Math.min(1,aC*.0049);if(val>1)val=1;
     if(val>.012){
      const oIdx=(oRow+(x-xMin))*4;
      od[oIdx]=236+18*lamp.warm;od[oIdx+1]=232-6*lamp.warm;od[oIdx+2]=226-36*lamp.warm;od[oIdx+3]=Math.round(val*255);
     }
    }
   }
   ox2.putImageData(out,xMin,yMin);
  }
 }catch(_){}
 ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation='copy';ctx.clearRect(0,0,cw,ch);
 ctx.imageSmoothingEnabled=true;
 ctx.drawImage(oc,0,0,nw,nh,0,0,cw,ch);
/* (no grain over the shine: a glossy film is smooth, and grain turned the whole letter speckled grey) */
 ctx.globalCompositeOperation='destination-in';
 ctx.drawImage(maskCanvas,0,0,maskCanvas.width,maskCanvas.height,0,0,cw,ch);
 ctx.globalCompositeOperation='source-over';
}
let lUpAt=0;addEventListener('pointerup',()=>{lUpAt=performance.now()},true);
// Directional rim on the wet mask only. Refresh with the existing lighting pass.
// Existing half-resolution wet-light pass; cache each mask/colour gradient.
const nightGlintCache175=new WeakMap();
function nightGlint175(ctx,cw,ch,rim){
 const f=lampMap145(),lamp=lamp139();
 const X=f?f.x*cw/W:cw*lamp.x,Y=f?f.y*ch/H:ch*lamp.y,R=Math.max(1,f?f.r*cw/W:cw*.67);
 const hit=nightGlintCache175.get(ctx);
 if(hit&&hit.X===X&&hit.Y===Y&&hit.R===R&&hit.rim===rim)return hit.gradient;
 const gradient=sodiumGrad175(ctx,X,Y,R);
 const stops=rim?[[0,'rgba(255,242,203,1)'],[.21,'rgba(255,211,132,.94)'],[.46,'rgba(245,175,99,.47)'],[.68,'rgba(159,189,216,.17)'],[1,'rgba(132,165,202,.07)']]:[[0,'rgba(0,0,0,1)'],[.23,'rgba(0,0,0,.94)'],[.48,'rgba(0,0,0,.59)'],[.72,'rgba(0,0,0,.25)'],[1,'rgba(0,0,0,.10)']];
 for(const [at,colour] of stops)gradient.addColorStop(at,colour);
 nightGlintCache175.set(ctx,{X,Y,R,rim,gradient});return gradient
}
let rim171;
function wetEdge171(x,cw,ch,now){
 const lamp=lamp139(),dx=(.5-lamp.x)*1.5-(tilt.x||0)*.7,dy=Math.max(.32,.87-lamp.y)-(tilt.y||0)*.7;
 const c=rim171||(rim171=document.createElement('canvas'));
 if(c.width!==cw||c.height!==ch){c.width=cw;c.height=ch}
 const g=c.getContext('2d');g.save();g.setTransform(1,0,0,1,0,0);if(lightBox646)boxClip646(g,lightBox646);
 x.save();x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='screen';
 for(const k in WET){
  const w=WET[k];if(!w.active||k==='etch'||k==='solid'||!w.c.width)continue;
  const a=wetEnv(w,now)*v130Shine(k,cur);if(a<.015)continue;
  g.globalCompositeOperation='copy';g.drawImage(w.c,0,0,cw,ch);
  g.globalCompositeOperation='destination-out';g.drawImage(w.c,dx*dpr*.67,dy*dpr*.67,cw,ch);
  g.globalCompositeOperation='source-in';
  g.fillStyle=cur.id==='night'?nightGlint175(g,cw,ch,true):'#fff9eb';
  g.fillRect(0,0,cw,ch);x.globalAlpha=(cur.id==='night'?.62:.32)*a;x.drawImage(c,0,0)
 }
 g.restore();x.restore()
}
// the part of the wall that has any ink or runs on it, in half-size light pixels: [x,y,w,h], or null for a clean wall. The light is only worked out there.
function inkBox646(cw,ch){let a=1e9,b=1e9,c=-1,d=-1;const run=runCov&&runCov.length===GW*GH_?runCov:null;for(let y=0,i=0;y<GH_;y++)for(let x=0;x<GW;x++,i++)if(inkG[i]||run&&run[i]){if(x<a)a=x;if(x>c)c=x;if(y<b)b=y;if(y>d)d=y}
 if(c<0)return null;const k=dpr*.5,m=44,X=Math.max(0,Math.floor((a*C-m)*k)),Y=Math.max(0,Math.floor((b*C-m)*k)),x1=Math.min(cw,Math.ceil(((c+1)*C+m)*k)),y1=Math.min(ch,Math.ceil(((d+1)*C+m)*k));return x1>X&&y1>Y?[X,Y,x1-X,y1-Y]:null}
let lightBox646=null;
function lightLayers(){const P=dpr,sc=.5,cw=Math.ceil(W*P*sc),ch=Math.ceil(H*P*sc);if(!LCOMB||LCOMB.width!==cw||LCOMB.height!==ch){LCOMB=document.createElement('canvas');LCOMB.width=cw;LCOMB.height=ch;LMASK=document.createElement('canvas');LMASK.width=cw;LMASK.height=ch}
 const x=LCOMB.getContext('2d'),m=LMASK.getContext('2d'),nowL=performance.now(),gFade=(wgOn2&&GLW)?(GLW.fade??1):0;if(down&&lightLayers._t)return;/* never while writing: the read-back stalls the GPU and the line lags - the shine catches up the moment the pen lifts *//* wet shine: 30 updates a second is plenty for a soft glare that follows the tilt */if(!down&&nowL-(lightLayers._t||0)<66)return;/* mid-stroke: reuse the last glare (pixel read-backs stall the GPU) */lightLayers._t=nowL;
 m.setTransform(1,0,0,1,0,0);m.globalCompositeOperation='copy';m.clearRect(0,0,cw,ch);m.globalCompositeOperation='source-over';
 /* wet paint levels itself: the film the light reflects off is smoothed a touch, so the paint's own fine grain doesn't turn into
    glitter (it made the tag look as grainy as the bare wall) */try{m.filter='blur(1px)'}catch(_){}
 let maxS=0;const box=lightBox646=inkBox646(cw,ch);if(box){m.save();boxClip646(m,box)}
 if(satOn&&SAT&&cur.id!=='night'){m.globalAlpha=1;m.drawImage(SAT,0,0,SAT.width,SAT.height,0,0,cw,ch);maxS=Math.max(maxS,1)}
 if(gFade>.005){m.globalAlpha=gFade;m.drawImage(GLW,0,0,GLW.width,GLW.height,0,0,cw,ch);maxS=Math.max(maxS,gFade)}
 for(const k in WET){const wk=WET[k];if(k==='etch')continue;if(wk.active){const env=wetEnv(wk,nowL);if(env>.005){m.globalAlpha=.85*env*(window.HSPhysicsV18?v130Shine(k,cur):1);m.drawImage(wk.c,0,0,wk.c.width,wk.c.height,0,0,cw,ch);maxS=Math.max(maxS,env)}}}
<<<<<<< Updated upstream
 if(box)m.restore();m.globalAlpha=1;try{m.filter='none'}catch(_){}
 if(maxS>.005&&box){microLight230(m,cw,ch,true);paintOverheadGlare(x,cw,ch,LMASK,Math.min(1,.95*maxS));
=======
 m.globalAlpha=1;try{m.filter='none'}catch(_){}
 if(maxS>.005){paintOverheadGlare(x,cw,ch,LMASK,Math.min(1,.95*maxS));
>>>>>>> Stashed changes
  /* keep the shine ON the paint: the glare is worked out on softened, half-size paint, which spread a faint glow a few px past
     every thin drip once the daylight sheen got broad. Trim it to the paint pulled in by one pixel. */
  const sh=lightLayers._s||(lightLayers._s=document.createElement('canvas'));if(sh.width!==cw||sh.height!==ch){sh.width=cw;sh.height=ch}const sx=sh.getContext('2d');sx.save();sx.setTransform(1,0,0,1,0,0);boxClip646(sx,box);sx.filter='none';sx.globalCompositeOperation='copy';sx.drawImage(LMASK,0,0);sx.globalCompositeOperation='destination-in';for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])sx.drawImage(LMASK,dx,dy);
  if(cur.id==='night'){sx.fillStyle=nightGlint175(sx,cw,ch,false);sx.fillRect(0,0,cw,ch)}sx.restore();
  x.save();x.setTransform(1,0,0,1,0,0);boxClip646(x,box);x.globalCompositeOperation='destination-in';x.drawImage(sh,0,0);wetEdge171(x,cw,ch,nowL);x.restore()}
 else{x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cw,ch)}
 x.globalCompositeOperation='source-over';LCOMB._wall175=cur.id;LCOMB._box647=maxS>.005?box:null}
function wetLayerActive(){for(const k in WET)if(WET[k].active)return true;return false}
<<<<<<< Updated upstream
let glare147=null;
function nightGloss147(){
 return down&&cur&&cur.id==='night'&&lightOn&&glossOn&&glL.c.width&&glC.width===Math.ceil(glL.c.width/2)&&glC.height===Math.ceil(glL.c.height/2)&&LCOMB&&LCOMB.width&&!(typeof etchAgeA==='number'&&etchAgeA)
}
function cachedLight147(){
 if(!glare147)glare147=document.createElement('canvas');
 const c=glare147;
 if(c.tag===stroke?.sid&&c.gl===glT.t&&c.lamp===lAt&&c.ref===LCOMB&&c.width===LCOMB.width&&c.height===LCOMB.height)return c;
 c.width=LCOMB.width;c.height=LCOMB.height;
 const g=c.getContext('2d');g.drawImage(LCOMB,0,0);g.globalCompositeOperation='screen';g.globalAlpha=.88;g.drawImage(glC,0,0,c.width,c.height);
 c.tag=stroke?.sid;c.ref=LCOMB;c.lamp=lAt;c.gl=glT.t;
 return c
}
function drawLight(x){if(!W||!lightOn)return;
 if(cur?.id==='night'&&!wgOn2&&!wetLayerActive()){
  if(LCOMB?._wall175==='night'){LCOMB._wall175=null;lForce=true}
  return
 }
 const k=W+'x'+H;if(litKey!==k){litKey=k;freeC(ENV);freeC(ENVB);freeC(LIT);ENV=ENVB=LIT=null;lForce=true;slForce=true}if(!ENV)buildEnv();if(!LIT)buildLit();
 const now=performance.now(),tv=[v125LightX(tilt.x),tilt.y||0],moved=Math.abs(tv[0]-lTilt[0])+Math.abs(tv[1]-lTilt[1])>.01,busy=wgOn2||(window.HSPhysicsV11?wetLayerActive():Object.values(WET).some(w=>w.active));
 /* never rebuild mid-stroke (keeps drawing smooth); while ink dries, refresh smoothly so wet sheen melts away */const lInt=(moved?(LOWGPU?50:33):busy?(LOWGPU?220:150)/* drying sheen fades over seconds: a few refreshes a second is plenty (at 30 a second this rebuild filled every frame between strokes) */:(LOWGPU?220:140))*[1,1.8,3,3][QA.lvl];if(!down&&now-lUpAt>350&&(lForce||(now-lAt>lInt&&(moved||busy)/* leave the moment after a stroke free, when the next one usually starts */))){lightLayers();lAt=now;lTilt=tv;lForce=false}
 const P=dpr;x.save();x.imageSmoothingEnabled=true;x.globalCompositeOperation='screen';x.globalAlpha*=1-.92*(typeof etchAgeA==='number'?etchAgeA:0);if(LCOMB&&LCOMB.width&&LCOMB.height&&LCOMB._wall175===cur.id)lightDraw647(x,W*P,H*P);x.restore()}
/* the light only lies where there is ink: blending the whole screen for it took half of every frame while writing (647) */
function lightDraw647(x,w,h){if(nightGloss147()){x.drawImage(cachedLight147(),0,0,w,h);return}const b=LCOMB._box647;if(b===null)return;if(!b){x.drawImage(LCOMB,0,0,w,h);return}
 const cw=LCOMB.width,ch=LCOMB.height,x0=Math.max(0,b[0]-2),y0=Math.max(0,b[1]-2),x1=Math.min(cw,b[0]+b[2]+2),y1=Math.min(ch,b[1]+b[3]+2),kx=w/cw,ky=h/ch;x.drawImage(LCOMB,x0,y0,x1-x0,y1-y0,x0*kx,y0*ky,(x1-x0)*kx,(y1-y0)*ky)}
=======
function drawLight(x){if(!W||!lightOn)return;const k=W+'x'+H;if(litKey!==k){litKey=k;freeC(ENV);freeC(ENVB);freeC(LIT);ENV=ENVB=LIT=null;lForce=true;slForce=true}if(!ENV)buildEnv();if(!LIT)buildLit();
 const now=performance.now(),tv=[v125LightX(tilt.x),tilt.y||0],moved=Math.abs(tv[0]-lTilt[0])+Math.abs(tv[1]-lTilt[1])>.01,busy=wgOn2||(window.HSPhysicsV11?wetLayerActive():Object.values(WET).some(w=>w.active));
 /* never rebuild mid-stroke (keeps drawing smooth); while ink dries, refresh smoothly so wet sheen melts away */const lInt=(moved?(LOWGPU?50:33):busy?(LOWGPU?220:150)/* drying sheen fades over seconds: a few refreshes a second is plenty (at 30 a second this rebuild filled every frame between strokes) */:(LOWGPU?220:140))*[1,1.8,3,3][QA.lvl];if(!down&&now-lUpAt>350&&(lForce||(now-lAt>lInt&&(moved||busy)/* leave the moment after a stroke free, when the next one usually starts */))){lightLayers();lAt=now;lTilt=tv;lForce=false}
 const P=dpr;x.save();x.imageSmoothingEnabled=true;x.globalCompositeOperation='screen';x.globalAlpha*=1-.92*(typeof etchAgeA==='number'?etchAgeA:0);if(LCOMB&&LCOMB.width&&LCOMB.height)x.drawImage(LCOMB,0,0,W*P,H*P);x.restore()}
>>>>>>> Stashed changes
