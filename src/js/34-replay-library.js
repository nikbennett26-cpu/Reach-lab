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
const RL_LAYERS=()=>({baked,idm,ghost,ghostC,smearC,...(overOn?{overL}:{})});
let rlSaveT=0,rlSaveBusy=false,rlSaveAgain=false,rlRestored=false,rlWiped=false,rlWallRev=0;
const rlBlob=c=>new Promise(r=>{try{c.toBlob(b=>r(b),'image/png')}catch(_){r(null)}});
function rlWallToken(){return {rev:rlWallRev,surf:cur?.id,W,H,dpr}}
function rlIsSameWall(t){return t.rev===rlWallRev&&t.surf===cur?.id&&t.W===W&&t.H===H&&t.dpr===dpr&&!rlWiped&&!playOn&&!playTail&&!down}
async function rlSaveNow(force){
 if(!rlRestored||!W||!H||!cur||rlWiped||/^localphoto/.test(cur.id)||playOn||playTail)return;
 if(down||!force&&drips.length){rlAutoSave();return}/* don't capture a partly committed stroke */
 if(rlSaveBusy){rlSaveAgain=true;return}
 rlSaveBusy=true;
 const t=rlWallToken();
 try{
  if(!inkG.some(v=>v)&&!overOn){if(rlIsSameWall(t))await RLDB.del();return}
  const L=RL_LAYERS(),layers={},pigment=inkG.slice(),colours=colG.slice(),wash=washG.slice();
  for(const k in L){
   const c=L[k].c;if(c&&c.width&&c.height)layers[k]=await rlBlob(c);
   if(!rlIsSameWall(t))return;
  }
  if(!layers.baked)return;
  await RLDB.put({v:1,surf:t.surf,W:t.W,H:t.H,dpr:t.dpr,t:Date.now(),layers,inkG:pigment,colG:colours,washG:wash});
  if(rlWiped)await RLDB.del();/* left or wiped while the transaction was running */
 }catch(e){try{console.warn('autosave',e)}catch(_){}}
 finally{rlSaveBusy=false;if(rlSaveAgain){rlSaveAgain=false;rlAutoSave()}}
}
function rlAutoSave(){rlWallRev++;clearTimeout(rlSaveT);rlSaveT=setTimeout(rlSaveNow,1200)}
async function rlRestore(){
 const t=rlWallToken(),decoded=[];
 try{
  const st=await RLDB.get();
  if(!st||st.v!==1||!rlIsSameWall(t))return;
  if(!(Date.now()-st.t<6*36e5)){RLDB.del().catch(()=>{});return}/* stale: an old wall never comes back */
  if(st.surf!==t.surf||st.W!==t.W||st.H!==t.H||Math.abs(st.dpr-t.dpr)>1e-6||st.inkG.length!==inkG.length)return;
  const L=RL_LAYERS();
  // Decode first. Never paint half an old wall over a new stroke or surface.
  for(const k in st.layers){
   const o=k==='overL'?overL:L[k],b=st.layers[k];if(!o||!b||k!=='overL'&&!o.c.width)continue;
   const im=await createImageBitmap(b,{premultiplyAlpha:'none'});decoded.push([o,im]);
   if(!rlIsSameWall(t))return;
  }
  smearOn=true;
  for(const [o,im] of decoded){
   if(o===overL){putOverPaint180(im);continue}
   if(im.width!==o.c.width||im.height!==o.c.height)continue;
   const x=o.x;x.save();x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='copy';x.globalAlpha=1;x.drawImage(im,0,0);x.restore()
  }
  inkG.set(st.inkG);for(let i=0;i<colG.length;i++)colG[i]=st.colG[i];if(st.washG&&st.washG.length===washG.length)washG.set(st.washG);
  g3Dirty=true;lForce=true;slForce=true;dirty=true;try{compose()}catch(_){}
 }catch(e){try{console.warn('restore',e)}catch(_){}}
 finally{for(const [,im] of decoded)if(im.close)im.close();rlRestored=true}
}
$('#wipeT').addEventListener('click',()=>{rlWiped=true;clearTimeout(rlSaveT);RLDB.del().catch(()=>{})});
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
  if(n-rlBackAt>2200){rlBackAt=n;clearTimeout(rlSaveT);rlSaveNow(true);(()=>{const t=$('#toast');t.textContent='Press back again to leave — the wall will be cleared';t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2200)})();return true}}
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
