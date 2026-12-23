/* ---------- finger & cloth ---------- */
function px(c,x,y){return c.x.getImageData(Math.round(x*dpr),Math.round(y*dpr),1,1).data}
/* ONE ANSWER TO 'IS THE INK WET HERE?': the stroke's wet mark (set as each stroke ends) and the ink film the pen laid
   (the one drips, dabs and wet crossings use) are read together, so smearing, solvent lift and a dirty nib see the same wet
   ink the drips do. Both dry on the brew's own drying time (the Dry rating). */
function wetAt(x,y){const i=Math.floor(y/C)*GW+Math.floor(x/C);let f=0;if(fh&&fw&&i>=0&&i<fw.length&&fw[i]>0)f=fw[i]*clamp(fh[i]/FPIN);return Math.max(wg[i]||0,f)}
/* ONE DRYING CLOCK: seconds for this ink to lose about two thirds of its wetness on a dry wall (the same clock the drip film uses) */
function filmTau(ty){return (2.2+(TAUS[ty]||1.5)*2.6)*dryMul()}
function dryMul(){try{return clamp(inkProfile().dry||1,.3,4)}catch(_){return 1}}
const inkCell=(x,y)=>Math.floor(y/C)*GW+Math.floor(x/C);
function inkAt(x,y){const t=inkG[inkCell(x,y)];return t?Object.keys(INK)[t-1]:null}
function soft(c,r){const x=c.getContext('2d'),g=x.createRadialGradient(r,r,0,r,r,r);g.addColorStop(0,'#000');g.addColorStop(.6,'rgba(0,0,0,.8)');g.addColorStop(1,'rgba(0,0,0,0)');x.globalCompositeOperation='destination-in';x.fillStyle=g;x.fillRect(0,0,2*r,2*r);x.globalCompositeOperation='source-over'}
const TC={};function tcan(D,k=''){const key=k+D;let t=TC[key];if(!t){const ks=Object.keys(TC);if(ks.length>24)for(const k0 of ks.slice(0,12)){freeC(TC[k0].c);delete TC[k0]}const c=document.createElement('canvas');c.width=c.height=D;t=TC[key]={c,x:c.getContext('2d')}}else{t.x.setTransform(1,0,0,1,0,0);t.x.globalCompositeOperation='source-over';t.x.globalAlpha=1;t.x.filter='none';t.x.clearRect(0,0,D,D)}return t}
function smear(o,a,b,al,r){const D=Math.round(2*r*dpr),t=tcan(D,'s');t.x.drawImage(o.c,(a.x-r)*dpr,(a.y-r)*dpr,D,D,0,0,D,D);soft(t.c,D/2);
 o.x.save();o.x.setTransform(1,0,0,1,0,0);o.x.globalAlpha=al;o.x.drawImage(t.c,(b.x-r)*dpr,(b.y-r)*dpr);o.x.restore()}
function erase(o,b,al,r){const x=o.x;x.save();x.globalCompositeOperation='destination-out';const g=x.createRadialGradient(b.x,b.y,0,b.x,b.y,r);g.addColorStop(0,`rgba(0,0,0,${al})`);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(b.x-r,b.y-r,2*r,2*r);x.restore()}
function restoreBg(b,al,r){const D=Math.round(2*r*dpr),t=tcan(D,'r');t.x.drawImage(bg.c,(b.x-r)*dpr,(b.y-r)*dpr,D,D,0,0,D,D);soft(t.c,D/2);
 baked.x.save();baked.x.setTransform(1,0,0,1,0,0);baked.x.globalAlpha=al;baked.x.drawImage(t.c,(b.x-r)*dpr,(b.y-r)*dpr);baked.x.restore()}
let toolAcc=0,saidDry=0;

let saidSpray=0;

function smearDir(o,a,b,al,r,fib){const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1,th=Math.atan2(dy,dx),D=Math.round(2*r*dpr),t=tcan(D,'d');
 t.x.drawImage(o.c,(a.x-r)*dpr,(a.y-r)*dpr,D,D,0,0,D,D);soft(t.c,D/2);
 if(fib){const x=t.x;x.save();x.globalCompositeOperation='destination-out';x.translate(D/2,D/2);x.rotate(th);for(let k=-D/2;k<D/2;k+=Math.max(2,dpr*2.2)){x.globalAlpha=.15+Math.random()*.55;x.fillRect(-D,k,2*D,Math.max(1,dpr*.9))}x.restore()}
 const g=o.x;g.save();g.setTransform(1,0,0,1,0,0);g.translate(b.x*dpr,b.y*dpr);g.rotate(th);g.scale(1+Math.min(len,20)*.06,.9);g.globalAlpha=al;g.drawImage(t.c,-D/2,-D/2);g.restore()}
/* buff mode: the rag (buffMode/rollCol are still saved with each stroke for replay) */
var buffMode='rag',rollCol=null,rollG=null;
var buffQ=null,_bfCost=8;
function toolMove(a,b){toolAcc+=Math.hypot(b.x-a.x,b.y-a.y);const fing=tool==='smudge';if(toolAcc<(tool==='buff'&&!fing?14:3))return;toolAcc=0;if(tool==='buff')liveRunHit(a,b,buffMode);if(tool==='buff'&&!fing){const _bt=performance.now();buffQ={a,b};dirty=true;return}if(silverWet213.length)clearSilverWet213();if(chromes.length)ruinChrome(b);
  const wet=wetAt(b.x,b.y),s=surfAt(b.x,b.y);
  if(fing){const tyF=inkAt(b.x,b.y),isSkin=tyF==='oil'||tyF==='alcpaint'||tyF==='fluid'||!!(pen&&pen.props&&pen.props.skinOver);if(wet<.05){if(!saidDry++)toast('It’s dry. Nothing moves under your finger');return}
  if(isSkin&&wet<.62&&wet>.16){/* Skinned-over mid-cure phase: outer crust tears & wrinkles under a finger instead of gliding smoothly */
   if(!toolMove._skinT++){toast('It has skinned over. Rubbing tears the half-dry paint')}
   smearDir(baked,a,b,wet*.55,10,true);restoreBg(b,(.62-wet)*.28,7);for(const k in WET)if(WET[k].active)smearDir(WET[k],a,b,.35,9,true);smearDir(idm,a,b,wet*.45,10,true)  }else{   smearDir(baked,a,b,wet*.85,12,false);for(const k in WET)if(WET[k].active)smearDir(WET[k],a,b,.6,12,false);smearDir(idm,a,b,wet*.8,12,false)  }}
 else{const ty=inkAt(b.x,b.y),ink=ty&&INK[ty],wa=waterAt(b.x,b.y)*(s.wet?1:0),ww=Math.max(wet,ty==='water'?wa*.9:wa*.2),dry=ink?ink.rem[s.absorb>.3?1:0]*(1+wa):0,rem=ink?Math.max(dry,ww*.6*(1-s.absorb*.7)):0;
  if(ww>.05){smearDir(baked,a,b,ww*.7,16,true);restoreBg(a,ww*.12,13);for(const k in WET)if(WET[k].active)smearDir(WET[k],a,b,.6,16,false);smearDir(idm,a,b,ww*.6,16,false)}
  if(rem>0){restoreBg(b,rem*.35,16);erase(idm,b,rem*.35,16);for(const k in WET)if(WET[k].active)erase(WET[k],b,.3,16)}
  else if(ink&&ww<.05&&!saidDry++)toast('The paint is fully dry. The cloth does nothing')}
 gvMark(b.x-40,b.y-40,b.x+40,b.y+40);dirty=true}
stamp._clogT=0;toolMove._skinT=0;/* 'once' toasts: an unset counter made them fire on every stamp / move */
