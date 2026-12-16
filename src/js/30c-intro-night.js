/* START SCREEN: the alley photo as shot, with only a little life on top - the red lantern flickers,
   dust drifts where the alley is lit, and the words float. Self-contained; it stops for good when the start screen closes. */
(()=>{const it=document.getElementById('intro');if(!it||it.hidden)return;const inn=it.querySelector('.in');if(!inn)return;
const mkEl=(t,id)=>{const e=document.createElement(t);e.id=id;e.setAttribute('aria-hidden','true');it.insertBefore(e,it.firstChild);return e};
const flt=document.createElement('div');flt.className='flt';while(inn.firstChild)flt.appendChild(inn.firstChild);inn.appendChild(flt);
const bgUrl=()=>{const m=/url\(["']?([^"')]+)["']?\)/.exec(getComputedStyle(it).backgroundImage||'');return m?m[1]:''};
let stopped=false,onMove=null,onTilt=null,onResize=null;function stop(){if(stopped)return;stopped=true;if(onMove)removeEventListener('pointermove',onMove);if(onTilt)removeEventListener('deviceorientation',onTilt);if(onResize)removeEventListener('resize',onResize);document.getElementById('inFx')?.remove()}

/* the photo stays exactly as shot: on top of it only three things move - fresh drips run from the tag, dust drifts in the alley's own light, and the words float */

/* the photo stays exactly as shot: on top of it only three things move - fresh drips run from the tag, dust drifts in the alley's own light, and the words float */
const SETS={
 w:{img:'',W:2576,H:1449,pos:[0,.5],lanterns:[[2469,742,66,80,1],[1345,740,44,60,.75],[2459,1422,34,16,.6,1]],glows:[[1757,712,22,26,1],[1620,712,18,22,.55,1]],steam:[2440,930,-.25],puddles:[[1971,1168,300,34],[1600,1398,200,51],[2371,1398,143,48]],drop:[1720,592,1722,1424],sweep:[2080,2440,800,190],sign:[1814,71,1976,512],drips:[]},
 p:{img:'',W:1449,H:2576,pos:[0,.5],lanterns:[[1421,1288,32,60,1],[716,1290,28,50,.8],[1427,1981,20,14,.6,1]],glows:[[957,1255,14,22,1],[870,1257,12,22,.55,1]],steam:[1185,1480,-.45],puddles:[[825,1972,200,74],[750,2222,412,106]],drop:[770,585,880,2008],sweep:[1040,1460,1250,200],sign:[1000,567,1107,1043],drips:[]}
};
const tall=matchMedia('(orientation:portrait)'),reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const fc=mkEl('canvas','inFx'),fx=fc.getContext('2d');let set=null,vw=0,vh=0,dpr=1,cov={s:1,ox:0,oy:0},lum=null,LW=0,LH=0,photo=null;
const pick=()=>tall.matches?SETS.p:SETS.w,load=src=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=src});
const toX=x=>cov.ox+x*cov.s,toY=y=>cov.oy+y*cov.s;
function layout(){dpr=Math.min(1.5,devicePixelRatio||1);vw=innerWidth;vh=innerHeight;fc.width=Math.round(vw*dpr);fc.height=Math.round(vh*dpr);
 const s=Math.max(vw/set.W,vh/set.H);cov={s,ox:(vw-set.W*s)*set.pos[0],oy:(vh-set.H*s)*set.pos[1]};makeMotes()}
/* how bright and what colour the air is at each spot, read from the photo itself (soft), so dust only shows where the alley is lit */
function readLight(im){LW=160;LH=Math.round(160*set.H/set.W);const c=document.createElement('canvas');c.width=LW;c.height=LH;const x=c.getContext('2d');x.filter='blur(3px)';x.drawImage(im,0,0,LW,LH);lum=x.getImageData(0,0,LW,LH).data}
function lightAt(sx,sy){if(!lum)return[0,0,0,0];const px=Math.max(0,Math.min(LW-1,((sx-cov.ox)/cov.s)/set.W*LW|0)),py=Math.max(0,Math.min(LH-1,((sy-cov.oy)/cov.s)/set.H*LH|0)),i=(py*LW+px)*4,r=lum[i],g=lum[i+1],b=lum[i+2];return[r,g,b,(r*.3+g*.59+b*.11)/255]}

/* the red lantern's bulb is failing: a soft glow that breathes, and every few seconds it stutters - dimming the lantern and its reflection in the puddle */
let lv=1,lf=[],lnext=1.6;
function lanternLevel(t,dt){if(reduce)return 1;if(!lf.length&&t>lnext){const k=Math.random();lf=k<.55?[[.05,.3],[.06,1],[.05,.4],[.12,1]]:k<.85?[[.04,.25],[.04,.9],[.05,.15],[.07,.85],[.04,.2],[.2,1]]:[[.5,.35],[.07,.8],[.05,.3],[.35,1]];lf.T=0;lnext=t+6+Math.random()*9}
 let tg=1;if(lf.length){lf.T+=dt;let a=0;for(const [d,l] of lf){a+=d;if(lf.T<a){tg=l;break}}if(lf.T>=a)lf.length=0}
 lv+=(tg-lv)*(tg<lv?.38:.22);return lv*(.88+.085*Math.sin(t*1.1)+.012*Math.sin(t*9.1))}
function drawLanterns(L){if(!set.lanterns)return;fx.save();
 for(const [x,y,rx,ry,str,refl] of set.lanterns){const X=toX(x),Y=toY(y),RX=rx*cov.s,RY=ry*cov.s,dim=(1-L)*str;
  if(dim>.01){fx.globalCompositeOperation='source-over';const g=fx.createRadialGradient(X,Y,0,X,Y,Math.max(RX,RY)*1.5);g.addColorStop(0,`rgba(18,2,2,${.78*dim})`);g.addColorStop(.6,`rgba(18,2,2,${.6*dim})`);g.addColorStop(1,'rgba(18,2,2,0)');fx.fillStyle=g;fx.beginPath();fx.ellipse(X,Y,RX*1.5,RY*1.5,0,0,7);fx.fill()}
  if(!refl){fx.globalCompositeOperation='lighter';const R=Math.max(RX,RY)*5.2,h=fx.createRadialGradient(X,Y,0,X,Y,R);h.addColorStop(0,`rgba(255,70,40,${.34*L*str})`);h.addColorStop(.38,`rgba(255,86,40,${.13*L*str})`);h.addColorStop(1,'rgba(255,60,30,0)');fx.fillStyle=h;fx.beginPath();fx.arc(X,Y,R,0,7);fx.fill()}}
 fx.restore()}
/* the shop's wall lamp (and its reflection in the door glass) breathes: a slow warm pulse that softly lights the wall round it, never a flicker */
function drawGlows(t){if(!set.glows)return;const P=reduce?.6:.58+.42*Math.sin(t*.62)*(.85+.15*Math.sin(t*.23));fx.save();fx.globalCompositeOperation='lighter';
 for(const [x,y,rx,ry,str,refl] of set.glows){const X=toX(x),Y=toY(y),RX=rx*cov.s,RY=ry*cov.s,R=Math.max(RX,RY);
  let g=fx.createRadialGradient(X,Y,0,X,Y,R*1.3);g.addColorStop(0,`rgba(255,226,170,${(.1+.22*P)*str})`);g.addColorStop(1,'rgba(255,200,130,0)');fx.fillStyle=g;fx.beginPath();fx.ellipse(X,Y,RX*1.3,RY*1.3,0,0,7);fx.fill();
  const H=R*(refl?5:12);g=fx.createRadialGradient(X,Y,0,X,Y,H);g.addColorStop(0,`rgba(255,180,100,${(.13+.30*P)*str})`);g.addColorStop(.45,`rgba(255,160,80,${(.04+.11*P)*str})`);g.addColorStop(1,'rgba(255,150,70,0)');fx.fillStyle=g;fx.beginPath();fx.arc(X,Y,H,0,7);fx.fill()}
 fx.restore()}
/* STEAM drifting out of the ramen shop past its lantern, lit warm by it: soft puffs that rise, spread and fade */
let ST=[],stSpr=null;
function steamSprite(){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,225,205,.55)');g.addColorStop(.5,'rgba(255,215,190,.2)');g.addColorStop(1,'rgba(255,210,185,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return c}
function drawSteam(t,dt){const S=set.steam;if(!S||reduce)return;if(!stSpr)stSpr=steamSprite();const s=cov.s;
 if(!ST.warm){ST.warm=1;/* already steaming when the page opens: start with puffs part-way through their rise */for(let i=0;i<18;i++){const max=4+Math.random()*3,life=Math.random()*max,k=life/max,vx=S[2]*(18+Math.random()*14),vy=-(24+Math.random()*18);ST.push({x:S[0]+(Math.random()-.5)*60+vx*life,y:S[1]+(Math.random()-.5)*20+vy*life*(1-k*.25),a:0,r:22+Math.random()*18+life*14,vx,vy,ph:Math.random()*6,life,max})}}
 if(ST.length<26&&Math.random()<dt*7)ST.push({x:S[0]+(Math.random()-.5)*60,y:S[1]+(Math.random()-.5)*20,a:0,r:22+Math.random()*18,vx:S[2]*(18+Math.random()*14),vy:-(24+Math.random()*18),ph:Math.random()*6,life:0,max:4+Math.random()*3});
 fx.save();fx.globalCompositeOperation='screen';
 for(let i=ST.length-1;i>=0;i--){const p=ST[i];p.life+=dt;if(p.life>p.max){ST.splice(i,1);continue}const k=p.life/p.max;p.x+=(p.vx+Math.sin(t*.8+p.ph)*8)*dt;p.y+=p.vy*dt*(1-k*.5);p.r+=dt*14;
  const a=.32*Math.min(1,k*4)*(1-k)**1.4,R=p.r*s;fx.globalAlpha=a;fx.drawImage(stSpr,toX(p.x)-R,toY(p.y)-R,R*2,R*2)}
 fx.restore()}
/* PUDDLES: the lights reflected in them wobble very slightly, as if the water is never quite still */
function drawPuddles(t){if(!set.puddles||!photo||reduce)return;const q=photo.width/set.W,s=cov.s;fx.save();
 for(const [x,y,w,h] of set.puddles){const step=2;for(let yy=0;yy<h;yy+=step){let off=Math.sin(yy*.55+t*2.3)*1.1+Math.sin(yy*.21-t*1.3)*.7,e=Math.min(1,yy/6,(h-yy)/6);if(DR.ph===3&&set.drop){const e=t-DR.hit,dY=Math.abs(y+yy-set.drop[3]);if(e<2.2&&set.drop[2]>=x&&set.drop[2]<=x+w&&dY<26){off+=Math.sin(dY*.9-e*14)*3.2*(1-e/2.2)**2*(1-dY/26)}}if(e<=0)continue;fx.globalAlpha=e;
   fx.drawImage(photo,x*q,(y+yy)*q,w*q,step*q,toX(x+off),toY(y+yy),w*s,step*s+.6)}}
 fx.restore()}
/* DRIP: every 8-10 s a bead swells on the air-con unit's edge (the awning's on the wide photo), lets go, falls with a short blur,
   and lands in the puddle: a tiny splash, rings that spread and fade, and the reflection in the water wobbles where it hit */
let DR={next:.5,ph:0,k:0,v:0,hit:-1,sp:[],first:1}/* the first drop forms straight away, so something happens before Start is tapped */;
function drawDrop(t,dt){const D=set.drop;if(!D||reduce)return;const s=cov.s,u=Math.max(1,s*2.2);fx.save();
 if(DR.ph===0&&t>DR.next){DR.ph=1;DR.k=0}
 if(DR.ph===1){DR.k+=dt/(DR.first?1:1.8);const r=u*(.6+1.5*DR.k),X=toX(D[0]),Y=toY(D[1])+r*.9;fx.fillStyle='rgba(170,190,200,.55)';fx.beginPath();fx.ellipse(X,Y,r*.8,r,0,0,7);fx.fill();fx.fillStyle='rgba(255,250,235,.8)';fx.beginPath();fx.arc(X-r*.25,Y-r*.3,Math.max(.6,r*.28),0,7);fx.fill();if(DR.k>=1){DR.ph=2;DR.k=0;DR.v=0;DR.first=0}}
 if(DR.ph===2){DR.v+=dt*2.2;DR.k+=DR.v*dt;const k=Math.min(1,DR.k),X=toX(D[0]+(D[2]-D[0])*k),Y=toY(D[1]+(D[3]-D[1])*k),L=Math.min(26*u,u*(3+DR.v*16));
  const g=fx.createLinearGradient(X,Y-L,X,Y);g.addColorStop(0,'rgba(220,230,240,0)');g.addColorStop(1,'rgba(235,240,245,.75)');fx.strokeStyle=g;fx.lineWidth=Math.max(1,u*1.3);fx.lineCap='round';fx.beginPath();fx.moveTo(X,Y-L);fx.lineTo(X,Y);fx.stroke();
  fx.fillStyle='rgba(255,252,240,.9)';fx.beginPath();fx.arc(X,Y,Math.max(.8,u*.9),0,7);fx.fill();
  if(DR.k>=1){DR.ph=3;DR.hit=t;DR.sp=[0,1,2,3].map(i=>({vx:(i-1.5)*(.5+Math.random()*.6),vy:-(2.2+Math.random()*1.6)}))}}
 if(DR.ph===3){const e=t-DR.hit,X=toX(D[2]),Y=toY(D[3]);
  if(e<.42){fx.fillStyle=`rgba(240,245,250,${.85*(1-e/.42)})`;for(const p of DR.sp){const px=X+p.vx*e*30*u,py=Y+(p.vy*e+5.5*e*e)*30*u;fx.beginPath();fx.arc(px,py,Math.max(.6,u*.55),0,7);fx.fill()}}
  for(let i=0;i<3;i++){const ee=e-i*.22;if(ee<=0||ee>1.6)continue;const k=ee/1.6,R=(3+ee*26)*u*(1-i*.12),a=(1-k)**1.6*(.55-i*.12);
   fx.lineWidth=Math.max(.8,u*.7);fx.globalCompositeOperation='lighter';fx.strokeStyle=`rgba(255,235,205,${a})`;fx.beginPath();fx.ellipse(X,Y,R,R*.26,0,Math.PI,2*Math.PI);fx.stroke();
   fx.globalCompositeOperation='source-over';fx.strokeStyle=`rgba(0,0,0,${a*.6})`;fx.beginPath();fx.ellipse(X,Y+u*.6,R,R*.26,0,0,Math.PI);fx.stroke()}
  if(e>2){DR.ph=0;DR.next=t+8+Math.random()*2}}
 fx.restore()}
/* HEADLIGHTS: every 20 s or so a car passes the end of the alley and a soft wash of light sweeps across it */
let HL={next:.65,k:-1,dir:1};
function drawSweep(t,dt){const W=set.sweep;if(!W||reduce)return;if(HL.k<0&&t>HL.next){HL.k=0;HL.dir=Math.random()<.5?1:-1}if(HL.k<0)return;HL.k+=dt/3.2;if(HL.k>=1){HL.k=-1;HL.next=t+8+Math.random()*6;return}
 const k=HL.k,u=HL.dir>0?k:1-k,cx=W[0]+(W[1]-W[0])*u,cy=W[2]+W[3]*.55,a=Math.sin(k*Math.PI)**1.5,X=toX(cx),Y=toY(cy),R=W[3]*2.1*cov.s;
 fx.save();fx.globalCompositeOperation='lighter';fx.translate(X,Y);fx.scale(1.6,.75);const g=fx.createRadialGradient(0,0,0,0,0,R);g.addColorStop(0,`rgba(255,240,215,${.46*a})`);g.addColorStop(.5,`rgba(255,230,200,${.16*a})`);g.addColorStop(1,'rgba(255,225,190,0)');fx.fillStyle=g;fx.beginPath();fx.arc(0,0,R,0,7);fx.fill();fx.restore()}
/* VINYL RECORDS sign: its tubes hum - a slight, uneven buzz in the brightness, steadier than the lantern */
let sgB=0;
function drawSign(t){const G=set.sign;if(!G||reduce)return;const x0=toX(G[0]),y0=toY(G[1]),x1=toX(G[2]),y1=toY(G[3]),w=x1-x0,h=y1-y0;
 if(Math.random()<.004)sgB=.12+Math.random()*.1;sgB*=.9;const v=.12+.035*Math.sin(t*7.3)+.015*Math.sin(t*23.1)+.035*Math.sin(t*1.1)-sgB;
 fx.save();if(v>0){fx.globalCompositeOperation='lighter';const R=Math.max(w,h)*1.05,g=fx.createRadialGradient(x0+w/2,y0+h/2,0,x0+w/2,y0+h/2,R);g.addColorStop(0,`rgba(160,255,190,${v*.85})`);g.addColorStop(1,'rgba(160,255,190,0)');fx.fillStyle=g;fx.fillRect(x0+w/2-R,y0+h/2-R,R*2,R*2)}
 else{const R=Math.max(w,h)*.62,cx=x0+w/2,cy=y0+h/2,g=fx.createRadialGradient(cx,cy,0,cx,cy,R);g.addColorStop(0,`rgba(0,10,4,${-v*.9})`);g.addColorStop(1,'rgba(0,10,4,0)');fx.fillStyle=g;fx.fillRect(cx-R,cy-R,R*2,R*2)}fx.restore()}
/* MOTHS round the shop's wall lamp: two small dark flutters that circle it, dart in, bump the glass and wheel off again - lit warm when they cross the light */
const MO=[{a:0,r:1,ph:0,sp:2.4,bump:0},{a:3,r:1.6,ph:2.1,sp:-1.9,bump:0}];
function drawMoths(t,dt){const G=set.glows&&set.glows[0];if(!G||reduce)return;const s=cov.s,L=Math.max(G[2],G[3],16/s);fx.save();
 for(const m of MO){m.a+=dt*m.sp*(1+.6*Math.sin(t*1.7+m.ph));if(Math.random()<dt*.35){m.bump=1}m.bump=Math.max(0,m.bump-dt*1.6);
  const rr=L*(1.6+1.1*Math.sin(t*.9+m.ph)+.6*Math.sin(t*3.1+m.ph*2))*(1-.7*Math.sin(m.bump*Math.PI))*m.r,x=G[0]+Math.cos(m.a)*rr*1.1+Math.sin(t*7+m.ph)*3,y=G[1]+Math.sin(m.a)*rr*.75+Math.sin(t*5.3+m.ph)*4,
   X=toX(x),Y=toY(y),z=Math.max(2,2.4*s*2.2),near=Math.max(0,1-Math.hypot(x-G[0],y-G[1])/(L*3)),fl=Math.abs(Math.sin(t*38+m.ph*5));
  fx.fillStyle=`rgba(${30+190*near|0},${24+150*near|0},${18+100*near|0},${.75})`;
  fx.beginPath();fx.ellipse(X-z*.9,Y,z*(.5+.9*fl),z*.55,-.5,0,7);fx.ellipse(X+z*.9,Y,z*(.5+.9*fl),z*.55,.5,0,7);fx.fill();
  fx.beginPath();fx.ellipse(X,Y,z*.45,z*.8,0,0,7);fx.fill()}
 fx.restore()}
/* dust */
let M=[];
function makeMotes(){const n=Math.round(Math.min(260,vw*vh/4200));M=Array.from({length:n},()=>({x:Math.random()*vw,y:Math.random()*vh,r:.45+Math.random()**3*1.1,vx:(Math.random()-.5)*.12,vy:.02+Math.random()*.08,ph:Math.random()*6.3,f:.4+Math.random()*.9}))}
function drawMotes(t){fx.save();fx.globalCompositeOperation='lighter';
 for(const m of M){m.x+=m.vx+Math.sin(t*.35*m.f+m.ph)*.16;m.y+=m.vy+Math.cos(t*.29*m.f+m.ph)*.07;if(m.y>vh+10){m.y=-10;m.x=Math.random()*vw}if(m.x<-10)m.x=vw+10;if(m.x>vw+10)m.x=-10;
  const [r,g,b,L]=lightAt(m.x,m.y),k=Math.max(0,L-.12)/.88;if(k<.02)continue;const tw=.45+.55*Math.max(0,Math.sin(t*2.6*m.f+m.ph))**3,a=Math.min(.9,(.12+k*2.4)*tw);if(a<.03)continue;
  const br=v=>Math.min(255,v*.55+150|0);fx.fillStyle=`rgba(${br(r)},${br(g)},${br(b)},${a})`;fx.beginPath();fx.arc(m.x,m.y,m.r,0,7);fx.fill()}fx.restore()}
/* drips: they run on from the painted ones in the paint's own colour, slow down, pause and slip, and end in a bead that hangs */
let D=[];
function makeDrips(){D=set.drips.map(([x,y,w],i)=>({x,y,w,len:0,max:40+Math.random()*80,start:1.2+i*1.1+Math.random()*1.5,stick:0,wob:Math.random()*9,hang:0,slips:1+(Math.random()*2|0)}));
 const c=document.createElement('canvas');c.width=c.height=1;const x=c.getContext('2d',{willReadFrequently:true});for(const d of D){x.clearRect(0,0,1,1);{const q=photo.width/set.W;x.drawImage(photo,(d.x-2)*q,(d.y-8)*q,4*q,4*q,0,0,1,1)}d.c=x.getImageData(0,0,1,1).data}}
function drawDrips(t){const s=cov.s;
 for(const d of D){if(!reduce&&t>d.start){if(d.len<d.max){if(d.stick>0)d.stick-=1/60;else{const left=1-d.len/d.max;d.len+=(.12+.9*left*left)*(.7+.3*Math.sin(t*1.7+d.wob));if(Math.random()<.004)d.stick=.6+Math.random()*1.6}}
   else{d.hang=Math.min(1,d.hang+1/60/2.2);if(d.hang>=1&&d.slips>0){d.slips--;d.max+=10+Math.random()*25;d.hang=.35}}}
  if(reduce)d.len=d.max*.6;if(d.len<1)continue;
  const w=Math.max(1.6,d.w*s),x0=d.x,y0=d.y-3,sway=yy=>Math.sin((yy+d.wob*20)/55)*1.2,c=d.c,col=k=>`rgb(${Math.min(255,c[0]*k)|0},${Math.min(255,c[1]*k)|0},${Math.min(255,c[2]*k)|0})`;
  fx.lineCap='round';
  const path=()=>{fx.beginPath();for(let k=0;k<=d.len;k+=3)fx.lineTo(toX(x0+sway(k)),toY(y0+k))};fx.lineJoin='round';
  path();fx.strokeStyle='rgba(0,0,0,.3)';fx.lineWidth=w*1.3;fx.stroke();
  path();const g=fx.createLinearGradient(toX(x0)-w/2,0,toX(x0)+w/2,0);g.addColorStop(0,col(.72));g.addColorStop(.5,col(1.02));g.addColorStop(1,col(.78));fx.strokeStyle=g;fx.lineWidth=w*1.05;fx.stroke();
  const hg=d.len>=d.max?d.hang:0,br=w*(.75+.35*hg),bx=toX(x0+sway(d.len)),by=toY(y0+d.len)+w*.3+br*.25*hg;
  fx.beginPath();fx.ellipse(bx,by,br,br*(1.1+.25*hg),0,0,7);fx.fillStyle=col(.95);fx.fill();
  fx.beginPath();fx.arc(bx-br*.3,by-br*.35,br*.25,0,7);fx.fillStyle='rgba(255,255,255,.55)';fx.fill()}}
/* the words and buttons float just off the wall */
const say=flt,aim={x:0,y:0},cur={x:0,y:0};
onMove=e=>{aim.x=e.clientX/innerWidth-.5;aim.y=e.clientY/innerHeight-.5};addEventListener('pointermove',onMove);
onTilt=e=>{if(e.gamma==null)return;aim.x=Math.max(-.5,Math.min(.5,e.gamma/60));aim.y=Math.max(-.5,Math.min(.5,(e.beta-45)/60))};addEventListener('deviceorientation',onTilt);
function floaty(t){if(reduce)return;cur.x+=(aim.x-cur.x)*.04;cur.y+=(aim.y-cur.y)*.04;const by=Math.sin(t*.55)*3+Math.sin(t*1.1)*.7,bx=Math.sin(t*.34)*2;
 say.style.transform=`perspective(900px) translate3d(${(bx+cur.x*7).toFixed(2)}px,${(by+cur.y*5).toFixed(2)}px,0) rotateX(${(-cur.y*5.5+Math.sin(t*.55)*2.4).toFixed(2)}deg) rotateY(${(cur.x*6.5+Math.sin(t*.37)*3).toFixed(2)}deg)`}
const t0=performance.now();
function draw(now){if(it.hidden){stop();return}const t=(now-t0)/1000,dt=Math.min(.05,(now-(draw.p||now))/1000);draw.p=now;floaty(t);fx.setTransform(dpr,0,0,dpr,0,0);fx.clearRect(0,0,vw,vh);if(photo){drawPuddles(t);drawSweep(t,dt);drawSign(t);drawLanterns(lanternLevel(t,dt));drawGlows(t);drawMoths(t,dt);drawSteam(t,dt);drawDrop(t,dt);if(!reduce)drawMotes(t)}if(!reduce)requestAnimationFrame(draw)}
async function start(){set=pick();set.img=bgUrl();try{photo=await load(set.img);readLight(photo)}catch(_){photo=null}layout();if(photo)makeDrips()}
let rs=0;onResize=()=>{clearTimeout(rs);rs=setTimeout(()=>{if(it.hidden)return;if(pick()!==set)start();else layout()},150)};addEventListener('resize',onResize);
start().then(()=>requestAnimationFrame(draw));

})();
