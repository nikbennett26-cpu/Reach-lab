/* START SCREEN: the logo painted on the black metal wall at night, under one failing spotlight. Self-contained; it stops for
   good when the start screen closes. The website (docs/index.html) carries a copy of the scene part: change both together. */
(()=>{const it=document.getElementById('intro');if(!it||it.hidden)return;const inn=it.querySelector('.in');if(!inn)return;
const mkEl=(t,id)=>{const e=document.createElement(t);e.id=id;e.setAttribute('aria-hidden','true');it.insertBefore(e,it.firstChild);return e};
const flt=document.createElement('div');flt.className='flt';while(inn.firstChild)flt.appendChild(inn.firstChild);inn.appendChild(flt);
const bgUrl=()=>{const m=/url\(["']?([^"')]+)["']?\)/.exec(getComputedStyle(it).backgroundImage||'');return m?m[1]:''};
let stopped=false,onMove=null,onTilt=null,onResize=null;function stop(){if(stopped)return;stopped=true;if(onMove)removeEventListener('pointermove',onMove);if(onTilt)removeEventListener('deviceorientation',onTilt);if(onResize)removeEventListener('resize',onResize);document.getElementById('inFx')?.remove()}

const tall=matchMedia('(orientation:portrait)'),reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* scene:start */
/* The wall is a photo lit evenly. Everything you see of the night is laid over it here: the dark, one failing
   spotlight that opens a pool in it, dust hanging in the beam, a moth, a passing car, and paint still running. */
const SETS={
 w:{W:1920,H:1080,pos:[0,.5],lamp:[640,-120],pool:[640,455,860,600],car:[-300,2300,640],drips:[[355, 829, 10.5], [544, 678, 10.5], [1016, 600, 10.5]]},
 p:{W:1080,H:1920,pos:[.5,.5],lamp:[540,-150],pool:[540,600,680,690],car:[-250,1350,900],drips:[[310, 831, 8.8], [466, 707, 8.8], [855, 643, 8.8]]}
};
const fc=mkEl('canvas','inFx'),fx=fc.getContext('2d'),nc=document.createElement('canvas'),nx=nc.getContext('2d'),hc=document.createElement('canvas'),hx=hc.getContext('2d'),bc=document.createElement('canvas');
let set=null,vw=0,vh=0,dpr=1,cov={s:1,ox:0,oy:0},photo=null,NS=.25;
const pick=()=>tall.matches?SETS.p:SETS.w,load=src=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=src});
const toX=x=>cov.ox+x*cov.s,toY=y=>cov.oy+y*cov.s;
function layout(){dpr=Math.min(1.5,devicePixelRatio||1);vw=innerWidth;vh=innerHeight;fc.width=Math.round(vw*dpr);fc.height=Math.round(vh*dpr);nc.width=Math.ceil(vw*NS);nc.height=Math.ceil(vh*NS);hc.width=nc.width;hc.height=nc.height;
 const s=Math.max(vw/set.W,vh/set.H);cov={s,ox:(vw-set.W*s)*set.pos[0],oy:(vh-set.H*s)*set.pos[1]};makeBeam();makeMotes()}

/* THE BULB: bright white the moment the page shows, flickering straight away, then it hums. Every few seconds it stutters, now and then it nearly goes out.
   Never more than three dips in a second, so it is safe to look at. */
let lv=1,bz=1,lf=[],lnext=2.7;
const HELLO=[[.14,1],[.04,.08],[.30,1],[.04,.12],[.30,1],[.12,.05],[.12,1]];
function hello(){lf=HELLO.slice();lf.T=0;lv=1;bz=1;lnext=clock+2.7}
/* The arrival flicker is the CSS .blink layer, which starts with the first paint. Time here only runs once frames come
   smoothly; then .blink is let go in one of its bright rests and the bulb above carries on. Coming back starts it again. */
let clock=0,begun=false,calm=0,waited=0;
function letGo(){const b=document.querySelector('.blink'),a=b&&b.getAnimations?b.getAnimations()[0]:null,c=a?(+a.currentTime||0)%3200:3200;if(b)setTimeout(()=>b.remove(),Math.max(0,1100-c))}
function tick(ms){if(!begun){waited+=ms;calm=ms<45?calm+1:0;if(calm>3||waited>1500){begun=true;letGo()}return 0}const dt=Math.min(.05,ms/1000);clock+=dt;return dt}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&begun)hello()});
function bulb(t,dt){if(reduce)return 1;
 if(!lf.length&&t>lnext){const k=Math.random();lf=k<.5?[[.035,.25],[.30,1],[.04,.12],[.12,1]]:k<.82?[[.035,.1],[.30,1],[.03,.3],[.30,.95],[.045,.08],[.12,1]]:[[.03,.3],[.30,1],[.32,.06],[.03,.8],[.30,.12],[.12,1]];lf.T=0;lnext=t+1.75+Math.random()*1.5}
 let tg=1;if(lf.length){lf.T+=dt;let a=0;for(const [d,l] of lf){a+=d;tg=l;if(lf.T<a)break}if(lf.T>=a){lf.length=0;tg=1}}
 lv+=(tg-lv)*(1-Math.exp(-dt*(tg<lv?110:80)));/* a fast, shallow buzz round each stutter: too slight to count as a flash */bz+=((lf.length?1:.25)-bz)*(1-Math.exp(-dt*5));return Math.max(0,lv*(.985+.01*Math.sin(t*1.3)+.045*bz*Math.sin(t*113)*Math.sin(t*17)))}

/* THE CAR: headlights slide along the wall, cut by the posts it passes */
let HL={next:7,k:-1,dir:1};
function carStep(t,dt){if(reduce)return;if(HL.k<0&&t>HL.next){HL.k=0;HL.dir=Math.random()<.5?1:-1}if(HL.k<0)return;HL.k+=dt/3.4;if(HL.k>=1){HL.k=-1;HL.next=t+11+Math.random()*9}}

/* THE DARK, drawn small and stretched: a night fill with the lamp's pool and the headlights cut out of it */
function hole(nx,x,y,rx,ry,stops,a){nx.save();nx.globalAlpha=a;nx.translate(toX(x)*NS,toY(y)*NS);nx.scale(rx*cov.s*NS,ry*cov.s*NS);const g=nx.createRadialGradient(0,-.16,0,0,0,1);for(const [p,v] of stops)g.addColorStop(p,`rgba(0,0,0,${v})`);nx.fillStyle=g;nx.fillRect(-1,-1,2,2);nx.restore()}
function drawNight(L){const [px,py,rx,ry]=set.pool;nx.setTransform(1,0,0,1,0,0);nx.globalCompositeOperation='source-over';nx.globalAlpha=1;nx.clearRect(0,0,nc.width,nc.height);nx.fillStyle='rgba(2,3,7,.94)';nx.fillRect(0,0,nc.width,nc.height);
 nx.globalCompositeOperation='destination-out';
 hole(nx,px,py,rx,ry,[[0,1],[.52,1],[.62,.93],[.73,.62],[.84,.27],[.93,.07],[1,0]],Math.min(1,L));
 if(HL.k>=0){const u=HL.dir>0?HL.k:1-HL.k,a=Math.sin(HL.k*Math.PI)**.8,x=set.car[0]+(set.car[1]-set.car[0])*u,w=set.H*.42;
  hx.setTransform(1,0,0,1,0,0);hx.globalCompositeOperation='source-over';hx.globalAlpha=1;hx.clearRect(0,0,hc.width,hc.height);
  hole(hx,x,set.car[2],w*1.5,w,[[0,.62],[.4,.40],[.75,.10],[1,0]],a);hole(hx,x-w*.55*HL.dir,set.car[2]+w*.1,w*.8,w*.6,[[0,.45],[.5,.2],[1,0]],a);
  /* the posts only block the headlights, never the lamp */
  hx.globalCompositeOperation='destination-out';for(let i=0;i<3;i++){const bx=x+(u-.5)*w*2.2+(i-1)*w*.75,X=toX(bx)*NS,Wd=w*.085*cov.s*NS,g=hx.createLinearGradient(X-Wd,0,X+Wd,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.35,'rgba(0,0,0,.85)');g.addColorStop(.65,'rgba(0,0,0,.85)');g.addColorStop(1,'rgba(0,0,0,0)');hx.fillStyle=g;hx.fillRect(X-Wd,0,Wd*2,hc.height)}
  nx.globalAlpha=1;nx.drawImage(hc,0,0)}
 fx.imageSmoothingEnabled=true;fx.drawImage(nc,0,0,vw,vh)}

/* THE BEAM: warm light caught in the dusty air between the lamp and the wall */
function makeBeam(){const W=bc.width=120,H=bc.height=120,x=bc.getContext('2d'),im=x.createImageData(W,H),d=im.data;
 for(let j=0,p=0;j<H;j++)for(let i=0;i<W;i++,p+=4){const X=((i+.5)/W*vw-cov.ox)/cov.s,Y=((j+.5)/H*vh-cov.oy)/cov.s,[lx,ly]=set.lamp,[px,py,rx,ry]=set.pool,k=(Y-ly)/(py+ry*.7-ly),w=rx*(.13+.80*k),q=Math.abs(X-(lx+(px-lx)*k))/w,
   e=Math.max(0,1-q*q),fall=Math.max(0,1-k),glow=Math.exp(-(((X-lx)/(rx*.34))**2+((Y-ly)/(rx*.40))**2)),v=.24*e*e*fall**1.7*(.86+.14*Math.cos(q*9+k*2))+.62*glow;
   d[p]=255;d[p+1]=236;d[p+2]=206;d[p+3]=Math.min(255,255*v)+Math.random()|0}
 x.putImageData(im,0,0)}
function drawBeam(L){fx.save();fx.globalCompositeOperation='lighter';fx.globalAlpha=Math.min(1,L);fx.imageSmoothingEnabled=true;fx.imageSmoothingQuality='high';fx.drawImage(bc,0,0,vw,vh);fx.restore()}
/* how much lamp light reaches a speck at this spot on screen */
function beamAt(x,y){const [lx,ly]=set.lamp,[px,py,rx,ry]=set.pool,X=(x-cov.ox)/cov.s,Y=(y-cov.oy)/cov.s,k=(Y-ly)/(py+ry-ly);if(k<0||k>1.05)return 0;const w=rx*(.10+.80*k),d=Math.abs(X-(lx+(px-lx)*k))/w;return d>=1?0:(1-d*d)*(1-.72*k)}

/* DUST: fine specks turning in the light, a few big soft ones close to your eye */
let M=[];
function makeMotes(){const n=Math.round(Math.min(340,150+vw*vh/4200));M=Array.from({length:n},(_,i)=>{const near=i%18===0;return{x:Math.random()*vw,y:Math.random()*vh,r:near?3+Math.random()*4.5:.55+Math.random()**3*1.25,near,vx:(Math.random()-.5)*9,vy:(near?5:2)+Math.random()*7,ph:Math.random()*6.3,f:.4+Math.random()*.9}})}
function drawMotes(t,dt,L){fx.save();fx.globalCompositeOperation='lighter';
 for(const m of M){m.x+=(m.vx+Math.sin(t*.5*m.f+m.ph)*11)*dt;m.y+=(m.vy+Math.cos(t*.4*m.f+m.ph)*8)*dt;if(m.y>vh+12){m.y=-10;m.x=Math.random()*vw}if(m.y<-14)m.y=vh+8;if(m.x<-12)m.x=vw+10;if(m.x>vw+12)m.x=-10;
  let b=beamAt(m.x,m.y)*L;if(HL.k>=0){const u=HL.dir>0?HL.k:1-HL.k,q=Math.abs(m.x-toX(set.car[0]+(set.car[1]-set.car[0])*u))/(set.H*.4*cov.s);b+=.35*Math.max(0,1-q)*Math.sin(HL.k*Math.PI)}
  if(b<.02)continue;const tw=.45+.55*Math.max(0,Math.sin(t*1.9*m.f+m.ph))**2,a=Math.min(.95,b**.75*tw*(m.near?.17:1.35));if(a<.012)continue;
  fx.fillStyle=`rgba(255,234,200,${a})`;fx.beginPath();fx.arc(m.x,m.y,m.r,0,7);fx.fill()}fx.restore()}

/* A MOTH that keeps coming back to the lamp, with its soft shadow thrown on the wall behind */
const MO=[{ph:0,s:1},{ph:2.4,s:.75}];
function drawMoths(t,L,shadow){const [lx]=set.lamp,[,py,rx]=set.pool,top=-cov.oy/cov.s;
 for(const m of MO){const u=t*.55*m.s+m.ph*3,x=lx+(Math.sin(u*1.9)*.32+Math.sin(u*4.3+m.ph)*.10)*rx,y=top+rx*(.17+.11*Math.sin(u*2.7+1)+.05*Math.sin(u*6.1+m.ph)),fl=Math.abs(Math.sin(t*31+m.ph*5)),z=Math.max(1.3,3.6*m.s*cov.s)*(shadow?3.6:1);
  let X=toX(x),Y=toY(y);if(shadow){X=toX(lx+(x-lx)*1.9);Y=toY(y+(py-y)*.62);fx.fillStyle=`rgba(0,0,0,${.13*L})`}else fx.fillStyle=`rgba(${40+170*L|0},${38+158*L|0},${34+138*L|0},${.45+.35*fl})`;
  fx.beginPath();fx.ellipse(X-z*.7,Y-z*.25*fl,z*(.3+.65*fl),z*.5,.45-.9*fl,0,7);fx.fill();fx.beginPath();fx.ellipse(X+z*.7,Y-z*.25*fl,z*(.3+.65*fl),z*.5,-.45+.9*fl,0,7);fx.fill();fx.beginPath();fx.ellipse(X,Y,z*.32,z*.75,0,0,7);fx.fill()}}

/* PAINT STILL RUNNING: a few of the painted drips carry on, slow down, stick and slip, and end in a hanging bead */
let D=[];
function makeDrips(){D=set.drips.map(([x,y,w],i)=>({x,y,w,len:0,max:50+Math.random()*90,start:2.2+i*2.1+Math.random()*1.5,stick:0,wob:Math.random()*9}))}
function drawDrips(t,dt){for(const d of D){if(!reduce&&t>d.start&&d.len<d.max){if(d.stick>0)d.stick-=dt;else{const left=1-d.len/d.max;d.len+=(6+46*left*left)*dt;if(Math.random()<dt*.35)d.stick=.5+Math.random()*1.4}}
  if(d.len<1)continue;const w=Math.max(1.4,d.w*cov.s),sw=k=>Math.sin((k+d.wob*20)/40)*1.6-Math.sin(d.wob/2)*1.6,path=()=>{fx.beginPath();for(let k=-9;k<=d.len;k+=3)fx.lineTo(toX(d.x+sw(k)),toY(d.y+k))};fx.lineCap=fx.lineJoin='round';
  fx.save();fx.shadowColor='rgba(0,0,0,.6)';fx.shadowBlur=w*.5*dpr;fx.shadowOffsetY=w*.2*dpr;path();fx.strokeStyle='rgb(250,250,249)';fx.lineWidth=w;fx.stroke();fx.restore();
  const bx=toX(d.x+sw(d.len)),by=toY(d.y+d.len);fx.fillStyle='rgb(255,255,254)';fx.beginPath();fx.ellipse(bx,by,w*.72,w*.95,0,0,7);fx.fill();fx.fillStyle='rgba(255,255,255,.8)';fx.beginPath();fx.arc(bx-w*.2,by-w*.2,w*.18,0,7);fx.fill()}}
function scene(t,dt){fx.setTransform(dpr,0,0,dpr,0,0);fx.clearRect(0,0,vw,vh);const L=bulb(t,dt);carStep(t,dt);drawDrips(t,dt);if(!reduce)drawMoths(t,L,true);drawNight(L);drawBeam(L);if(!reduce){drawMoths(t,L,false);drawMotes(t,dt,L)}}
/* scene:end */
/* the words and buttons float just off the wall */
const say=flt,aim={x:0,y:0},cur={x:0,y:0};
onMove=e=>{aim.x=e.clientX/innerWidth-.5;aim.y=e.clientY/innerHeight-.5};addEventListener('pointermove',onMove);
onTilt=e=>{if(e.gamma==null)return;aim.x=Math.max(-.5,Math.min(.5,e.gamma/60));aim.y=Math.max(-.5,Math.min(.5,(e.beta-45)/60))};addEventListener('deviceorientation',onTilt);
function floaty(t){if(reduce)return;cur.x+=(aim.x-cur.x)*.04;cur.y+=(aim.y-cur.y)*.04;const by=Math.sin(t*.55)*3+Math.sin(t*1.1)*.7,bx=Math.sin(t*.34)*2;
 say.style.transform=`perspective(900px) translate3d(${(bx+cur.x*7).toFixed(2)}px,${(by+cur.y*5).toFixed(2)}px,0) rotateX(${(-cur.y*5.5+Math.sin(t*.55)*2.4).toFixed(2)}deg) rotateY(${(cur.x*6.5+Math.sin(t*.37)*3).toFixed(2)}deg)`}
function draw(now){if(it.hidden){stop();return}const dt=tick(now-(draw.p||now-100));draw.p=now;floaty(clock);if(photo)scene(clock,dt);if(!reduce)requestAnimationFrame(draw)}
async function start(){set=pick();try{photo=await load(bgUrl())}catch(_){photo=null}layout();if(photo){makeDrips();it.classList.add('live')}}
let rs=0;onResize=()=>{clearTimeout(rs);rs=setTimeout(()=>{if(it.hidden)return;if(pick()!==set)start();else{layout();if(reduce&&photo)scene(0,0)}},150)};addEventListener('resize',onResize);
start().then(()=>requestAnimationFrame(draw));

})();
