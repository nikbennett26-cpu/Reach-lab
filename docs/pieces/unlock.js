/* One unlock for both apps. The tagging app and this one live at the same address, so they share the same saved unlock (rlPro):
   whoever has unlocked one has unlocked both. The checks are the tagging app's own (src/js/29c-paywall.js); tools/unlock-both.test.mjs
   fails if the keys, codes or addresses here ever differ from it. */
(()=>{
const RL_PUB={"kty":"EC","x":"ag9cZGsJRFLPtcfeYLOqioEBpZF5iCeT-SXEgE_Nmrc","y":"rhHbOIpeMF7XiYEOCu30RiOmIQ3cmgelL9Mw61H30GQ","crv":"P-256"};
const RL_REVOKED=[];
const RL_ALPHA='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const STRIPE_LINK='https://buy.stripe.com/fZu9ATe0q8pE3WT3sbds400',UNLOCK_API='https://broken-tree-c0c3handstyle-unlock.nikbennett26.workers.dev';
const get=k=>{try{return localStorage.getItem(k)}catch{return null}},put=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{}};
const U=window.HSUnlock={say(){},changed(){},on:()=>get('rlPro')==='1',link:()=>{const c=get('rlBuyCode');return c?'https://handstylestudio.com/app/?unlock='+c:''},
 price(){let p='';try{p=String(window.RLBilling?.price?.()||'')}catch{}return p||'£1.99'},
 set(on){if(on===U.on())return;put('rlPro',on?'1':null);U.changed()},
 async redeem(str){str=String(str||'').trim().replace(/^.*[?&]unlock=/,'').replace(/[&#].*$/,'');const r=await check(str);
  if(r==='nocrypto')U.say('Codes need a secure page. Open the app from its web link.');else if(r==='revoked')U.say('That code has been switched off.');else if(r==='bad')U.say('That code is not right. Check it and try again.');
  else{put('rlCode',r);put('rlBuyCode',str)/* a device unlocked by a link can hand it on too (805) */;U.set(true);U.say('Both apps unlocked. Thank you!');return true}return false},
 buy(){const B=window.RLBilling;try{if(B&&B.price&&B.price()){B.buy();return}}catch{U.say('Could not start the purchase.');return}
  const url=STRIPE_LINK+'?client_reference_id='+ref();let w=null;try{w=window.open(url,'_blank')}catch{}if(!w)location.href=url},
 restore(){try{window.RLBilling.restore()}catch{U.say('Could not check for a purchase.')}}};
function bytes(str){const s=String(str||'').toUpperCase().replace(/[^A-Z2-9]/g,'');let v=0,bits=0;const out=[];for(const ch of s){const i=RL_ALPHA.indexOf(ch);if(i<0)return null;v=(v<<5)|i;bits+=5;if(bits>=8){out.push((v>>>(bits-8))&255);bits-=8}v&=0xffff}return out.length===70?Uint8Array.from(out):null}
async function check(str){try{const b=bytes(str);if(!b)return'bad';if(!crypto?.subtle)return'nocrypto';const id=b.slice(0,6),hex=[...id].map(x=>x.toString(16).padStart(2,'0')).join('');if(RL_REVOKED.includes(hex))return'revoked';
 const k=await crypto.subtle.importKey('jwk',RL_PUB,{name:'ECDSA',namedCurve:'P-256'},false,['verify']);return await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},k,b.slice(6),id)?hex:'bad'}catch{return'bad'}}
/* paying happens in a separate browser page: it carries a random number, and the unlock service is asked about it when this page is back in front */
const saved=()=>{try{const r=JSON.parse(get('rlBuyRef')||'null');return r&&Date.now()-r.t<2*864e5?r:null}catch{return null}};
function ref(){let r=saved();if(!r){r={id:Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join(''),t:Date.now()};put('rlBuyRef',JSON.stringify(r))}return r.id}
let busy=false;async function paid(){const r=saved();if(busy||U.on()||!r)return;busy=true;try{for(let k=0;k<6&&!document.hidden;k++){const q=await fetch(UNLOCK_API+'/ref?ref='+encodeURIComponent(r.id)).catch(()=>null),j=q?await q.json().catch(()=>({})):{};
 if(q&&q.ok&&j.code){put('rlBuyCode',j.code);if(await U.redeem(j.code)){put('rlBuyRef',null);U.paid?.()}return}if(q&&q.status===400)return;await new Promise(f=>setTimeout(f,4000))}}finally{busy=false}}
/* unlocked in the tagging app in another tab, or while this page was away */
let was=U.on();const look=()=>{if(U.on()!==was){was=U.on();U.changed()}};addEventListener('storage',look);addEventListener('pageshow',look);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){look();setTimeout(paid,800)}});setTimeout(paid,2500);
/* called by the Android app */
window.rlProResult=(ok,msg)=>{if(ok){U.set(true);U.say('Both apps unlocked. Thank you!')}else if(msg)U.say(msg)};
window.rlProSync=on=>{if(!on&&get('rlCode'))return;/* unlocked by a code, not by Play: Play saying no must not lock it again */U.set(!!on)};
})();
