/* Handstyle Studio Pieces inside the Android app. The page itself is copied in unchanged from docs/pieces at build time and this file is added at its end.
   A WebView has no share sheet and ignores download links, so pictures go through the app's own save bridge; and Back saves the piece before it leaves. */
(()=>{
 const el=id=>document.getElementById(id);let sayT=0;const toast=m=>{const t=el('toast');if(!t)return;t.textContent=m;t.style.opacity=1;clearTimeout(sayT);sayT=setTimeout(()=>{t.style.opacity=0},3200)};
 let busy=false;
 const b64=b=>new Promise((y,n)=>{const r=new FileReader();r.onload=()=>y(String(r.result).split(',')[1]||'');r.onerror=n;r.readAsDataURL(b)});
 /* a file over to the phone in pieces. The app's bridge comes in two kinds (819): the newer one gives every file a job number and reports back later, the older one (the test app's) answers "1", takes the pieces without a number and answers at once. Asking the older one the newer way fails on every picture */
 async function native(blob,name,share){
  const B=window.AndroidBridge,id=String(B.begin(name,blob.type||'image/png')||''),old=id==='1';if(!id)return[false,'Couldn’t start saving on this phone'];
  for(let o=0;o<blob.size;o+=786432){const p=await b64(blob.slice(o,o+786432));if(!(old?B.append(p):B.append(id,p))){try{old?B.cancel():B.cancel(id)}catch(_){}return[false,'Saving failed. Your phone may be full']}}
  if(old){const r=String(B.finish(!!share)||'0');return[r[0]==='1',r.slice(1)]}
  return new Promise(y=>{const t=setTimeout(()=>y(share?[true,'']:[false,'Check your Gallery for the picture']),share?20000:180000);window.__rlSaveDone=(a,m)=>{clearTimeout(t);window.__rlSaveDone=null;y([!!a,String(m||'')])};B.finish(id,!!share)})}
 async function keepPicture(blob,name,say=toast){
  const B=window.AndroidBridge;if(!B||!B.begin){say('This version can’t save pictures. Update the app and try again');return}if(busy){say('Still saving the last one. Try again in a moment');return}busy=true;
  try{say('Saving to phone');if(typeof blob==='string')blob=await (await fetch(blob)).blob();const [ok,msg]=await native(blob,name.replace(/(\.\w+)$/,'-'+Date.now()+'$1'),false);
   say(msg?msg.replace(/\//g,' › '):ok?'Saved to phone':'Couldn’t save the picture')
  }catch(_){say('Couldn’t save the picture')}finally{busy=false}
 }
 /* the photo studio lies over everything, the messages too, so it is told the outcome and shows it itself (818) */
 window.HSKeep=async(f,name)=>{let last='Couldn’t save the picture';await keepPicture(f,name,m=>{last=m});return last};
 const click=HTMLAnchorElement.prototype.click;
 HTMLAnchorElement.prototype.click=function(){if(window.AndroidBridge&&this.hasAttribute('download')&&/^(blob|data):/.test(this.href))keepPicture(this.href,this.download||'piece.png');else click.call(this)};

 /* a train goes to the phone's own share list, and one opened from a messenger is read out of the app (TrainFile.java) */
 const B=window.AndroidBridge,T=window.HSTrainFile;
 if(B&&B.begin)window.HSSend=async f=>{if(busy)return;busy=true;try{const [ok]=await native(f,f.name,true);if(!ok)throw 0}catch(_){toast('Couldn’t open the share list')}finally{busy=false}};
 const waiting=async()=>{const n=T?T.size():0;if(!n)return false;const p=[];try{for(let o=0;o<n;){const s=atob(T.read(o));if(!s.length)throw 0;p.push(Uint8Array.from(s,c=>c.charCodeAt(0)));o+=s.length}}catch(_){toast('That file wouldn’t open. Try it again');return true}T.done();await window.HSTrainIn(new File(p,'train.pdf'));return true};
 window.HSTrainCome=window.HSTrainWait=async()=>{const i=el('intro');if(i)i.hidden=true;if(!await waiting())toast('That file wouldn’t open. Try it again')};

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
  if(el('penUp')){dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));arm();return}
  const shut=[['studio159','exit159'],['ex','exX'],['train','tX'],['gal','gX']].find(([a])=>el(a)&&!el(a).hidden);
  if(shut){el(shut[1]).click();arm();return}
  if(document.querySelector('.panel:not([hidden]),#ledge.up')){document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));arm();return}
  leave()});
 const old=document.querySelector('#intro a');if(old){old.removeAttribute('target');old.href='#';old.onclick=e=>{e.preventDefault();leave()}}
 el('bMenu').onclick=()=>leave();el('goTagging').onclick=()=>leave(true);
 /* the choice was already made on the app's start screen: no second one */
 if(/[?&]from=start/.test(location.search)){const go=()=>setTimeout(()=>{const i=el('intro');if(i&&!i.hidden)el('introGo').click()},250);document.readyState==='complete'?go():addEventListener('load',go)}
})();
