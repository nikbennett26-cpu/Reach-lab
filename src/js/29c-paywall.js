/* PAYWALL. Free for everyone: the 8 mm bullet marker, the 3 mm squeezer, the black and white plastic walls, a standard black and a standard white ink,
   plus wipe, buff, dry, share and record. Everything else (other pens, other walls, the Brew Lab) is one one-time Pro unlock.
   The purchase itself runs in the Android app (window.RLBilling, see BillingBridge.java). */
const RL_DEV_UNLOCK=false;/* test unlock (tap the version line in More 7 times): OFF for the Play release. Set true only for private test builds. */
function proOn(){try{return localStorage.getItem('rlPro')==='1'}catch(_){return false}}
function freePenId(id){return id==='otr4001e'||id==='eptroller3'}
function freeSurfId(id){return id==='plastic'||id==='wplastic'}
function penLocked(p){return !proOn()&&!freePenId(p.id)}
function surfLocked(s){return !proOn()&&!freeSurfId(s.id)}
function proSet(on){try{on?localStorage.setItem('rlPro','1'):localStorage.removeItem('rlPro')}catch(_){}
 if(!on){/* locked again: fall back to the free pen and wall */if(!freePenId(pen.id)){pen=PENS.find(p=>p.id==='eptroller3')||pen;color=pen.colors[0]}if(!freeSurfId(cur.id)){const w=SURF_UI.find(s=>s.id==='wplastic');if(w)goSurface(w)}}
 try{renderRack();renderSurfs();renderFill();renderColors();renderTop();renderReact();save()}catch(_){}}
let _std=false;
/* the two standard inks everybody gets: plain black and plain white, mixed the same way as a Brew Lab batch */
function ensureStd(){if(_std)return;_std=true;for(const[id,name,pig]of[['std-black','Black ink','nig'],['std-white','White ink','tio2']]){try{const m={base:'alcohol',pot:65,bind:25,thin:35,pigs:new Set([pig]),add:new Set(),amt:{}},r=mixRead(m);
 BOTTLES.push({id,brand:'Standard',name,ink:r.t,colors:[r.mc],props:r.pr,humect:0,gloss:0,shift:0,shake:r.kd==='paint'?1:0,juice:+r.juice.toFixed(2),label:name+' — standard mix',note:'Standard mix',recipe:{base:'alcohol',pot:65,bind:25,thin:35,pigs:[pig],amt:{[pig]:1},add:[]}})}catch(e){}}}
function showPay(why){const w=$('#payWhy');if(w)w.textContent=why||'';let pr='';try{pr=window.RLBilling&&window.RLBilling.price?String(window.RLBilling.price()||''):''}catch(_){}$('#payBuy').textContent=pr?'Unlock for '+pr:'Unlock';closeSheets();openSheet('paySheet')}
function payBuy(){const B=window.RLBilling;if(!B){toast('Buying is not available in this build.');return}try{B.buy()}catch(_){toast('Could not start the purchase.')}}
function payRestore(){const B=window.RLBilling;if(!B){toast('Restoring is not available in this build.');return}try{B.restore()}catch(_){toast('Could not check for a purchase.')}}
/* called by the Android app */
window.rlProResult=(ok,msg)=>{if(ok){proSet(true);closeSheets();toast('ReachLab unlocked. Thank you!')}else if(msg)toast(msg)};
window.rlProSync=on=>{if(!!on!==proOn())proSet(!!on)};
$('#payBuy').addEventListener('click',payBuy);$('#payRestore').addEventListener('click',payRestore);$('#payNo').addEventListener('click',closeSheets);
{let n=0,t=0;const bt=$('#buildTag');if(bt)bt.addEventListener('click',()=>{if(!RL_DEV_UNLOCK)return;const now=Date.now();n=now-t<1500?n+1:1;t=now;if(n>=7){n=0;proSet(!proOn());toast(proOn()?'Pro test unlock ON':'Pro test unlock OFF')}})}
