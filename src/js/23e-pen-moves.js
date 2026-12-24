/* PEN MOVES: what Shake, New nib and New pen look like on the shelf. The work itself is done at once by the button; these only show it, and any of them can be cut short at any moment.
   Pieces that leave the pen fly on small canvases of their own over the shelf, so the pens underneath are not redrawn. */
const NIBCUT={eptneedle1:1.7,eptbullet3:7.4,otr4001e:8.6,eptchisel8:7.4,bpm85:11.3,white56:6.4,eptm05:2.95};/* millimetres of nib that stand out of the pen */
const penMove={run:0,fly:[],cv:null,left:0};
const pickedPen=()=>{const el=$('#penSheet').classList.contains('open')&&document.querySelector('#rack .rpen[aria-pressed=true]'),r=el&&RACK.find(q=>q.id===el.dataset.id);return r&&el.dataset.id===pen.id?{r,el,cv:el.firstElementChild}:null};
function penMoveEnd(){penMove.run++;for(const e of penMove.fly){for(const c of e.querySelectorAll('canvas'))freeC(c);e.remove()}penMove.fly=[];const cv=penMove.cv;penMove.cv=null;if(cv){cv.style.opacity='';cv._bare=0;litPen(cv)}}
function penMoveStart(cv){penMoveEnd();cv.getAnimations().forEach(a=>{if(a.id==='shake')a.cancel()});cv._nibRun=(cv._nibRun||0)+1;cv._nib=null;cv.style.translate='';penMove.cv=cv;penMove.left=$('#rack').scrollLeft;return penMove.run}
/* the shelf being swiped, or another pen picked, ends it: the pieces would be left hanging in the air */
$('#rack').addEventListener('scroll',()=>{if(penMove.cv&&Math.abs($('#rack').scrollLeft-penMove.left)>6)penMoveEnd()},{passive:true});
$('#rack').addEventListener('click',()=>{if(penMove.cv)penMoveEnd()},true);
/* a piece laid exactly over a pen's picture */
function penFly(cv,pic,h=1){const wall=$('#penSheet .rackwall'),a=wall.getBoundingClientRect(),b=cv.getBoundingClientRect(),box=document.createElement('div');box.className=h<1?'penfly nibfly':'penfly';box.setAttribute('aria-hidden','true');
 box.style.cssText=`left:${b.left-a.left}px;top:${b.top-a.top}px;width:${b.width}px;height:${b.height*h}px`;pic.style.cssText=`width:100%;height:${b.height*pic.height/cv.height}px`;box.append(pic);wall.append(box);penMove.fly.push(box);return pic}
const penPic=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
/* a nib nobody has written with: bare felt */
async function cleanNib(r,cv){const ink=await markGet('ink1'+r.id,r.pic[1]),w=cv.width,h=cv.height,n=Math.round(NIBCUT[r.id]/r.h*h),c=penPic(w,n),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(ink,0,0,w,h);const I=x.getImageData(0,0,w,n),D=I.data,f=r.id==='eptneedle1'?[214,211,202]:[232,222,196];
 for(let k=0;k<D.length;k+=4){const l=.52+.48*Math.min(1.15,D[k]/170);for(let q=0;q<3;q++)D[k+q]=Math.min(255,f[q]*l)}x.putImageData(I,0,0);return c}
/* the part of a nib that sits inside the pen, seen once it is pulled out */
function nibStem(top,r){const w=top.width,n=top.height,s=Math.round(n*.42+w*.05),c=penPic(w,n+s),x=c.getContext('2d');x.drawImage(top,0,0);const b=nibSpan(top),iw=(b[1]-b[0])*.10;x.drawImage(top,b[0],n-3,b[1]-b[0],2,b[0]+iw,n-1,b[1]-b[0]-iw*2,s);x.globalCompositeOperation='source-atop';x.fillStyle='rgba(0,0,0,.18)';x.fillRect(0,n,w,s);return c}
function nibSpan(c){const d=c.getContext('2d').getImageData(0,Math.max(0,c.height-4),c.width,1).data;let a=0,b=c.width-1;while(a<b&&d[a*4+3]<128)a++;while(b>a&&d[b*4+3]<128)b--;return [a,b]}
/* a soft wet edge that travels: up a nib as it soaks, down a pen as the ink runs */
function wetWipe(e,ms,up,run,done){let t=0,was=0;const f=now=>{if(penMove.run!==run)return;t+=was?Math.min(34,now-was):0;was=now;const u=Math.min(1,t/ms),k=u*u*(3-2*u)*118-9,g=`linear-gradient(${up?'to top':'to bottom'},transparent ${k-9}%,#000 ${k+9}%)`;e.style.webkitMaskImage=g;e.style.maskImage=g;u<1?requestAnimationFrame(f):done()};requestAnimationFrame(f)}
/* SHAKE: up and down along the pen, tipping as a wrist does. The same when the phone itself is shaken; shaking on keeps it going */
const SHAKEN=4,SHAKEMS=1250;/* four strokes up and down: any faster and the eye cannot follow the ink */
function shakeShow(){const p=pickedPen();if(!p||sloshStill.matches||penMove.cv)return;if(p.cv.getAnimations().some(a=>a.id==='shake')){p.cv._again=1;return}
 const K=[{translate:'0 0',rotate:'0deg',easing:'ease-out'}],n=SHAKEN*2;for(let i=0;i<n;i++){const k=Math.sin(Math.PI*(i+1)/(n+1))**.4,d=i%2?-1:1;K.push({translate:`${(d*2.5*k).toFixed(1)}px ${((d<0?-12:15)*k).toFixed(1)}px`,rotate:`${(d*4*k+3*k).toFixed(1)}deg`,easing:'ease-in-out'})}K.push({translate:'0 0',rotate:'0deg'});
 const a=p.cv.animate(K,{duration:SHAKEMS,id:'shake'}),f=p.cv._lit?.fill,ends=RACKINK[p.r.id];p.cv._again=0;p.el.classList.add('moving');if(f&&ends&&(f.p.life??1)>.01){f.sh={a,ends,s:0,k:0,t:0,seed:Math.random()*9,froth:f.sh?.froth||[],thick:f.k.spring<50?.78:1};sloshOn()}
 const end=()=>{if(!p.cv.getAnimations().some(z=>z.id==='shake'))p.el.classList.remove('moving')};a.onfinish=()=>{end();if(p.cv._again){p.cv._again=0;shakeShow()}};a.oncancel=()=>setTimeout(end)}
/* THE INK INSIDE A SHAKEN PEN. It lags behind the pen: as the pen drops the ink is left up at the top of the bottle, and it slams back down on the way up. It leaves in lumps, with drops flung ahead of it
   and a wet film behind, and the air beaten into it stands on top as froth for a second or two. RACKINK: where the see-through part starts and ends, as parts of the pen's height. */
const RACKINK={eptm05:[.062,.994],eptroller3:[.212,.764],otr4001e:[.157,.99],otr8001:[.426,.988],eptchisel8:[.333,.995]};
const lump=(o,u)=>.5+.27*Math.sin(u*6.1+o.seed+o.n*2.3)+.23*Math.sin(u*13.7-o.seed*1.7+o.n*4.1);
/* how far the surface has been thrown up at u (0 left .. 1 right), in picture dots */
function thrown(f,h,L,u){const o=f.sh;if(!o||o.s<.5)return 0;return o.s*(.62+.62*lump(o,u)*Math.min(1,2.2*(1-o.s/o.room)+.25))}
function thrownStep(f,h,dt){const o=f.sh;if(!o)return;const L=h*(1-(f.lv[0]+f.lv[1]*Math.max(0,Math.min(1,f.p.life??1))));o.room=Math.max(h*.05,L-h*o.ends[0]);const live=o.a.playState==='running',x=live?o.a.currentTime/SHAKEMS*(SHAKEN*2+1):99;
 if(live){const lag=1.35+(1-o.thick)*.6,c=.5+.5*Math.cos(Math.PI*(x-lag)),env=Math.min(1,x/.9)*Math.min(1,Math.max(0,(SHAKEN*2+1-x)/1.4)),was=o.s;o.n=Math.round((x-lag)/2);o.s=o.room*.86*o.thick*env*(c*c*(3-2*c));o.fall=o.s<was;f.w=Math.max(f.w,.9);if(o.fall&&o.froth.length<46)for(let i=0;i<2;i++)o.froth.push({u:.06+.88*Math.random(),d:Math.random()**2,r:.010+.026*Math.random()**2,l:.7+1.5*Math.random()})}
 else{o.s*=Math.exp(-dt*14);if(o.s<.6)o.s=0;for(const b of o.froth){b.l-=dt;b.d=Math.max(0,b.d-dt*1.1)}o.froth=o.froth.filter(b=>b.l>0);if(!o.froth.length&&!o.s)f.sh=null}}
/* the underside of the ink once it has let go of the bottom, right to left */
function thrownFoot(y,f,w,h,k=1){const o=f.sh,B=h*o.ends[1];if(o.s<1){y.lineTo(w,h);y.lineTo(0,h);return}/* a ragged edge with a few thin strings still hanging from it */for(let i=60;i>=0;i--){const u=i/60,str=Math.max(0,Math.sin(u*23+o.seed*3+o.n*5)-.55)/.45;y.lineTo(u*w,B+h*.012-k*o.s*Math.max(.12,.62+.46*(.5-lump(o,u*.8+.4))+.10*Math.sin(u*31+o.n*2+o.seed)-.42*str*str))}}
/* drops flung off the top of it */
function thrownDrops(y,f,w,h,L){const o=f.sh;if(o.s<h*.012)return;for(let i=0;i<7;i++){const q=Math.sin(i*12.99+o.seed*7+o.n*3.7)*43758.5,a=q-Math.floor(q),b=a*7%1,u=.10+.80*a,e=o.s/o.room,yy=L-thrown(f,h,L,u)-o.room*(.10+.34*b)*e,r=w*(.018+.034*b)*Math.min(1,e*2.2);y.moveTo(u*w+r,yy);y.ellipse(u*w,yy,r,r*(o.fall?1.7:1.3),0,0,7)}}
/* froth: bubbles in and on the ink, going one by one */
function thrownFroth(y,f,w,h,at){const c=f.c,up=c.map(v=>Math.round(v+(255-v)*.62)).join(),dn=c.map(v=>Math.round(v*.62)).join();for(const b of f.sh.froth){const r=w*b.r*Math.min(1,b.l*3),X=b.u*w,Y=at(b.u)+r*.5+b.d*h*.075;y.beginPath();y.arc(X,Y,r,0,7);y.fillStyle=`rgba(${dn},.22)`;y.fill();y.lineWidth=Math.max(1,w*.005);y.strokeStyle=`rgba(${up},.62)`;y.stroke();y.beginPath();y.arc(X-r*.32,Y-r*.34,Math.max(.7,r*.22),0,7);y.fillStyle=`rgba(${up},.9)`;y.fill()}}
/* NEW NIB: a tug or two, the old one comes out and is flicked away, a clean one drops in and is pushed home, then the ink soaks up it */
async function nibShow(){const p=pickedPen(),mm=p&&NIBCUT[p.r.id];if(!mm||sloshStill.matches||!p.cv._lit)return;const {r,cv}=p,run=penMoveStart(cv),n=Math.round(mm/r.h*cv.height),old=penPic(cv.width,n);litPen(cv);old.getContext('2d').drawImage(cv,0,0);
 const fresh=await cleanNib(r,cv);if(penMove.run!==run){freeC(old);freeC(fresh);return}const px=cv.getBoundingClientRect().height/cv.height,up=Math.max(24,n*px*1.5+10),a=penFly(cv,nibStem(old,r),n/cv.height),span=nibSpan(old),gone=freeC(old),mid=(span[0]+span[1])/2/cv.width*100;a.style.transformOrigin=`${mid}% ${n/a.height*60}%`;cv._bare=n;litPen(cv);
 const S=Math.min(70,innerWidth*.14);
 await a.animate([{translate:'0 0',rotate:'0deg'},{translate:'0 -2px',rotate:'-4deg',offset:.10},{translate:'0 0',rotate:'3deg',offset:.18},{translate:'0 -3px',rotate:'-3deg',offset:.27,easing:'ease-in'},{translate:`0 ${-up}px`,rotate:'0deg',offset:.50,easing:'cubic-bezier(.2,.6,.5,1)'},{translate:`${S*.55}px ${-up-24}px`,rotate:'70deg',opacity:1,offset:.74,easing:'ease-in'},{translate:`${S}px ${-up+4}px`,rotate:'165deg',opacity:0}],{duration:920,fill:'forwards'}).finished.catch(()=>{});
 if(penMove.run!==run){freeC(fresh);return}const b=penFly(cv,nibStem(fresh,r),n/cv.height),d=Math.max(1.5,(r.nib?r.nib[1]:.5)*.55/r.h*cv.height*px);
 await b.animate([{translate:`0 ${-up-20}px`,opacity:0},{translate:`0 ${-up}px`,opacity:1,offset:.22,easing:'ease-in'},{translate:'0 -3px',offset:.55},{translate:'0 -3px',offset:.66,easing:'ease-out'},{translate:`0 ${d}px`,offset:.80},{translate:'0 0'}],{duration:760,fill:'forwards'}).finished.catch(()=>{});
 if(penMove.run!==run){freeC(fresh);return}cv._bare=0;litPen(cv);const c=penFly(cv,fresh,n/cv.height);b.parentElement.remove();wetWipe(c,850,true,run,penMoveEnd)}
/* NEW PEN: the old one is lifted away over the top, a clean one is set down on the shelf, and the ink comes through and runs down it */
async function newPenShow(){const p=pickedPen();if(!p||sloshStill.matches||!p.cv._lit)return;const {r,cv}=p,run=penMoveStart(cv),w=cv.width,h=cv.height,old=penPic(w,h);old.getContext('2d').drawImage(cv,0,0);const body=await markGet('pen'+r.id,r.pic[0]),nib=NIBCUT[r.id]?await cleanNib(r,cv):null;if(penMove.run!==run){freeC(old);freeC(nib);return}
 const clean=penPic(w,h),x=clean.getContext('2d'),F=cv._lit.fill;x.drawImage(body,0,0,w,h);if(F){const L=Math.round(h*(1-F.lv[0]-F.lv[1]));x.drawImage(F.ink,0,L,w,h-L,0,L,w,h-L)}if(nib){x.clearRect(0,0,w,nib.height);x.drawImage(nib,0,0);freeC(nib)}
 const a=penFly(cv,old),box=cv.getBoundingClientRect(),off=box.bottom-$('#penSheet .rackwall').getBoundingClientRect().top+30;cv.style.opacity=0;p.el.classList.add('gone');
 await a.animate([{translate:'0 0',rotate:'0deg',easing:'ease-out'},{translate:'0 5px',rotate:'-1deg',offset:.18,easing:'cubic-bezier(.55,0,.9,.6)'},{translate:`14px ${-off}px`,rotate:'9deg'}],{duration:520,fill:'forwards'}).finished.catch(()=>{});p.el.classList.remove('gone');
 if(penMove.run!==run){freeC(clean);return}const b=penFly(cv,clean);
 await b.animate([{translate:`-10px ${-off}px`,rotate:'-7deg',easing:'cubic-bezier(.3,.2,.6,1)'},{translate:'0 17px',rotate:'0deg',offset:.60,easing:'ease-out'},{translate:'0 11px',rotate:'1.1deg',offset:.70,easing:'ease-in'},{translate:'0 17px',rotate:'0deg',offset:.79},{translate:'0 17px',offset:.86,easing:'cubic-bezier(.3,0,.3,1)'},{translate:'0 0'}],{duration:900,fill:'forwards'}).finished.catch(()=>{});
 if(penMove.run!==run)return;cv.style.opacity='';if(F){F.v+=4;F.w=1;sloshOn()}wetWipe(b,1000,false,run,penMoveEnd)}
