/* ---------- drawing ---------- */
let demo=false,stroke=null,dirty=true,downT=0,lastMove=0,last=null;
const R=()=>pen.tip==='chisel'?pen.w*MM/2:pen.w*MM/2;
const lifeF=()=>Math.min(1,pen.life/.15);
/* HOW THE PEN IS HELD: ink is a liquid in the barrel. Point the tip uphill (phone tipped so gravity runs up the wall)
   and it drains back from the nib — the line starves; tip down, it feeds harder. */
function tiltFeed(){if(!grav.live||gMode!=='auto')return 1;const G=gDir();return clamp(1+G.y*.12+(G.y<0?G.y*.75:0),.25,1.12)}
// Pressure leads the bottle's slower elastic response. This changes feed
// only; pointer positions and the rate they're drawn are unchanged.
function rollerSqueeze179(fast,slow,sat){
 const d=fast-slow,mag=Math.max(0,Math.abs(d)-.045);
 return 1+Math.min(d>=0?.17:.09,mag*(d>=0?.75:.37))*clamp((sat-.12)/.62)
}
function flowNow(e){
 const f=flowNow0(e)*tiltFeed();
 return stroke&&!demo&&pen.id==='eptroller3'&&pen._rollPulse179!==0&&(lastPT==='pen'||lastPT==='touch')?f*rollerSqueeze179(pressNow,pressSlow,pen.sat??0):f
}
function flowNow0(e){
 if(pen.valve)return pen.flow;
 if(pen.squeeze){const sk=stroke&&stroke.sunk&&performance.now()-stroke.sunk<750?.28:1,sat=pen.sat??0,satK=clamp(.14+sat*.86,.14,1),extra=Math.max(0,sat-1)*.9;if(e&&e.pointerType==='pen')return (clamp(.62+pressSlow*.5)*satK+extra)*lifeF()*sk;/* the smoothed pressure, blended along the line: the raw reading jumps from one Pencil sample to the next and beaded fast lines */return (Math.min(1,.85+(performance.now()-downT)/120)*satK+extra)*lifeF()*sk}
 return lifeF()*(lastPT==='pen'&&down?.7+.6*pressNow:1)/* stylus: pressing a felt nib harder pushes more ink */}
const DYEINK={alcohol:1,stain:1,bleed:1,flow:1,future:1};let tipCtx=null,saidMush=0,saidSunk=0,saidRev=0;
let leanSet=0,leanSen=0,leanNow=0;
let curScale=1,tipScale=1,flickStarve=0,pressNow=.35,pressSlow=.35,pBase=0,saidPress=0,saidSolv=0;
/* Optional device calibration, not new ink physics. Both endpoints and the default pressure curve are preserved.
   Values are local to Tagging; the paint app has its own calibration for the spray trigger. */
function stylusCalPressure(p,response=0){p=clamp(p);return response===0?p:Math.pow(p,Math.pow(1.7,-clamp(response,-100,100)/100))}
function stylusCalTilt(a,response=100){return response===100?a:clamp(a*Math.sqrt(clamp(response,0,150)/100),0,Math.PI/2)}
function stylusReadTilt(e){if(Number.isFinite(e.altitudeAngle)&&e.altitudeAngle>0&&e.altitudeAngle<=Math.PI/2+.01)return clamp(Math.PI/2-e.altitudeAngle,0,Math.PI/2);if(e.tiltX||e.tiltY||e.altitudeAngle==null&&Number.isFinite(e.tiltX)&&Number.isFinite(e.tiltY)){const tx=Math.tan((e.tiltX||0)*Math.PI/180),ty=Math.tan((e.tiltY||0)*Math.PI/180);return Math.atan(Math.hypot(tx,ty))}return NaN}
let stylusResp=0,stylusTilt=100;try{const q=JSON.parse(localStorage.getItem('rlStylusCal')||'null');if(q){if(Number.isFinite(q.pressure))stylusResp=clamp(q.pressure,-100,100);if(Number.isFinite(q.tilt))stylusTilt=clamp(q.tilt,0,150)}}catch(_){}
function stylusCalUI(){const p=$('#stylusResp'),t=$('#stylusTilt');if(!p||!t)return;p.value=stylusResp;t.value=stylusTilt;$('#stylusRespV').textContent=stylusResp===0?'Natural':stylusResp>0?'Light +'+stylusResp:'Firm '+Math.abs(stylusResp);$('#stylusTiltV').textContent=stylusTilt===0?'Off':stylusTilt===100?'Natural':stylusTilt+'%'}
function stylusCalSave(){try{localStorage.setItem('rlStylusCal',JSON.stringify({pressure:stylusResp,tilt:stylusTilt}))}catch(_){}stylusCalUI()}
{const p=$('#stylusResp'),t=$('#stylusTilt'),r=$('#stylusReset');if(p&&t&&r){p.addEventListener('input',()=>{stylusResp=+p.value;stylusCalSave()});t.addEventListener('input',()=>{stylusTilt=+t.value;stylusCalSave()});r.addEventListener('click',()=>{stylusResp=0;stylusTilt=100;stylusCalSave()});stylusCalUI()}}
/* Apple Pencil and S Pen: a normal grip already sits 30-55 deg off upright. Only a deliberate extra lean counts.
   A missing tilt sample within a stroke keeps its last reading; a new stroke or finger never inherits the previous stylus lean. */
function readLean(e,fallback){let l=-1;if(e.pointerType==='pen'){let a=stylusReadTilt(e);if(!Number.isFinite(a)&&fallback)a=stylusReadTilt(fallback);if(stylusTilt===0)l=0;else if(Number.isFinite(a))l=clamp((stylusCalTilt(a,stylusTilt)*180/Math.PI-55)/25);else if(e.type==='pointerdown')l=0}else l=0;if(l>=0)leanSen=e.type==='pointerdown'||e.pointerType!=='pen'?l:leanSen*.7+l*.3;leanNow=Math.max(leanSet,leanSen)}
// Pencil force to nib pressure. Light and everyday force keep the old curve;
// from there it eases on to full force instead of stopping at 65%.
function pencilPress516(f){
 const k=.35,base=x=>Math.pow(x/.65,.85);
 if(f<=k)return clamp(base(f));
 const a=base(k),n=.85*a/k*(1-k)/(1-a);
 return clamp(a+(1-a)*(1-Math.pow(1-clamp((f-k)/(1-k)),n)))
}
// An iPad reports everyday writing as only a fifth to a third of the Pencil's range,
// so the curve above left a pen half shut until you leaned on it. Here normal writing
// already opens the nib, a firm hand fills it, and there is still room to go harder.
const PAD_PENCIL230=typeof navigator!=='undefined'&&/iPad|Macintosh/.test(navigator.userAgent||'');
function pencilPress230(f){
 f=clamp(f);const pts=[[0,0],[.04,.14],[.12,.36],[.22,.58],[.33,.75],[.48,.88],[.70,.965],[1,1]];
 let i=1;while(i<pts.length-1&&f>pts[i][0])i++;
 const slope=k=>k<=0?3.6:k>=pts.length-1?.06:(pts[k+1][1]-pts[k-1][1])/(pts[k+1][0]-pts[k-1][0]),[x0,y0]=pts[i-1],[x1,y1]=pts[i],d=x1-x0,t=(f-x0)/d,a=t*t,b=a*t;
 return clamp((2*b-3*a+1)*y0+(b-2*a+t)*d*slope(i-1)+(3*a-2*b)*y1+(b-a)*d*slope(i))
}
/* THE SQUEEZE UNDER A STYLUS (866). The owner, S Pen on his new tablet: "sends the squeezer to max bleed and doesn't come down". Every new line
   added to the squeeze, any ordinary press pushed it on, and it only fell under a touch lighter than an S Pen is ever written with.
   Now there are two parts: the level the person set (it drains and is topped up to about 75% by writing, as before) and a push on
   top that is there only while they press clearly harder than they usually write. pen._push866 is that push; it goes as they ease off.
   The iPad keeps its own rules: its curve was matched to the Pencil */
const spen866=()=>lastPT==='pen'&&!PAD_PENCIL230&&!playOn&&!demo&&!!pen&&!!pen.squeeze;
let raw866=.4,use866=.42,seen866=null,seenPen866=null;const WRITE866=.75;
function hard866(){const from=clamp(use866,.25,.62)+.14;return clamp((raw866-from)/(Math.min(.97,from+.34)-from))}
function press866(now,dt){if(!pen||!pen.squeeze||PAD_PENCIL230||playOn||demo)return false;let q=pen._push866||0;const s0=pen.sat??0;
 if(seenPen866===pen&&seen866!=null&&!down&&Math.abs(s0-seen866)>.015)q=0;/* moved by hand on the bar: that is the level now */
 const on=down&&stroke&&tool==='draw'&&lastPT==='pen'&&pen.life>0,h=on?hard866():0,base=Math.max(0,s0-q);
 if(on)use866+=(raw866-use866)*(1-Math.exp(-dt/(h>0?12:6)));/* learns how this hand writes, hardly from the hard presses */
 const goal=on?Math.max(h*Math.max(0,1.35-base),clamp((stroke.dwell-.3)/1.3)*Math.max(0,1.15-base))*(.25+.75*Math.pow(clamp(pen.life),.7)):0;
 q+=(goal-q)*(1-Math.exp(-dt/(goal>q?.14:.45)));if(q<.004&&!goal)q=0;const was=pen._push866||0;pen._push866=q;pen.sat=Math.min(satCap(),base+q);seen866=pen.sat;seenPen866=pen;return Math.abs(q-was)>.0005}
// 0 for a firm press, 1 for a full one: the last bit of squash in a soft nib.
function hardPress516(){return lastPT==='pen'&&(!playOn||pen._hardPress516===1)?clamp((pressSlow-.86)/.14):0}
let lastPT='pen',hs45PressureT=0;function readPress(e,sampleTime158,fallback){if(!e)return;const prevPT=lastPT;lastPT=e.pointerType||lastPT;readLean(e,fallback);const t=lastPT==='pen'&&Number.isFinite(sampleTime158)?sampleTime158:Number.isFinite(e.timeStamp)&&e.timeStamp>0?e.timeStamp:performance.now(),fresh=e.type==='pointerdown'||prevPT!==lastPT||!hs45PressureT||t-hs45PressureT>180,dt=Math.max(1,Math.min(50,t-hs45PressureT));hs45PressureT=t;let p=-1;
 if(lastPT==='pen'){const raw=Number.isFinite(e.pressure)&&e.pressure>0?e.pressure:fallback?.pressure;if(Number.isFinite(raw)&&raw>0){const r8=stylusCalPressure(clamp(raw),stylusResp);raw866=fresh?Math.min(r8,use866):raw866+(r8-raw866)*(1-Math.exp(-dt/110))}if(Number.isFinite(raw)&&raw>0)p=stylusCalPressure((PAD_PENCIL230?pencilPress230:pencilPress516)(raw),stylusResp);else if((e.type==='pointerdown'||prevPT!=='pen')&&e.type!=='pointerup'&&e.type!=='pointercancel')p=stylusCalPressure(.35,stylusResp)}
 else if(lastPT==='touch'){const sz=((e.width||0)+(e.height||0))/2;
 if(sz>2){if(!pBase||sz<pBase)pBase=sz;else pBase+=(sz-pBase)*.0008;p=clamp((sz/pBase-1)/.42)*.82+.18}if(e.pressure>0&&e.pressure!==.5&&e.pressure!==1)p=Math.max(p,e.pressure);
 if(p<0)p=.35;/* devices without usable contact-area or force data get a neutral touch, not the previous pen's pressure */
 if(pen&&pen.squeeze&&stroke&&!fresh&&performance.now()-downT>150){const sk=1-clamp(((stroke.v||0)-.15)/.5);p=Math.max(p,.25+.5*sk)} }
 else if(lastPT==='mouse')p=.35;
 if(p>=0){if(stroke&&!stroke.landDone){stroke.pPeak=Math.max(stroke.pPeak||0,p);if(stroke.tDown&&!stroke.landQueued158&&(e.timeStamp||performance.now())-stroke.tDown>=90){const S1=stroke;S1.landQueued158=true;setTimeout(()=>{if(stroke===S1)landPulse(S1)},0)}}
 if(fresh){pressNow=p;pressSlow=p}else{const a=1-Math.exp(-dt/(lastPT==='pen'?24:32)),b=1-Math.exp(-dt/(lastPT==='pen'&&PAD_PENCIL230?85:160));pressNow+=(p-pressNow)*a;pressSlow+=(p-pressSlow)*b;}
 if(!saidPress&&p>.65){saidPress=1;toast('Pressure picked up. Press harder for fatter, wetter lines')}}}
function mixHex(a,b,t){const A=hex(a),B=hex(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')}
/* BLACK INK UNDERTONES (real formulation data): dye blacks are blends — a yellow-brown dye with black, violet and/or blue
   dyes. Fresh and thick they read black; where the film is thin (edges, runs, buff washes) or after the yellow-brown part
   fades, the undertone shows. Staining/buff-proof blacks lean on crystal/methyl violet -> violet; general alcohol dye blacks
   -> blue-black; pigment paints (carbon black in oil/acrylic/paint sticks) don't shift at all. */
const CAST=(ty,col)=>{if(!col||col[0]!=='#'||lum(hex(col))>.22)return null;const _ws=(stroke&&stroke.s)||(typeof cur!=='undefined'?cur:null),_sp=!_ws||_ws.wet||_ws.absorb>.3;/* after the pen lifts there is no stroke, so look at the wall itself: before, ink still flowing after a stroke turned violet even on dry plastic */if(ty==='stain'||ty==='bleed')return _sp?'#4a3592':null;/* the violet undertone only shows where the dye can spread: a wet or porous wall, never dry plastic */if(ty==='alcohol'||ty==='flow'||ty==='future')return _sp?'#2c3d84':null;/* same rule: on dry plastic a thin black run stays black (reference photos) */return null};
const thinCol=(ty,col,k)=>{const c=CAST(ty,col);return c?mixHex(col,c,k):col};
/* a nib that picked up another wet colour writes a mix of the two (pigment mixing, so yellow + blue goes green, not grey), clearing as it writes on */
const _ccK={k:'',v:''};/* UNDERGROUND LIGHT: on the tube map wall the ink is seen under station fluorescent tubes, not daylight - a cool, slightly green
   light with a weak red end, so colours shift that way: yellows go a touch lemon-green, reds and oranges lose warmth, everything a
   shade duller. Only the ink is shifted (the photo already carries that light) */
/* ink colour under each surface's own light: station fluorescents on the tube map; a night alley's sodium lamps and signs - warmer, duller, a bit darker */
const LITS={night:[.97,.98,.98,.045,.91],tmap:[.935,.985,.965,.1,.985],alley:[1,.9,.74,.22,.88],reddoor:[1,.94,.88,.18,.94],rbox:[1,.95,.9,.16,.95],gbox:[.97,1,.94,.16,.95],unit:[.9,.98,1,.16,.93],van:[.985,.99,1,.06,.97],tunnel:[.96,1,.95,.07,.98],shop:[.97,.98,1,.08,.99],tube:[1,.97,.9,.08,1],tile:[1,.995,.98,.04,1],stairs:[.96,.94,.9,.2,.93],sticker:[1,.99,.96,.04,1]};const _litC=new Map();function underLit(c){const LT=cur&&LITS[cur.id];if(typeof c!=='string'||c[0]!=='#'||!LT)return c;const ck=cur.id+c;let v=_litC.get(ck);if(v)return v;try{const [r,g,b]=hex(c),L=.3*r+.59*g+.11*b,ds=LT[3],q=[r*LT[0],g*LT[1],b*LT[2]].map(k=>(k+(L-k)*ds)*LT[4]);v='#'+q.map(k=>Math.max(0,Math.min(255,Math.round(k))).toString(16).padStart(2,'0')).join('')}catch(_){v=c}if(_litC.size>400)_litC.clear();_litC.set(ck,v);return v}
const curCol=()=>underLit(_curCol0());const _curCol0=()=>{if(!(pen.dirtAmt>(wetMoveMode518()?.012:.05)))return color;const t=Math.round(pen.dirtAmt*(wetMoveMode518()?160:48))/(wetMoveMode518()?160:48)/* fine steps: picked-up colour fades smoothly into the ink, no bands */,k=color+pen.dirtCol+t;if(_ccK.k!==k){_ccK.k=k;try{_ccK.v=kmMix([{c:color,ts:1-t},{c:pen.dirtCol,ts:t}])}catch(_){_ccK.v=mixHex(color,pen.dirtCol,t)}}return _ccK.v};
/* CHISEL AS A SWEPT SHAPE: the edge is not a row of separate rectangles - the nib drags its whole flat face along the path, so each step
   fills the convex hull of the nib at its last position and its new one. Edges stay straight and crisp, turns and twists sweep smoothly. */
/* CHISEL WEAR: a fibre chisel (PX-30 style) doesn't stay a chisel. Use rounds the corners first, then the blade itself blunts:
   it thickens toward an oval and loses a little width, so thick-to-thin fades until it writes almost like a bullet.
   Pressing it flat (mush) and fraying wear the shape too. One function so every place that draws the nib agrees. */
function chWear(){return pen.metal?0:clamp(Math.max(pen.round||0,(pen.mush||0)*.85,(pen.fray||0)*.5))}
<<<<<<< Updated upstream
function chiselWT(sc){const rz=solid530(pen)/* a hard broad felt: blunt corners from the start, and it stays a broad nib */,fr=pen.metal?0:(pen.fray||0)*(rz?.35:1),wv=chWear()*(rz?.35:1),w0=pen.w*MM,t0=pen.th*MM,
 w=w0*(1+fr*.15)*(1-.22*wv)*sc*(1-leanNow*.28),t=(t0*(1+fr*.5)+Math.max(0,w0-t0)*.45*wv)*Math.max(.35,sc)*(1-leanNow*.6);return {w,t,rr:Math.min(t,w)/2*(pen.metal?0:rz?.62+.25*sm(clamp(wv*2)):.28+.72*sm(clamp(wv*1.23)))}}
// Roll is part of the contact footprint, not just the visible stamp. Keep the
// sweep, dry fibres, pools and joint probes pointed at the same blade edge.
function chiselContactAngle(){return (angle+((stroke&&stroke.v125Roll)||0))*Math.PI/180}
function chiselContactExtent(w,t,rr,u,v){
 const a=Math.abs(u),b=Math.abs(v);
 return (w/2-rr)*a+(t/2-rr)*b+rr*Math.hypot(a,b)
}
// A felt blade can briefly lift its outside, trailing corner on a turn.
// State follows deposited distance, so recording/replay uses the same contact
// without adding recording fields, consulting a clock or taking random samples.
function chiselAdvanceContact(st,x,y,width,a){
 let q=st.chisel206;
 if(!q){st.chisel206={x,y,u:0,v:0,k:0,sx:0,sy:0};return}
 const dx=x-q.x,dy=y-q.y,d2=dx*dx+dy*dy,step=Math.max(1.25,width*.14);
 if(d2<step*step)return;
 const len=Math.sqrt(d2),u=dx/len,v=dy/len,turn=q.u*v-q.v*u;
 const bend=clamp((.98-q.u*u-q.v*v)/1.25);
 if(len>width*2.2){q.k=0}
 else{
  if(q.k)q.k*=Math.exp(-len/Math.max(5,width*.74));
  if(Math.abs(turn)>.15&&bend>.075){
   const c=Math.cos(a),n=Math.sin(a),side=turn<0?-1:1;
   const sx=(u+q.u)*c+(v+q.v)*n<0?1:-1,sy=side*(q.v*n+q.u*c)<0?1:-1;
   if(q.k<.035||(q.sx===sx&&q.sy===sy)){
    q.sx=sx;q.sy=sy;q.k=Math.max(q.k,.21*bend*(.65+.35*Math.min(1,len/Math.max(1,width*.28))));
   }
  }
  if(q.k<.006)q.k=0;
 }
 q.x=x;q.y=y;q.u=u;q.v=v
}
const CHISEL_CORNERS206=[[-1,-1],[1,-1],[1,1],[-1,1]];
function chiselLift206(t,r){
 const q=stroke?.chisel206;
 return q?.k?Math.min(1.45,t*q.k,Math.max(0,t-2*r)*.44):0
}
function chiselLiftPath206(ctx,hw,ht,r,q,lift){
 for(let i=0;i<4;i++){
  const [u,v]=CHISEL_CORNERS206[i],x=u*(hw-r),
    y=v*(ht-r)-(u===q.sx&&v===q.sy?v*lift:0);
  if(r<.3){if(i)ctx.lineTo(u*hw,y+v*r);else ctx.moveTo(u*hw,y+v*r)}
  else{const a=Math.PI+i*Math.PI/2;ctx.arc(x,y,r,a,a+Math.PI/2)}
 }
 ctx.closePath()
}
function chiselSweep(x,y){if(!stroke)return;const ctx=tipCtx||stk.x,a=chiselContactAngle(),{w,t,rr}=chiselWT(curScale),hw=w/2,ht=t/2,c=Math.cos(a),n=Math.sin(a),P=stroke.cs;
 const q=stroke.chisel206,lift=chiselLift206(t,rr);
 stroke.cs={x,y,hw,ht,rr,c,n,lift,sx:q?.sx,sy:q?.sy};if(!P)return;const dd=Math.hypot(x-P.x,y-P.y);if(dd<.05||dd>Math.max(w,t)*2.2)return;
 const pts=[];for(const Q of [P,stroke.cs]){const r=Math.min(Q.rr||0,Q.hw,Q.ht);for(const[u,v]of CHISEL_CORNERS206){const dh=u===Q.sx&&v===Q.sy?(Q.lift||0):0;if(r<.3){const h=v*(Q.ht-dh);pts.push([Q.x+Q.c*u*Q.hw-Q.n*h,Q.y+Q.n*u*Q.hw+Q.c*h]);continue}const cu=u*(Q.hw-r),cv=v*(Q.ht-r-dh);for(const f of [0,.5,1]){const ang=f*Math.PI/2,du=u*r*Math.cos(ang),dv=v*r*Math.sin(ang),U=cu+du,V=cv+dv;pts.push([Q.x+Q.c*U-Q.n*V,Q.y+Q.n*U+Q.c*V])}}}
=======
function chiselWT(sc){const fr=pen.metal?0:pen.fray||0,wv=chWear(),w0=pen.w*MM,t0=pen.th*MM,
 w=w0*(1+fr*.15)*(1-.22*wv)*sc*(1-leanNow*.28),t=(t0*(1+fr*.5)+Math.max(0,w0-t0)*.45*wv)*Math.max(.35,sc)*(1-leanNow*.6);return {w,t,rr:Math.min(t,w)/2*Math.max(pen.metal?0:.85,clamp(wv*1.6))}}
function chiselSweep(x,y){if(!stroke)return;const ctx=tipCtx||stk.x,a=(angle+(stroke.v125Roll||0))*Math.PI/180,{w,t,rr}=chiselWT(curScale),hw=w/2,ht=t/2,c=Math.cos(a),n=Math.sin(a),P=stroke.cs;
 stroke.cs={x,y,hw,ht,rr,c,n};if(!P)return;const dd=Math.hypot(x-P.x,y-P.y);if(dd<.05||dd>Math.max(w,t)*2.2)return;
 const pts=[];for(const Q of [P,stroke.cs]){const r=Math.min(Q.rr||0,Q.hw,Q.ht);for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,1]]){if(r<.3){pts.push([Q.x+Q.c*u*Q.hw-Q.n*v*Q.ht,Q.y+Q.n*u*Q.hw+Q.c*v*Q.ht]);continue}const cu=u*(Q.hw-r),cv=v*(Q.ht-r);for(const f of [0,.5,1]){const ang=f*Math.PI/2,du=u*r*Math.cos(ang),dv=v*r*Math.sin(ang),U=cu+du,V=cv+dv;pts.push([Q.x+Q.c*U-Q.n*V,Q.y+Q.n*U+Q.c*V])}}}
>>>>>>> Stashed changes
 pts.sort((p,q)=>p[0]-q[0]||p[1]-q[1]);const cr=(o,p,q)=>(p[0]-o[0])*(q[1]-o[1])-(p[1]-o[1])*(q[0]-o[0]),lo=[],up=[];
 for(const p of pts){while(lo.length>1&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)}
 for(let i=pts.length-1;i>=0;i--){const p=pts[i];while(up.length>1&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p)}
 lo.pop();up.pop();let h=lo.concat(up);if(h.length<3)return;let ar=0;for(let i=0;i<h.length;i++){const p=h[i],q=h[(i+1)%h.length];ar+=p[0]*q[1]-q[0]*p[1]}if(ar<0)h.reverse();/* same winding as the nib rectangle so the union never cancels */
 ctx.moveTo(h[0][0],h[0][1]);for(let i=1;i<h.length;i++)ctx.lineTo(h[i][0],h[i][1]);ctx.closePath()}
<<<<<<< Updated upstream
// Join consecutive Pencil footprints in the existing fill path. The two
// support points on each ellipse follow the nib tilt and current width.
const ipad152=/iPad/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function join152(ctx,x,y,r,preview){
 const track=preview||stroke,prev=track.nib152;
 const a=leanNow>.05&&stroke.v>.05?Math.atan2(stroke.vy,stroke.vx):0;
 const q=track.nib152={x,y,r,u:Math.cos(a),v:Math.sin(a),k:leanNow>.05&&!nibBody515()?1-leanNow*.45:1};
 if(!prev)return;
 const dx=x-prev.x,dy=y-prev.y,L=Math.hypot(dx,dy);
 if(L<.01||L>Math.max(1.25,pen.w*MM*(preview?.26:.21)))return;
 const nx=dy/L,ny=-dx/L;
 for(const p of [prev,q]){
  const along=nx*p.u+ny*p.v,across=(ny*p.u-nx*p.v)*p.k;
  const h=p.r/Math.hypot(along,across);
  p.ex=h*(along*p.u-across*p.k*p.v);p.ey=h*(along*p.v+across*p.k*p.u)
 }
 ctx.moveTo(prev.x+prev.ex,prev.y+prev.ey);ctx.lineTo(x+q.ex,y+q.ey);
 ctx.lineTo(x-q.ex,y-q.ey);ctx.lineTo(prev.x-prev.ex,prev.y-prev.ey);ctx.closePath()
}
// Contact deformation follows distance along the stroke. No changes to deposited volume.
function flex171(st,x,y,r){
 let a=st.flex171;
 if(!a){st.flex171={x,y,k:0};return 0}
 const dx=x-a.x,dy=y-a.y,len=Math.hypot(dx,dy);
 if(len<Math.max(.5,r*.22))return a.k;
 const ux=dx/len,uy=dy/len,t=1-Math.exp(-len/Math.max(2,r*.92));
 const turn=a.ux==null?0:Math.sqrt(clamp((1-ux*a.ux-uy*a.uy)*.5));
 const goal=Math.min(.115,Math.max(0,turn-.06)*.24)*(.62+.38*clamp(pressNow||0));
 a.k+=(goal-a.k)*(goal>a.k?Math.min(1,t*3):t*.82);
 a.x=x;a.y=y;a.angle=Math.atan2(dy,dx);
 const ang=a.ux==null?a.angle:Math.atan2(a.uy*(1-t)+uy*t,a.ux*(1-t)+ux*t);
 a.ux=Math.cos(ang);a.uy=Math.sin(ang);
 return a.k
}
function tipPath(x,c,y,join,flex=0){const ctx=tipCtx||stk.x,fr=pen.metal?0:pen.fray,sc=curScale;ctx.beginPath();
 if(pen.tip==='chisel'){const a=chiselContactAngle(),{w,t,rr}=chiselWT(sc);ctx.save();ctx.translate(c,y);ctx.rotate(a);const lift=chiselLift206(t,rr);if(lift>0)chiselLiftPath206(ctx,w/2,t/2,rr,stroke.chisel206,lift);else if(rr>.3&&ctx.roundRect)ctx.roundRect(-w/2,-t/2,w,t,rr);else ctx.rect(-w/2,-t/2,w,t);
  if(fr>.4&&Math.random()<(fr-.4)*.35&&!solid530(pen)){/* a loose fibre on a wrecked nib: the odd fleck right at the edge, not a spray */const u=(Math.random()-.5)*w,v=(Math.random()<.5?-1:1)*(t/2+Math.random()*fr*1.6),rr=.4+fr*.6;ctx.moveTo(u+rr,v);ctx.arc(u,v,rr,0,TAU)}ctx.restore()}
 else{const r=pen.w*MM/2*(1+fr*.3)*sc*(pen.metal?1:1-leanNow*.32)*(fr>.15&&!pen.metal?1+(Math.random()-.5)*fr*.1:1)/* a worn felt tip doesn't hold a clean edge: each touch is a little wider or narrower, so the edge goes ragged */;if(flex>.0005&&ctx.ellipse){
 ctx.ellipse(c,y,r*(1-.38*flex),r*(1+flex)*(leanNow>.05&&!nibBody515()?1-leanNow*.45:1),stroke.flex171.angle,0,TAU)
 }else if(leanNow>.05&&!pen.metal&&!nibBody515()&&ctx.ellipse){const la=stroke&&stroke.v>.05?Math.atan2(stroke.vy,stroke.vx):0;ctx.ellipse(c,y,r,r*(1-leanNow*.45),la,0,TAU)}else ctx.arc(c,y,r,0,TAU);if(join)join152(ctx,c,y,r,tipCtx?join:null);for(let k=0;k<2;k++)if(fr>.3&&!pen.metal&&ctx.ellipse&&Math.random()<(fr-.3)*.7){/* loose fibres: fine strands pulled out at the edge and dragged along the way the pen moves */const mv=stroke&&stroke.v>.03?Math.atan2(stroke.vy,stroke.vx):0,side=Math.random()<.5?1:-1,a=mv+side*Math.PI/2+(Math.random()-.5)*.5,d=r*(.92+Math.random()*.18),L=1+fr*6*Math.random(),cx=c+Math.cos(a)*d-Math.cos(mv)*L*.6,cy=y+Math.sin(a)*d-Math.sin(mv)*L*.6;ctx.moveTo(cx+L,cy);ctx.ellipse(cx,cy,L,Math.max(.22,.3*fr),mv+(Math.random()-.5)*.45,0,TAU)}}}
=======
function tipPath(x,c,y){const ctx=tipCtx||stk.x,fr=pen.metal?0:pen.fray,sc=curScale;ctx.beginPath();
 if(pen.tip==='chisel'){const a=(angle+(stroke&&stroke.v125Roll||0))*Math.PI/180,{w,t,rr}=chiselWT(sc);ctx.save();ctx.translate(c,y);ctx.rotate(a);if(rr>.3&&ctx.roundRect)ctx.roundRect(-w/2,-t/2,w,t,rr);else ctx.rect(-w/2,-t/2,w,t);
  if(fr>.4&&Math.random()<(fr-.4)*.35){/* a loose fibre on a wrecked nib: the odd fleck right at the edge, not a spray */const u=(Math.random()-.5)*w,v=(Math.random()<.5?-1:1)*(t/2+Math.random()*fr*1.6),rr=.4+fr*.6;ctx.moveTo(u+rr,v);ctx.arc(u,v,rr,0,TAU)}ctx.restore()}
 else{const r=pen.w*MM/2*(1+fr*.3)*sc*(pen.metal?1:1-leanNow*.32)*(fr>.15&&!pen.metal?1+(Math.random()-.5)*fr*.1:1)/* a worn felt tip doesn't hold a clean edge: each touch is a little wider or narrower, so the edge goes ragged */;if(leanNow>.05&&!pen.metal&&ctx.ellipse){const la=stroke&&stroke.v>.05?Math.atan2(stroke.vy,stroke.vx):0;ctx.ellipse(c,y,r,r*(1-leanNow*.45),la,0,TAU)}else ctx.arc(c,y,r,0,TAU);for(let k=0;k<2;k++)if(fr>.3&&!pen.metal&&ctx.ellipse&&Math.random()<(fr-.3)*.7){/* loose fibres: fine strands pulled out at the edge and dragged along the way the pen moves */const mv=stroke&&stroke.v>.03?Math.atan2(stroke.vy,stroke.vx):0,side=Math.random()<.5?1:-1,a=mv+side*Math.PI/2+(Math.random()-.5)*.5,d=r*(.92+Math.random()*.18),L=1+fr*6*Math.random(),cx=c+Math.cos(a)*d-Math.cos(mv)*L*.6,cy=y+Math.sin(a)*d-Math.sin(mv)*L*.6;ctx.moveTo(cx+L,cy);ctx.ellipse(cx,cy,L,Math.max(.22,.3*fr),mv+(Math.random()-.5)*.45,0,TAU)}}}
>>>>>>> Stashed changes
function bleedAt(x,y,r,al,gx,gy=1){const ctx=stk.x,g=ctx.createRadialGradient(0,0,0,0,0,r),rgb=hex(color).join(',');
 g.addColorStop(0,`rgba(${rgb},${al})`);g.addColorStop(.6,`rgba(${rgb},${al*.6})`);g.addColorStop(1,`rgba(${rgb},0)`);
 ctx.save();ctx.translate(x,y);ctx.scale(gx,gy);ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fill();ctx.restore()}
/* an organic liquid outline: a smooth closed curve whose radius wanders with low-frequency noise (so it reads as a
   puddle, not a circle), stretched downhill by 'sag', optionally with a crown of tiny spikes (an impact splat).
   Same seed = same shape, so a growing blob grows smoothly instead of jittering */
function puddlePath(X,x,y,r,sag,seed,irr,crown){const N=36,G=gDir(),gm=Math.hypot(G.x,G.y)||1,gx=G.x/gm,gy=G.y/gm,pts=[];
 for(let i=0;i<N;i++){const a=i/N*TAU,ca=Math.cos(a),sa=Math.sin(a),nz=(vnz(i/N*6,seed)-.5)*2*.6+(vnz(i/N*13,seed+7)-.5)*2*.4,dn=ca*gx+sa*gy,k=1+irr*nz+(dn>0?sag*dn*dn:0)+(crown&&vnz(i*1.7,seed+3)>.78?crown:0);pts.push([x+ca*r*k,y+sa*r*k])}
 X.moveTo((pts[0][0]+pts[N-1][0])/2,(pts[0][1]+pts[N-1][1])/2);for(let i=0;i<N;i++){const p=pts[i],q=pts[(i+1)%N];X.quadraticCurveTo(p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2)}X.closePath()}
/* seconds a nib has to sit off the wall before its first touch blots (ink pooled in the felt) */
const SIT_BLOT_S=30;
function blob(x,y,r,s){if(fluidPen531(pen)&&!fluidReal531&&(pen.life??1)<.6)return fedFluid531(()=>blob0(x,y,r,s));return blob0(x,y,r,s)}
function blob0(x,y,r,s){g3Mark(x,y,x,y,Math.max(r,R())*1.8+8);if(stroke)poolNote(x,y,Math.max(r,R())*1.25);const ctx=stk.x;ctx.fillStyle=inkPat(s,curCol(),0);ctx.beginPath();
 /* a chisel pools along its own edge: a slanted, spread-out dab of the nib's shape, not a circle */
 if(pen.tip==='chisel'){const k=Math.max(.6,r/Math.max(.1,R())),a=chiselContactAngle(),q=chiselWT(1),w=q.w*(1+(k-1)*.35),t=q.t*(1+Math.max(0,k-.6)*1.6);
  ctx.save();ctx.translate(x,y);ctx.rotate(a);for(let i=0;i<4;i++){const ox=(Math.random()-.5)*w*.08,oy=(Math.random()-.5)*t*.25,ww=w*(.9+Math.random()*.1),tt=t*(.85+Math.random()*.15);if(ctx.roundRect)ctx.roundRect(ox-ww/2,oy-tt/2,ww,tt,tt*.45);else ctx.rect(ox-ww/2,oy-tt/2,ww,tt)}
  ctx.restore();ctx.fill();return}
 const n=14,ph=Math.random()*TAU;for(let i=0;i<n;i++){const a=i/n*TAU,rr=r*(.95+.05*Math.sin(a*3+ph)+.03*Math.random()),px=x+Math.cos(a)*rr,py=y+Math.sin(a)*rr;i?ctx.lineTo(px,py):ctx.moveTo(px,py)}ctx.closePath();ctx.fill()}
let AC=null,muted=false;
function audio(){if(muted)return;try{if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();setTimeout(()=>{try{shkLoad()}catch(_){}},60)}catch(e){}}
function burst(t,dur,fq,q,gain){const b=AC.createBuffer(1,Math.ceil(AC.sampleRate*dur),AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3);
 const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=fq;f.Q.value=q;g.gain.value=gain;s.connect(f).connect(g).connect(AC.destination);s.start(t)}
/* MARKER SHAKE (paint marker with a steel agitator ball): no tones at all, only shaped noise, because a real one is a dense,
   irregular clatter, not a note. Each stroke of the shake sends the ball across the barrel: it hits an end hard, chatters
   (a burst of decaying knocks a few ms apart), rolls, and hits the other end. Every knock = a hard broadband tick + a
   plastic-barrel 'tock' (wide band, low Q so it never rings like a bell) + a dull ink-damped thud. Ink slosh sits underneath.
   Mixed paint is crisp; unmixed (ball stuck in settled paint) is muffled with fewer knocks; a near-empty pen is hollow and rattly. */
let NBUF=null;
function rattleOn(ctx,t,mix,emp){
 mix=Math.max(0,Math.min(1,mix));emp=Math.max(0,Math.min(1,emp));
 if(!NBUF||NBUF.sampleRate!==ctx.sampleRate){NBUF=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.8),ctx.sampleRate);const d=NBUF.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;d[i]=w-.35*l;l=w}}/* slightly tilted white noise */
 const out=ctx.createGain();out.gain.value=2.5;
 const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=3800+mix*10500;lp.Q.value=.4;
 const cv=ctx.createConvolver(),ir=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.05),ctx.sampleRate),id=ir.getChannelData(0);
 for(let i=0;i<id.length;i++)id[i]=(Math.random()*2-1)*Math.exp(-i/(ctx.sampleRate*.009))*(i<6?0:1);cv.buffer=ir;
 const wet=ctx.createGain();wet.gain.value=.3;
 lp.connect(out);lp.connect(cv);cv.connect(wet);wet.connect(out);out.connect(ctx.destination);
 const nz=(at,dur,type,f,q,peak,atk)=>{at=Math.max(ctx.currentTime,at||0);const s=ctx.createBufferSource(),fl=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=NBUF;fl.type=type;fl.frequency.value=f;fl.Q.value=q;g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(Math.max(.0002,peak),at+atk);g.gain.exponentialRampToValueAtTime(.0001,at+dur);s.connect(fl).connect(g).connect(lp);s.start(at,Math.random()*.6,dur+.02)};
 const hollow=1+emp*.25,body=(.45+.55*mix)*(.7+.5*emp),thud=(1-emp*.7)*(1-mix*.5);
 const knock=v=>{return at=>{
  const br=.75+Math.random()*.5;
  nz(at,.004,'bandpass',(3200+Math.random()*3200)*br,.9,v*.62,.0004);/* hard steel-on-plastic tick */
  nz(at,.011+Math.random()*.008,'bandpass',(1500+Math.random()*1300)*hollow,2.4,v*.5*body,.0007);/* barrel tock */
  nz(at,.02,'lowpass',380+Math.random()*260,.7,v*.38*thud,.001);/* ink-damped thud */
 }};
 const strokes=2+(Math.random()<.55?1:0),gap=.105-mix*.015;let tt=t;
 for(let s=0;s<strokes;s++){
  const base=tt+(Math.random()-.5)*.012,lead=.8+Math.random()*.2;
  /* end impact + chatter */
  const k0=3+Math.round(Math.random()*2+emp*2+mix*1);let at=base,iv=.004+Math.random()*.004,v=lead;
  for(let j=0;j<k0;j++){knock(v)(at);at+=iv*(.8+Math.random()*.5);iv*=1.38;v*=.66+Math.random()*.1}
  /* ball travelling: sparse small knocks against the walls and agitator while it rolls */
  const nm=2+Math.round(Math.random()*2+emp*2);
  for(let j=0;j<nm;j++)knock(.18+Math.random()*.22)(base+.03+Math.random()*(gap-.04));
  nz(base+.02,gap-.02,'bandpass',5200+Math.random()*1200,.8,(.05+emp*.05)*(.5+mix*.5),(gap-.02)*.7);/* rolling hiss */
  nz(base+.01,.17,'bandpass',420+Math.random()*220,.9,(.12+.1*(1-mix))*(1-emp*.75),.03);/* slosh */
  tt+=gap+(Math.random()-.5)*.022;
 }
}
window.__rlRattle=rattleOn;
/* REAL RECORDING: a cleaned recording of a marker being shaken, cut into single shakes. Each shake() plays one slice, tuned by how
   mixed / full the pen is. If the recording can't be decoded the synthesised rattle above takes over. */
const SHK_SLICES=[[0,.55],[.565,.86],[.865,1.19],[1.195,1.49],[1.495,1.82],[1.82,2.34],[2.345,2.62]];
let SHK_BUF=null,SHK_LOADING=false,SHK_LAST=-1;
function shkLoad(){if(SHK_BUF||SHK_LOADING||!AC)return;SHK_LOADING=true;try{const bin=atob(SHK_B64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);const pr=AC.decodeAudioData(u.buffer,b=>{SHK_BUF=b},()=>{SHK_LOADING=false});if(pr&&pr.catch)pr.catch(()=>{})}catch(_){SHK_LOADING=false}}
/* the Mixed bar runs from the lowest usable mix: 0% on the bar is a 70% mix inside the engine (anything lower made rubbish strokes); the correction pen is left as it was */function mixE(p){p=p||pen;const m=p.mix==null?1:p.mix;return p.ink==='fluid'?m:.7+.3*m}
function rattle(){if(!AC||muted)return;shkLoad();const mix=clamp(pen&&pen.mix!=null?pen.mix:1,0,1),emp=clamp(1-(pen&&pen.life!=null?pen.life:1),0,1);
 if(!SHK_BUF){rattleOn(AC,AC.currentTime,mix,emp);return}
 let k;do{k=Math.floor(Math.random()*SHK_SLICES.length)}while(k===SHK_LAST&&SHK_SLICES.length>1);SHK_LAST=k;
 const [t0,t1]=SHK_SLICES[k],t=AC.currentTime+.005,dur=t1-t0,src=AC.createBufferSource(),g=AC.createGain(),lp=AC.createBiquadFilter(),pk=AC.createBiquadFilter();
 src.buffer=SHK_BUF;src.playbackRate.value=1+emp*.06-(1-mix)*.07+(Math.random()-.5)*.03;
 lp.type='lowpass';lp.frequency.value=1800+Math.pow(mix,1.3)*16000;lp.Q.value=.5;/* unmixed: ball stuck in settled paint, muffled */
 pk.type='peaking';pk.frequency.value=2100;pk.Q.value=.9;pk.gain.value=emp*5;/* near empty: hollow barrel */
 const vol=.9*(.5+.5*mix)*(1+emp*.15);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.003);g.gain.setValueAtTime(vol,t+Math.max(.01,dur/src.playbackRate.value-.02));g.gain.linearRampToValueAtTime(.0001,t+dur/src.playbackRate.value);
 src.connect(pk).connect(lp).connect(g).connect(AC.destination);src.start(t,t0,dur+.02);src.stop(t+dur/src.playbackRate.value+.03)}
const SHK_B64='@@B64:shake.m4a@@';
/* background beat (Hashfinger): starts as soon as the app opens. Phones and Safari only let sound start after a first touch, so if it is blocked it starts on the very first tap. Loaded after first paint, looped gaplessly, quiet under the pen sounds, paused when the app is hidden. */
const MUS={on:true,vol:.5,buf:null,src:null,gain:null,loading:false};
try{if(localStorage.getItem('rlMusic')==='0')MUS.on=false;const v=parseFloat(localStorage.getItem('rlMusicVol'));if(v>=0&&v<=1)MUS.vol=v}catch(_){}
function musCtx(){if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();return AC}
function musLoad(cb){if(MUS.buf)return cb();if(MUS.loading)return;MUS.loading=true;/* the audio sits in a plain-text block, not in the script, and the browser itself turns it into bytes */const fail=()=>{MUS.loading=false};try{const el=document.getElementById('musData'),c=musCtx();if(!el)return fail();fetch(el.dataset.src||'data:audio/mpeg;base64,'+el.textContent.trim()).then(r=>r.arrayBuffer()).then(ab=>{const done=b=>{MUS.buf=b;MUS.loading=false;cb()},pr=c.decodeAudioData(ab,done,fail);if(pr&&pr.catch)pr.catch(fail)}).catch(fail)}catch(_){fail()}}
function musGo(){if(!MUS.on||muted||MUS.src)return;try{const c=musCtx();if(c.state==='suspended')c.resume();musLoad(()=>{if(!MUS.on||muted||MUS.src)return;const g=c.createGain(),s=c.createBufferSource();s.buffer=MUS.buf;s.loop=true;g.gain.setValueAtTime(0,c.currentTime);g.gain.linearRampToValueAtTime(MUS.vol*.8,c.currentTime+2);s.connect(g);try{g.connect(musFx(c).inp)}catch(_){g.connect(c.destination)}s.start();MUS.src=s;MUS.gain=g;/* never let it end: if the source stops for any reason while music is on, start it again */s.onended=()=>{if(MUS.src===s){MUS.src=null;MUS.gain=null;if(MUS.on&&!muted)setTimeout(musGo,150)}};if(!c.__musWatch){c.__musWatch=1;c.addEventListener('statechange',()=>{if(MUS.on&&!muted&&!document.hidden&&c.state!=='running'&&c.state!=='closed'){try{c.resume()}catch(_){}}})}})}catch(_){}}
function musStop(){const s=MUS.src,g=MUS.gain;MUS.src=null;MUS.gain=null;if(!s)return;try{const c=AC;g.gain.cancelScheduledValues(c.currentTime);g.gain.setTargetAtTime(0,c.currentTime,.12);setTimeout(()=>{try{s.stop()}catch(_){}},700)}catch(_){try{s.stop()}catch(_2){}}}
function musVol(v){MUS.vol=v;try{localStorage.setItem('rlMusicVol',String(v))}catch(_){}if(MUS.gain&&AC){MUS.gain.gain.cancelScheduledValues(AC.currentTime);MUS.gain.gain.setTargetAtTime(v*.8,AC.currentTime,.08)}}
window.__rlMus=()=>({pos:AC?+AC.currentTime.toFixed(1):null,loop:!!(MUS.src&&MUS.src.loop),on:MUS.on,playing:!!MUS.src,loaded:!!MUS.buf,state:AC&&AC.state,gain:MUS.gain?+MUS.gain.gain.value.toFixed(3):null,dur:MUS.buf?+MUS.buf.duration.toFixed(1):null,out:MUS.out,lp:_mfx?Math.round(_mfx.lp.frequency.value):null,wet:_mfx?+_mfx.wet.gain.value.toFixed(2):null});
/* OUTSIDE THE SHOP: while the start screen (the alley) is up, the beat sounds like it is playing inside the vinyl shop and we're out in the street -
   muffled (highs cut, bass through the walls), a little to the right where the shop is, with a short slap off the alley walls. Tapping Start walks us in: it opens up to the normal mix. */
MUS.out=null;let _mfx=null;
function musFx(c){if(_mfx)return _mfx;const inp=c.createGain(),ls=c.createBiquadFilter(),lp=c.createBiquadFilter(),dl=c.createDelay(.5),fb=c.createGain(),wet=c.createGain(),out=c.createGain(),pan=c.createStereoPanner?c.createStereoPanner():null;
 ls.type='lowshelf';ls.frequency.value=140;lp.type='lowpass';lp.Q.value=.7;dl.delayTime.value=.11;fb.gain.value=.28;
 inp.connect(ls);ls.connect(lp);lp.connect(out);lp.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(wet);wet.connect(out);if(pan){out.connect(pan);pan.connect(c.destination)}else out.connect(c.destination);
 _mfx={inp,ls,lp,wet,out,pan};musPlace(c,0);try{const i=document.getElementById('intro');if(i&&MUS.out)new MutationObserver((_,o)=>{if(i.hidden){o.disconnect();if(MUS.out)musInside()}}).observe(i,{attributes:true,attributeFilter:['hidden']})}catch(_){}return _mfx}
function musPlace(c,tc){if(!_mfx)return;if(MUS.out===null){const i=document.getElementById('intro');MUS.out=!!(i&&!i.hidden)}const o=MUS.out,t=c.currentTime,set=(p,v)=>{p.cancelScheduledValues(t);if(tc)p.setTargetAtTime(v,t,tc);else p.setValueAtTime(v,t)};
 set(_mfx.lp.frequency,o?650:20000);set(_mfx.ls.gain,o?5:0);set(_mfx.wet.gain,o?.2:0);set(_mfx.out.gain,o?.8:1);if(_mfx.pan)set(_mfx.pan.pan,o?.3:0)}
function musInside(){MUS.out=false;try{if(AC&&_mfx)musPlace(AC,.45)}catch(_){}}
function musKick(){if(MUS.on&&!muted){musGo()}}
addEventListener('load',()=>{/* the beat is decoded after the intro logo has written itself, so decoding doesn't stutter it */let k=0;const go=()=>{if(!k++)setTimeout(musKick,150)};addEventListener('rl-introdone',go,{once:true});setTimeout(go,document.getElementById('introPen')?15000:600)});
for(const ev of ['pointerdown','touchend','keydown'])addEventListener(ev,function once(){if(AC&&AC.state==='suspended'){try{AC.resume()}catch(_){}}musKick()},{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{try{if(!AC)return;if(document.hidden)AC.suspend();else if(MUS.on&&!muted)AC.resume()}catch(_){}});
function clack(){/* off */}

let fr=null;
function friction(on,spd,s){/* off */}
/* TAP TO PRIME: dab the nib on the same spot. Each quick tap pushes ink into the tip — the line goes solid again,
   and the spot you're dabbing bleeds a blot that grows with each tap. Valve markers pump (and flood if you overdo it). */
const tapS={x:0,y:0,t:0,n:0};let saidTap=0;
function tapPrime(){if(tool!=='draw'||!stroke||!stroke.p0||!last)return;const now=performance.now(),mvd=Math.hypot(last.x-stroke.p0.x,last.y-stroke.p0.y);if(now-downT>650||mvd>26)return;
 const p={x:stroke.p0.x,y:stroke.p0.y};tapS.n=(now-tapS.t<1400&&Math.hypot(p.x-tapS.x,p.y-tapS.y)<64)?tapS.n+1:1;tapS.x=p.x;tapS.y=p.y;tapS.t=now;
 if((pen.empty||pen.fillReq)&&!pen.fill)return;if(pen.life<=0){toast('This pen is empty. Refill it or grab a new one');return}
 pen.drain=Math.max(0,(pen.drain||0)-2200*tapS.n);pen.tipDry=Math.max(0,pen.tipDry-.35);if(pen.flow!==undefined&&!pen.valve)pen.flow=Math.min(1,(pen.flow||.8)+.25);
 if(pen.valve)pump(p);
 if(pen.squeeze){const s0=pen.sat??0,bump=(tapS.n>=2?.22:.14)*(fineSq()?.45:1);if(!(spen866()&&tapS.n<2))/* one dot of an i or a star is not a squeeze (866) */pen.sat=Math.min(satCap(),s0+bump);showFlow();if(s0<1.05&&pen.sat>=1.05)toast('Juiced over 100%. Ready to drip');else if(s0<1.35&&pen.sat>=1.35)toast('Felt soaked. It’ll drip');if(pen.sat>1.25&&upright)drip(p.x,p.y+R()*.5,.65+(pen.sat-1)*1.8)}
 if(!pen.metal&&!INK[pen.ink].solid&&tapS.n>=2){const s=surfAt(p.x,p.y);blob(p.x,p.y,R()*Math.min(1.6,.55+.16*tapS.n),s);if(tapS.n>=4&&upright)drip(p.x,p.y+R()*.5,.5+.25*tapS.n*(INK[pen.ink].drip||.6))}
 if(!saidTap++)toast('Dab the tip to push ink in until the line runs solid');uiDirty=true}
function pump(p){if(!pen.valve)return;const lf=lifeF();if(lf<=0){toast('This pen is empty. Grab a new one');return}
 const was=pen.flow;pen.flow=Math.min(1.5,pen.flow+.14*lf);clack();
 if(p&&stroke){if(pen.flow>1.15){blob(p.x,p.y,R()*(1+Math.min(.2,(pen.flow-1.1)*.6)),surfAt(p.x,p.y));drip(p.x,p.y+R()*.6,1.4*INK[pen.ink].drip);pen.flow=Math.max(1.05,pen.flow-(pen.tip==='bullet'&&pen.id==='otr4001e'?.025:.12));if(!stroke.flooded){stroke.flooded=1;toast('Flooding. Lift the tip')}}
  else{if(pen.flow>=.55)stamp(p.x,p.y,0,null);if(was<.55&&pen.flow>=.55)toast('Valve open. Ink is flowing')}}
 else if(pen.flow>1.1)toast('Flooded. The next touch will blob');showFlow();dirty=true}
let motionAsked=0;
function shake(){if(!pen.shake){toast('No mixing ball in this pen');return}audio();
 if(!motionAsked&&window.DeviceMotionEvent&&DeviceMotionEvent.requestPermission){motionAsked=1;DeviceMotionEvent.requestPermission().catch(()=>{})}
 const was=pen.mix;pen.mix=Math.min(1,pen.mix+.26);rattle();const c=document.querySelector('.pen[aria-pressed=true]');if(c){c.classList.remove('shaking');void c.offsetWidth;c.classList.add('shaking')}
 try{navigator.vibrate&&navigator.vibrate(30)}catch(e){}if(was<1&&pen.mix>=1)toast('Fully mixed. Ready to prime');showMix();shakeShow()}
let lastShake=0;try{window.addEventListener('devicemotion',e=>{const a=e.acceleration||e.accelerationIncludingGravity;if(!a)return;const m=Math.hypot(a.x||0,a.y||0,a.z||0)-(e.acceleration?0:9.8);if(m>14&&performance.now()-lastShake>140){lastShake=performance.now();shake()}})}catch(e){}
let upright=true;const drips=[];
/* LEDGE: a sill/trim across the lower wall. Runs stop on it and gather into a thick bead of paint along the lip;
   once enough has collected at a spot it spills over and carries on below with a fresh fat root */
const FLOWDRIPS=true;
let ledgeOn=(()=>{try{return localStorage.getItem('rlLedge')!=='0'}catch(e){return true}})(),ledP={};
const ledgeLive=()=>ledgeOn&&!noLedgeSurf()&&(typeof gMode==='undefined'||gMode==='auto'||gMode==='down');/* sits just above the dock (surface switcher + tools); measured when the board is laid out, kept when the dock hides in full screen */
/* some walls read as floor-to-ceiling (a tiled wall, say) and shouldn't ever grow a sill/shelf across them */
function noLedgeSurf(){try{const sf=bands&&bands[0]&&bands[0].s;return !!(sf&&(sf.noLedge||sf.base&&SURF.find(q=>q.id===sf.base)?.noLedge))}catch(_){return false}}
/* the current wall is the glazed tile surface — used to turn on its tilt-reactive glint overlay and
   keep the tilt sensor itself live (stepTilt/rlTiltLive) even when no wet ink effect is already doing so */
function isTileSurf(){try{const sf=bands&&bands[0]&&bands[0].s;return !!(sf&&(sf.id==='tile'||sf.base==='tile'))}catch(_){return false}}
let ldgY=null,ldgNorm=null;function measureLdg(){const _keep=ldgNorm;ldgY=null;try{if(document.body.classList.contains('fs')){/* full screen: the ledge stays where the drips and pools were laid down (it used to jump to the bottom edge and cut them) */ldgY=_keep!=null?_keep:H-28;return}/* full screen: the tool bar is hidden, so the ledge sits at the bottom edge, not above the hidden bar */const d=document.querySelector('.dock'),r=d&&d.getBoundingClientRect();if(r&&r.height>20&&r.width>innerWidth*.5&&getComputedStyle(d).display!=='none'&&getComputedStyle(d).visibility!=='hidden'){const top=cv.getBoundingClientRect().top;ldgY=Math.round(r.top-top-16-10);ldgNorm=ldgY}}catch(e){}}
const LDG=()=>{const sl=ledgeSlope();if(sl)return stairsRailGeom();if(isGlassPhoto()){const im=PHI.glass,q=photoRect('glass',im,W,H);return{y:Math.round(q.y+q.h*CILL),h:Math.max(24,Math.round(q.h*.06)),top:q.h*CILLD,sl:0,photo:1,stone:1,q}}const base=ldgY!=null&&ldgY>H*.45&&ldgY<H-20?ldgY:Math.round(H-Math.max(56,H*.07));return{y:base,h:16,sl:0}};
/* STAIRWELL: the 'ledge' is the handrail, running down with the stairs */
function isGlassPhoto(){try{const sf=bands&&bands[0]&&bands[0].s;return !!(sf&&(sf.id==='glass'||sf.base==='glass')&&PHI.glass)}catch(_){return false}}
function ledgeSlope(){try{const sf=bands&&bands[0]&&bands[0].s;return sf&&(sf.id==='stairs'||sf.base==='stairs')?.42:0}catch(_){return 0}}
const ledgeY=x=>{const L=LDG();return L.y+L.sl*(x-W/2)};
const ledgeSpan=()=>{const L=LDG(),a=ledgeY(0),b=ledgeY(W);return{y0:Math.min(a,b),y1:Math.max(a,b)+L.h}};
/* screen-plane gravity from the phone's accelerometer (low-passed so shaking doesn't jerk the runs) */
const grav={x:0,y:1,m:1,live:false};
/* device axes -> screen axes: in landscape the sensor's 'down' is the screen's side */
const scrAng=()=>{let a=0;try{a=(screen.orientation&&typeof screen.orientation.angle==='number')?screen.orientation.angle:(typeof window.orientation==='number'?window.orientation:0)}catch(e){}return((a%360)+360)%360*Math.PI/180};
const scrRot=(x,y)=>{const t=scrAng(),c=Math.cos(t),s=Math.sin(t);return{x:x*c+y*s,y:-x*s+y*c}};
/* self-calibrating: try the 4 possible sensor->screen rotations and keep the one whose 'down'
   sits lowest on screen on average. The OS rotates the UI to stay upright, so true gravity
   lives in the lower half of the screen; this survives any browser's axis/sign quirks. */
const gCal={ey:[0,0,0,0],k:-1};
const rotK=(x,y,k)=>k===0?{x,y}:k===1?{x:y,y:-x}:k===2?{x:-x,y:-y}:{x:-y,y:x};
addEventListener('devicemotion',e=>{const a=e.accelerationIncludingGravity;if(!a||a.x==null)return;const vx=-(a.x||0)/9.81,vy=(a.y||0)/9.81;
 if(gCal.k<0){const r=scrRot(vx,vy);let best=0,bd=-9;for(let k=0;k<4;k++){const q=rotK(vx,vy,k),d=-Math.hypot(q.x-r.x,q.y-r.y);if(d>bd){bd=d;best=k}}gCal.k=best;gCal.ey=[0,0,0,0];gCal.ey[best]=.25}
 /* The self-calibration assumes the screen turns itself to stay upright. In the phone app the screen is locked to portrait, so
    when you hold the phone sideways the 'down' really is the screen's side: keep the calibration from the first second and stop,
    or it would slowly re-learn sideways as 'down' and the runs would go straight down again. */
 gCal.n=(gCal.n||0)+1;const locked=document.documentElement.classList.contains('inapp')&&Math.min(screen.width||9e3,screen.height||9e3)<600;
 if(!locked||gCal.n<70){for(let k=0;k<4;k++)gCal.ey[k]+=(rotK(vx,vy,k).y-gCal.ey[k])*.03;
 let top=gCal.k;for(let k=0;k<4;k++)if(gCal.ey[k]>gCal.ey[top]+.3)top=k;gCal.k=top}
 const r0=rotK(vx,vy,gCal.k),gx=r0.x,gy=r0.y;if(!grav.live){grav.live=true;grav.x=gx;grav.y=gy}grav.x+=(gx-grav.x)*.08;grav.y+=(gy-grav.y)*.08;grav.m=Math.min(1,Math.hypot(grav.x,grav.y))});
window.__rlG=()=>[gDir(),gCal.k];window.__rlD=()=>({down,tool,stroke:!!stroke,ptrs:ptrs.size,upright,drips:drips.length,spreads:spreads.length});window.__rlP=()=>({PENS,pen,openSheet,fillPen,BOTTLES,TC});window.__rlCol=c=>{color=c};window.__rlT=()=>[tilt.x,tilt.y,tilt.tx,tilt.ty];/* manual hold: when the screen can't rotate (rotation lock, in-app browser) or there's no motion sensor, say how the phone is held */
let gMode=(()=>{/* drips always follow the motion sensor: the manual direction modes are gone */try{localStorage.removeItem('rlGrav')}catch(e){}return document.documentElement.hasAttribute('data-ipad')?'down'/* the owner's choice: an iPad lies on a table or a lap, so its tilt says nothing about the wall. Drips always drop straight down there (lying flat they used to stop altogether) */:'auto'})();const GMODES={auto:'Drips: auto (sensor)',down:'Drips: portrait',left:'Drips: phone turned left',right:'Drips: phone turned right',up:'Drips: upside down'},GVEC={down:{x:0,y:1},left:{x:1,y:0},right:{x:-1,y:0},up:{x:0,y:-1}};
let playGrav=null;
const gDir=()=>{if(typeof cur!=='undefined'&&cur&&cur.flatLay)return{x:0,y:1,m:0,flat:1}/* a surface lying flat (the sticker sheet): ink pools where it's laid, nothing runs */;if(typeof playOn!=='undefined'&&playOn&&playGrav)return playGrav;if(gMode!=='auto'){const v=GVEC[gMode];return{x:v.x,y:v.y,m:1,flat:0}}if(!grav.live)return{x:0,y:1,m:1,flat:0};if(grav.m<.24)return{x:0,y:1,m:0,flat:1};let x=grav.x,y=grav.y;if(y>0&&Math.abs(x)<y*.28){const k=clamp((Math.abs(x)/(y*.28)-.35)/.65);x*=k*k}{const h=Math.hypot(x,y);if(y<.3*h)y=.3*h/* paint on a wall never runs uphill: tipping the phone over can't send drips backwards */}const m=Math.hypot(x,y)||1e-6,mag=sm(clamp((grav.m-.24)/.36));return{x:x/m,y:y/m,m:mag,flat:0}};
