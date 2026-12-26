/* The studio's own screen in the painting app: the same photo controls as the tagging app. It takes a finished picture of the piece, never the piece itself.
   open({base, wall, mask, keep, weather, surf, rough, p}): base a canvas, wall {w,h,data}, mask the paint alone (RGBA, same size as base), keep where the weather can reach, weather the wall's name in WEATHER682. */
const host=document.createElement('div');host.innerHTML=STUDIO_HTML;while(host.firstChild)document.body.append(host.firstChild);
const $s=id=>document.getElementById(id+'159'),panel=$s('studio'),desk=$s('desk'),shot=$s('shot'),msg=$s('message'),save=$s('save'),inputs=['angle','flash','grain','sharp'].map($s),more=['wide','gold','street'].map($s);
const AGES=['Now','1 day','1 week','1 month','6 months','1 year','5 years'],DAYS=[0,1,7,30,183,365,1825],ageR=$s('ageR'),leaf=new Image();leaf.src='leaves.webp';let session=null,raf=0,settle=0,held=null,from=null;
const press=(b,v)=>b.setAttribute('aria-pressed',String(v));
function reveal(show){desk.hidden=!show;shot.setAttribute('aria-expanded',String(show));shot.setAttribute('aria-label',(show?'Hide':'Show')+' editing controls')}
function dims(s,preview){const {width:w,height:h}=s.base,k=preview?Math.min(1,(preview==='draft'?540:1320)/Math.max(w,h)):s.large?Math.max(1,Math.min(2,4096/Math.max(w,h),Math.sqrt(10000000/(w*h)))):1;return[Math.round(w*k),Math.round(h*k)]}
const flashReady=()=>!!session&&+inputs[1].value>4;
function info(s){const [w,h]=dims(s,false);press($s('mono'),s.mono166);press($s('colour'),!s.mono166);ageR.value=s.age;$s('ageO').textContent=AGES[s.age];ageR.setAttribute('aria-valuetext',AGES[s.age]);
 msg.textContent=flashReady()&&!s.spot619?'Drag on the photo to move the flash':(s.mono166?'Black & white. ':'')+(s.age?'After '+AGES[s.age]+'. ':'')+'Saves at '+w+' × '+h;shot.style.touchAction=flashReady()?'none':'';
 $s('size').textContent='Size: '+(s.large?'large':'normal');press($s('size'),s.large);$s('size').setAttribute('aria-label',s.large?'Picture size: large. Tap for normal':'Picture size: normal. Tap for large');
 ['degree','power','noise','detail'].forEach((id,i)=>$s(id).textContent=inputs[i].value+(i?'%':'°'));$s('realn').textContent=$s('real').value+'%';$s('widen').textContent=Math.round(50-.26*more[0].value)+' mm';$s('goldn').textContent=more[1].value+'%';$s('streetn').textContent=more[2].value+'%'}
/* the piece after months or years outside: a copy, made once for each step. The piece itself is never touched */
function outside(s){if(s.index===s.age)return;if(s.aged)freeC(s.aged);s.aged=null;s.index=0;if(s.age){const c=document.createElement('canvas'),w=c.width=s.base.width,h=c.height=s.base.height,x=c.getContext('2d',{willReadFrequently:true});x.drawImage(s.base,0,0);const D=x.getImageData(0,0,w,h);
  s.map682=weather682(D.data,s.bare.data,s.mask,w,h,s.p,{a:weatherAge682(DAYS[s.age]),mat:WEATHER682[s.weather]||WEATHER682.concrete,seed:s.seed,paint:1,keep:s.keep,map:s.map682});x.putImageData(D,0,0);/* what grows over it: more of the plants that are already on the wall, or the first of them */const g=wildAge753(DAYS[s.age]);if(s.wild&&g&&leaf.naturalWidth)wildDraw753(x,leaf,s.wild.items,s.wild.g0,Math.max(g,s.wild.g0),w/s.wild.W,s.wild.lu);s.aged=c}s.index=s.age}
function tab(years){press($s('time'),years);press($s('lens'),!years);$s('years').hidden=!years;$s('camera').hidden=years}
function process(s,target,preview){outside(s);s.sharp174=+inputs[3].value/100;s.real188=+$s('real').value/100;[s.wide752,s.gold752,s.street752]=more.map(i=>+i.value/100);camera159(s.aged||s.base,target,...dims(s,preview),+inputs[0].value,+inputs[1].value/100,+inputs[2].value/100,s)}
function stop(){if(raf)cancelAnimationFrame(raf);raf=0;if(settle)clearTimeout(settle);settle=0}
function later(s){if(settle)clearTimeout(settle);settle=setTimeout(()=>{settle=0;if(session===s&&held===null&&!s.busy)queue()},235)}
function queue(draft=false){const s=session;if(!s)return;info(s);stop();save.disabled=true;const slow=s.index!==s.age;if(slow)msg.textContent='Building preview…';
 const run=()=>{raf=0;if(session!==s)return;try{process(s,shot,draft?'draft':true);s.draft=draft;info(s);save.disabled=!!s.busy;if(draft&&held===null)later(s)}catch(_){msg.textContent='Preview unavailable. Close and reopen to try again.'}};
 raf=requestAnimationFrame(slow?()=>{raf=requestAnimationFrame(run)}:run)}
function reset(){session.spot619=null;[...inputs,...more].forEach(i=>i.value='0');inputs[3].value='62';$s('real').value='60';session.mono166=false;session.large=false;session.age=0;queue(true)}
function open(o){if(session)return;from=document.activeElement;const b=o.base;
 session={surf225:o.surf,wallSrc188:o.wall,bare:o.wall/* the camera lets go of its own */,base:b,panes165:[],relief164:null,flashRough221:o.rough,p:o.p,mask:o.mask,keep:o.keep,weather:o.weather,wild:o.wild,age:0,index:0,inks:[1],seed:((b.width*65537)^b.height^91827)>>>0};
 const fl=$s('tools').querySelector('[data-t=flash]');fl.style.display=o.surf==='tube'?'none':'';if(o.surf==='tube'&&fl.getAttribute('aria-pressed')==='true')$s('tools').querySelector('[data-t=angle]').click();/* no flash on the train: the owner's choice */
 panel.hidden=false;reveal(true);tab(false);reset();$s('exit').focus()}
function close(){stop();held=null;const s=session;if(!s)return;session=null;freeC(s.base);if(s.aged)freeC(s.aged);if(s.d188&&s.d188.c)freeC(s.d188.c);shot.width=shot.height=1;panel.hidden=true;from?.focus?.();from=null}
async function keep(){const s=session;if(!s||s.busy||save.disabled)return;stop();s.busy=true;save.disabled=true;msg.textContent='Preparing your photo…';await new Promise(r=>setTimeout(r,40));
 const c=document.createElement('canvas'),name='Handstyle-'+(s.mono166?'BW-':'')+'piece-'+(s.age?AGES[s.age].replace(' ','-')+'-':'')+Date.now()+'.png';let url='';
 try{process(s,c,false);const blob=await new Promise(r=>c.toBlob(r,'image/png'));if(session!==s)return;if(!blob)throw Error();
  const f=new File([blob],name,{type:'image/png'});let sent=false;
  if(!window.AndroidBridge&&navigator.canShare?.({files:[f]}))try{await navigator.share({files:[f]});sent=true}catch(e){if(e.name==='AbortError')sent=true}
  if(!sent){url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),60000)}
  if(session===s)msg.textContent='Saved at '+c.width+' × '+c.height}
 catch(_){if(session===s)msg.textContent='Could not save. Try the normal size.'}
 finally{freeC(c);s.busy=false;if(session===s){save.disabled=false;if(s.draft)raf=requestAnimationFrame(()=>{raf=0;if(session!==s)return;try{process(s,shot,true);s.draft=false}catch(_){}})}}}
$s('tools').addEventListener('click',e=>{const b=e.target.closest('button[data-t]');if(!b)return;for(const x of $s('tools').children)press(x,x===b);for(const l of $s('adjustPanel').querySelectorAll('label'))l.classList.toggle('on',!!l.querySelector('#'+b.dataset.t+'159'))});
let ageW=0;ageR.addEventListener('input',()=>{const s=session;if(!s||s.busy)return;const n=+ageR.value;$s('ageO').textContent=AGES[n];msg.textContent='Letting time pass…';save.disabled=true;clearTimeout(ageW);ageW=setTimeout(()=>{if(session!==s)return;s.age=n;queue()},170)});$s('time').addEventListener('click',()=>tab(true));$s('lens').addEventListener('click',()=>tab(false));
$s('exit').addEventListener('click',close);$s('reset').addEventListener('click',reset);$s('size').addEventListener('click',()=>{session.large=!session.large;info(session)});save.addEventListener('click',keep);
for(const m of ['mono','colour'])$s(m).addEventListener('click',()=>{if(!session||session.mono166===(m==='mono'))return;session.mono166=m==='mono';queue()});
more[1].addEventListener('input',()=>{more[2].value='0'});more[2].addEventListener('input',()=>{more[1].value='0'});/* one light at a time */
for(const i of [...inputs,...more,$s('real')]){i.addEventListener('pointerdown',e=>{held=e.pointerId;if(settle){clearTimeout(settle);settle=0}});i.addEventListener('input',()=>queue(true))}
for(const t of ['pointerup','pointercancel'])document.addEventListener(t,e=>{if(held!==e.pointerId)return;held=null;if(session?.draft&&!raf)later(session)},true);
/* with the flash on, a finger or Pencil on the photo carries the burst with it; a plain tap hides the controls */
let drag=null,moved=false;
const at=e=>{const b=shot.getBoundingClientRect(),k=Math.min(b.width/shot.width,b.height/shot.height),w=shot.width*k,h=shot.height*k;return[clamp((e.clientX-b.left-(b.width-w)/2)/w,.02,.98),clamp((e.clientY-b.top-(b.height-h)/2)/h,.02,.98)]};
shot.addEventListener('pointerdown',e=>{moved=false;if(!flashReady()||e.isPrimary===false)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY};try{shot.setPointerCapture(e.pointerId)}catch(_){}});
shot.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;if(!moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8)return;moved=true;session.spot619=at(e);held=e.pointerId;queue(true)});
const drop=e=>{if(!drag||e.pointerId!==drag.id)return;drag=null;if(held===e.pointerId)held=null;if(moved)queue()};
shot.addEventListener('pointerup',drop);shot.addEventListener('pointercancel',drop);
shot.addEventListener('click',()=>{if(moved){moved=false;return}reveal(desk.hidden);shot.focus()});
document.addEventListener('keydown',e=>{if(!session)return;e.stopImmediatePropagation();if(e.key==='Escape'){e.preventDefault();close()}else if(e.target===shot&&[' ','Enter'].includes(e.key)){e.preventDefault();shot.click()}
 else if(e.key==='Tab'){const l=[...panel.querySelectorAll('button,input,canvas[tabindex]')].filter(n=>!n.disabled&&n.getClientRects().length),i=l.indexOf(document.activeElement);e.preventDefault();l[(i<0?0:i+(e.shiftKey?-1:1)+l.length)%l.length]?.focus()}},true);
window.HSStudio={open,close,get on(){return!!session}};
