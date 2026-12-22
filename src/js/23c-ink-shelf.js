/* INK SHELF: refill bottles on a ledge under the pens. Alcohol ink comes in square jugs, oil paint in flasks, paint in tall bottles, and the violet stainer in a plain round one.
   No two bottles on a shelf have the same drips. Each bottle is two drawings, one full and one empty, both tinted to the ink; the full one shows up to a waterline that moves.
   lv is where the liquid sits (share of the height from the top), spring and drag how it moves: ink is quick, oil is heavy and clings to the glass. */
const BOTTLE={
 'Alcohol ink':{lv:0.335,spring:95,drag:1.7,film:0,pics:[
  ['@@DATAURI:image/webp:ink-alcohol0.webp@@','@@DATAURI:image/webp:ink-alcohol0-ink.webp@@','@@DATAURI:image/webp:ink-alcohol0-air.webp@@','@@DATAURI:image/webp:ink-alcohol0-air-ink.webp@@'],
  ['@@DATAURI:image/webp:ink-alcohol1.webp@@','@@DATAURI:image/webp:ink-alcohol1-ink.webp@@','@@DATAURI:image/webp:ink-alcohol1-air.webp@@','@@DATAURI:image/webp:ink-alcohol1-air-ink.webp@@'],
  ['@@DATAURI:image/webp:ink-alcohol2.webp@@','@@DATAURI:image/webp:ink-alcohol2-ink.webp@@','@@DATAURI:image/webp:ink-alcohol2-air.webp@@','@@DATAURI:image/webp:ink-alcohol2-air-ink.webp@@'],
  ['@@DATAURI:image/webp:ink-alcohol3.webp@@','@@DATAURI:image/webp:ink-alcohol3-ink.webp@@','@@DATAURI:image/webp:ink-alcohol3-air.webp@@','@@DATAURI:image/webp:ink-alcohol3-air-ink.webp@@']]},
 'Oil-based paint':{lv:0.385,spring:42,drag:3.4,film:0.55,pics:[
  ['@@DATAURI:image/webp:ink-oil0.webp@@','@@DATAURI:image/webp:ink-oil0-ink.webp@@','@@DATAURI:image/webp:ink-oil0-air.webp@@','@@DATAURI:image/webp:ink-oil0-air-ink.webp@@'],
  ['@@DATAURI:image/webp:ink-oil1.webp@@','@@DATAURI:image/webp:ink-oil1-ink.webp@@','@@DATAURI:image/webp:ink-oil1-air.webp@@','@@DATAURI:image/webp:ink-oil1-air-ink.webp@@'],
  ['@@DATAURI:image/webp:ink-oil2.webp@@','@@DATAURI:image/webp:ink-oil2-ink.webp@@','@@DATAURI:image/webp:ink-oil2-air.webp@@','@@DATAURI:image/webp:ink-oil2-air-ink.webp@@'],
  ['@@DATAURI:image/webp:ink-oil3.webp@@','@@DATAURI:image/webp:ink-oil3-ink.webp@@','@@DATAURI:image/webp:ink-oil3-air.webp@@','@@DATAURI:image/webp:ink-oil3-air-ink.webp@@'],
  ['@@DATAURI:image/webp:ink-oil4.webp@@','@@DATAURI:image/webp:ink-oil4-ink.webp@@','@@DATAURI:image/webp:ink-oil4-air.webp@@','@@DATAURI:image/webp:ink-oil4-air-ink.webp@@'],
  ['@@DATAURI:image/webp:ink-oil5.webp@@','@@DATAURI:image/webp:ink-oil5-ink.webp@@','@@DATAURI:image/webp:ink-oil5-air.webp@@','@@DATAURI:image/webp:ink-oil5-air-ink.webp@@']]},
 'Paint':{lv:0.41,spring:64,drag:2.5,film:0.3,pics:[
  ['@@DATAURI:image/webp:ink-paint0.webp@@','@@DATAURI:image/webp:ink-paint0-ink.webp@@','@@DATAURI:image/webp:ink-paint0-air.webp@@','@@DATAURI:image/webp:ink-paint0-air-ink.webp@@'],
  ['@@DATAURI:image/webp:ink-paint1.webp@@','@@DATAURI:image/webp:ink-paint1-ink.webp@@','@@DATAURI:image/webp:ink-paint1-air.webp@@','@@DATAURI:image/webp:ink-paint1-air-ink.webp@@'],
  ['@@DATAURI:image/webp:ink-paint2.webp@@','@@DATAURI:image/webp:ink-paint2-ink.webp@@','@@DATAURI:image/webp:ink-paint2-air.webp@@','@@DATAURI:image/webp:ink-paint2-air-ink.webp@@'],
  ['@@DATAURI:image/webp:ink-paint3.webp@@','@@DATAURI:image/webp:ink-paint3-ink.webp@@','@@DATAURI:image/webp:ink-paint3-air.webp@@','@@DATAURI:image/webp:ink-paint3-air-ink.webp@@'],
  ['@@DATAURI:image/webp:ink-paint4.webp@@','@@DATAURI:image/webp:ink-paint4-ink.webp@@','@@DATAURI:image/webp:ink-paint4-air.webp@@','@@DATAURI:image/webp:ink-paint4-air-ink.webp@@'],
  ['@@DATAURI:image/webp:ink-paint5.webp@@','@@DATAURI:image/webp:ink-paint5-ink.webp@@','@@DATAURI:image/webp:ink-paint5-air.webp@@','@@DATAURI:image/webp:ink-paint5-air-ink.webp@@']]},
 'Violet':{lv:0.255,spring:95,drag:1.7,film:0,pics:[
  ['@@DATAURI:image/webp:ink-violet0.webp@@','@@DATAURI:image/webp:ink-violet0-ink.webp@@','@@DATAURI:image/webp:ink-violet0-air.webp@@','@@DATAURI:image/webp:ink-violet0-air-ink.webp@@']]}};
const TABN={'Alcohol ink':'Alcohol ink','Oil-based paint':'Oil paint','Paint':'Paint','Mine':'My mixes'};
let inkTab=null,inkKey='',sloshes=[],sloshRaf=0,sloshT=0;
const inkMine=()=>BOTTLES.filter(b=>b.brand==='Brew Lab'||b.brand==='Ink bench');
/* what can go in this pen, by kind. A pen that comes filled only has its own colours */
function inkKinds(p){if(!(p.empty||p.fillReq))return[];const L=BOTTLES.filter(b=>b.brand==='Standard'),K=[...new Set(L.map(b=>b.kind))].filter(k=>BOTTLE[k]&&(!p.kinds||p.kinds.includes(k)));if(inkMine().length)K.push('Mine');return K}
const inkNow=p=>{const b=(p.empty||p.fillReq)&&p.fill&&BOTTLES.find(q=>q.id===p.fill);return b?{name:b.addOf?'violet stain':b.name.split(' · ')[0],kind:b.brand==='Standard'?b.kind:'Mine'}:null};
function inkList(p,tab){if(!(p.empty||p.fillReq))return p.colors.map(c=>({c,name:p===pen?cname(c):'',kind:'Oil-based paint',lock:!!(p.cInk&&p.cInk[c])&&!proOn(),on:c===inkIn(p)}));
 return(tab==='Mine'?inkMine():BOTTLES.filter(b=>b.brand==='Standard'&&b.kind===tab)).map(b=>({id:b.id,c:b.addOf?'#4a21a6':b.colors[0],name:b.addOf?'Violet stain':b.name.split(' · ')[0],kind:b.addOf?'Violet':BOTTLE[b.kind]?b.kind:/oil/i.test(b.ink)?'Oil-based paint':DYES.test(b.ink)?'Alcohol ink':'Paint',lock:!proOn()&&!b.free,on:p.fill===b.id}))}
function renderInks(p){const box=$('#inkRack'),K=inkKinds(p),now=inkNow(p);if(!K.includes(inkTab))inkTab=now&&K.includes(now.kind)?now.kind:K[0]||null;
 $('#inkTabs').innerHTML=K.length?K.map(k=>`<button type="button" data-k="${k}" aria-pressed="${k===inkTab}">${TABN[k]}</button>`).join(''):`<span>${esc(String(p.inkLabel||'Comes filled').replace(/ \(.*\)/,'').replace(/^./,c=>c.toUpperCase()))}</span>`;
 const L=inkList(p,inkTab),key=L.map(b=>[b.id,b.c,b.lock,b.kind,b.name].join()).join('|');
 if(key!==inkKey){inkKey=key;box.style.setProperty('--n',Math.max(4,Math.min(6.4,L.length)));box.innerHTML=L.map((b,i)=>`<button type="button" class="ibot" data-i="${i}"><canvas aria-hidden="true"></canvas><b>${b.lock?'<svg viewBox="0 0 12 14" aria-hidden="true"><path d="M3 6V4a3 3 0 0 1 6 0v2M1.5 6h9v7h-9z"/></svg>':''}${esc(b.name)}</b></button>`).join('');
  sloshes=L.map((b,i)=>({b,cv:box.children[i].firstElementChild,k:BOTTLE[b.kind],n:i%BOTTLE[b.kind].pics.length,a:0,v:0,w:0,ph:i*1.7,film:0,lv:((i*37)%11-5)*.004}));for(const q of sloshes)fillBottle(q)}
 [...box.children].forEach((e,i)=>{const b=L[i];sloshes[i].on=b.on;e.setAttribute('aria-pressed',b.on);e.setAttribute('aria-label',b.name+(b.lock?', locked':''));if(b.on&&box.scrollWidth>box.clientWidth+4&&e.offsetLeft+e.offsetWidth>box.clientWidth)box.scrollLeft=e.offsetLeft-box.clientWidth/2});sloshOn()}
/* tint the full and the empty drawing once, then only the waterline has to be redrawn */
async function fillBottle(q){const n=q.b.kind+q.n+'-',P=await Promise.all(q.k.pics[q.n].map((s,i)=>markGet('ink'+n+i,s))),w=P[0].naturalWidth,h=P[0].naturalHeight,mk=(body,ink)=>{const t=document.createElement('canvas'),o=document.createElement('canvas');t.width=o.width=w;t.height=o.height=h;const x=t.getContext('2d'),y=o.getContext('2d');x.drawImage(ink,0,0);x.globalCompositeOperation='multiply';x.fillStyle=q.b.c;x.fillRect(0,0,w,h);
  if(/silver|chrome/i.test(q.b.name)){const g=x.createLinearGradient(0,0,w,0);[[0,'#444'],[.22,'#fff'],[.4,'#777'],[.6,'#555'],[.78,'#ddd'],[1,'#444']].forEach(z=>g.addColorStop(...z));x.globalCompositeOperation='overlay';x.globalAlpha=.55;x.fillStyle=g;x.fillRect(0,0,w,h);x.globalAlpha=1}
  /* lay the colour in without making the see-through part any more solid */x.globalCompositeOperation='destination-in';x.drawImage(body,0,0);y.drawImage(body,0,0);y.globalCompositeOperation='lighter';const m=document.createElement('canvas');m.width=w;m.height=h;const z=m.getContext('2d');z.drawImage(body,0,0);const A=z.getImageData(0,0,w,h),B=x.getImageData(0,0,w,h);for(let i=0;i<A.data.length;i+=4){A.data[i]=Math.min(255,A.data[i]+B.data[i]);A.data[i+1]=Math.min(255,A.data[i+1]+B.data[i+1]);A.data[i+2]=Math.min(255,A.data[i+2]+B.data[i+2])}y.globalCompositeOperation='copy';z.putImageData(A,0,0);y.drawImage(m,0,0);return o};
 q.full=mk(P[0],P[1]);q.air=mk(P[2],P[3]);q.cv.width=w;q.cv.height=h;q.cv.style.aspectRatio=w+'/'+h;if(q.b.kind==='Violet')q.cv.style.width='calc(min(84%,var(--bw,54px))*.66)';const c=hex(q.b.c);q.lip=`rgba(${c.map(v=>Math.round(v+(255-v)*.45)).join()},.8)`;drawBottle(q)}
function drawBottle(q){if(!q.full)return;const x=q.cv.getContext('2d'),w=q.cv.width,h=q.cv.height,L=h*(q.k.lv+q.lv),line=o=>{x.beginPath();for(let i=0;i<=16;i++){const u=i/16,y=L+o+Math.tan(q.a)*(u-.5)*w+q.w*h*.016*Math.sin(u*7.5+q.ph)+q.w*h*.006*Math.sin(u*15-q.ph*1.6);i?x.lineTo(u*w,y):x.moveTo(0,y)}};
 const part=(im,y)=>{x.save();line(0);x.lineTo(w,y);x.lineTo(0,y);x.closePath();x.clip();x.drawImage(im,0,0);x.restore()};
 x.globalCompositeOperation='source-over';x.clearRect(0,0,w,h);part(q.air,0);
 if(q.film>.01){x.save();line(-q.film*h*.05);x.lineTo(w,L);x.lineTo(0,L);x.closePath();x.clip();x.globalAlpha=Math.min(.45,q.film*.6);x.drawImage(q.full,0,0);x.restore()}
 part(q.full,h);
 x.globalCompositeOperation='source-atop';line(1);x.lineWidth=h*.007;x.strokeStyle=q.lip;x.stroke();x.globalCompositeOperation='source-over'}
/* the slosh: a damped spring for the tilt of the surface, ripples that follow how hard it was moved, and a lazy swirl while a bottle is picked. It leans with the phone too */
const sloshStill=matchMedia('(prefers-reduced-motion:reduce)');
function sloshOn(){if(sloshRaf||sloshStill.matches)return;sloshT=0;sloshRaf=requestAnimationFrame(sloshStep)}
function sloshStep(now){sloshRaf=0;if(!$('#penSheet').classList.contains('open')||document.hidden)return;const dt=Math.min(.034,sloshT?(now-sloshT)/1000:.016);sloshT=now;const lean=typeof tilt!=='undefined'&&tilt.live?Math.max(-.2,Math.min(.2,-tilt.x*.16)):0;let busy=false;
 for(const q of sloshes){const goal=lean+(q.on?.10*Math.sin(now*.0021)+.055*Math.sin(now*.0034+1):0);q.v+=((goal-q.a)*q.k.spring-q.v*q.k.drag)*dt;q.a=Math.max(-.34,Math.min(.34,q.a+q.v*dt));const e=Math.min(1,Math.abs(q.v)*.45);q.w+=(e-q.w)*Math.min(1,dt*(e>q.w?9:1.6));q.ph+=dt*(5+q.k.spring*.05);q.film=Math.max(q.film*(1-dt*.35),q.k.film*q.w);
  const mv=q.on||Math.abs(q.v)+q.w+q.film>.03||Math.abs(q.a-goal)>.004;if(mv){busy=true;drawBottle(q);q.cv.style.rotate=q.on?(-q.a*9).toFixed(2)+'deg':''}else if(q.cv.style.rotate)q.cv.style.rotate=''}
 if(busy||lean)sloshRaf=requestAnimationFrame(sloshStep)}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&$('#penSheet').classList.contains('open'))sloshOn()});
$('#inkTabs').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;inkTab=b.dataset.k;renderInks(rackPen||pen)});
$('#inkRack').addEventListener('click',e=>{const el=e.target.closest('.ibot');if(!el)return;const p=rackPen||pen,q=sloshes[+el.dataset.i],b=q&&q.b;if(!b)return;q.v+=(q.a>0?-1:1)*(5.5+Math.random());sloshOn();
 if(penLocked(p)){showPay('Unlock to use every pen. The 8 mm marker, 3 mm rollerball squeezer and RZ30 are free.');return}
 if(b.lock){showPay(b.id?'All inks and paints come with Pro. Black and white are free.':'Metallic and shiny colours are part of Pro.');return}
 takePen(p);if(!b.id){color=b.c;renderColors();renderReact();save();return}
 const B=BOTTLES.find(z=>z.id===b.id);if(!B||p.fill===B.id&&p.life>.98)return;fillPen(p,B);color=p.colors[0];renderColors()});
