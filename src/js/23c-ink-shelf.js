/* INK SHELF: refill bottles on a ledge under the pens. Alcohol ink comes in square jugs, oil paint in flasks, paint in tall bottles, and the violet stainer in a plain round one.
   No two bottles on a shelf have the same drips. Each bottle is two drawings, one full and one empty, both tinted to the ink; the full one shows up to a waterline that moves.
   lv is where the liquid sits (share of the height from the top), spring and drag how it moves: ink is quick, oil is heavy and clings to the glass. */
const BOTTLE={
 'Alcohol ink':{lv:.40,spring:95,drag:1.7,film:0,pics:[
  ['@@DATAURI:image/webp:ink-alcohol0.webp@@','@@DATAURI:image/webp:ink-alcohol0-ink.webp@@','@@DATAURI:image/webp:ink-alcohol0-air.webp@@','@@DATAURI:image/webp:ink-alcohol0-air-ink.webp@@'],
  ['@@DATAURI:image/webp:ink-alcohol1.webp@@','@@DATAURI:image/webp:ink-alcohol1-ink.webp@@','@@DATAURI:image/webp:ink-alcohol1-air.webp@@','@@DATAURI:image/webp:ink-alcohol1-air-ink.webp@@'],
  ['@@DATAURI:image/webp:ink-alcohol2.webp@@','@@DATAURI:image/webp:ink-alcohol2-ink.webp@@','@@DATAURI:image/webp:ink-alcohol2-air.webp@@','@@DATAURI:image/webp:ink-alcohol2-air-ink.webp@@'],
  ['@@DATAURI:image/webp:ink-alcohol3.webp@@','@@DATAURI:image/webp:ink-alcohol3-ink.webp@@','@@DATAURI:image/webp:ink-alcohol3-air.webp@@','@@DATAURI:image/webp:ink-alcohol3-air-ink.webp@@']]},
 'Oil-based paint':{lv:.425,spring:42,drag:3.4,film:0.55,pics:[
  ['@@DATAURI:image/webp:ink-oil0.webp@@','@@DATAURI:image/webp:ink-oil0-ink.webp@@','@@DATAURI:image/webp:ink-oil0-air.webp@@','@@DATAURI:image/webp:ink-oil0-air-ink.webp@@'],
  ['@@DATAURI:image/webp:ink-oil1.webp@@','@@DATAURI:image/webp:ink-oil1-ink.webp@@','@@DATAURI:image/webp:ink-oil1-air.webp@@','@@DATAURI:image/webp:ink-oil1-air-ink.webp@@'],
  ['@@DATAURI:image/webp:ink-oil2.webp@@','@@DATAURI:image/webp:ink-oil2-ink.webp@@','@@DATAURI:image/webp:ink-oil2-air.webp@@','@@DATAURI:image/webp:ink-oil2-air-ink.webp@@'],
  ['@@DATAURI:image/webp:ink-oil3.webp@@','@@DATAURI:image/webp:ink-oil3-ink.webp@@','@@DATAURI:image/webp:ink-oil3-air.webp@@','@@DATAURI:image/webp:ink-oil3-air-ink.webp@@'],
  ['@@DATAURI:image/webp:ink-oil4.webp@@','@@DATAURI:image/webp:ink-oil4-ink.webp@@','@@DATAURI:image/webp:ink-oil4-air.webp@@','@@DATAURI:image/webp:ink-oil4-air-ink.webp@@'],
  ['@@DATAURI:image/webp:ink-oil5.webp@@','@@DATAURI:image/webp:ink-oil5-ink.webp@@','@@DATAURI:image/webp:ink-oil5-air.webp@@','@@DATAURI:image/webp:ink-oil5-air-ink.webp@@']]},
 'Paint':{lv:.425,spring:64,drag:2.5,film:0.3,pics:[
  ['@@DATAURI:image/webp:ink-paint0.webp@@','@@DATAURI:image/webp:ink-paint0-ink.webp@@','@@DATAURI:image/webp:ink-paint0-air.webp@@','@@DATAURI:image/webp:ink-paint0-air-ink.webp@@'],
  ['@@DATAURI:image/webp:ink-paint1.webp@@','@@DATAURI:image/webp:ink-paint1-ink.webp@@','@@DATAURI:image/webp:ink-paint1-air.webp@@','@@DATAURI:image/webp:ink-paint1-air-ink.webp@@'],
  ['@@DATAURI:image/webp:ink-paint2.webp@@','@@DATAURI:image/webp:ink-paint2-ink.webp@@','@@DATAURI:image/webp:ink-paint2-air.webp@@','@@DATAURI:image/webp:ink-paint2-air-ink.webp@@'],
  ['@@DATAURI:image/webp:ink-paint3.webp@@','@@DATAURI:image/webp:ink-paint3-ink.webp@@','@@DATAURI:image/webp:ink-paint3-air.webp@@','@@DATAURI:image/webp:ink-paint3-air-ink.webp@@'],
  ['@@DATAURI:image/webp:ink-paint4.webp@@','@@DATAURI:image/webp:ink-paint4-ink.webp@@','@@DATAURI:image/webp:ink-paint4-air.webp@@','@@DATAURI:image/webp:ink-paint4-air-ink.webp@@'],
  ['@@DATAURI:image/webp:ink-paint5.webp@@','@@DATAURI:image/webp:ink-paint5-ink.webp@@','@@DATAURI:image/webp:ink-paint5-air.webp@@','@@DATAURI:image/webp:ink-paint5-air-ink.webp@@']]},
 'Violet':{lv:.375,spring:95,drag:1.7,film:0,pics:[
  ['@@DATAURI:image/webp:ink-violet0.webp@@','@@DATAURI:image/webp:ink-violet0-ink.webp@@','@@DATAURI:image/webp:ink-violet0-air.webp@@','@@DATAURI:image/webp:ink-violet0-air-ink.webp@@']]}};
const BOTTLE_PHOTO={
 'Alcohol ink':{src:'@@DATAURI:image/webp:rack-photo-bottle-alcohol.webp@@',cap:.126},
 'Oil-based paint':{src:'@@DATAURI:image/webp:rack-photo-bottle-oil.webp@@',cap:.114},
 'Paint':{src:'@@DATAURI:image/webp:rack-photo-bottle-paint.webp@@',cap:.178},
 'Violet':{src:'@@DATAURI:image/webp:rack-photo-bottle-violet.webp@@',cap:.18}};
const TABN={'Alcohol ink':'Alcohol ink','Oil-based paint':'Oil paint','Paint':'Paint','Mine':'My mixes'};
let inkTab=null,inkKey='',sloshes=[],sloshRaf=0,sloshT=0;
const inkMine=()=>BOTTLES.filter(b=>b.brand==='Brew Lab'||b.brand==='Ink bench');
/* what can go in this pen, by kind. A pen that comes filled only has its own colours */
function inkKinds(p){if(!(p.empty||p.fillReq))return[];const L=BOTTLES.filter(b=>b.brand==='Standard'),K=[...new Set(L.map(b=>b.kind))].filter(k=>BOTTLE[k]&&(!p.kinds||p.kinds.includes(k)));if(inkMine().length)K.push('Mine');return K}
const inkNow=p=>{const b=(p.empty||p.fillReq)&&p.fill&&BOTTLES.find(q=>q.id===p.fill);return b?{name:b.addOf?'violet stain':b.name.split(' · ')[0],kind:b.brand==='Standard'?b.kind:'Mine'}:null};
function inkList(p,tab){if(!(p.empty||p.fillReq))return p.colors.map(c=>({c,name:p===pen?cname(c):'',kind:'Oil-based paint',lock:!!(p.cInk&&p.cInk[c])&&!proOn(),on:c===inkIn(p)}));
 return(tab==='Mine'?inkMine():BOTTLES.filter(b=>b.brand==='Standard'&&b.kind===tab)).map(b=>({id:b.id,c:b.addOf?'#4a1fb4':b.colors[0],name:b.addOf?'Violet stain':b.name.split(' · ')[0],kind:b.addOf?'Violet':BOTTLE[b.kind]?b.kind:/oil/i.test(b.ink)?'Oil-based paint':DYES.test(b.ink)?'Alcohol ink':'Paint',lock:!proOn()&&!b.free,on:p.fill===b.id}))}
function renderInks(p){const box=$('#inkRack'),K=inkKinds(p),now=inkNow(p);if(!K.includes(inkTab))inkTab=now&&K.includes(now.kind)?now.kind:K[0]||null;
 $('#inkTabs').innerHTML=K.length?K.map(k=>`<button type="button" data-k="${k}" aria-pressed="${k===inkTab}">${TABN[k]}</button>`).join(''):`<span>${esc(String(p.inkLabel||'Comes filled').replace(/ \(.*\)/,'').replace(/^./,c=>c.toUpperCase()))}</span>`;
 const L=inkList(p,inkTab),key=L.map(b=>[b.id,b.c,b.lock,b.kind,b.name].join()).join('|');
 const tabNamed=inkTab==='Mine';/* a colour needs no name: you can see it, and the button says it. Own mixes keep the name they were given, and the stainer is marked because it looks like the purple */
 if(key!==inkKey){inkKey=key;box.style.setProperty('--n',Math.max(4,Math.min(6.4,L.length)));box.innerHTML=L.map((b,i)=>`<button type="button" class="ibot" data-i="${i}"><canvas class="bglow" aria-hidden="true"></canvas><canvas class="brefl" aria-hidden="true"></canvas><canvas class="bbot" aria-hidden="true"></canvas><b>${b.lock?'<svg viewBox="0 0 12 14" aria-hidden="true"><path d="M3 6V4a3 3 0 0 1 6 0v2M1.5 6h9v7h-9z"/></svg>':''}${tabNamed||b.kind==='Violet'?esc(tabNamed?b.name:'Stain'):''}</b></button>`).join('');
  sloshes=L.map((b,i)=>({b,cv:box.children[i].querySelector('.bbot'),k:BOTTLE[b.kind],n:i%BOTTLE[b.kind].pics.length,a:0,v:0,w:0,ph:i*1.7,film:0,lv:((i*37)%11-5)*.004}));for(const q of sloshes)fillBottle(q)}
 [...box.children].forEach((e,i)=>{const b=L[i];sloshes[i].on=b.on;e.setAttribute('aria-pressed',b.on);e.setAttribute('aria-label',b.name+(b.lock?', locked':''));if(b.on&&box.scrollWidth>box.clientWidth+4&&e.offsetLeft+e.offsetWidth>box.clientWidth)box.scrollLeft=e.offsetLeft-box.clientWidth/2});sloshOn()}
/* tint the full and the empty drawing once, then only the waterline has to be redrawn */
async function fillBottle(q){
 const n=q.b.kind+q.n+'-',photo=BOTTLE_PHOTO[q.b.kind],P=await Promise.all([markGet('photoBottle'+q.b.kind,photo.src),markGet('ink'+n+'3',q.k.pics[q.n][3]),markGet('bottleWear','@@DATAURI:image/webp:bottle-wear.webp@@')]),w=P[0].naturalWidth,h=P[0].naturalHeight;
 const base=document.createElement('canvas');base.width=w;base.height=h;const cx=base.getContext('2d');cx.drawImage(P[0],0,0,w,h);const pix=cx.getImageData(0,0,w,h);
 const neck=document.createElement('canvas');neck.width=w;neck.height=h;const nc=neck.getContext('2d');nc.drawImage(P[1],0,0,w,h);const stains=nc.getImageData(0,0,w,h).data,c=hex(q.b.c),metal=/silver|chrome/i.test(q.b.name),isDye=q.b.kind==='Alcohol ink'||q.b.kind==='Violet';
 /* The photo gives the glass: its rim, shoulder and shine. The liquid gets its own body on top of that: rounded across, deeper toward the foot, lit along the left.
    Dye lets light through, so it glows at the edges and goes dense in the middle; paint is solid. The oil flask has a bare metal cap */
 const steel=q.b.kind==='Oil-based paint',violet=q.b.kind==='Violet',cl=v=>v<0?0:v>1?1:v,G=(x,m,s)=>Math.exp(-(((x-m)/s)**2));
 /* wear: every bottle takes a different piece of the same scratched, smudged, inky tile */
 const wc=document.createElement('canvas');wc.width=wc.height=384;const wx=wc.getContext('2d');wx.drawImage(P[2],0,0,384,384);const WR=wx.getImageData(0,0,384,384).data,ox=(q.n*137+q.b.kind.length*53)%384,oy=(q.n*211+q.b.kind.length*29)%384,messy=.35+.65*((q.n*7+3)%5)/4;
 const mk=full=>{const o=document.createElement('canvas');o.width=w;o.height=h;const z=o.getContext('2d'),d=z.createImageData(w,h),D=d.data,S=pix.data;
 for(let j=0;j<h;j++){const Y=j/h,deep=cl((Y-q.k.lv)/(1-q.k.lv));let x0=0,x1=w-1;while(x0<x1&&S[(j*w+x0)*4+3]<90)x0++;while(x1>x0&&S[(j*w+x1)*4+3]<90)x1--;const wide=Math.max(4,x1-x0);
 for(let i=0;i<w;i++){const k=(j*w+i)*4,a=S[k+3]/255;if(a<.01)continue;const l=(S[k]+S[k+1]+S[k+2])/3;
 const wk=(((j+oy)%384)*384+(i+ox)%384)*4,scr=WR[wk]/255,smu=WR[wk+1]/255,flm=WR[wk+2]/255;if(Y<photo.cap){if(steel){const m=cl((l-14)/92),v=74+178*Math.pow(m,.72);D[k]=v*.985;D[k+1]=v;D[k+2]=v*1.02}else{D[k]=S[k];D[k+1]=S[k+1];D[k+2]=S[k+2]}{/* scuffed cap, with the ink that ran down when it was last closed */const m=cl((flm-.52+.34*messy*(Y/photo.cap)-.10)*5)*.9,z=.45+l/150;for(let p=0;p<3;p++){let v=D[k+p]+scr*(steel?-46:62)+smu*(steel?-18:14);D[k+p]=v*(1-m)+Math.min(255,c[p]*z)*m}}D[k+3]=S[k+3];continue}
 const u=(i-x0)/wide,e=Math.abs(u-.5)*2,shine=cl((l-176)/64),shade=cl((150-l)/90),spill=Y<q.k.lv-.012?cl(stains[k]/255*1.7-.08):0;let r,g,b,A;
 if(full){
  const round=.70+.34*G(u,.30,.24)+.10*G(u,.80,.12)-.26*Math.pow(e,5);
  let t=round*(1.08-.26*deep)*(1-.38*shade);if(isDye)t*=.80+.52*Math.pow(e,3)*(1-shade)+.20*(1-deep);if(violet)t*=1.25-.72*cl(deep*1.5);if(metal)t*=.70+.52*Math.cos((u-.27)*Math.PI*2.6)**2;
  const hi=cl(Math.pow(shine,1.35)*.72+.16*G(u,.13,.035)*(1-deep*.5)),f=cl(.05*(1-e));
  r=(c[0]*t+255*f*.25)*(1-hi)+255*hi;g=(c[1]*t+255*f*.25)*(1-hi)+255*hi;b=(c[2]*t+255*f*.25)*(1-hi)+255*hi;A=a*(isDye?.96:1)}
 else{const v=Math.min(255,l*.86+shine*60);r=v*.97;g=v;b=v*1.03;A=a*cl(.10+.80*shine+.42*Math.pow(e,6)+.45*shade)}
 if(spill){const t=.72+.45*G(u,.35,.3);r=r*(1-spill)+Math.min(255,c[0]*t+10)*spill;g=g*(1-spill)+Math.min(255,c[1]*t+10)*spill;b=b*(1-spill)+Math.min(255,c[2]*t+10)*spill;A=Math.max(A,a*spill)}
 if(!full&&!spill){/* ink dried on the inside of the glass, thickest just above where it sits now */const up=(q.k.lv-Y)/(q.k.lv-photo.cap),m=cl(flm*1.5-.30-up*.75+.55*Math.exp(-up*9))*(isDye?.62:.86)*cl(up*20+1),z=.55+l/300;if(m>0){r=r*(1-m)+c[0]*z*m;g=g*(1-m)+c[1]*z*m;b=b*(1-m)+c[2]*z*m;A=Math.max(A,a*m*.92)}}
 {const h=scr*.30+smu*.11;r+=(232-r)*h;g+=(230-g)*h;b+=(222-b)*h;if(!full)A=Math.max(A,a*h*.8)}
 D[k]=r;D[k+1]=g;D[k+2]=b;D[k+3]=A*255}}
 z.putImageData(d,0,0);return o};
 q.full=mk(true);q.air=mk(false);q.cv.width=w;q.cv.height=h;q.cv.style.aspectRatio=w+'/'+h;if(q.b.kind==='Violet'){q.cv.style.width='calc(min(84%,var(--bw,54px))*.66)';q.cv.previousElementSibling.style.width=q.cv.style.width};q.lip=`rgba(${c.map(v=>Math.round(v+(255-v)*.45)).join()},.8)`;q.top=`rgba(${c.map(v=>Math.round(v*.82+(255-v)*.20)).join()},.92)`;q.cap=photo.cap;q.E=litEdges(q.full);litGlow(q);drawBottle(q)}
function drawBottle(q){if(!q.full)return;const x=q.cv.getContext('2d'),w=q.cv.width,h=q.cv.height,L=h*(q.k.lv+q.lv),line=o=>{x.beginPath();for(let i=0;i<=16;i++){const u=i/16,y=L+o+Math.tan(q.a)*(u-.5)*w+q.w*h*.016*Math.sin(u*7.5+q.ph)+q.w*h*.006*Math.sin(u*15-q.ph*1.6);i?x.lineTo(u*w,y):x.moveTo(0,y)}};
 const part=(im,y)=>{x.save();line(0);x.lineTo(w,y);x.lineTo(0,y);x.closePath();x.clip();x.drawImage(im,0,0);x.restore()};
 x.globalCompositeOperation='source-over';x.clearRect(0,0,w,h);part(q.air,0);
 if(q.film>.01){x.save();line(-q.film*h*.05);x.lineTo(w,L);x.lineTo(0,L);x.closePath();x.clip();x.globalAlpha=Math.min(.45,q.film*.6);x.drawImage(q.full,0,0);x.restore()}
 part(q.full,h);
 /* the far edge of the liquid: an oval of lighter colour behind the front waterline */
 x.globalCompositeOperation='source-atop';x.beginPath();const at=u=>L+Math.tan(q.a)*(u-.5)*w+q.w*h*.016*Math.sin(u*7.5+q.ph)+q.w*h*.006*Math.sin(u*15-q.ph*1.6);for(let i=0;i<=20;i++){const u=i/20;x.lineTo(u*w,at(u)+1)}for(let i=20;i>=0;i--){const u=i/20,o=Math.sqrt(Math.max(0,1-((u-.5)/.46)**2));x.lineTo(u*w,at(u)-h*.026*o)}x.closePath();x.fillStyle=q.top;x.fill();
 line(1);x.lineWidth=h*.007;x.strokeStyle=q.lip;x.stroke();if(q.E){const k=.45+.55*Math.min(1,Math.abs(rackLit.x)*1.6);litStreak(x,q.E,w,h,k*(q.b.kind==='Oil-based paint'?1:.55),0,q.cap);litStreak(x,q.E,w,h,k*.8,q.cap+.05,.965)}x.globalCompositeOperation='source-over'}
/* the slosh: a damped spring for the tilt of the surface, ripples that follow how hard it was moved, and a lazy swirl while a bottle is picked. It leans with the phone too */
const sloshStill=matchMedia('(prefers-reduced-motion:reduce)');
function sloshOn(){if(sloshRaf||sloshStill.matches)return;sloshT=0;sloshRaf=requestAnimationFrame(sloshStep)}
function sloshStep(now){sloshRaf=0;if(!$('#penSheet').classList.contains('open')||document.hidden)return;const dt=Math.min(.034,sloshT?(now-sloshT)/1000:.016);sloshT=now;/* the surface stays level while the bottle turns with the phone. tilt.tx is the raw reading: the eased one stops when the wall has no metal on it */const lean=gyro||tilt.live?Math.max(-.2,Math.min(.2,-tilt.tx*.16)):0,lit=litStep(now);let busy=Math.abs(rackLit.x-Math.max(-1.4,Math.min(1.4,(tilt.tx||0)*1.15)))>.012;
 for(const q of sloshes){const goal=lean+(q.on?.10*Math.sin(now*.0021)+.055*Math.sin(now*.0034+1):0);q.v+=((goal-q.a)*q.k.spring-q.v*q.k.drag)*dt;q.a=Math.max(-.34,Math.min(.34,q.a+q.v*dt));const e=Math.min(1,Math.abs(q.v)*.45);q.w+=(e-q.w)*Math.min(1,dt*(e>q.w?9:1.6));q.ph+=dt*(5+q.k.spring*.05);q.film=Math.max(q.film*(1-dt*.35),q.k.film*q.w);
  const mv=q.on||Math.abs(q.v)+q.w+q.film>.03||Math.abs(q.a-goal)>.004;if(mv||lit){busy=busy||mv;drawBottle(q);q.cv.style.rotate=q.on?(-q.a*9).toFixed(2)+'deg':''}else if(q.cv.style.rotate)q.cv.style.rotate=''}
 if(barrelStep(now,dt,lean))busy=true;
 if(busy||lean)sloshRaf=requestAnimationFrame(sloshStep)}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&$('#penSheet').classList.contains('open'))sloshOn()});
$('#inkTabs').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;inkTab=b.dataset.k;renderInks(rackPen||pen)});
$('#inkRack').addEventListener('click',e=>{const el=e.target.closest('.ibot');if(!el)return;const p=rackPen||pen,q=sloshes[+el.dataset.i],b=q&&q.b;if(!b)return;q.v+=(q.a>0?-1:1)*(5.5+Math.random());sloshOn();
 if(penLocked(p)){showPay('Unlock to use every pen. The 8 mm marker, 3 mm rollerball squeezer and RZ30 are free.');return}
 if(b.lock){showPay(b.id?'All inks and paints come with Pro. Black and white are free.':'Metallic and shiny colours are part of Pro.');return}
 takePen(p);if(!b.id){color=b.c;renderColors();renderReact();save();return}
 const B=BOTTLES.find(z=>z.id===b.id);if(!B||p.fill===B.id&&p.life>.98)return;fillPen(p,B);color=p.colors[0];renderColors()});
