/* PAYWALL. Free for everyone: the 8 mm bullet marker, the 3 mm squeezer, the RZ30 broad paint marker (flat colours), the black and white plastic walls, a standard black and a standard white ink,
   plus wipe, buff, dry, share and record. Everything else (other pens, other walls, the Brew Lab) is one one-time Pro unlock.
   The purchase itself runs in the Android app (window.RLBilling, see BillingBridge.java). */
const RL_DEV_UNLOCK=false;/* test unlock (tap the version line in More 7 times): OFF for the Play release. Set true only for private test builds. */
function proOn(){try{return localStorage.getItem('rlPro')==='1'}catch(_){return false}}
function freePenId(id){return id==='otr4001e'||id==='eptroller3'||id==='bpm85'||(typeof id==='string'&&id.indexOf('ref_')===0)}
function freeSurfId(id){return id==='plastic'||id==='wplastic'}
function penLocked(p){return !proOn()&&!freePenId(p.id)}
function surfLocked(s){return !proOn()&&!freeSurfId(s.id)}
function proSet(on){try{on?localStorage.setItem('rlPro','1'):localStorage.removeItem('rlPro')}catch(_){}
 if(!on){/* locked again: fall back to the free pen and wall */if(!freePenId(pen.id)){pen=PENS.find(p=>p.id==='eptroller3')||pen;color=pen.colors[0]}if(!freeSurfId(cur.id)){const w=SURF_UI.find(s=>s.id==='wplastic');if(w)goSurface(w)}}
 if(on)ensureChrome();try{renderRack();renderSurfs();renderFill();renderColors();renderTop();renderReact();save()}catch(_){}}
let _std=false;
/* the two standard inks everybody gets: plain black and plain white, mixed the same way as a Brew Lab batch */
function ensureStd(){ensureChrome();if(_std)return;_std=true;for(const[id,name,pig]of[['std-black','Black ink','nig'],['std-white','White ink','tio2']]){try{const m={base:'alcohol',pot:65,bind:25,thin:35,pigs:new Set([pig]),add:new Set(),amt:{}},r=mixRead(m);
 BOTTLES.push({id,brand:'Standard',name,ink:r.t,colors:[r.mc],props:r.pr,humect:0,gloss:0,shift:0,shake:r.kd==='paint'?1:0,juice:+r.juice.toFixed(2),label:name+' — standard mix',note:'Standard mix',recipe:{base:'alcohol',pot:65,bind:25,thin:35,pigs:[pig],amt:{[pig]:1},add:[]}})}catch(e){}}}
/* a ready-made chrome paint for Pro: silver flake in a paint base, mixed like a Brew Lab batch (K-60 / mercury chrome style) */
let _chr=false;function ensureChrome(){if(_chr||!proOn())return;_chr=true;try{const rc={base:'paint',pot:75,bind:28,thin:30,pigs:['alu'],amt:{alu:1},add:[]},m={base:rc.base,pot:rc.pot,bind:rc.bind,thin:rc.thin,pigs:new Set(rc.pigs),add:new Set(),amt:rc.amt},r=mixRead(m);
 BOTTLES.push({id:'std-chrome',brand:'Standard',name:'Chrome paint',ink:r.t,colors:[r.mc],props:r.pr,humect:0,gloss:0,shift:0,shake:1,juice:+r.juice.toFixed(2),label:'Chrome paint — mirror silver',note:'Mirror chrome. Shake it well, best on smooth walls.',recipe:rc})}catch(e){_chr=false}}
function showPay(why){const w=$('#payWhy');if(w)w.textContent=why||'';let pr='';try{pr=window.RLBilling&&window.RLBilling.price?String(window.RLBilling.price()||''):''}catch(_){}$('#payBuy').textContent=pr?'Unlock for '+pr:'Unlock';closeSheets();openSheet('paySheet')}
function payBuy(){const B=window.RLBilling;if(!B){toast('Buying is not available in this build.');return}try{B.buy()}catch(_){toast('Could not start the purchase.')}}
function payRestore(){const B=window.RLBilling;if(!B){toast('Restoring is not available in this build.');return}try{B.restore()}catch(_){toast('Could not check for a purchase.')}}
/* called by the Android app */
window.rlProResult=(ok,msg)=>{if(ok){proSet(true);closeSheets();toast('Handstyle Studio unlocked. Thank you!')}else if(msg)toast(msg)};
/* UNLOCK CODES: a code is 6 random bytes plus an ECDSA signature of them, made privately with tools/make-code.mjs. The app only holds the public key, so it can check a code but never make one. Works on any device, no server. RL_REVOKED lists code ids (hex) that stop working in a newer version. */
const RL_PUB={"kty":"EC","x":"ag9cZGsJRFLPtcfeYLOqioEBpZF5iCeT-SXEgE_Nmrc","y":"rhHbOIpeMF7XiYEOCu30RiOmIQ3cmgelL9Mw61H30GQ","crv":"P-256"};
const RL_REVOKED=[];
const RL_ALPHA='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function codeBytes(str){const s=String(str||'').toUpperCase().replace(/[^A-Z2-9]/g,'');let v=0,bits=0;const out=[];for(const ch of s){const i=RL_ALPHA.indexOf(ch);if(i<0)return null;v=(v<<5)|i;bits+=5;if(bits>=8){out.push((v>>>(bits-8))&255);bits-=8}v&=0xffff}return out.length===70?Uint8Array.from(out):null}
async function codeCheck(str){try{const b=codeBytes(str);if(!b||!(crypto&&crypto.subtle))return b===null?'bad':'nocrypto';const id=b.slice(0,6),sig=b.slice(6),hex=[...id].map(x=>x.toString(16).padStart(2,'0')).join('');if(RL_REVOKED.includes(hex))return 'revoked';const k=await crypto.subtle.importKey('jwk',RL_PUB,{name:'ECDSA',namedCurve:'P-256'},false,['verify']);return(await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},k,sig,id))?hex:'bad'}catch(_){return 'bad'}}
async function redeemCode(str){const r=await codeCheck(str);if(r==='nocrypto'){toast('Codes need a secure page (https). Open the app from its web link.');return false}if(r==='revoked'){toast('That code has been switched off.');return false}if(r==='bad'||r.length!==12){toast('That code is not right. Check it and try again.');return false}try{localStorage.setItem('rlCode',r)}catch(_){}proSet(true);closeSheets();toast('Handstyle Studio unlocked. Thank you!');return true}
function codeHeld(){try{return !!localStorage.getItem('rlCode')}catch(_){return false}}
window.rlProSync=on=>{if(!on&&codeHeld())return;/* unlocked by a code, not by Play: Play saying no must not lock it again */if(!!on!==proOn())proSet(!!on)};
{const inp=$('#payCode'),go=$('#payCodeGo');if(go)go.addEventListener('click',async()=>{go.disabled=true;await redeemCode(inp.value);go.disabled=false});
 try{const u=new URL(location.href),c=u.searchParams.get('unlock');if(c){u.searchParams.delete('unlock');history.replaceState(null,'',u.pathname+(u.search||'')+u.hash);setTimeout(()=>redeemCode(c),700)}}catch(_){}}
$('#payBuy').addEventListener('click',payBuy);$('#payRestore').addEventListener('click',payRestore);$('#payNo').addEventListener('click',closeSheets);
{let n=0,t=0;const bt=$('#buildTag');if(bt)bt.addEventListener('click',()=>{if(!RL_DEV_UNLOCK)return;const now=Date.now();n=now-t<1500?n+1:1;t=now;if(n>=7){n=0;proSet(!proOn());toast(proOn()?'Pro test unlock ON':'Pro test unlock OFF')}})}
