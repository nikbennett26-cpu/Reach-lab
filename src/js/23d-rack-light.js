/* RACK LIGHT: what makes the pens and bottles sit in the scene. Coloured ink throws its colour on the wall and the shelf, every bottle is mirrored in the steel it stands on,
   and one reflection slides over the glass and caps of the bottles as the phone is tilted. The pens keep still: their light is rendered in. The light sits at u (0 left edge .. 1 right edge) of whatever it falls on. */
const rackLit={x:-1.5,to:0,at:0,drawn:9};
/* the outline of a picture, row by row, so the reflection follows a neck, a shoulder and a barrel */
function litEdges(cv){const w=cv.width,h=cv.height,n=72,d=cv.getContext('2d').getImageData(0,0,w,h).data,E=[];
 for(let i=0;i<=n;i++){const j=Math.min(h-1,Math.round(i/n*(h-1)));let a=0,b=w-1;while(a<w&&d[(j*w+a)*4+3]<128)a++;while(b>a&&d[(j*w+b)*4+3]<128)b--;E.push(b-a>2?[j,a,b]:null)}return E}
function litStreak(x,E,w,h,k,from,to){const t=rackLit.x,u=.36+.40*Math.sin(Math.max(-1.5,Math.min(1.5,t)));x.fillStyle='#fff';
 for(const [half,a] of [[.19,.05],[.13,.05],[.08,.08],[.04,.12],[.018,.14]]){x.globalAlpha=a*k;x.beginPath();let run=[];const end=()=>{if(run.length>1){/* the shine thins to a point at each end instead of stopping square */const n=run.length,cap=Math.min(4,n/2);run.forEach((q,i)=>{const k=Math.min(1,(Math.min(i,n-1-i)+.05)/cap),m=(q[0]+q[1])/2,o=(q[1]-q[0])/2*Math.sqrt(k);q[0]=m-o;q[1]=m+o});run.forEach((q,i)=>i?x.lineTo(q[0],q[2]):x.moveTo(q[0],q[2]));run.reverse().forEach(q=>x.lineTo(q[1],q[2]));x.closePath()}run=[]};
  for(const e of E){if(!e||e[0]<from*h||e[0]>to*h){end();continue}const W=e[2]-e[1],c=e[1]+W*u,p=run.at(-1);if(p&&Math.abs(p[3]-W)>w*.07)end();run.push([c-W*half,c+W*half,e[0],W])}end();x.fill()}
 x.globalAlpha=1}
function litPen(cv){const o=cv._lit;if(!o)return;if(o.fill)barrelDraw(o);const x=cv.getContext('2d'),w=cv.width,h=cv.height;x.globalCompositeOperation='source-over';x.globalAlpha=1;x.clearRect(0,0,w,h);const nb=cv._nib;if(!nb||nb.d<.2){x.drawImage(o.base,0,0);return}
 /* the nib pushed in: it slides down behind the top edge of its housing */const y=Math.round(nb.y*h);x.drawImage(o.base,0,y,w,h-y,0,y,w,h-y);x.save();x.beginPath();x.rect(0,0,w,y);x.clip();x.drawImage(o.base,0,nb.d);x.restore()}
/* PUMPING: these markers have a valve behind the nib, so a fresh fill is pressed through with a few pushes: quick in, slower out as the spring brings it back, each a bit less than the last */
function nibPump(id,n){const r=RACK.find(q=>q.id===id),el=document.querySelector(`#rack [data-id="${id}"]`),cv=el&&el.firstElementChild;if(!r||!r.nib||!cv||sloshStill.matches)return;const t0=performance.now()+(n>1?260:120),T=300,run=cv._nibRun=(cv._nibRun||0)+1;
 const f=now=>{if(cv._nibRun!==run)return;const t=(now-t0)/T,k=Math.floor(t),u=t-k,on=t<n&&$('#penSheet').classList.contains('open'),p=t<0||!on?0:u<.34?1-(1-u/.34)**2:u<.46?1:1-((u-.46)/.54)**1.6;
  cv._nib={y:r.nib[0]/r.h,d:p*r.nib[1]/r.h*cv.height*(1-.14*Math.max(0,k))};cv.style.translate=p?`0 ${(p*2.4).toFixed(1)}px`:'';if(on)requestAnimationFrame(f);else cv._nib=null;litPen(cv)};requestAnimationFrame(f)}
function litKeep(cv,id,fill){const was=cv._lit?.fill,base=document.createElement('canvas');base.width=cv.width;base.height=cv.height;base.getContext('2d').drawImage(cv,0,0);cv._lit={base,fill};if(fill){Object.assign(fill,{a:was?.a||0,v:(was?.v||0)+4,w:.6,ph:was?.ph||0});barrels.add(cv)}litPen(cv)}
/* INK IN THE SEE-THROUGH PENS (squeezer, rollerball, 8 mm bullet, metal tip): the ink inside is cut at a waterline that swings with the phone, with a swipe of the shelf and when it is picked up.
   The line stands as high as there is ink left, so it drops as the pen is used. Layers: bottle, ink, then the drips on the outside. */
const barrels=new Set();let barrelX=0;
function barrelDraw(o){const f=o.fill,b=o.base,w=b.width,h=b.height,x=b.getContext('2d');x.globalCompositeOperation='source-over';x.globalAlpha=1;x.clearRect(0,0,w,h);x.drawImage(f.under,0,0);const life=f.used?Math.max(0,Math.min(1,f.p.life??1)):0;
 if(life>.01){const T=f.tmp,y=T.getContext('2d'),L=h*(1-(f.lv[0]+f.lv[1]*life)),t=Math.tan(f.a),at=u=>L+t*(u-.5)*w+f.w*7*Math.sin(u*7+f.ph)+f.w*3*Math.sin(u*15-f.ph*1.6)+4*Math.sqrt(Math.max(0,1-(2*u-1)**2)),far=u=>at(u)-13*Math.sqrt(Math.max(0,1-(2*u-1)**2));f.surf=at;coatDraw(x,f,at,w,f.ink,.30);
  y.globalCompositeOperation='source-over';y.clearRect(0,0,w,h);y.save();y.beginPath();for(let i=0;i<=24;i++)y.lineTo(i/24*w,far(i/24));y.lineTo(w,h);y.lineTo(0,h);y.closePath();y.clip();y.drawImage(f.ink,0,0);y.restore();
  y.globalCompositeOperation='source-atop';y.beginPath();for(let i=0;i<=24;i++)y.lineTo(i/24*w,at(i/24));for(let i=24;i>=0;i--)y.lineTo(i/24*w,far(i/24));y.closePath();y.fillStyle=`rgba(${f.c.map(v=>Math.round(v*.72+(255-v)*.26)).join()},.72)`;y.fill();
  y.beginPath();for(let i=0;i<=24;i++)y.lineTo(i/24*w,at(i/24));y.lineWidth=2.4;y.strokeStyle=`rgba(${f.c.map(v=>Math.round(v+(255-v)*.55)).join()},.75)`;y.stroke();x.drawImage(T,0,0)}
 x.drawImage(f.over,0,0)}
/* one step of the swing. True while it is still moving */
function barrelStep(now,dt,lean){const sx=$('#rack').scrollLeft,push=dt?(sx-barrelX)/dt:0;barrelX=sx;let mv=false;for(const cv of barrels)mv=barrelSwing(cv,now,dt,lean,sx,push)||mv;return mv}
function barrelSwing(cv,now,dt,lean,sx,push){const f=cv._lit?.fill,R=$('#rack');if(!f||!cv.isConnected)return false;const el=cv.parentElement;if(el.offsetLeft>sx+R.clientWidth+20||el.offsetLeft+el.offsetWidth<sx-20)return false;
 const on=el.getAttribute('aria-pressed')==='true',goal=lean*1.25+(on?.07*Math.sin(now*.0019)+.04*Math.sin(now*.0031+1):0);f.v+=((goal-f.a)*f.k.spring-f.v*f.k.drag-Math.max(-2600,Math.min(2600,push))*.011)*dt;f.a=Math.max(-.32,Math.min(.32,f.a+f.v*dt));const e=Math.min(1,Math.abs(f.v)*.5);f.w+=(e-f.w)*Math.min(1,dt*(e>f.w?9:1.5));f.ph+=dt*(5+f.k.spring*.05);const wet=!!f.surf&&(f.p.life??1)>.01&&coatStep(f,f.surf,cv.height,dt,f.k.spring>90?.95:f.k.spring<50?.30:.52);
 const mv=on||wet||Math.abs(f.v)+f.w>.03||Math.abs(f.a-goal)>.004;if(mv)litPen(cv);return mv}
/* light through the bottle: its own shape in its own colour, leaning away from the lamp, plus its mirror image in the shelf. Dye is clear and glows; paint is solid and only tints what is close to it */
function litGlow(q){const el=q.cv.parentElement,[gl,rf]=el.querySelectorAll('.bglow,.brefl');if(!gl)return;const c=hex(q.b.c),dye=q.b.kind==='Alcohol ink'||q.b.kind==='Violet',l=lum(c),mx=Math.max(...c),mn=Math.min(...c),sat=mx?(mx-mn)/mx:0,w=q.cv.width,h=q.cv.height;
 const up=c.map(v=>Math.round(Math.min(255,v*(mx<200?200/Math.max(40,mx):1))));el.style.setProperty('--gc',up.join());el.style.setProperty('--ga',(q.k.tin?0:sat<.25?(l>.5&&!dye?.10:0):q.k.frost?.45:dye?.95:.42).toFixed(2));
 const W=gl.width=48,H=gl.height=72,x=gl.getContext('2d'),top=q.k.lv;x.save();x.beginPath();x.rect(0,0,W,H);x.clip();x.transform(1,0,-.34,1,.34*H*.94,0);x.drawImage(q.full,0,h*top,w,h*(1-top),W*.12,H*.30,W*.50,H*.66);x.restore();x.globalCompositeOperation='source-in';const g=x.createLinearGradient(0,H*.28,0,H);g.addColorStop(0,`rgba(${up},.25)`);g.addColorStop(.75,`rgba(${up},1)`);g.addColorStop(1,`rgba(${up},1)`);x.fillStyle=g;x.fillRect(0,0,W,H);x.globalCompositeOperation='source-over';
 rf.width=w;rf.height=Math.round(h*.09);const y=rf.getContext('2d');y.scale(1,-1);y.drawImage(q.full,0,-h);y.setTransform(1,0,0,1,0,0);y.globalCompositeOperation='destination-in';const f=y.createLinearGradient(0,0,0,rf.height);f.addColorStop(0,'rgba(0,0,0,.75)');f.addColorStop(1,'transparent');y.fillStyle=f;y.fillRect(0,0,w,rf.height)}
/* follows the phone, eased, about 30 times a second and only while the light is really moving. True when the bottles need drawing again */
function litStep(now){if(now-rackLit.at<30)return false;const dt=Math.min(.1,(now-rackLit.at)/1000);rackLit.at=now;const goal=Math.max(-1.4,Math.min(1.4,(tilt.tx||0)*1.15));rackLit.x+=(goal-rackLit.x)*Math.min(1,dt*5);
 if(Math.abs(rackLit.x-rackLit.drawn)<.012)return false;rackLit.drawn=rackLit.x;return true}
/* opening the rack: the light runs across everything once, then settles */
function litOpen(){rackLit.x=sloshStill.matches?0:-1.5;rackLit.drawn=9;rackLit.at=0}
/* the pen you are looking at is sharp; the further along the shelf, the softer */
function litFocus(){for(const box of [$('#rack'),$('#inkRack')]){const L=[...box.children],k=L.findIndex(e=>e.getAttribute('aria-pressed')==='true');L.forEach((e,i)=>e.style.setProperty('--df',k<0?'0px':i===k?'0px':(box.id==='rack'?Math.min(.85,.5+.08*Math.abs(i-k))/* the picked pen is lifted and sharp, the rest go soft: no glow */:Math.min(.7,.28+.08*Math.abs(i-k))).toFixed(2)+'px'))}}
/* the loop sleeps when nothing moves; the phone being tilted (or a finger or mouse where there is no sensor) wakes it */
for(const ev of ['deviceorientation','devicemotion','pointermove'])addEventListener(ev,()=>{if(!sloshRaf&&$('#penSheet').classList.contains('open')&&Math.abs((tilt.tx||0)*1.15-rackLit.x)>.02)sloshOn()},{passive:true});
