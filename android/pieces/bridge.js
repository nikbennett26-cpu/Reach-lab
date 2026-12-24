/* Handstyle Studio Pieces inside the Android app. The page itself is copied in unchanged from docs/pieces at build time and this file is added at its end.
   A WebView has no share sheet and ignores download links, so pictures go through the app's own save bridge; and Back saves the piece before it leaves. */
(()=>{
 const el=id=>document.getElementById(id);let sayT=0;const say=m=>{const t=el('toast');if(!t)return;t.textContent=m;t.style.opacity=1;clearTimeout(sayT);sayT=setTimeout(()=>{t.style.opacity=0},3200)};
 let busy=false;
 const b64=b=>new Promise((y,n)=>{const r=new FileReader();r.onload=()=>y(String(r.result).split(',')[1]||'');r.onerror=n;r.readAsDataURL(b)});
 async function keepPicture(url,name){
  const B=window.AndroidBridge;if(busy||!B||!B.begin)return;busy=true;
  try{
   say('Saving to phone');const blob=await (await fetch(url)).blob(),file=name.replace(/(\.\w+)$/,'-'+Date.now()+'$1'),id=String(B.begin(file,blob.type||'image/png')||'');
   if(!id){say('Couldn’t start saving on this phone');return}
   for(let o=0;o<blob.size;o+=786432)if(!B.append(id,await b64(blob.slice(o,o+786432)))){try{B.cancel(id)}catch(_){}say('Saving failed. Your phone may be full');return}
   const [ok,msg]=await new Promise(y=>{const t=setTimeout(()=>y([false,'Check your Gallery for the picture']),180000);window.__rlSaveDone=(a,m)=>{clearTimeout(t);window.__rlSaveDone=null;y([!!a,String(m||'')])};B.finish(id,false)});
   say(msg?msg.replace(/\//g,' › '):ok?'Saved to phone':'Couldn’t save the picture')
  }catch(_){say('Couldn’t save the picture')}finally{busy=false}
 }
 const click=HTMLAnchorElement.prototype.click;
 HTMLAnchorElement.prototype.click=function(){if(window.AndroidBridge&&this.hasAttribute('download')&&/^(blob|data):/.test(this.href))keepPicture(this.href,this.download||'piece.png');else click.call(this)};

 /* back to the start screen, with the piece saved first */
 /* the page's own functions are private to it, so it is asked to save the way a phone asks when an app goes into the background, and its writes are watched until they finish */
 let writes=0,lastW=0;const tr=IDBDatabase.prototype.transaction;
 IDBDatabase.prototype.transaction=function(...a){const t=tr.apply(this,a);if(a[1]==='readwrite'){writes++;lastW=performance.now();const e=()=>{writes--;lastW=performance.now()};t.addEventListener('complete',e);t.addEventListener('abort',e)}return t};
 async function savePiece(){const t0=performance.now();lastW=0;Object.defineProperty(document,'hidden',{value:true,configurable:true});try{document.dispatchEvent(new Event('visibilitychange'))}finally{delete document.hidden}
  for(;;){await new Promise(r=>setTimeout(r,60));const n=performance.now();if(n-t0>3000||!writes&&n-Math.max(lastW,t0)>(lastW?250:900))return}}
 let going=false;
 async function leave(straight){if(going)return;going=true;try{await savePiece()}catch(_){}/* step back rather than open a new one, so Back on the start screen still closes the app */if(straight===true)try{sessionStorage.setItem('hsSkip','1')}catch(_){}const home='../index.html?app=android';if(history.length>(armed?2:1)&&/from=start/.test(location.search)){setTimeout(()=>location.replace(home),1500);history.go(armed?-2:-1)}else location.replace(home)}
 let armed=false;const arm=()=>{if(!armed){armed=true;history.pushState({hs:1},'')}};addEventListener('pointerdown',arm,true);
 addEventListener('popstate',()=>{armed=false;
  const shut=[['ex','exX'],['gal','gX']].find(([a])=>el(a)&&!el(a).hidden);
  if(shut){el(shut[1]).click();arm();return}
  if(document.querySelector('.panel:not([hidden])')){document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));arm();return}
  leave()});
 const old=document.querySelector('#intro a');if(old){old.removeAttribute('target');old.href='#';old.onclick=e=>{e.preventDefault();leave()}}
 const more=el('pMore'),h=more&&more.querySelector('h2');if(h){const b=document.createElement('button');b.className='go';b.id='goTagging';b.textContent='Go Tagging';b.onclick=()=>leave(true);h.after(b)}
 /* the choice was already made on the app's start screen: no second one */
 if(/[?&]from=start/.test(location.search)){const go=()=>setTimeout(()=>{const i=el('intro');if(i&&!i.hidden)el('introGo').click()},250);document.readyState==='complete'?go():addEventListener('load',go)}
})();
