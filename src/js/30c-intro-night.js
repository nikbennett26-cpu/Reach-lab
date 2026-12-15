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
 w:{img:'',W:2576,H:1449,pos:[0,.5],lanterns:[[2469,742,66,80,1],[1345,740,44,60,.75],[2459,1422,34,16,.6,1]],glows:[[1757,712,22,26,1],[1620,712,18,22,.55,1]],drips:[]},
 p:{img:'',W:1449,H:2576,pos:[0,.5],lanterns:[[1421,1288,32,60,1],[716,1290,28,50,.8],[1427,1981,20,14,.6,1]],glows:[[957,1255,14,22,1],[870,1257,12,22,.55,1]],drips:[]}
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
let lv=1,lf=[],lnext=2.5;
function lanternLevel(t,dt){if(reduce)return 1;if(!lf.length&&t>lnext){const k=Math.random();lf=k<.55?[[.05,.3],[.06,1],[.05,.4],[.12,1]]:k<.85?[[.04,.25],[.04,.9],[.05,.15],[.07,.85],[.04,.2],[.2,1]]:[[.5,.35],[.07,.8],[.05,.3],[.35,1]];lf.T=0;lnext=t+3+Math.random()*6}
 let tg=1;if(lf.length){lf.T+=dt;let a=0;for(const [d,l] of lf){a+=d;if(lf.T<a){tg=l;break}}if(lf.T>=a)lf.length=0}
 lv+=(tg-lv)*(tg<lv?.6:.35);return lv*(.94+.04*Math.sin(t*9.1)+.02*Math.sin(t*31))}
function drawLanterns(L){if(!set.lanterns)return;fx.save();
 for(const [x,y,rx,ry,str,refl] of set.lanterns){const X=toX(x),Y=toY(y),RX=rx*cov.s,RY=ry*cov.s,dim=(1-L)*str;
  if(dim>.01){fx.globalCompositeOperation='source-over';const g=fx.createRadialGradient(X,Y,0,X,Y,Math.max(RX,RY)*1.5);g.addColorStop(0,`rgba(18,2,2,${.78*dim})`);g.addColorStop(.6,`rgba(18,2,2,${.6*dim})`);g.addColorStop(1,'rgba(18,2,2,0)');fx.fillStyle=g;fx.beginPath();fx.ellipse(X,Y,RX*1.5,RY*1.5,0,0,7);fx.fill()}
  if(!refl){fx.globalCompositeOperation='lighter';const R=Math.max(RX,RY)*3.2,h=fx.createRadialGradient(X,Y,0,X,Y,R);h.addColorStop(0,`rgba(255,70,40,${.16*L*str})`);h.addColorStop(1,'rgba(255,60,30,0)');fx.fillStyle=h;fx.beginPath();fx.arc(X,Y,R,0,7);fx.fill()}}
 fx.restore()}
/* the shop's wall lamp (and its reflection in the door glass) breathes: a slow warm pulse that softly lights the wall round it, never a flicker */
function drawGlows(t){if(!set.glows)return;const P=reduce?.6:.5+.5*Math.sin(t*1.45)*(.85+.15*Math.sin(t*.37));fx.save();fx.globalCompositeOperation='lighter';
 for(const [x,y,rx,ry,str,refl] of set.glows){const X=toX(x),Y=toY(y),RX=rx*cov.s,RY=ry*cov.s,R=Math.max(RX,RY);
  let g=fx.createRadialGradient(X,Y,0,X,Y,R*1.3);g.addColorStop(0,`rgba(255,226,170,${(.1+.22*P)*str})`);g.addColorStop(1,'rgba(255,200,130,0)');fx.fillStyle=g;fx.beginPath();fx.ellipse(X,Y,RX*1.3,RY*1.3,0,0,7);fx.fill();
  const H=R*(refl?3:6.5);g=fx.createRadialGradient(X,Y,0,X,Y,H);g.addColorStop(0,`rgba(255,180,100,${(.06+.2*P)*str})`);g.addColorStop(.45,`rgba(255,160,80,${(.02+.05*P)*str})`);g.addColorStop(1,'rgba(255,150,70,0)');fx.fillStyle=g;fx.beginPath();fx.arc(X,Y,H,0,7);fx.fill()}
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
function floaty(t){if(reduce)return;cur.x+=(aim.x-cur.x)*.04;cur.y+=(aim.y-cur.y)*.04;const by=Math.sin(t*.7)*7+Math.sin(t*1.7)*1.5,bx=Math.sin(t*.43)*4;
 say.style.transform=`perspective(900px) translate3d(${(bx+cur.x*7).toFixed(2)}px,${(by+cur.y*5).toFixed(2)}px,0) rotateX(${(-cur.y*5.5+Math.sin(t*.55)*2.4).toFixed(2)}deg) rotateY(${(cur.x*6.5+Math.sin(t*.37)*3).toFixed(2)}deg)`}
const t0=performance.now();
function draw(now){if(it.hidden){stop();return}const t=(now-t0)/1000,dt=Math.min(.05,(now-(draw.p||now))/1000);draw.p=now;floaty(t);fx.setTransform(dpr,0,0,dpr,0,0);fx.clearRect(0,0,vw,vh);if(photo){drawLanterns(lanternLevel(t,dt));drawGlows(t);if(!reduce)drawMotes(t)}if(!reduce)requestAnimationFrame(draw)}
async function start(){set=pick();set.img=bgUrl();try{photo=await load(set.img);readLight(photo)}catch(_){photo=null}layout();if(photo)makeDrips()}
let rs=0;onResize=()=>{clearTimeout(rs);rs=setTimeout(()=>{if(it.hidden)return;if(pick()!==set)start();else layout()},150)};addEventListener('resize',onResize);
start().then(()=>requestAnimationFrame(draw));

})();
