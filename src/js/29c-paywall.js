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
function ensureStd(){if(_std)return;_std=true;/* THE INK SHELF (Brew Lab is off for now): three kinds of ink, six colours each. Free: black and white */
 const KINDS=[['alcohol','alcohol','Alcohol ink',{red:'sred',navy:'indg',violet:'gv',black:'nig'}],['oil','oil','Oil-based paint',{black:'cblk',white:'tio2',red:'cadred',blue:'ultrab',yellow:'hansa',silver:'alu'}],['paint','paint','Paint',{black:'cblk',white:'tio2',red:'cadred',blue:'ultrab',yellow:'hansa',silver:'alu'}]];
 const NAMES={silver:'Silver',white:'White',black:'Black',red:'Red',blue:'Blue',yellow:'Yellow',navy:'Royal blue',violet:'Violet'};/* alcohol ink: deep run colours (On The Run style): red, blue, dark blue, violet, black. Paints: light to dark */const ORDER={alcohol:['red','navy','violet','black'],oil:['white','silver','yellow','red','blue','black'],paint:['white','silver','yellow','red','blue','black']};
 for(const[k,base,kn,pg]of KINDS)for(const c of ORDER[k]){const pig=pg[c],id=k==='alcohol'&&c==='black'?'std-black':k==='alcohol'&&c==='white'?'std-white':'std-'+k+'-'+c;try{const pot=base==='alcohol'?78:75,bind=base==='alcohol'?25:28,thin=base==='alcohol'?35:30,m={base,pot,bind,thin,pigs:new Set([pig]),add:new Set(),amt:{[pig]:1}},r=mixRead(m);
  const DEEP={red:'#850b18',violet:'#3c0c8f',navy:'#1a1490'}/* cherry red, bright violet, royal blue (reference: Brewinc Berry Mental, Blackberry/Royal Berry, Regal Blue) *//* real run inks are deeper than the mixer made them */;if(k==='alcohol'&&DEEP[c]){r.mc=DEEP[c];if(c!=='red'){/* every alcohol colour is the same ink with a different dye: the blue's pigment made a different ink type that beaded into bobbly lines */const rr=mixRead({base,pot,bind,thin,pigs:new Set([pg.red]),add:new Set(),amt:{[pg.red]:1}});r.t=rr.t;r.pr=rr.pr;r.kd=rr.kd;r.juice=rr.juice}}const VIV={white:'#f8f8f5',yellow:'#ffcc00',red:'#e01b1b',blue:'#1446d6',black:'#121212'}/* paint: bright, saturated, glossy */;if(k==='paint'&&VIV[c])r.mc=VIV[c];BOTTLES.push({id,brand:'Standard',kind:kn,free:c==='black'||(c==='white'&&k!=='alcohol')||(k==='alcohol'&&c==='black'),name:NAMES[c]+' · '+kn,ink:r.t,colors:[r.mc],props:r.pr,humect:0,gloss:k==='paint'?1:0,shift:0,shake:r.kd!=='dye'?1:0,juice:+r.juice.toFixed(2),label:NAMES[c]+' '+kn.toLowerCase(),note:kn,recipe:{base,pot,bind,thin,pigs:[pig],amt:{[pig]:1},add:[]}})}catch(e){}}ensureShiftInk()}
function ensureChrome(){}
/* COLOUR-CHANGE INK (reference: FAT / Jetshit clips): goes on almost black, and as the solvent flashes off it develops into neon yellow over a few seconds. Its runs stay dark and the letters keep a dark edge. Same ink as the other alcohol colours, only the colour differs. */
function ensureShiftInk(){/* the dark-to-neon colour-change ink is withdrawn: drop its bottle, and empty any pen still holding it back to plain black */try{for(let i=BOTTLES.length-1;i>=0;i--)if(BOTTLES[i].id==='std-alcohol-shift')BOTTLES.splice(i,1);const K=BOTTLES.find(b=>b.id==='std-black');for(const p of PENS)if(p.fill==='std-alcohol-shift'||p.dryCol){p.dryCol=null;p.shift=0;if(K&&p.fill==='std-alcohol-shift'){p.fill=K.id;p.ink=K.ink;p.colors=K.colors.slice();p.inkLabel=K.label}}}catch(_){}}
/* a ready-made chrome paint for Pro: silver flake in a paint base, mixed like a Brew Lab batch (K-60 / mercury chrome style) */
let _chr=false;
function showPay(why){const w=$('#payWhy');if(w)w.textContent=why||'';let pr='';try{pr=window.RLBilling&&window.RLBilling.price?String(window.RLBilling.price()||''):''}catch(_){}$('#payBuy').textContent=pr?'Unlock for '+pr:(stripeReady()?'Unlock for £1.99':'Unlock');closeSheets();openSheet('paySheet')}
function payBuy(){const B=window.RLBilling;if(!B||!(B.price&&B.price())){payStripe();return}try{B.buy()}catch(_){toast('Could not start the purchase.')}}
function payRestore(){const B=window.RLBilling;if(!B){toast('Restoring is not available in this build.');return}try{B.restore()}catch(_){toast('Could not check for a purchase.')}}
/* called by the Android app */
window.rlProResult=(ok,msg)=>{if(ok){proSet(true);closeSheets();toast('Handstyle Studio unlocked. Thank you!')}else if(msg)toast(msg)};
/* UNLOCK CODES: a code is 6 random bytes plus an ECDSA signature of them, made privately with tools/make-code.mjs. The app only holds the public key, so it can check a code but never make one. Works on any device, no server. RL_REVOKED lists code ids (hex) that stop working in a newer version. */
const RL_PUB={"kty":"EC","x":"ag9cZGsJRFLPtcfeYLOqioEBpZF5iCeT-SXEgE_Nmrc","y":"rhHbOIpeMF7XiYEOCu30RiOmIQ3cmgelL9Mw61H30GQ","crv":"P-256"};
const RL_REVOKED=[];
const RL_ALPHA='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function codeBytes(str){const s=String(str||'').toUpperCase().replace(/[^A-Z2-9]/g,'');let v=0,bits=0;const out=[];for(const ch of s){const i=RL_ALPHA.indexOf(ch);if(i<0)return null;v=(v<<5)|i;bits+=5;if(bits>=8){out.push((v>>>(bits-8))&255);bits-=8}v&=0xffff}return out.length===70?Uint8Array.from(out):null}
async function codeCheck(str){try{const b=codeBytes(str);if(!b||!(crypto&&crypto.subtle))return b===null?'bad':'nocrypto';const id=b.slice(0,6),sig=b.slice(6),hex=[...id].map(x=>x.toString(16).padStart(2,'0')).join('');if(RL_REVOKED.includes(hex))return 'revoked';const k=await crypto.subtle.importKey('jwk',RL_PUB,{name:'ECDSA',namedCurve:'P-256'},false,['verify']);return(await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},k,sig,id))?hex:'bad'}catch(_){return 'bad'}}
async function redeemCode(str){str=String(str||'').trim().replace(/^.*[?&]unlock=/,'').replace(/[&#].*$/,'');const r=await codeCheck(str);if(r==='nocrypto'){toast('Codes need a secure page (https). Open the app from its web link.');return false}if(r==='revoked'){toast('That code has been switched off.');return false}if(r==='bad'||r.length!==12){toast('That code is not right. Check it and try again.');return false}try{localStorage.setItem('rlCode',r)}catch(_){}proSet(true);closeSheets();toast('Handstyle Studio unlocked. Thank you!');return true}
function codeHeld(){try{return !!localStorage.getItem('rlCode')}catch(_){return false}}
window.rlProSync=on=>{if(!on&&codeHeld())return;/* unlocked by a code, not by Play: Play saying no must not lock it again */if(!!on!==proOn())proSet(!!on)};
{const inp=$('#payCode'),go=$('#payCodeGo');if(go)go.addEventListener('click',async()=>{go.disabled=true;await redeemCode(inp.value);go.disabled=false});
 try{const u=new URL(location.href),c=u.searchParams.get('unlock');if(c){u.searchParams.delete('unlock');history.replaceState(null,'',u.pathname+(u.search||'')+u.hash);setTimeout(()=>redeemCode(c),700)}}catch(_){}}
$('#payBuy').addEventListener('click',payBuy);$('#payRestore').addEventListener('click',payRestore);$('#payNo').addEventListener('click',closeSheets);
{let n=0,t=0;const bt=$('#buildTag');if(bt)bt.addEventListener('click',()=>{if(!RL_DEV_UNLOCK)return;const now=Date.now();n=now-t<1500?n+1:1;t=now;if(n>=7){n=0;proSet(!proOn());toast(proOn()?'Pro test unlock ON':'Pro test unlock OFF')}})}
/* STRIPE (web, iPad, and the APK until it's on Google Play): Unlock opens Stripe's checkout. Stripe sends the buyer back to
   handstylestudio.com/app/?paid=<checkout id>; the unlock service checks with Stripe that it was paid and returns an unlock
   code, which is redeemed here and shown as a link for the buyer's other devices. */
const STRIPE_LINK='https://buy.stripe.com/fZu9ATe0q8pE3WT3sbds400',UNLOCK_API='https://broken-tree-c0c3handstyle-unlock.nikbennett26.workers.dev';
function stripeReady(){return /^https:\/\//.test(UNLOCK_API)}
/* The Android app and iPad home-screen app pay in a separate browser, so they tag the checkout with their own random ref and
   ask the unlock service about it whenever they come back to the front. */
function buyRef(){try{let r=JSON.parse(localStorage.getItem('rlBuyRef')||'null');if(!r||Date.now()-r.t>2*864e5){const a=new Uint8Array(16);crypto.getRandomValues(a);r={id:Array.from(a,b=>b.toString(16).padStart(2,'0')).join(''),t:Date.now()};localStorage.setItem('rlBuyRef',JSON.stringify(r))}return r.id}catch(_){return ''}}
function payStripe(){if(!stripeReady()){toast('Buying opens soon.');return}const ref=buyRef(),url=STRIPE_LINK+(ref?'?client_reference_id='+ref:'');try{const w=window.open(url,'_blank');if(!w)location.href=url}catch(_){location.href=url}}
let refBusy=false;
async function checkBuyRef(){if(refBusy||proOn())return;let r;try{r=JSON.parse(localStorage.getItem('rlBuyRef')||'null')}catch(_){}if(!r||!stripeReady())return;if(Date.now()-r.t>2*864e5){try{localStorage.removeItem('rlBuyRef')}catch(_){}return}
 refBusy=true;try{for(let k=0;k<6&&!document.hidden;k++){const q=await fetch(UNLOCK_API.replace(/\/$/,'')+'/ref?ref='+encodeURIComponent(r.id)).catch(()=>null);const j=q?await q.json().catch(()=>({})):{};
  if(q&&q.ok&&j.code){if(await redeemCode(j.code)){try{localStorage.setItem('rlBuyCode',j.code);localStorage.removeItem('rlBuyRef')}catch(_){}showMyCode(j.code)}return}
  if(q&&q.status===400)return;await new Promise(f=>setTimeout(f,4000))}}finally{refBusy=false}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(checkBuyRef,800)});setTimeout(checkBuyRef,2500);
function showMyCode(code){const link='https://handstylestudio.com/app/?unlock='+code;let d=document.getElementById('myCode');if(!d){d=document.createElement('div');d.id='myCode';d.setAttribute('role','dialog');d.setAttribute('aria-label','Your unlock');document.body.appendChild(d)}
 d.innerHTML='<div class="mcBox"><b>Unlocked. Thank you!</b><p>Keep this link. Open it on your other devices to unlock them too. For an app on your home screen, copy it and paste it into Unlock, then Have an unlock code.</p><input readonly><div class="row"><button class="btn pri" type="button">Copy link</button><button class="btn" type="button">Done</button></div></div>';
 const inp=d.querySelector('input'),[cp,ok]=d.querySelectorAll('button');inp.value=link;cp.onclick=async()=>{try{await navigator.clipboard.writeText(link);toast('Link copied')}catch(_){inp.select();toast('Press and hold to copy')}};ok.onclick=()=>d.remove()}
async function claimPaid(session){toast('Payment received — unlocking…');for(let k=0;k<4;k++){try{const r=await fetch(UNLOCK_API.replace(/\/$/,'')+'/claim?session='+encodeURIComponent(session));const j=await r.json().catch(()=>({}));if(r.ok&&j.code){if(await redeemCode(j.code)){try{localStorage.setItem('rlBuyCode',j.code);localStorage.removeItem('rlBuyRef')}catch(_){}showMyCode(j.code)}return}if(r.status===400||r.status===404)break}catch(_){}await new Promise(r=>setTimeout(r,1500*(k+1)))}
 toast('We could not confirm the payment. Open the link in your Stripe receipt again, or get in touch.')}
try{const u=new URL(location.href),s=u.searchParams.get('paid');if(s){u.searchParams.delete('paid');history.replaceState(null,'',u.pathname+(u.search||'')+u.hash);if(stripeReady())setTimeout(()=>claimPaid(s),900)}}catch(_){}
