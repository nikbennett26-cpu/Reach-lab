/* ---------- share: caption the image, use the phone's share sheet, else show it to long-press ---------- */
let dlNS=null,shareFile=null;(async()=>{try{if(window.claude&&claude.use)dlNS=await claude.use('downloads')}catch(_){}})();
function loadImg(src){return new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src})}
async function captioned(srcs,cap){const ims=(await Promise.all(srcs.map(loadImg))).filter(Boolean);if(!ims.length)return null;const h=Math.max(...ims.map(i=>i.height)),gap=ims.length>1?Math.round(h*.02):0,w=ims.reduce((a,i)=>a+i.width*(h/i.height),0)+gap*(ims.length-1);
 const c=document.createElement('canvas');c.width=Math.round(w);c.height=h;const x=c.getContext('2d');x.fillStyle='#0b0b0b';x.fillRect(0,0,c.width,h);let px0=0;for(const i of ims){const iw=i.width*(h/i.height);x.drawImage(i,px0,0,iw,h);px0+=iw+gap}
 const fs=Math.max(14,Math.round(h*.026)),g=x.createLinearGradient(0,h-fs*4,0,h);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.72)');x.fillStyle=g;x.fillRect(0,h-fs*4,c.width,fs*4);
 x.font=`700 ${fs}px 'Barlow Condensed',sans-serif`;x.fillStyle='#f2efe8';x.textBaseline='bottom';x.fillText('HANDSTYLE STUDIO',fs*.8,h-fs*1.75);x.font=`500 ${Math.round(fs*.78)}px Barlow,sans-serif`;x.fillStyle='rgba(242,239,232,.82)';x.fillText(cap,fs*.8,h-fs*.6);
 return c.toDataURL('image/jpeg',.9)}
async function shareImg(url,name){try{const blob=await (await fetch(url)).blob(),file=new File([blob],name,{type:'image/jpeg'});
  if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:'Handstyle Studio'});return}}catch(e){if(e&&e.name==='AbortError')return}
 shareFile={url,name};const v=$('#shareView');$('#shareImg').src=url;$('#shareDl').hidden=false;v.hidden=false}
async function shareWall(){const cap=`${cur.name} · ${fmtT(new Date().toISOString())}`;const u=await captioned([bookSnap(true)],cap);if(u)shareImg(u,'handstyle-studio-wall.jpg')}


/* buff auto-dry: lift the buff and the wall dries off with the drying animation */
var buffDryT=0;
function buffAutoDry(){clearTimeout(buffDryT);buffDryT=setTimeout(function chk(){if(down||tool!=='buff'){if(tool==='buff'){buffDryT=setTimeout(chk,500)}return}dryNow()},700)}
/* fast-forward every drying process on the wall */
let fastDry=false,dryLit=false,dryHold=0,dryDeadline208=0;
const FAST_DRY_MS208=2650;
// The deadline bounds the look of the cure, not the physical motion.
function fastDryRunWork209(){
 if(drips.length||falls.length||spills.length||ledFeed.length||wetQ.length)return true;
 return pendingShelfRun209()||pendingLipRun209()||pendingFilmRun209()
}
function finishFastDry209(now){
 const settled=now+120000;
 lookFlush();
 while(liftQ.length)runLiftJob();
 // These are decoration and re-wetting history, not unfinished run queues.
 blooms.length=bleedQ.length=stopRuns.length=mist.length=0;
 if(fh)fh.fill(0);if(fw)fw.fill(0);if(fcd)fcd.fill(0);flowOn=false;
 if(water)water.fill(0);waterOn=false;v125WaterDebt=0;
 clearWet();wgOn=false;wgOn2=false;
 if(GLW){const x=GLW.getContext('2d');x.save();x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,GLW.width,GLW.height);x.restore()}
 if(WID){WID.x.clearRect(0,0,WID.c.width,WID.c.height);WID.t=0}
 runSpreads(settled);runShifts(settled);if(etS){etS.e=etS.T;etS.tk=settled}runEtches(settled);
 for(const p of chromes)finChrome(p);chromes.length=0;
 ghostFire(true);flushBleed(true,true);
 while(pickQ.length)layPick();flushBleed(true,true);
 if(CP.t){CP.t=now-120000;cillDirty=true}
 for(const p of SPOOL)if(p?.t){p.t=now-120000;stDirty=true}
 if(LPL.ev){LPL.ev.fill(1);LPL.live=0;LPL.dirty=true}
 if(LIP?.ev)LIP.ev.fill(1);
 gRet=pad?.dampT?2.6:gRet;smWet=0;smB=null;
 fastDry=false;dryDeadline208=0;dryHold=0;dryLit=false;
 if(wetSet.delete(cur.id)){bands[0].s=V(cur);if(dampSurfaces210.has(cur.id))renderBg();renderSurfs();renderReact();save()}
 lForce=slForce=g3Dirty=dirty=true;prepSnap();toast('Ink set — fully dry');
}
function dryNow(){
 const now=performance.now();if(!fastDry||!dryDeadline208)dryDeadline208=now+FAST_DRY_MS208;
 fastDry=true;dirty=true;dryHold=now+1500;
 toast('Fast-drying…');
}

function fmtT(t){const d=new Date(t);return d.toLocaleDateString(undefined,{day:'numeric',month:'short'})+' '+d.toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'})}

const BOTTLES=[];
/* old Brew Lab mixes are not loaded while the Brew Lab is off (they stay saved for when it comes back) */
/* brews saved before the buff took the brew's own colour: give them that colour too (after the colourant tables exist) */setTimeout(()=>{try{for(const b of BOTTLES)if(b&&b.recipe&&b.props&&b.props.buff)b.props.buff.tint=mixColor(recipeM(b.recipe))}catch(_){}},0);
/* an empty squeezer stops calling itself empty once it has ink in it */
function penNm(p){const n=p.name||'';return p.empty&&p.fill&&(p.life??1)>0?n.replace(/^Empty\s+/i,'').replace(/^./,c=>c.toUpperCase()):n}
function fillPen(p,b,quiet){if(!p||!b||!INK[b.ink]||!Array.isArray(b.colors)||!b.colors.length)return;if(!quiet)setTimeout(()=>{try{goMarker()}catch(_){}},0);if(p&&p.kinds&&b&&b.kind&&!p.kinds.includes(b.kind)){/* this pen only takes paint: swap in the same colour of paint */try{ensureStd()}catch(_){}const c=(String(b.id).match(/-([a-z]+)$/)||[])[1],r=BOTTLES.find(q=>q.id==="std-paint-"+c)||BOTTLES.find(q=>q.id==="std-paint-white");if(r)b=r}p.humect=b.humect||0;p.gloss=b.gloss||0;p.ruff=b.ruff||0;p.shift=b.shift||0;p.props=b.props?Object.assign({},b.props):null;if(p.squeeze)p.sat=0;if(b.juice&&p.valve)p.flow=Math.min(1.5,.9+b.juice*.6);p.fill=b.id;p.ink=b.ink;p.dryCol=b.dryCol||null;p.colors=b.colors.slice();p.inkLabel=b.label;p.shake=b.shake||p.ball?1:0;p.mix=p.shake?.12:1;/* the empty bullet has its own mixing ball: a fresh fill needs shaking */if(!quiet){p.life=1;p.flow=.35}if(freshChisel157(p))primeChisel157(p);if(p===pen&&!quiet){color=p.colors[0];renderRack();renderColors();renderReact();renderTop();save()}}
function showRefills(msg){renderFill();openSheet('penSheet');const fb=$('#fillBox');if(!fb||fb.hidden)return;requestAnimationFrame(()=>{fb.scrollIntoView({block:'start',behavior:'smooth'});fb.classList.remove('pulse');void fb.offsetWidth;fb.classList.add('pulse')});if(msg)toast(msg)}
