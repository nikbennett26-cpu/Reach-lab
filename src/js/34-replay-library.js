/* ---------- SAVED PLAYBACKS LIBRARY (localStorage) ---------- */






$('#playBtn').addEventListener('click',startPlayback);
$('#playRecShareBtn').addEventListener('click',()=>{
 const seq=recList();
 if(!seq.length){toast('Draw a tag first, then record your replay video');return}
 runPlaybackSeq(seq.slice(),null,true);
});
$('#playStop').addEventListener('click',()=>stopPlayback(true));
$('#playVidBtn').addEventListener('click',()=>{if(seq143&&!playRecMR)runPlaybackSeq(seq143.seq,seq143.extraBrews,true)});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playOn)stopPlayback(false)});
updatePlaySpdBtn();

requestAnimationFrame(frame);
/* ---------- AUTOSAVE: the wall survives the app being closed, killed in the background or crashing ----------
   Saved after each stroke (prepSnap), when ink finishes drying and when the app goes to the background.
   Restored on start only onto the same surface at the same size; otherwise the saved wall is left alone. */
const RLDB={db:null,open(){if(this.db)return Promise.resolve(this.db);return new Promise((ok,no)=>{try{const r=indexedDB.open('reachlab',1);r.onupgradeneeded=()=>r.result.createObjectStore('wall');r.onsuccess=()=>{this.db=r.result;ok(this.db)};r.onerror=()=>no(r.error)}catch(e){no(e)}})},
 async put(v){const d=await this.open();return new Promise((ok,no)=>{const t=d.transaction('wall','readwrite');t.objectStore('wall').put(v,'cur');t.oncomplete=()=>ok();t.onerror=()=>no(t.error)})},
 async get(){const d=await this.open();return new Promise((ok,no)=>{const q=d.transaction('wall').objectStore('wall').get('cur');q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)})},
 async del(){const d=await this.open();return new Promise(ok=>{const t=d.transaction('wall','readwrite');t.objectStore('wall').delete('cur');t.oncomplete=()=>ok();t.onerror=()=>ok()})}};
/* These three special masks are permanent artwork, not the temporary wet glare.
   Only clone/store them when the surface actually uses them. Old v1 records
   without the optional masks still restore as before. */
const RL_LAYERS=()=>({baked,idm,ghost,ghostC,smearC,...(overOn?{overL}:{}),...(metalOn?{metal}:{}),...(etchOn?{etchL}:{}),...(fjOn?{fjL}:{})});
let rlSaveT=0,rlSaveBusy=false,rlSaveAgain=false,rlRestored=false,rlWiped=false,rlWallRev=0,rlWipes=0,rlWetSaved=false,rlTouch=0;
const rlSlowBlob650=typeof CanvasRenderingContext2D!=='undefined'&&!('filter' in CanvasRenderingContext2D.prototype);/* Safari */
const rlBlob=c=>new Promise(r=>{try{c.toBlob(b=>r(b),'image/png')}catch(_){r(null)}});
function rlWallToken(){return {rev:rlWallRev,surf:cur?.id,W,H,dpr}}
function rlIsSameWall(t){return t.rev===rlWallRev&&t.surf===cur?.id&&t.W===W&&t.H===H&&t.dpr===dpr&&!rlWiped&&!playOn&&!playTail&&!down}
/* a copy of the wall as it looks this moment, with ink that is still settling laid in. Saving works from the copy, so runs and drying ink can carry on meanwhile */
function rlCopy(){const L=RL_LAYERS(),o={};for(const k in L){const c=L[k].c;if(c&&c.width&&c.height)o[k]=cloneC(c)}
 if(o.baked){const g=o.baked.getContext('2d');for(const b of bleedL){if(!b.c||!b.c.width)continue;g.globalAlpha=clamp(b.a*(b.slow?sm(clamp((performance.now()-b.t0)/b.dur)):1));g.globalCompositeOperation=b.comp||'source-over';g.drawImage(b.c,b.x,b.y)}
  /* Restored paint is no longer animating. Preserve a curing chrome coat's
     finished body in the snapshot, without settling/freeing the live paint. */
  g.globalAlpha=1;g.globalCompositeOperation='source-over';for(const b of chromes)if(b.c?.width)g.drawImage(b.c,b.x,b.y)
 }return o}
async function rlSaveNow(force){
<<<<<<< Updated upstream
 if(!rlRestored||!W||!H||!cur||rlWiped||/^localphoto/.test(cur.id)||playOn||playTail)return;
 const wet=drips.length||bleedL.length||chromes.length;
 /* never in the middle of a line. While it is still wet, once, a few seconds after the pen was last down (runs can go on for ages and a phone can close the app at any moment); then again when all is dry */
 if(down||!force&&wet&&(rlWetSaved||performance.now()-rlTouch<3500)){rlLater();return}
=======
 if(!rlRestored||!W||!H||!cur||rlWiped||/^localphoto/.test(cur.id))return;
 if(!force&&(down||playOn||drips.length)){rlAutoSave();return}/* reading back the wall stalls drawing: wait until it's still */
>>>>>>> Stashed changes
 if(rlSaveBusy){rlSaveAgain=true;return}
 rlSaveBusy=true;if(wet)rlWetSaved=true;
 const t=rlWallToken(),wipes=rlWipes,here=()=>t.surf===cur?.id&&t.W===W&&t.H===H&&t.dpr===dpr&&wipes===rlWipes&&!rlWiped;let copy={};
 try{
  if(!inkG.some(v=>v)&&!overOn&&!metalOn&&!etchOn&&!fjOn&&!chromes.length){await RLDB.del();return}
  const layers={},pigment=inkG.slice(),colours=colG.slice(),wash=washG.slice();copy=rlCopy();
  /* all at once: browsers put each picture off until they are idle, so one after another took ten seconds while ink was running */
  if(rlSlowBlob650&&!force)for(const k of Object.keys(copy)){/* Safari makes each picture on the spot and the whole app waits, so there it is one at a time, with room for the pen in between (650) */
   do await new Promise(r=>setTimeout(r,120));while(down);if(!here())return;layers[k]=await rlBlob(copy[k]);freeC(copy[k])}
  else await Promise.all(Object.keys(copy).map(async k=>{layers[k]=await rlBlob(copy[k]);freeC(copy[k])}));
  if(!here())return;
  if(!layers.baked)return;
  await RLDB.put({v:1,surf:t.surf,W:t.W,H:t.H,dpr:t.dpr,t:Date.now(),layers,inkG:pigment,colG:colours,washG:wash});
  if(rlWiped||wipes!==rlWipes)await RLDB.del();/* left or wiped while the transaction was running */
 }catch(e){try{console.warn('autosave',e)}catch(_){}}
 finally{for(const k in copy)freeC(copy[k]);rlSaveBusy=false;if(rlSaveAgain||wet){rlSaveAgain=false;rlLater()}}
}
function rlLater(){clearTimeout(rlSaveT);rlSaveT=setTimeout(rlSaveNow,1200)}
/* drying ink calls this again and again: it may put the save off, but not past a few seconds after the last touch */
function rlAutoSave(){rlWallRev++;const now=performance.now(),due=rlWetSaved?1200:Math.max(200,Math.min(1200,rlTouch+3600-now));clearTimeout(rlSaveT);rlSaveT=setTimeout(rlSaveNow,due)}
async function rlRestore(){
 if(typeof artReady743!=='undefined'&&artReady743)await artReady743;/* the wall itself first (743) */
 const t=rlWallToken(),decoded=[];
 try{
  const st=await RLDB.get();
  if(!st||st.v!==1||!rlIsSameWall(t))return;
  if(!(Date.now()-st.t<6*36e5)){RLDB.del().catch(()=>{});return}/* stale: an old wall never comes back */
  if(st.surf!==t.surf||st.W!==t.W||st.H!==t.H||Math.abs(st.dpr-t.dpr)>1e-6||st.inkG.length!==inkG.length)return;
  const L=RL_LAYERS();
  // Decode first. Never paint half an old wall over a new stroke or surface.
  for(const k in st.layers){
   const extra=k==='overL'||k==='metal'||k==='etchL'||k==='fjL';
   const o=extra?null:L[k],b=st.layers[k];if(!b||!extra&&(!o||!o.c.width))continue;
   const im=await createImageBitmap(b,{premultiplyAlpha:'none'});decoded.push([o,im,k]);
   if(!rlIsSameWall(t))return;
  }
  smearOn=true;
  for(const [o,im,k] of decoded){
   if(k==='overL'||k==='metal'||k==='etchL'||k==='fjL'){
    if(im.width!==baked.c.width||im.height!==baked.c.height)continue;
    if(k==='overL')putOverPaint180(im);else if(k==='metal')putMetal(im);else if(k==='etchL')putEtch(im);else putFJ(im);
    continue
   }
   if(im.width!==o.c.width||im.height!==o.c.height)continue;
   const x=o.x;x.save();x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='copy';x.globalAlpha=1;x.drawImage(im,0,0);x.restore()
  }
  inkG.set(st.inkG);for(let i=0;i<colG.length;i++)colG[i]=st.colG[i];if(st.washG&&st.washG.length===washG.length)washG.set(st.washG);
  g3Dirty=true;lForce=true;slForce=true;dirty=true;try{compose()}catch(_){}
 }catch(e){try{console.warn('restore',e)}catch(_){}}
 finally{for(const [,im] of decoded)if(im.close)im.close();rlRestored=true}
}
$('#wipeT').addEventListener('click',()=>{rlWiped=true;rlWipes++;clearTimeout(rlSaveT);RLDB.del().catch(()=>{})});
for(const ev of ['pointerup','pointercancel'])document.addEventListener(ev,()=>{rlTouch=performance.now();rlWetSaved=false},{capture:true,passive:true});
document.addEventListener('pointerdown',()=>{rlWallRev++;rlWiped=false},{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(rlSaveT);rlSaveNow(true)}});
addEventListener('pagehide',()=>{clearTimeout(rlSaveT);rlSaveNow(true)});
/* restore once the first (debounced) layout has settled */
(()=>{let n=0;const go=()=>{if(W&&H&&cur&&inkG.length>1){setTimeout(rlRestore,350);return}if(++n<60)setTimeout(go,100);else rlRestored=true};go()})();

/* ---------- BACK BUTTON (called by the Android app): close what is open before leaving ---------- */
let rlBackAt=0;
window.rlBack=function(){
 try{
  if(document.querySelector('.sheet.open')){closeSheets();return true}
  const co=$('#coach');if(co&&!co.hidden){co.hidden=true;return true}
  const gd=$('#guide');if(gd&&!gd.hidden){guideDone();return true}
  if(playOn||playTail){stopPlayback(false);return true}
  if(inkG.some(v=>v)){const n=Date.now();if(n-rlBackAt<=2200){rlWiped=true;clearTimeout(rlSaveT);RLDB.del().catch(()=>{})}/* leaving on purpose: next launch starts clean */
  if(n-rlBackAt>2200){rlBackAt=n;clearTimeout(rlSaveT);rlSaveNow(true);(()=>{const t=$('#toast');t.textContent='Press back again to leave. The wall will be cleared';t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2200)})();return true}}
 }catch(_){}
 return false};

/* BACK GUARD for app builds whose Java only knows canGoBack()/goBack(): keep one extra history entry while Back has
   something to do (an open sheet, help, replay, or ink on the wall), so the press comes here as a 'popstate'.
   With nothing to do (or during the 'press again to leave' window) the entry is removed, so the next press leaves the app.
   Newer app builds call rlBack() directly; this then just sits harmlessly. */
let rlGuard=false,rlIgnorePop=0;
function rlNeedGuard(){try{
 if(document.querySelector('.sheet.open'))return true;
 const co=$('#coach');if(co&&!co.hidden)return true;
 const gd=$('#guide');if(gd&&!gd.hidden)return true;
 if(playOn||playTail)return true;
 if(Date.now()-rlBackAt>2200&&inkG.some(v=>v))return true;
}catch(_){}return false}
function rlGuardSync(){const need=rlNeedGuard();
 if(need&&!rlGuard){try{history.pushState({rlg:1},'');rlGuard=true}catch(_){}}
 else if(!need&&rlGuard){rlGuard=false;rlIgnorePop++;try{history.back()}catch(_){rlIgnorePop--}}}
if(/[?&]app=android/.test(location.search)){
 addEventListener('popstate',()=>{if(rlIgnorePop>0){rlIgnorePop--;return}rlGuard=false;window.rlBack();setTimeout(rlGuardSync,0)});
 setInterval(rlGuardSync,400);
 for(const ev of ['click','pointerup'])document.addEventListener(ev,()=>setTimeout(rlGuardSync,60),{capture:true,passive:true});
}

}
