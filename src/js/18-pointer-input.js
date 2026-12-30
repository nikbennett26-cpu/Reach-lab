/* ---------- pointer: draw, two-finger twist ---------- */
let down=false,downId=null,twist=null;const ptrs=new Map();
/* finger calibration: Android reports the centre of the contact patch, not the fingertip you see; a saved offset fixes it */
let touchOff={x:0,y:0};try{const o=JSON.parse(localStorage.getItem('rlTouchOff')||'null');if(o&&isFinite(o.x)&&isFinite(o.y))touchOff=o}catch(_){}
let cvR=null;const cvRect=()=>cvR||(cvR=cv.getBoundingClientRect());addEventListener('resize',()=>{cvR=null});addEventListener('scroll',()=>{cvR=null},true);
let lipDx=0;const pt=e=>{const r=cvRect(),t=e.pointerType==='touch',o={x:e.clientX-r.left+(t?touchOff.x:0),y:e.clientY-r.top+(t?touchOff.y:0),t:e.timeStamp};/* the nib steps sideways where it rides over a panel lip */const LY=lipYs();if(LY){if(!down)lipDx=(Math.random()<.5?-1:1)*(2+Math.random()*1.5);if(vanWall604()){/* many close joints: a hair of a wobble right at each one, never a step that adds up (7.99.628) */for(const ly of LY){const u=(o.y-ly)/2.5;if(u>-2&&u<2)o.x+=lipDx*.25*Math.exp(-u*u)}}else for(const ly of LY)if(o.y>ly)o.x+=lipDx}const TS=tubeStrips();if(TS){if(!down)tsS=Math.random()<.5?-1:1;for(const g of TS){if(g.a==='h'){if(o.x>g.x0&&o.x<g.x1&&o.y>g.y0&&o.y<g.y1)o.x+=tsS*g.m*Math.sin(Math.PI*(o.y-g.y0)/(g.y1-g.y0))}else if(o.y>g.y0&&o.y<g.y1){const t=(o.y-g.y0)/(g.y1-g.y0),xa=g.c0==null?g.x0:g.x0+(g.c0-g.x0)*t,xb=g.c1==null?g.x1:g.x1+(g.c1-g.x1)*t;if(o.x>xa&&o.x<xb)o.y+=tsS*g.m*Math.sin(Math.PI*(o.x-xa)/(xb-xa))}}}return o};
let hudT=0;function hudFade(on){clearTimeout(hudT);if(on){document.body.classList.add('drawing')}else{hudT=setTimeout(()=>{if(!down)document.body.classList.remove('drawing')},360)}}
function resetPointerState(){clearTimeout(hudT);try{if(stroke)abortStroke()}catch(_){}try{recCur=null}catch(_){}down=false;downId=null;twist=null;ptrs.clear();if(window.HSPhysicsV27){penQ.length=0;penIv=0;pF=null;rawSeen=false;rawLast=null}livePt=predPt=null;document.body.classList.remove('drawing')}
function abortStroke(){recCur=null;hudFade(false);clearSM();friction(false,0,cur);stk.x.save();stk.x.setTransform(1,0,0,1,0,0);stk.x.clearRect(0,0,stk.c.width,stk.c.height);stk.x.restore();stroke=null;hist.pop();dirty=true}
/* the chisel angle and lean are shown as pictures, not degrees: the nib's footprint turning on the wall, and the
   pen leaning onto the wall with the edge that drags lit up */
function angleArt(a){const r=a*Math.PI/180,c=Math.cos(r),s2=Math.sin(r),w=13,t=4.2,P=(x,y)=>`${(20+x*c-y*s2).toFixed(1)},${(17+x*s2+y*c).toFixed(1)}`,word=a<20||a>160?'flat — thin downstrokes, fat across':a>70&&a<110?'upright — fat downstrokes, thin across':'on the diagonal — thick and thin swap through curves';
 /* sample marks: a downstroke and a crossbar made with this nib */const dw=Math.max(1.6,Math.abs(w*c)+Math.abs(t*s2)),cw=Math.max(1.6,Math.abs(w*s2)+Math.abs(t*c));
 return `<svg class="art" viewBox="0 0 84 34" aria-hidden="true"><circle cx="20" cy="17" r="15" fill="none" stroke="currentColor" stroke-opacity=".25"/><polygon points="${P(-w/2,-t/2)} ${P(w/2,-t/2)} ${P(w/2,t/2)} ${P(-w/2,t/2)}" fill="currentColor"/><rect x="${(48-dw/2).toFixed(1)}" y="4" width="${dw.toFixed(1)}" height="26" rx="1" fill="currentColor" opacity=".8"/><rect x="56" y="${(17-cw/2).toFixed(1)}" width="24" height="${cw.toFixed(1)}" rx="1" fill="currentColor" opacity=".8"/></svg><span class="artw">${word}</span>`}
function leanArt(l){/* l 0..1 → 0..60° off upright */const d=l*60,r=d*Math.PI/180,bx=30,by=31,L=26,tx=bx+Math.sin(r)*L,ty=by-Math.cos(r)*L,nx=Math.cos(r)*3.2,ny=Math.sin(r)*3.2,word=l<.05?'upright — clean full edge':l<.45?'slight lean — the trailing edge drags':'heavy lean — dragged, thin, scratchy edge';
 return `<svg class="art" viewBox="0 0 84 34" aria-hidden="true"><line x1="6" y1="32" x2="78" y2="32" stroke="currentColor" stroke-opacity=".35" stroke-width="2"/><polygon points="${(bx-nx).toFixed(1)},${(by-ny).toFixed(1)} ${(bx+nx).toFixed(1)},${(by+ny).toFixed(1)} ${(tx+nx).toFixed(1)},${(ty+ny).toFixed(1)} ${(tx-nx).toFixed(1)},${(ty-ny).toFixed(1)}" fill="currentColor" opacity=".85"/><path d="M${bx} ${by} L${bx} ${by-L}" stroke="currentColor" stroke-opacity=".25" stroke-dasharray="2 2"/>${l>.05?`<path d="M${bx+3} ${by-12} A12 12 0 0 1 ${(bx+Math.sin(r)*12+1).toFixed(1)} ${(by-Math.cos(r)*12).toFixed(1)}" fill="none" stroke="var(--accent,#ff4b2b)" stroke-width="1.6"/>`:''}<rect x="${(bx-4-l*10).toFixed(1)}" y="30.5" width="${(8+l*20).toFixed(1)}" height="2.6" rx="1.2" fill="var(--accent,#ff4b2b)"/><path d="M50 22 h${(26-l*12).toFixed(1)}" stroke="currentColor" stroke-width="${(6-l*3.5).toFixed(1)}" stroke-linecap="round" opacity=".8" ${l>.3?'stroke-dasharray="5 1.5 3 1"':''}/></svg><span class="artw">${word}</span>`}
function setAngle(v){angle=Math.round(((v%180)+180)%180);$('#angle').value=angle;$('#angleV').innerHTML=angleArt(angle)}
cv.addEventListener('pointerdown',e=>{try{e.preventDefault();if(document.getElementById('rotNote')?.hidden===false)return;if(playOn||playTail){stopPlayback(true);return}/* a palm or finger resting on the screen while a stylus is writing is not a new touch: it must not wipe the stroke in progress */if(down&&e.pointerType==='touch'&&typeof lastPT!=='undefined'&&lastPT==='pen')return;if(handTouch669(e))return;if(e.pointerType==='touch'&&touchChord?.ignoreAdditional&&touchChord.first!==e.pointerId)return;const idle=e.pointerType==='touch'&&penOnly669;if(e.pointerType==='pen')penFirst669();setTimeout(audio,0);try{cv.setPointerCapture(e.pointerId)}catch(_){}if(!idle&&!ptrs.size&&!(down&&e.pointerType==='touch'))try{uBefore()}catch(_){}/* the browser says this is the only finger down (isPrimary): any other entry is a ghost from a lost pointerup (rotation, a layout change) and would turn this touch into a 'two-finger twist' for ever */if(e.isPrimary&&ptrs.size){ptrs.clear();twist=null;if(down&&e.pointerId!==downId){down=false;if(stroke)abortStroke()}}ptrs.set(e.pointerId,pt(e));readPress(e);
 if(ptrs.size===2){if(stroke)abortStroke();uDrop();down=false;
  if(pen.tip==='chisel'){const [p,q]=[...ptrs.values()];twist={base:angle,a0:Math.atan2(q.y-p.y,q.x-p.x),mid:{x:(p.x+q.x)/2,y:(p.y+q.y)/2}};dirty=true}
  else if(!idle)toast('Two-finger twist turns chisel tips');return}
 /* A third or fourth finger belongs to the current chord, never a new stroke. */
 if(ptrs.size>2){twist=null;down=false;if(stroke)abortStroke();uDrop();return}
 if(idle){lone669={id:e.pointerId,x:e.clientX,y:e.clientY};return}/* only the Pencil draws */
 if(tool==='draw'&&(pen.empty||pen.fillReq)&&(!pen.fill||pen.life<=0)){showRefills(pen.fill?'Out of ink. Refill it':'This marker is empty. Pick an ink to fill it');return}if(window.HSPhysicsV27){penQ.length=0;penIv=0;pF=null;rawSeen=false;rawLast=null;cvR=null}hudFade(true);down=true;downId=e.pointerId;saidDry=0;saidSpray=0;push();last=pt(e);recStart(last);if(tool==='draw'){begin(last,e);feed(last,e);last=point134(last);if(stroke&&!(pen.valve&&pen.flow<.35)){stamp(last.x,last.y,0,e);compose();dirty=false}}else if(tool==='buff'){ageDrop();pad.load=0;pad.col=null;pad.dyeWash=false;pad.stk=null;pad.sb=null;pad.passId=(pad.passId||0)+1;pad.way600=null;pad.pool=0;pad.ptT=0;pad.runX=null;pad.holdT=0;pad.holdSq=0;pad.sqAcc=0;buffAt(last,last)}}catch(err){try{resetPointerState()}catch(_){}toast('Touch problem: '+(err&&err.message||err))}});
const RAW='onpointerrawupdate' in window;let livePt=null,predPt=null,lastC=0;
let penQ=[],penIv=0,rawSeen=false,rawLast=null;function procEv(ev,p,fallback){readPress(ev,p.t,fallback);recPt(p);if(tool==='draw'&&stroke){feed(p,ev);if(!stroke.anc||Math.hypot(p.x-stroke.anc.x,p.y-stroke.anc.y)>5){stroke.anc={x:p.x,y:p.y};lastMove=performance.now();stroke.dwell=0;stroke.primeAcc=0;stroke.priming=0}}else if(tool!=='draw')toolMove(last,p);last=point134(p)}
function flushPen(){if(!penQ.length)return;const q=penQ;penQ=[];if(!down||!stroke||tool!=='draw')return;const tA=last&&last.t||q[0].ts-16,tB=Math.max(q[q.length-1].ts,tA+q.length),n=q.length;/* the samples come at a steady rate (240 a second on a Pencil), but a frame hands over 3 one time and 5 the next: spreading each batch over its own frame made the speed - and so the width - pulse once a frame on fast lines. Use the running average spacing, pulled gently back to real time */const iv0=(tB-tA)/n;penIv=penIv?penIv*.9+clamp(iv0,1,40)*.1:clamp(iv0,1,40);const lag=tB-(tA+penIv*n),iv=Math.max(1,penIv+lag*.15/n);
 for(let i=0;i<n;i++){const o=q[i];o.p.t=tA+iv*(i+1);for(const p of penFill649(o.p)){penSmooth(p);procEv(o.ev,p,o.fallback)}}livePt=last;
 // The line's tip is drawn where the Pencil is about to be, not where the smoothed path has got to: it was trailing by a frame or two.
 // Only the live tip: what stays on the wall is the real path.
 predPt=null;const F=pF&&pF.s===stroke?pF:null;if(F&&F.raw&&last){const to=tipAhead614(F.hist,TIPMS649);tipAt614=performance.now();predPt=Object.assign({},last,to,{via:[{x:last.x,y:last.y},...to.via]})}}
// Where the Pencil will be in a moment, judged from its last few real positions: same speed, same turn, so the tip follows the curve
// instead of shooting off it. A hand that is braking or turning hard gets a shorter guess. via = the points on the way there.
/* When frames run slow Safari may hand over one Pencil point a frame. The line's own curve only leans towards its points, so far-apart ones had their corners
// cut and the line changed shape as the next point came in. The gap is filled along the curve through the real points (649); close points are left as they are. */
let penReal649=null;function penFill649(p){
 const a=penReal649,first=!a||a.s!==stroke,T=first?1:Math.max(1,p.t-a.t),cx=first?0:(p.x-a.x)/T,cy=first?0:(p.y-a.y)/T;penReal649={s:stroke,x:p.x,y:p.y,t:p.t,cx,cy};if(first)return[p];
 const d=Math.hypot(p.x-a.x,p.y-a.y);if(d<12)return[p];let mx=cx,my=cy;const l=Math.hypot(a.cx,a.cy),c=Math.hypot(cx,cy);
 /* a real corner stays a corner: only a bend is rounded */if(l>.02&&(a.cx*cx+a.cy*cy)/(l*c)>.25){mx=(a.cx+cx)/2;my=(a.cy+cy)/2}
 const n=Math.min(10,Math.ceil(d/7)),out=[];for(let i=1;i<n;i++){const s=T*i/n,k=s*s/T;out.push({x:a.x+mx*s+(cx-mx)*k,y:a.y+my*s+(cy-my)*k,t:a.t+s})}out.push(p);return out}
/* A long guess shows line that is not there: lifting on the move took back up to 45 px of it, and corners shot past and jumped back, worse the slower the frames
// (649, the owner: "the lines are snapping into another shape"). Now it covers one frame and never reaches past the nib. */
const TIPMS649=10,TIPMAX649=12;let tipAt614=0;function tipAhead614(h,ms){
 const n=h.length,b=h[n-1],stay={x:b.x,y:b.y,via:[]};if(n<4)return stay;
 let i=n-1;while(i>0&&b.t-h[i-1].t<=34)i--;const a=h[i],T=b.t-a.t;if(T<8)return stay;
 let m=i;while(m<n-2&&h[m].t-a.t<T/2)m++;const c=h[m],t1=c.t-a.t,t2=b.t-c.t;if(t1<2||t2<2)return stay;
 const x1=(c.x-a.x)/t1,y1=(c.y-a.y)/t1,x2=(b.x-c.x)/t2,y2=(b.y-c.y)/t2,v1=Math.hypot(x1,y1),v2=Math.hypot(x2,y2);if(v2<.08||v1<.02)return stay;
 const turn=Math.atan2(x1*y2-y1*x2,x1*x2+y1*y2),w=clamp(turn/(T/2),-.02,.02),brake=clamp(v2/v1,0,1),k=ms*brake*brake*clamp(1.6-Math.abs(turn)*1.1)*clamp((v2-.08)/.25),v=Math.min(v2,TIPMAX649/Math.max(1,k));
 let g=Math.atan2(y2,x2)+w*t2/2,x=b.x,y=b.y;const via=[{x,y}];for(let q=0;q<4;q++){g+=w*k/8;x+=Math.cos(g)*v*k/4;y+=Math.sin(g)*v*k/4;g+=w*k/8;if(q<3)via.push({x,y})}return {x,y,via}
}
// The Pencil has stopped sending: the guess settles back onto the real point.
function tipRest614(now){if(!predPt||!predPt.via||penQ.length||now-tipAt614<40||!pF||!pF.raw||!last)return;tipAt614=1e12;predPt=Object.assign({},last,{x:pF.raw.x,y:pF.raw.y,via:[{x:last.x,y:last.y}]});dirty=true}
/* PEN PATH SMOOTHING (one-euro filter): Safari hands over Pencil positions rounded to the screen grid with a little sensor
   jitter, which put small kinks into smooth curves. Slow movement is smoothed hard (that's where jitter shows); fast movement
   barely at all, so the line keeps up with the hand. Reset at every pen-down. */
let pF=null;function penSmooth(p){const t=p.t;const raw={x:p.x,y:p.y,t};if(pF&&pF.s===stroke){pF.raw=raw;pF.hist.push(raw);if(pF.hist.length>16)pF.hist.shift()}if(!pF||!down||!stroke||pF.s!==stroke){pF={s:stroke,x:p.x,y:p.y,dx:0,dy:0,t,raw,hist:[raw]};return}
 const dt=Math.max(1,t-pF.t)/1000,al=c=>{const r=2*Math.PI*c*dt;return r/(r+1)},ad=al(1);
 const dx=(p.x-pF.x)/dt,dy=(p.y-pF.y)/dt;pF.dx+=(dx-pF.dx)*ad;pF.dy+=(dy-pF.dy)*ad;const sp=Math.hypot(pF.dx,pF.dy),err=Math.hypot(p.x-pF.x,p.y-pF.y),a=al(3+.02*sp+Math.min(18,Math.max(0,err-3)*.65));
 pF.x+=(p.x-pF.x)*a;pF.y+=(p.y-pF.y)*a;pF.t=t;p.x=pF.x;p.y=pF.y}
const mv=e=>{const stickerMove=!!(cur&&cur.id==='sticker'&&['touch','pen'].includes(e.pointerType)&&tool==='draw'),alleyTouch=stickerMove||!!(cur&&cur.id==='alley'&&e.pointerType==='touch'&&tool==='draw');/* use the browser's frame-coalesced stream for alley touch, not the redundant raw stream */if(alleyTouch&&e.type==='pointerrawupdate')return;if(e.type==='pointerrawupdate'&&down&&e.pointerId===downId){rawSeen=true;rawLast={t:e.timeStamp,x:e.clientX,y:e.clientY}}if(!alleyTouch&&e.type==='pointermove'&&RAW&&down&&e.pointerId===downId&&!twist&&(!window.HSPhysicsV27||(rawSeen&&rawLast&&e.timeStamp<=rawLast.t&&e.clientX===rawLast.x&&e.clientY===rawLast.y))){if(ptrs.has(e.pointerId))ptrs.set(e.pointerId,pt(e));return}if(ptrs.has(e.pointerId))ptrs.set(e.pointerId,pt(e));
 if(twist&&ptrs.size===2){const [p,q]=[...ptrs.values()],d=Math.atan2(q.y-p.y,q.x-p.x)-twist.a0;setAngle(twist.base+d*180/Math.PI);twist.mid={x:(p.x+q.x)/2,y:(p.y+q.y)/2};dirty=true;return}
 if(!down||e.pointerId!==downId)return;const evs=e.getCoalescedEvents?e.getCoalescedEvents():[e];
<<<<<<< Updated upstream
 let EV=evs.length?Array.from(evs):[e];if(stickerMove||e.pointerType==="pen"){const tail=EV[EV.length-1];if(tail!==e&&(tail.clientX!==e.clientX||tail.clientY!==e.clientY||e.pointerType==='pen'&&(tail.pressure!==e.pressure||tail.tiltX!==e.tiltX||tail.tiltY!==e.tiltY||tail.altitudeAngle!==e.altitudeAngle||tail.azimuthAngle!==e.azimuthAngle)))EV.push(e)}if(!alleyTouch&&window.HSPhysicsV27&&RAW&&e.type==='pointermove'&&rawSeen&&rawLast){if(e.timeStamp-rawLast.t<40)return;EV=EV.filter(v=>v.timeStamp>rawLast.t);if(!EV.length)return}if(alleyTouch&&!stickerMove&&EV.length>1){const kept=[],pts=EV.map(pt);let prev=last;for(let j=0;j<EV.length;j++){const ev=EV[j],p=pts[j],next=pts[j+1];let keep=!prev||!next;if(!keep){const dx=next.x-prev.x,dy=next.y-prev.y,d2=dx*dx+dy*dy,t=d2?clamp(((p.x-prev.x)*dx+(p.y-prev.y)*dy)/d2):0,err=Math.hypot(p.x-prev.x-dx*t,p.y-prev.y-dy*t);const sticker=cur&&cur.id==='sticker',pe=EV[j-1],pressureChange=sticker&&pe&&(Math.abs((ev.pressure||0)-(pe.pressure||0))>.035||Math.abs((ev.width||0)-(pe.width||0))>1||Math.abs((ev.height||0)-(pe.height||0))>1);keep=pressureChange||err>(sticker?.55:.8)||p.t-prev.t>=(sticker?14:20)||Math.hypot(p.x-prev.x,p.y-prev.y)>=(sticker?6:8);}if(keep){kept.push(ev);prev=p}}EV=kept}const t0=last&&last.t<e.timeStamp?last.t:e.timeStamp-16,nE=EV.length;let kE=0;
=======
 let EV=evs.length?Array.from(evs):[e];if(stickerMove){const tail=EV[EV.length-1];if(tail!==e&&(tail.clientX!==e.clientX||tail.clientY!==e.clientY))EV.push(e)}if(!alleyTouch&&window.HSPhysicsV27&&RAW&&e.type==='pointermove'&&rawSeen&&rawLast){if(e.timeStamp-rawLast.t<40)return;EV=EV.filter(v=>v.timeStamp>rawLast.t);if(!EV.length)return}if(alleyTouch&&!stickerMove&&EV.length>1){const kept=[],pts=EV.map(pt);let prev=last;for(let j=0;j<EV.length;j++){const ev=EV[j],p=pts[j],next=pts[j+1];let keep=!prev||!next;if(!keep){const dx=next.x-prev.x,dy=next.y-prev.y,d2=dx*dx+dy*dy,t=d2?clamp(((p.x-prev.x)*dx+(p.y-prev.y)*dy)/d2):0,err=Math.hypot(p.x-prev.x-dx*t,p.y-prev.y-dy*t);const sticker=cur&&cur.id==='sticker',pe=EV[j-1],pressureChange=sticker&&pe&&(Math.abs((ev.pressure||0)-(pe.pressure||0))>.035||Math.abs((ev.width||0)-(pe.width||0))>1||Math.abs((ev.height||0)-(pe.height||0))>1);keep=pressureChange||err>(sticker?.55:.8)||p.t-prev.t>=(sticker?14:20)||Math.hypot(p.x-prev.x,p.y-prev.y)>=(sticker?6:8);}if(keep){kept.push(ev);prev=p}}EV=kept}const t0=last&&last.t<e.timeStamp?last.t:e.timeStamp-16,nE=EV.length;let kE=0;
>>>>>>> Stashed changes
 /* STYLUS (Apple Pencil): Safari hands over several pen events at once each frame, all stamped with the time they were handed
    over rather than when the pen moved. Read as-is, the pen seems to race then stall every frame, and as speed sets the line's
    width the edge came out beaded. Pen events are queued and drawn once per frame, spread evenly over the time since the last ones. */
 if(e.pointerType==='pen'&&tool==='draw'&&stroke){for(const ev of EV){
 const tail=penQ[penQ.length-1]?.ev;
 if(tail&&tail.timeStamp===ev.timeStamp&&tail.clientX===ev.clientX&&tail.clientY===ev.clientY&&tail.pressure===ev.pressure&&tail.tiltX===ev.tiltX&&tail.tiltY===ev.tiltY&&tail.altitudeAngle===ev.altitudeAngle&&tail.azimuthAngle===ev.azimuthAngle)continue;
 penQ.push({ev,p:pt(ev),ts:ev.timeStamp,fallback:e})}dirty=true;uiDirty=true;return}
 for(const ev of EV){const p=pt(ev);kE++;p.t=Math.max(ev.timeStamp,t0+(e.timeStamp-t0)*kE/nE);if(window.HSPhysicsV27&&last)p.t=Math.max(last.t+1,p.t);procEv(ev,p)}
 if(tool==='draw'&&stroke){livePt=last;predPt=null;try{const pe=e.getPredictedEvents&&e.getPredictedEvents();if(pe&&pe.length){const q=pt(pe[pe.length-1]);if(Math.hypot(q.x-last.x,q.y-last.y)<36)predPt=q}}catch(_){}uiDirty=true;/* compose once per display frame (frameBody), never per pointer event: per-event composes made the ink fall behind the pen */dirty=true}};
cv.addEventListener('pointermove',mv);if(RAW)cv.addEventListener('pointerrawupdate',mv);
const up=e=>{if(!ptrs.has(e.pointerId)&&e.pointerId!==downId)return;ptrs.delete(e.pointerId);if(twist&&ptrs.size<2){twist=null;dirty=true;return}
 if(!down||e.pointerId!==downId)return;livePt=predPt=null;try{flushPen()}catch(_){}try{if(e.type==='pointerup'&&e.pointerType==='touch'&&cur&&['alley','sticker'].includes(cur.id)&&stroke&&tool==='draw'&&last){const p=pt(e);if(Math.hypot(p.x-last.x,p.y-last.y)>.5){p.t=Math.max(last.t+1,p.t);procEv(e,p)}}}catch(_){}try{if(pF&&pF.s===stroke&&pF.raw&&stroke&&tool==='draw'&&Math.hypot(pF.raw.x-last.x,pF.raw.y-last.y)>.5)procEv(e,{x:pF.raw.x,y:pF.raw.y,t:last.t+8})}catch(_){}/* the smoothed line catches up to where the Pencil actually lifted */if(buffQ){const _q=buffQ;buffQ=null;if(tool==='buff'){try{buffAt(_q.a,_q.b)}catch(_){}}}down=false;hudFade(false);friction(false,0,cur);if(tool==='draw'){uFinish646();finishNib143();try{end()}catch(err){console.warn(err);try{localStorage.setItem('rlLastErr',String(err&&err.stack||err).slice(0,600))}catch(_){}try{stk.x.setTransform(1,0,0,1,0,0);stk.x.clearRect(0,0,stk.c.width,stk.c.height)}catch(_){}layerXf();stroke=null}save()}else if(tool==='buff'){lForce=true;g3Dirty=true;slForce=true;dirty=true;try{buffAutoDry()}catch(_){}}recEnd();prepSnap();uAfter()};
function flick(){const v=stroke.v;if(v<.45||performance.now()-lastMove>70)return;
 /* lifting off while moving: a short, blunt, dry tail — the nib leaves the wall fast, it doesn't draw a needle */
 const len=Math.min(R()*1.6+6,v*9),ux=stroke.vx/v,uy=stroke.vy/v,n=Math.ceil(len/1.2);
 for(let i=1;i<=n;i++){const k=i/n,k0=(i-1)/n;tipScale=Math.max(.55,1-k*.45);stamp(last.x+ux*len*k,last.y+uy*len*k,v,null)}
 tipScale=1;flickStarve=0;
 if(v>1.1&&!markerContact500(pen,playOn)&&!pen.metal&&!INK[pen.ink].solid&&Math.random()<.5){const sp=Math.min(5,Math.round((v-.95)*4)),px2=-uy,py2=ux;stk.x.fillStyle=inkPat(stroke.s,curCol(),0);stk.x.beginPath();for(let i=0;i<sp;i++){const dd=len*(1.02+Math.random()*.55),j=(Math.random()-.5)*R()*1.6,r=.5+Math.random()*Math.max(.6,R()*.16),cx=last.x+ux*dd+px2*j,cy=last.y+uy*dd+py2*j;stk.x.moveTo(cx+r,cy);stk.x.arc(cx,cy,r,0,TAU);const r2=r*.5;stk.x.moveTo(cx+ux*r*2.2+r2,cy+uy*r*2.2);stk.x.arc(cx+ux*r*2.2,cy+uy*r*2.2,r2,0,TAU)}stk.x.fill();stroke.x1=Math.max(stroke.x1,last.x+ux*len*1.6+20);stroke.x0=Math.min(stroke.x0,last.x+ux*len*1.6-20);stroke.y1=Math.max(stroke.y1,last.y+uy*len*1.6+20);stroke.y0=Math.min(stroke.y0,last.y+uy*len*1.6-20)}
 dirty=true}
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
/* a finger that lifts after the canvas lost it (it resized under the finger) still has to end the stroke */
addEventListener('pointerup',e=>{if(e.target!==cv)up(e)},true);addEventListener('pointercancel',e=>{if(e.target!==cv)up(e)},true);
cv.addEventListener('lostpointercapture',e=>{if(ptrs.has(e.pointerId)||down&&e.pointerId===downId){cancelTouchChord();up(e)}});
addEventListener('pointercancel',e=>{if(down&&e.pointerId===downId)resetPointerState()});addEventListener('blur',()=>{if(down)resetPointerState()});
addEventListener('orientationchange',()=>{resetPointerState();cv.style.height='';cv.style.bottom='';cvR=null;clearTimeout(layT);layT=setTimeout(()=>{doLayout();layT=setTimeout(doLayout,300)},180)});
/* the pen must never drag the page: Safari can still scroll or bounce it under a stylus, so touches on the wall (or while drawing) are never allowed to scroll, and any scroll that slips through is put straight back */
document.addEventListener('touchmove',e=>{if(e.target===cv||document.body.classList.contains('drawing'))e.preventDefault()},{passive:false});
addEventListener('scroll',()=>{if(window.scrollX||window.scrollY)scrollTo(0,0);const de=document.scrollingElement;if(de&&(de.scrollTop||de.scrollLeft)){de.scrollTop=0;de.scrollLeft=0}},{passive:true});
/* iPad Safari ignores user-scalable=no: a pinch or double-tap can still zoom and pan the whole page, which is the "page moves around". Block the pinch, the double-tap zoom and any page offset (sheets can still scroll) */
for(const g of['gesturestart','gesturechange','gestureend'])document.addEventListener(g,e=>e.preventDefault(),{passive:false});
document.addEventListener('touchmove',e=>{if(e.touches&&e.touches.length>1&&!(e.target.closest&&e.target.closest('.sheet,.coach')))e.preventDefault()},{passive:false});
document.documentElement.style.touchAction='manipulation';
try{if(window.visualViewport){const vv=window.visualViewport,pin=()=>{const a=document.activeElement;if(a&&/^(INPUT|TEXTAREA)$/.test(a.tagName)&&a.type!=='range')return;/* typing: the keyboard is up, let the page show the box */if(vv.offsetLeft||vv.offsetTop)scrollTo(0,0)},kb=()=>{const h=Math.max(0,Math.round(innerHeight-vv.height-vv.offsetTop));document.documentElement.style.setProperty('--kb',h>80?h+'px':'0px')};vv.addEventListener('scroll',()=>{pin();kb()},{passive:true});vv.addEventListener('resize',()=>{pin();kb()},{passive:true});/* iPad keyboard covers the bottom of the screen: lift an open panel above it and bring the box being typed in into view */document.addEventListener('focusin',e=>{const t=e.target;if(t&&t.closest&&t.closest('.sheet')&&/^(INPUT|TEXTAREA)$/.test(t.tagName)&&t.type!=='range')setTimeout(()=>{kb();try{t.scrollIntoView({block:'center',behavior:'smooth'})}catch(_){}},350)});document.addEventListener('focusout',()=>setTimeout(kb,200));
/* iPad Safari can leave the whole page zoomed in (a box focused with small text, or coming back to the app) and the pinch is blocked, so there is no way out: put it back to 100% */
const mv=document.querySelector('meta[name=viewport]'),mv0=mv&&mv.content;let zT=0;const unzoom=()=>{try{if(!mv||!(vv.scale>1.02))return;const a=document.activeElement;if(a&&/^(INPUT|TEXTAREA)$/.test(a.tagName)&&a.type!=='range')return;mv.content='width=device-width,initial-scale=1,minimum-scale=1,maximum-scale=1,viewport-fit=cover,user-scalable=no';setTimeout(()=>{mv.content=mv0;scrollTo(0,0)},250)}catch(_){}},unzoomSoon=()=>{clearTimeout(zT);zT=setTimeout(unzoom,350)};
vv.addEventListener('resize',unzoomSoon,{passive:true});document.addEventListener('visibilitychange',()=>{if(!document.hidden){unzoomSoon();setTimeout(unzoom,1200)}});addEventListener('pageshow',()=>{unzoomSoon();setTimeout(unzoom,1200)});document.addEventListener('focusout',()=>setTimeout(unzoom,500))}}catch(_){}
/* Keep the device-specific canvases: landscape iPad, portrait phone. */
function deviceLayout180(){
 if(document.documentElement.hasAttribute('data-ipad')||/iPad/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1))return 'ipad';
 return matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<600?'phone':'';
}
function wrongDeviceOrientation180(mode=deviceLayout180()){
 return mode==='ipad'?innerHeight>innerWidth:mode==='phone'&&innerWidth>innerHeight
}
{const mode=deviceLayout180(),isIpad=mode==='ipad',rn=document.getElementById('rotNote');
 if(rn&&mode){
  const title=rn.querySelector('b'),copy=rn.querySelector('span'),icon=rn.querySelector('svg');
  if(isIpad){const its=/Android|Linux/.test(navigator.userAgent)?'tablet':'iPad';title.textContent='Turn your '+its+' sideways';copy.textContent='Handstyle Studio uses a landscape canvas on '+(its==='iPad'?its:'tablets')+'.';icon.style.transform='none'}
  const chk=()=>{
   const block=wrongDeviceOrientation180(mode);
   if(block&&rn.hidden)try{resetPointerState()}catch(_){}
   rn.hidden=!block
  };
  try{screen.orientation?.lock?.(isIpad?'landscape':'portrait')?.catch(()=>{})}catch(_){}
  addEventListener('resize',chk);addEventListener('orientationchange',()=>setTimeout(chk,150));chk()
 }}
cv.addEventListener('wheel',e=>{if(pen.tip!=='chisel')return;e.preventDefault();setAngle(angle+(e.deltaY>0?5:-5))},{passive:false});
/* TAP GESTURES: two fingers tapped together = undo, three = redo. Only quick taps that don't move count, so a
   two-finger twist on a chisel or a slow press still works as before. The Pencil never triggers them. */
let tapT0=-1e9,lastPenT=-1e9,penX669=0,penY669=0,saidPalm=0;for(const t of ['pointerdown','pointermove'])cv.addEventListener(t,e=>{if(e.pointerType==='pen'){lastPenT=performance.now();penX669=e.clientX;penY669=e.clientY}},true);
/* PALMS, the same rules as the painting app: once a Pencil has touched the wall only the Pencil draws (remembered; Pencil only in More turns it off).
   A touch close to the Pencil just after it was there, or one as broad as a hand, is a resting palm. Two and three finger taps and the chisel twist still work. */
let penOnly669=false,lone669=null,penSet669=null;try{penSet669=localStorage.getItem('rlPencil');penOnly669=penSet669==='1'}catch(_){}
function penSay669(){const b=$('#penOnly');if(!b)return;b.textContent='Pencil only: '+(penOnly669?'on':'off');b.setAttribute('aria-pressed',penOnly669)}
function penSetTo669(on){penOnly669=on;penSet669=on?'1':'0';try{localStorage.setItem('rlPencil',penSet669)}catch(_){}penSay669()}
function penFirst669(){lone669=null;if(penSet669===null)penSetTo669(true)}
function handTouch669(e){return e.pointerType==='touch'&&(performance.now()-lastPenT<400&&Math.hypot(e.clientX-penX669,e.clientY-penY669)<420||penOnly669&&Math.max(e.width||0,e.height||0)>80)}
/* A resting hand should not press the floating tools while writing, either.
   The other hand far from the nib can still operate them. */
let uiPalm669=-1e9;
addEventListener('pointerdown',e=>{
 if(e.pointerType!=='touch'||e.target===cv||Math.hypot(e.clientX-penX669,e.clientY-penY669)>420)return;
 if(!(down&&lastPT==='pen')&&!(performance.now()-lastPenT<350&&Math.max(e.width||0,e.height||0)>65))return;
 uiPalm669=performance.now();if(e.cancelable)e.preventDefault();e.stopImmediatePropagation()
},true);
addEventListener('touchstart',e=>{if(e.target!==cv&&performance.now()-uiPalm669<120&&e.cancelable&&![...e.changedTouches].some(t=>t.touchType==='stylus'))e.preventDefault()},{passive:false,capture:true});
penSay669();if($('#penOnly'))$('#penOnly').addEventListener('click',()=>penSetTo669(!penOnly669));
cv.addEventListener('pointermove',e=>{const l=lone669;if(!l||e.pointerId!==l.id||saidPalm||ptrs.size!==1||performance.now()-lastPenT<700||Math.max(e.width||0,e.height||0)>80||Math.hypot(e.clientX-l.x,e.clientY-l.y)<60)return;saidPalm=1;lone669=null;toast('Only the Pencil draws, so your palm can rest. To use a finger, turn Pencil only off in More.')});
/* One gesture cohort, from first contact to last lift. Replacing a lifted finger,
   a cancelled contact or a late second finger must not undo a real tag. */
let touchChord=null;
function cancelTouchChord(){touchChord=null}
(function(){const now=()=>performance.now();
 cv.addEventListener('pointerdown',e=>{
  if(e.pointerType==='pen'){cancelTouchChord();return}
  if(e.pointerType!=='touch'||down&&lastPT==='pen'||handTouch669(e))return;
  const t=Number.isFinite(e.timeStamp)?e.timeStamp:now();
  if(!touchChord||!touchChord.ids.size||e.isPrimary){touchChord={ids:new Map(),first:e.pointerId,n:0,t0:t,moved:false,bad:false,released:false};tapT0=t}
  const g=touchChord;
  if(g.ids.size&&(g.released||t-g.t0>280)){g.bad=true;if(g.ids.size===1&&down)g.ignoreAdditional=true}
  if(g.ids.size===1&&g.moved&&down){g.bad=true;g.ignoreAdditional=true}
  g.ids.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(Math.max(e.width||0,e.height||0)>80||now()-lastPenT<800)g.palm=true;
  g.n=Math.max(g.n,g.ids.size)
 },true);
 cv.addEventListener('pointermove',e=>{const g=touchChord;if(!g||e.pointerType!=='touch')return;const q=g.ids.get(e.pointerId);if(q&&Math.hypot(e.clientX-q.x,e.clientY-q.y)>14)g.moved=true},true);
 const end=e=>{const g=touchChord;if(!g||e.pointerType!=='touch'||!g.ids.has(e.pointerId))return;
  if(e.type!=='pointerup')g.bad=true;
  const q=g.ids.get(e.pointerId);if(Math.hypot(e.clientX-q.x,e.clientY-q.y)>14)g.moved=true;
  g.ids.delete(e.pointerId);g.released=true;if(g.ids.size)return;
  touchChord=null;
  if(g.n>=2&&g.n<=4&&!g.moved&&!g.bad&&!g.palm&&(Number.isFinite(e.timeStamp)?e.timeStamp:now())-g.t0<450&&now()-lastPenT>800)setTimeout(()=>{
   if(down||touchChord)return;
   try{if(g.n===2)undoStep();else if(g.n===3)redoStep();else {fsToolsOff();fsOn(!document.body.classList.contains('fs'))}}catch(err){console.warn(err)}
  },0)
 };
 addEventListener('pointerup',end,true);addEventListener('pointercancel',end,true);
 addEventListener('blur',cancelTouchChord);addEventListener('orientationchange',cancelTouchChord)
})();
