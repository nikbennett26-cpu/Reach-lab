/* INK SHELF: refill bottles under the pens, after Nik's reference photos. Alcohol ink is a slim flask with an aluminium cap: the ink is so strong it looks black, and only shows its colour where it
   is a thin film on the glass above. Oil paint is an old round-shouldered bottle, and it separates: oil on top, a dark band and settled paint at the bottom. Paint is a 200 ml round bottle with a short black cap; the violet stainer is a straight frosted plastic one: the ink is a dark haze behind it.
   src holds the glass (R how lit, G shine, B thick glass at the edge) and the finished cap; the ink is worked out here. lv is where the liquid sits (share of the height from the top), spring and drag how it moves: ink is quick, oil is heavy. film is how fast it slides back off the glass. */
const BOTTLE={
 'Alcohol ink':{lv:.43,spring:95,drag:1.7,film:.95,cap:.1553,src:'@@DATAURI:image/webp:bot2-alcohol.webp@@'},
 'Oil-based paint':{lv:.345,spring:42,drag:3.4,film:.30,cap:.1553,src:'@@DATAURI:image/webp:bot2-oil.webp@@'},
 'Paint':{lv:.265,spring:64,drag:2.5,film:.52,cap:.0905,src:'@@DATAURI:image/webp:bot2-paint.webp@@'},
 'Violet':{frost:1,label:[.335,.745],lv:.268,spring:95,drag:1.7,film:.95,cap:.1494,src:'@@DATAURI:image/webp:bot2-violet.webp@@'}};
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
  sloshes=L.map((b,i)=>({b,cv:box.children[i].querySelector('.bbot'),k:BOTTLE[b.kind],n:i,a:0,v:0,w:0,ph:i*1.7,lv:((i*37)%11-5)*.004}));for(const q of sloshes)fillBottle(q)}
 [...box.children].forEach((e,i)=>{const b=L[i];sloshes[i].on=b.on;e.setAttribute('aria-pressed',b.on);e.setAttribute('aria-label',b.name+(b.lock?', locked':''));if(b.on&&box.scrollWidth>box.clientWidth+4&&e.offsetLeft+e.offsetWidth>box.clientWidth)box.scrollLeft=e.offsetLeft-box.clientWidth/2});sloshOn()}
/* the colour a strong dye shows as a thin film with light behind it */
const dyeBright=c=>{const mx=Math.max(...c),mn=Math.min(...c);if(mx<60&&mx-mn<20)return[92,86,104];const k=255/mx;return c.map(v=>Math.max(0,Math.min(255,(v-mn*.5)*k*(mx/(mx-mn*.5)))))};
/* INK ON THE GLASS: wherever the liquid has just been it leaves a coat, and the coat slides back down to the level, quicker in some places than others so it hangs in runs, thinning from the top.
   o.wet holds how high the coat still stands in each of 48 strips; surf(u) is the liquid now (both in pixels from the top). True while any is left to run. Alcohol ink clears in a second or two, oil hangs on */
const COATN=48;
function coatStep(o,surf,h,dt,rate){const n=COATN;if(!o.wet){o.wet=new Float32Array(n+1);for(let i=0;i<=n;i++)o.wet[i]=surf(i/n);o.run=Float32Array.from({length:n+1},(_,i)=>{const u=i/n*6.28,s=(o.n||0)*2.1;return .30+.70*Math.pow(.5+.27*Math.sin(u*2.0+s)+.23*Math.sin(u*4.7+s*1.7),1.5)})}
 let left=false;for(let i=0;i<=n;i++){const s=surf(i/n),d=s-o.wet[i];if(d<=0)o.wet[i]=s;else{o.wet[i]=Math.min(s,o.wet[i]+(d*rate+h*.010)*o.run[i]*dt);if(d>h*.003)left=true}}return left}
/* the coat in thinning layers: all of it reaches the lowest part, only the thinnest reaches the top */
function coatDraw(x,o,surf,w,im,a){const n=COATN;if(!o.wet)return;for(const k of [1,.84,.68,.52,.35,.18]){x.save();x.beginPath();for(let i=0;i<=n;i++){const u=i/n,s=surf(u);x.lineTo(u*w,s-(s-o.wet[i])*k)}for(let i=n;i>=0;i--)x.lineTo(i/n*w,surf(i/n)+1.5);x.closePath();x.clip();x.globalAlpha=a;x.drawImage(im,0,0);x.restore()}}
/* paint the full and the empty bottle once, then only the waterline has to be redrawn */
async function fillBottle(q){
 const [im,wr]=await Promise.all([markGet('bot'+q.b.kind,q.k.src),markGet('bottleWear','@@DATAURI:image/webp:bottle-wear.webp@@')]),w=im.naturalWidth,h=im.naturalHeight,get=(i,W,H)=>{const o=document.createElement('canvas');o.width=W;o.height=H;const x=o.getContext('2d');x.drawImage(i,0,0,W,H);return x.getImageData(0,0,W,H).data};
 const S=get(im,w,h),WR=get(wr,384,384),c=hex(q.b.c),kd=q.b.kind,dye=kd==='Alcohol ink'||kd==='Violet',oil=kd==='Oil-based paint',metal=/silver|chrome/i.test(q.b.name)||lum(c)>.5&&Math.max(...c)-Math.min(...c)<14&&lum(c)<.82,cb=dye?dyeBright(c):c,cl=v=>v<0?0:v>1?1:v,ox=(q.n*137+kd.length*53)%384,oy=(q.n*211+kd.length*29)%384,messy=.35+.65*((q.n*7+3)%5)/4,cap=q.k.cap,rnd=k=>{const v=Math.sin((q.n+1)*12.99+k*78.23+kd.length)*43758.5;return v-Math.floor(v)};
 /* what ran down the last time it was poured */
 const runs=[];for(let k=0;k<(rnd(1)<.3?0:rnd(2)<.6?1:2);k++)runs.push({x:w*(.40+.22*rnd(3+k)),l:h*(.05+.17*rnd(6+k)),r:1.7+2.1*rnd(9+k),p:rnd(12+k)*6});
 const mk=full=>{const o=document.createElement('canvas');o.width=w;o.height=h;const z=o.getContext('2d'),d=z.createImageData(w,h),D=d.data;
 for(let j=0;j<h;j++){const Y=j/h;for(let i=0;i<w;i++){const k=(j*w+i)*4,a=S[k+3]/255;if(a<.01)continue;const wk=(((j+oy)%384)*384+(i+ox)%384)*4,scr=WR[wk]/255,smu=WR[wk+1]/255,flm=WR[wk+2]/255;
 if(Y<cap){/* cap: scuffed, and stained where the ink got to it */const l=(S[k]+S[k+1]+S[k+2])/3,m=cl((flm-.56+.34*messy*(Y/cap)-.10)*5)*.85,z=.40+l/190;for(let p=0;p<3;p++){const v=S[k+p]+scr*(dye&&kd!=='Violet'?-46:62)+smu*(dye?-14:14);D[k+p]=v*(1-m)+Math.min(255,cb[p]*z)*m}D[k+3]=S[k+3];continue}
 const R=S[k]/255,sh=S[k+1]/255,B=S[k+2]/255;let r,g,b,A;const put=(x,y,t)=>{r=x;g=y;b=t};
 if(q.k.frost){/* milky plastic: it never goes clear. Ink shows as a dull slate violet, the empty part as white plastic the ink has tinted from inside */const t=.50+.62*R;if(full)put(43*t+B*20,37*t+B*18,80*t+B*30);else{const m=.20+.34*cl(flm*1.6-.35)+.25*Math.exp(-Math.max(0,q.k.lv-Y)*26),e=.52+.50*R;put((214-62*m)*e,(210-84*m)*e,(224-14*m)*e)}A=a}
 else if(dye){if(full){/* nearly black: light only gets through at the very edge */const t=.045+.085*R,e=B*.42;put(c[0]*t+cb[0]*e+5,c[1]*t+cb[1]*e+5,c[2]*t+cb[2]*e+7);A=a}
  else{/* a film of dye on lit glass */const deep=.62+.52*R-.42*B-.16*smu+.20*(flm-.4),wt=cl(.16*R+.10*(1-flm)-.12)*150;put(cb[0]*deep+wt,cb[1]*deep+wt,cb[2]*deep+wt);A=a*cl(.90+.1*B)}}
 else if(full){let t=.30+.80*R;if(metal){/* flake paint: a bright sheen down one side and darker away from it */const v=i/w;t=(.68+.42*Math.exp(-(((v-.33)/.15)**2))+.22*Math.exp(-(((v-.80)/.07)**2))-.10*Math.exp(-(((v-.60)/.12)**2)))*(.48+.60*R)+.05*(smu-.5)}t*=1-.45*B;put(c[0]*t,c[1]*t,c[2]*t);A=a;
  if(oil){/* it has stood too long: a dark band of solvent low down, settled paint under it */const y=Y+.012*(flm-.5)+.006*Math.sin(i*.09+q.n),bd=cl((y-.866)*38)*cl((.955-y)*34),s=metal?.80:.32,u=[60,52,39];const st=.45+.75*R;r=r*(1-bd*s)+u[0]*st*bd*s;g=g*(1-bd*s)+u[1]*st*bd*s;b=b*(1-bd*s)+u[2]*st*bd*s;
   const f=cl((y-.945)*60),gr=1-.34*f*(smu+.5*scr)+.16*f*(flm-.5);r*=gr;g*=gr;b*=gr;const sp=bd*cl((scr-.28)*3)*.7;r+=(c[0]*.8-r)*sp;g+=(c[1]*.8-g)*sp;b+=(c[2]*.8-b)*sp;if(metal){const m=cl((smu-.42)*2.2)*.16;r*=1-m*.5;g*=1-m*.55;b*=1-m*.95}}}
 else{/* empty glass, with paint dried on the inside, thickest just above where it stands now */const v=(70+120*R)*(1-.72*B);put(v*.96,v,v*1.03);A=a*(.13+.60*B);/* thick glass reads dark at its edge, so it shows on the pale wall as well as the black one */const up=(q.k.lv-Y)/(q.k.lv-cap),m=cl(flm*1.5-.30-up*.75+.60*Math.exp(-up*9))*.9*cl(up*20+1),t=.42+.66*R;if(m>0){r=r*(1-m)+c[0]*t*m;g=g*(1-m)+c[1]*t*m;b=b*(1-m)+c[2]*t*m;A=Math.max(A,a*m*.94)}}
 /* glass on top: shine, hairlines, smears, and the runs down the outside */
 const y0=(Y-cap)*h;let dr=0;for(const n of runs){if(y0>n.l+n.r*1.3)continue;const x=i-n.x-1.6*Math.sin(y0*.045+n.p),W=n.r*(y0>n.l-3?1.25:.62+.75*Math.exp(-y0/9)+.14*Math.sin(y0*.11+n.p));dr=Math.max(dr,cl(W+.5-Math.hypot(x,Math.max(0,y0-n.l))))}
 const wear=scr*(dye&&!full?.12:.22)+smu*(full?.07:.03),h1=cl(sh*(q.k.frost?.62:dye?1.02:.82));r+=(236-r)*wear;g+=(234-g)*wear;b+=(228-b)*wear;if(dr){const t=(.50+.62*R)*(dye?.62:1),v=dye?cb:c;r=r*(1-dr)+v[0]*t*dr;g=g*(1-dr)+v[1]*t*dr;b=b*(1-dr)+v[2]*t*dr;A=Math.max(A,a*dr)}
 r+=(255-r)*h1;g+=(255-g)*h1;b+=(255-b)*h1;A=Math.max(A,a*cl(h1+wear));D[k]=r;D[k+1]=g;D[k+2]=b;D[k+3]=A*255}}
 z.putImageData(d,0,0);return o};
 /* a blank white label round the bottle: lit like the body, a bit grubby, with ink dabbed on it */
 const lab=([y0,y1])=>{const o=document.createElement('canvas');o.width=w;o.height=h;const z=o.getContext('2d'),d=z.createImageData(w,h),D=d.data;for(let j=0;j<h;j++){const Y=j/h,e=cl((Y-y0)*h)*cl((y1-Y)*h);if(!e)continue;for(let i=0;i<w;i++){const k=(j*w+i)*4,a=S[k+3]/255;if(a<.01)continue;const wk=(((j+oy)%384)*384+(i+ox)%384)*4,smu=WR[wk+1]/255,flm=WR[wk+2]/255,R=S[k]/255,B=S[k+2]/255,sh=S[k+1]/255,ed=Math.max(cl(1-(Y-y0)*h/2.5),cl(1-(y1-Y)*h/2.5)),t=(.44+.56*R)*(1-.22*B)*(1-.10*smu)*(1-.10*ed),m=cl((flm-.76)*5-.2)*.42,v=[238,237,231];for(let p=0;p<3;p++){const u=v[p]*t+(255-v[p]*t)*sh*.22;D[k+p]=u*(1-m)+[84,62,150][p]*t*m}D[k+3]=a*e*255}}z.putImageData(d,0,0);return o};
 q.lab=q.k.label?lab(q.k.label):null;
 q.full=mk(true);q.air=mk(false);q.cv.width=w;q.cv.height=h;q.cv.style.aspectRatio=w+'/'+h;q.cv.style.setProperty('--as',(w/h).toFixed(3));q.dye=dye&&!q.k.frost;q.sep=oil?(metal?.62:.26):0;q.lip=dye?`rgba(${cb.map(v=>Math.round(v+(255-v)*.55)).join()},.75)`:`rgba(${c.map(v=>Math.round(v+(255-v)*.45)).join()},.8)`;q.top=dye?`rgba(${cb.map(v=>Math.round(v+(255-v)*.16)).join()},.96)`:`rgba(${c.map(v=>Math.round(v*.82+(255-v)*.20)).join()},.92)`;if(q.k.frost){q.lip='rgba(150,138,206,.06)';q.top='rgba(96,84,150,.40)'}q.cap=cap;q.E=litEdges(q.full);litGlow(q);drawBottle(q)}
function drawBottle(q){if(!q.full)return;const x=q.cv.getContext('2d'),w=q.cv.width,h=q.cv.height,L=h*(q.k.lv+q.lv),line=o=>{x.beginPath();for(let i=0;i<=16;i++){const u=i/16,y=L+o+Math.tan(q.a)*(u-.5)*w+q.w*h*.016*Math.sin(u*7.5+q.ph)+q.w*h*.006*Math.sin(u*15-q.ph*1.6);i?x.lineTo(u*w,y):x.moveTo(0,y)}};
 const part=(im,y)=>{x.save();line(0);x.lineTo(w,y);x.lineTo(0,y);x.closePath();x.clip();x.drawImage(im,0,0);x.restore()};
 const at=u=>L+Math.tan(q.a)*(u-.5)*w+q.w*h*.016*Math.sin(u*7.5+q.ph)+q.w*h*.006*Math.sin(u*15-q.ph*1.6);
 x.globalCompositeOperation='source-over';x.clearRect(0,0,w,h);part(q.air,0);coatDraw(x,q,at,w,q.full,q.dye?.21:.34);
 part(q.full,h);
 if(q.sep){/* clear oil that has risen to the top of the paint, riding under the waterline */x.globalCompositeOperation='source-atop';const g=x.createLinearGradient(0,L,0,L+h*.085);g.addColorStop(0,`rgba(166,150,62,${q.sep})`);g.addColorStop(.45,`rgba(158,142,66,${q.sep*.62})`);g.addColorStop(1,'rgba(150,140,80,0)');x.save();line(0);x.lineTo(w,L+h*.12);x.lineTo(0,L+h*.12);x.closePath();x.clip();x.fillStyle=g;x.fillRect(0,L-h*.08,w,h*.22);x.restore();x.globalCompositeOperation='source-over'}
 /* the far edge of the liquid: an oval of lighter colour behind the front waterline */
 x.globalCompositeOperation='source-atop';x.beginPath();for(let i=0;i<=20;i++){const u=i/20;x.lineTo(u*w,at(u)+1)}for(let i=20;i>=0;i--){const u=i/20,o=Math.sqrt(Math.max(0,1-((u-.5)/.46)**2));x.lineTo(u*w,at(u)-h*(q.dye?.040:.026)*o)}x.closePath();x.fillStyle=q.top;x.fill();
 line(1);x.strokeStyle=q.lip;for(const z of q.k.frost?[.030,.019,.010]:[.007]){x.lineWidth=h*z;x.stroke()}/* behind frosted plastic the waterline is a blur */if(q.E){const k=.45+.55*Math.min(1,Math.abs(rackLit.x)*1.6);litStreak(x,q.E,w,h,k*(q.b.kind==='Oil-based paint'?1:.55),0,q.cap);litStreak(x,q.E,w,h,k*(q.k.frost?.35:.8),q.cap+.05,.965)}x.globalCompositeOperation='source-over';if(q.lab)x.drawImage(q.lab,0,0)}
/* the slosh: a damped spring for the tilt of the surface, ripples that follow how hard it was moved, and a lazy swirl while a bottle is picked. It leans with the phone too */
const sloshStill=matchMedia('(prefers-reduced-motion:reduce)');
function sloshOn(){if(sloshRaf||sloshStill.matches)return;sloshT=0;sloshRaf=requestAnimationFrame(sloshStep)}
function sloshStep(now){sloshRaf=0;if(!$('#penSheet').classList.contains('open')||document.hidden)return;const dt=Math.min(.034,sloshT?(now-sloshT)/1000:.016);sloshT=now;/* the surface stays level while the bottle turns with the phone. tilt.tx is the raw reading: the eased one stops when the wall has no metal on it */const lean=gyro||tilt.live?Math.max(-.2,Math.min(.2,-tilt.tx*.16)):0,lit=litStep(now);let busy=Math.abs(rackLit.x-Math.max(-1.4,Math.min(1.4,(tilt.tx||0)*1.15)))>.012;
 for(const q of sloshes){const goal=lean+(q.on?.10*Math.sin(now*.0021)+.055*Math.sin(now*.0034+1):0);q.v+=((goal-q.a)*q.k.spring-q.v*q.k.drag)*dt;q.a=Math.max(-.46,Math.min(.46,q.a+q.v*dt));const e=Math.min(1,Math.abs(q.v)*.45);q.w+=(e-q.w)*Math.min(1,dt*(e>q.w?9:1.6));q.ph+=dt*(5+q.k.spring*.05);{const h=q.cv.height,w=q.cv.width,L=h*(q.k.lv+q.lv),t=Math.tan(q.a);q.runs=!!q.full&&coatStep(q,u=>L+t*(u-.5)*w+q.w*h*.016*Math.sin(u*7.5+q.ph)+q.w*h*.006*Math.sin(u*15-q.ph*1.6),h,dt,q.k.film)}
  const mv=q.on||q.runs||Math.abs(q.v)+q.w>.03||Math.abs(q.a-goal)>.004;if(mv||lit){busy=busy||mv;drawBottle(q);q.cv.style.rotate=q.on?(-q.a*9).toFixed(2)+'deg':''}else if(q.cv.style.rotate)q.cv.style.rotate=''}
 if(barrelStep(now,dt,lean))busy=true;
 if(busy||lean)sloshRaf=requestAnimationFrame(sloshStep)}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&$('#penSheet').classList.contains('open'))sloshOn()});
$('#inkTabs').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;inkTab=b.dataset.k;renderInks(rackPen||pen)});
$('#inkRack').addEventListener('click',e=>{const el=e.target.closest('.ibot');if(!el)return;const p=rackPen||pen,q=sloshes[+el.dataset.i],b=q&&q.b;if(!b)return;q.v+=(q.a>0?-1:1)*(5.5+Math.random());sloshOn();
 if(penLocked(p)){showPay('Unlock to use every pen. The 8 mm marker, 3 mm rollerball squeezer and RZ30 are free.');return}
 if(b.lock){showPay(b.id?'All inks and paints come with Pro. Black and white are free.':'Metallic and shiny colours are part of Pro.');return}
 takePen(p);if(!b.id){color=b.c;renderColors();renderReact();save();return}
 const B=BOTTLES.find(z=>z.id===b.id);if(!B||p.fill===B.id&&p.life>.98)return;fillPen(p,B);color=p.colors[0];renderColors()});
