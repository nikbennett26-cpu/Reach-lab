/* RACK LIGHT: what makes the pens and bottles sit in the scene. Coloured ink throws its colour on the wall and the shelf, every bottle is mirrored in the steel it stands on,
   and one reflection slides over glass, caps and barrels as the phone is tilted. The light sits at u (0 left edge .. 1 right edge) of whatever it falls on. */
const rackLit={x:-1.5,to:0,at:0,drawn:9};
/* the outline of a picture, row by row, so the reflection follows a neck, a shoulder and a barrel */
function litEdges(cv){const w=cv.width,h=cv.height,n=72,d=cv.getContext('2d').getImageData(0,0,w,h).data,E=[];
 for(let i=0;i<=n;i++){const j=Math.min(h-1,Math.round(i/n*(h-1)));let a=0,b=w-1;while(a<w&&d[(j*w+a)*4+3]<128)a++;while(b>a&&d[(j*w+b)*4+3]<128)b--;E.push(b-a>2?[j,a,b]:null)}return E}
function litStreak(x,E,w,h,k,from,to){const t=rackLit.x,u=.36+.40*Math.sin(Math.max(-1.5,Math.min(1.5,t)));x.fillStyle='#fff';
 for(const [half,a] of [[.19,.05],[.13,.05],[.08,.08],[.04,.12],[.018,.14]]){x.globalAlpha=a*k;x.beginPath();let run=[];const end=()=>{if(run.length>1){/* the shine thins to a point at each end instead of stopping square */const n=run.length,cap=Math.min(4,n/2);run.forEach((q,i)=>{const k=Math.min(1,(Math.min(i,n-1-i)+.05)/cap),m=(q[0]+q[1])/2,o=(q[1]-q[0])/2*Math.sqrt(k);q[0]=m-o;q[1]=m+o});run.forEach((q,i)=>i?x.lineTo(q[0],q[2]):x.moveTo(q[0],q[2]));run.reverse().forEach(q=>x.lineTo(q[1],q[2]));x.closePath()}run=[]};
  for(const e of E){if(!e||e[0]<from*h||e[0]>to*h){end();continue}const W=e[2]-e[1],c=e[1]+W*u,p=run.at(-1);if(p&&Math.abs(p[3]-W)>w*.07)end();run.push([c-W*half,c+W*half,e[0],W])}end();x.fill()}
 x.globalAlpha=1}
/* how shiny each pen's body is: brushed metal and bare plastic catch it, a printed or papery barrel hardly does */
const PEN_GLOSS={eptneedle1:.62,eptbullet3:.8,otr4001e:.6,eptchisel8:.42,bpm85:.75,tippex:.7,otr8001:.7,eptroller3:.9,eptm05:.6};
function litPen(cv){const o=cv._lit;if(!o)return;const x=cv.getContext('2d'),w=cv.width,h=cv.height;x.globalCompositeOperation='source-over';x.globalAlpha=1;x.clearRect(0,0,w,h);x.drawImage(o.base,0,0);x.globalCompositeOperation='source-atop';litStreak(x,o.E,w,h,(o.g||.6)*(.35+.65*Math.min(1,Math.abs(rackLit.x)*1.6)),0,1);x.globalCompositeOperation='source-over'}
function litKeep(cv,id){const base=document.createElement('canvas');base.width=cv.width;base.height=cv.height;base.getContext('2d').drawImage(cv,0,0);cv._lit={base,E:litEdges(base),g:PEN_GLOSS[id]};litPen(cv)}
/* light through the bottle: its own shape in its own colour, leaning away from the lamp, plus its mirror image in the shelf. Dye is clear and glows; paint is solid and only tints what is close to it */
function litGlow(q){const el=q.cv.parentElement,[gl,rf]=el.querySelectorAll('.bglow,.brefl');if(!gl)return;const c=hex(q.b.c),dye=q.b.kind==='Alcohol ink'||q.b.kind==='Violet',l=lum(c),mx=Math.max(...c),mn=Math.min(...c),sat=mx?(mx-mn)/mx:0,w=q.cv.width,h=q.cv.height;
 const up=c.map(v=>Math.round(Math.min(255,v*(mx<200?200/Math.max(40,mx):1))));el.style.setProperty('--gc',up.join());el.style.setProperty('--ga',(sat<.25?(l>.5&&!dye?.10:0):dye?.95:.42).toFixed(2));
 const W=gl.width=48,H=gl.height=72,x=gl.getContext('2d'),top=q.k.lv;x.save();x.beginPath();x.rect(0,0,W,H);x.clip();x.transform(1,0,-.34,1,.34*H*.94,0);x.drawImage(q.full,0,h*top,w,h*(1-top),W*.12,H*.30,W*.50,H*.66);x.restore();x.globalCompositeOperation='source-in';const g=x.createLinearGradient(0,H*.28,0,H);g.addColorStop(0,`rgba(${up},.25)`);g.addColorStop(.75,`rgba(${up},1)`);g.addColorStop(1,`rgba(${up},1)`);x.fillStyle=g;x.fillRect(0,0,W,H);x.globalCompositeOperation='source-over';
 rf.width=w;rf.height=Math.round(h*.09);const y=rf.getContext('2d');y.scale(1,-1);y.drawImage(q.full,0,-h);y.setTransform(1,0,0,1,0,0);y.globalCompositeOperation='destination-in';const f=y.createLinearGradient(0,0,0,rf.height);f.addColorStop(0,'rgba(0,0,0,.75)');f.addColorStop(1,'transparent');y.fillStyle=f;y.fillRect(0,0,w,rf.height)}
/* follows the phone, eased, about 30 times a second and only while the light is really moving. True when the bottles need drawing again */
function litStep(now){if(now-rackLit.at<30)return false;const dt=Math.min(.1,(now-rackLit.at)/1000);rackLit.at=now;const goal=Math.max(-1.4,Math.min(1.4,(tilt.tx||0)*1.15));rackLit.x+=(goal-rackLit.x)*Math.min(1,dt*5);
 if(Math.abs(rackLit.x-rackLit.drawn)<.012)return false;rackLit.drawn=rackLit.x;{const R=$('#rack'),a=R.scrollLeft-60,z=a+R.clientWidth+120;for(const b of R.children)if(b.offsetLeft<z&&b.offsetLeft+b.offsetWidth>a)litPen(b.firstElementChild)}return true}
/* opening the rack: the light runs across everything once, then settles */
function litOpen(){rackLit.x=sloshStill.matches?0:-1.5;rackLit.drawn=9;rackLit.at=0}
/* the pen you are looking at is sharp; the further along the shelf, the softer */
function litFocus(){for(const box of [$('#rack'),$('#inkRack')]){const L=[...box.children],k=L.findIndex(e=>e.getAttribute('aria-pressed')==='true');L.forEach((e,i)=>e.style.setProperty('--df',k<0?'0px':i===k?'0px':Math.min(.7,.28+.08*Math.abs(i-k)).toFixed(2)+'px'))}}
/* the loop sleeps when nothing moves; the phone being tilted (or a finger or mouse where there is no sensor) wakes it */
for(const ev of ['deviceorientation','devicemotion','pointermove'])addEventListener(ev,()=>{if(!sloshRaf&&$('#penSheet').classList.contains('open')&&Math.abs((tilt.tx||0)*1.15-rackLit.x)>.02)sloshOn()},{passive:true});
