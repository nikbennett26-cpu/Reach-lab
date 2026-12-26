/* ---------- wall pictures on the website (743) ----------
   The Android app carries every picture inside its page. The website used to as well, which made one page of 18.6 MB: now it sends a small page, and the pictures of a wall
   (photo, mask, sign, grooves) are fetched when that wall is wanted. Ink is mixed into the wall's own picture, so a wall must never be shown, or written on, before all of
   its pictures are there. A picture packed in the page (data:) loads at once, as before, and none of this does anything. */
const ART743={};
function artSrc743(id,im,src){if(!src)return;if(src.startsWith('data:')){im.src=src;return}(ART743[id]||(ART743[id]=[])).push({im,src,ok:false,p:null})}
function artGet743(a){return a.p||(a.p=new Promise((ok,no)=>{a.im.addEventListener('load',()=>{a.ok=true;ok()},{once:true});a.im.addEventListener('error',()=>{a.p=null;no(new Error('picture'))},{once:true});a.im.src=a.src}))}
/* a phone is only used upright: it never needs the wide pictures */
const artWide743=()=>innerWidth>innerHeight||!(matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<600);
/* what is still missing for a wall: a promise, or null when it is all here */
function wallArt743(id){const l=[id,...(artWide743()?[id+'L']:[])].flatMap(k=>ART743[k]||[]).filter(a=>!a.ok);return l.length?Promise.all(l.map(artGet743)):null}
let artPick743=0;
/* pick a wall: straight away if its pictures are here, or as soon as they are */
function pickWall743(s,then){const n=++artPick743,w=wallArt743(s.id),go=()=>{if(n!==artPick743)return;if(down){setTimeout(go,120);return}goSurface(s);if(then)then()};if(!w){go();return}
 const t=setTimeout(()=>{if(n===artPick743)toast('Loading the wall')},350);w.then(()=>{clearTimeout(t);go()},()=>{clearTimeout(t);if(n===artPick743)toast('That wall didn’t load. Check your connection, then pick it again')})}
/* small pictures for the wall cards, so the list is complete before any wall has been fetched. Empty in the app (tools/cards.mjs makes them) */
const CARD743=@@CARDS@@;
