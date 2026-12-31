/* MADE BY tools/build-studio.mjs from src/js/17c-pen-line-up.js. Change that, not this. */
(()=>{
/* LINE UP THE PEN (7.99.881), the owner, on his Samsung tablet: "We need to have some sort of S-Pen calibration, because the nib isn't landing on
   the screen where it says it is". Measured: the apps lay paint within half a point of where the tablet says the pen is, so the gap is between the
   nib and what the tablet reports. It is usually a little different from one side of the screen to the other, so five crosses are touched, not one.
   Both apps share this file (the build makes docs/pieces/pen-line-up.js from it) and the saved answer (rlPenFix): line it up once, both are right.
   Kept apart for a screen held wide and upright, because the gap turns with it. Pens only: fingers have their own in the tagging app. */
const PENKEY881='rlPenFix',SPOTS881=[[.16,.20],[.84,.20],[.5,.5],[.16,.80],[.84,.80]];
const penGood881=v=>Array.isArray(v)&&v.length===4&&v.every(n=>Number.isFinite(n)&&Math.abs(n)<=70);
let penFixes881=(()=>{try{const o=JSON.parse(localStorage.getItem(PENKEY881)||'{}')||{};return{L:penGood881(o.L)?o.L:null,P:penGood881(o.P)?o.P:null}}catch(_){return{L:null,P:null}}})(),penTry881=null;
const penSide881=()=>innerWidth>=innerHeight?'L':'P';
/* how far to move a pen's spot, in screen points: [across, down] */
function penOff881(x,y){const f=penTry881||penFixes881[penSide881()];return f?[f[0]+f[1]*(x/innerWidth-.5),f[2]+f[3]*(y/innerHeight-.5)]:[0,0]}
/* five touches to one answer: the gap in the middle, and how much it changes across (and down). A change of under three points from edge to edge is only the hand. off: how far the worst touch lies from the answer */
function penFit881(T,W,H){const line=(a,b)=>{const n=a.length,ma=a.reduce((p,q)=>p+q,0)/n,mb=b.reduce((p,q)=>p+q,0)/n;let u=0,d=0;for(let i=0;i<n;i++){u+=(a[i]-ma)*(b[i]-mb);d+=(a[i]-ma)**2}let k=d?u/d:0;if(Math.abs(k)<3)k=0;return[mb-k*ma,k]};
 const[a,b]=line(T.map(t=>t.x/W-.5),T.map(t=>t.tx-t.x)),[c,d]=line(T.map(t=>t.y/H-.5),T.map(t=>t.ty-t.y)),v=[a,b,c,d].map(n=>Math.round(n*100)/100);
 return{v,off:Math.max(...T.map(t=>Math.hypot(t.x+a+b*(t.x/W-.5)-t.tx,t.y+c+d*(t.y/H-.5)-t.ty)))}}
const penSave881=v=>{penFixes881[penSide881()]=v;try{localStorage.setItem(PENKEY881,JSON.stringify(penFixes881))}catch(_){}};
const penSay881=v=>{const x=Math.round(v[0]),y=Math.round(v[2]),o=[];if(x)o.push(Math.abs(x)+(x<0?' left':' right'));if(y)o.push(Math.abs(y)+(y<0?' up':' down'));return o.length?'Moved '+o.join(' and '):'Hardly any change needed'};
function penLineUp881(tell){if(document.getElementById('penUp'))return;const E=document.createElement('div');E.id='penUp';E.setAttribute('role','dialog');E.setAttribute('aria-label','Line up the pen');
 E.style.cssText='position:fixed;inset:0;z-index:9000;background:#161617;color:#f2f0ea;touch-action:none;user-select:none;-webkit-user-select:none;font:400 15px/1.4 Barlow,system-ui,sans-serif';
 const B='min-width:104px;height:46px;padding:0 16px;border-radius:13px;border:1px solid rgba(255,255,255,.22);background:#232325;color:#f2f0ea;font:600 16px/1 "Barlow Condensed",Barlow,sans-serif;text-transform:uppercase;letter-spacing:.03em';
 E.innerHTML=`<canvas style="position:absolute;inset:0;width:100%;height:100%;touch-action:none"></canvas><div style="position:absolute;left:0;right:0;top:29%;text-align:center;pointer-events:none;padding:0 24px"><b style="display:block;font:700 26px/1.1 'Barlow Condensed',Barlow,sans-serif;text-transform:uppercase"></b><span style="display:block;margin-top:6px;color:#bdb8ae"></span></div><div style="position:absolute;left:0;right:0;top:64%;display:flex;flex-wrap:wrap;gap:10px;justify-content:center;padding:0 16px"><button style='${B}' data-k="keep" hidden>Keep</button><button style='${B}' data-k="again" hidden>Again</button><button style='${B}' data-k="off" hidden>Reset</button><button style='${B}' data-k="stop">Cancel</button></div>`;
 document.body.appendChild(E);const c=E.firstChild,g=c.getContext('2d'),H1=E.querySelector('b'),P=E.querySelector('span'),btn=k=>E.querySelector(`[data-k="${k}"]`);let k=0,T=[],trying=false,id=null,q=[],last=null,W=0,H=0;
 const cross=(x,y)=>{g.strokeStyle='#ff5a36';g.lineWidth=1.5;g.beginPath();g.arc(x,y,20,0,7);g.moveTo(x-30,y);g.lineTo(x+30,y);g.moveTo(x,y-30);g.lineTo(x,y+30);g.stroke()},
 draw=()=>{const d=Math.min(devicePixelRatio||1,3);W=innerWidth;H=innerHeight;c.width=Math.round(W*d);c.height=Math.round(H*d);g.setTransform(d,0,0,d,0,0);g.lineCap=g.lineJoin='round';if(trying)for(const[u,v]of SPOTS881)cross(u*W,v*H);else cross(SPOTS881[k][0]*W,SPOTS881[k][1]*H)},
 show=()=>{for(const n of['keep','again'])btn(n).hidden=!trying;btn('off').hidden=trying||!penFixes881[penSide881()];if(!trying){H1.textContent='Line up the pen';P.textContent=`Touch the middle of the cross, holding the pen as you do to write. ${k+1} of ${SPOTS881.length}`}draw()},
 start=()=>{penTry881=null;trying=false;k=0;T=[];q=[];id=null;show()},
 /* turned round: another gap, so start again. The tablet's own bars coming and going don't matter */size=()=>{(innerWidth>=innerHeight)===(W>=H)?draw():start()},
 stop=()=>{penTry881=null;removeEventListener('resize',size);removeEventListener('keydown',key,true);E.remove()},key=e=>{if(e.key==='Escape'){e.stopImmediatePropagation();stop()}};
 const evs=e=>{const a=e.getCoalescedEvents?.();return a&&a.length?a:[e]};
 c.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(e.pointerType!=='pen'){if(!trying&&id===null)P.textContent=`Use the pen for this, not a finger. ${k+1} of ${SPOTS881.length}`;return}id=e.pointerId;try{c.setPointerCapture(id)}catch(_){}q=[[e.clientX,e.clientY]];last=null;if(trying)ink(e)});
 const ink=e=>{for(const v of evs(e)){const[a,b]=penOff881(v.clientX,v.clientY),x=v.clientX+a,y=v.clientY+b;g.strokeStyle='#f2f0ea';g.lineWidth=2.5;g.beginPath();g.moveTo(...(last||[x,y]));g.lineTo(x+.01,y);g.stroke();last=[x,y]}};
 c.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;e.preventDefault();if(trying)ink(e);else for(const v of evs(e))q.push([v.clientX,v.clientY])});
 const up=e=>{if(e.pointerId!==id)return;id=null;last=null;if(trying||e.type!=='pointerup')return;/* the middle one of all spots of this touch, so a slip at the start or the lift doesn't count */const mid=i=>q.map(v=>v[i]).sort((a,b)=>a-b)[q.length>>1],x=mid(0),y=mid(1),[u,v]=SPOTS881[k],tx=u*W,ty=v*H;
  if(Math.hypot(x-tx,y-ty)>70){P.textContent=`That was too far from the cross. Try it again. ${k+1} of ${SPOTS881.length}`;return}T.push({x,y,tx,ty});k++;if(k<SPOTS881.length){show();return}
  const f=penFit881(T,W,H);k=0;if(f.off>12||!penGood881(f.v)){T=[];show();P.textContent='Those touches didn’t agree with each other. Let’s go round once more. 1 of '+SPOTS881.length;return}
  penTry881=f.v;trying=true;H1.textContent='Try it';P.textContent=penSay881(f.v)+'. Draw here: the line should come out of the nib.';show()};
 c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
 E.addEventListener('click',e=>{const n=e.target.dataset?.k;if(!n)return;if(n==='again')return start();if(n==='keep'){penSave881(penTry881);stop();tell?.('Pen lined up')}else if(n==='off'){penSave881(null);stop();tell?.('Pen back to how it was')}else stop()});
 addEventListener('resize',size);addEventListener('keydown',key,true);start()}
window.HSPen={off:penOff881,lineUp:penLineUp881,fit:penFit881};
})();
