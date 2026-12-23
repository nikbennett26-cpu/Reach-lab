// Flat silver pigment takes the light differently on a glass pane. Keep the
// distinct mercury-chrome reflection, etches and translucent dyes separate.
function silverGlassKind190(s,ink,col){
 if(!s||s.wet||!(s.id==='glass'||s.id==='shop')||
  typeof col!=='string'||METAL[col.toLowerCase()]!=='silver')return 0;
 return ink===INK.oil?2:ink===INK.alcpaint||ink===INK.water?1:0
}
function silverGlassPen190(s,ink){
 if(!pen||pen.multi||pen._silverGlass190===0||!s||s.id!=='glass'&&s.id!=='shop')return 0;
 const k=silverGlassKind190(s,ink,color);
 return k&&pen.fill==='std-oil-silver'?2:k
}
// Silver flake covers whatever it goes over, shaken or not: settled paint is weaker in colour and drips less, but the wall
// and older lines never show through it. Tags saved before this replay as they were drawn.
function silverCovers599(){
 if(!pen||pen.multi||demo||playOn&&pen._silverCovers599!==1)return false;
 const c=color;return (pen.ink==='oil'||pen.ink==='alcpaint'||pen.ink==='water')&&typeof c==='string'&&METAL[c.toLowerCase()]==='silver'
}
function silverDense192(s,ink){return !!(pen._silverDense192!==0&&silverGlassPen190(s,ink))}
function silverGlassAlpha190(kind,feed){
 if(pen._silverDense192!==0)return kind===2?.971+.024*feed:.937+.052*feed;
 // The thinner paint lets the pane show slightly. Oil carries a denser
 // film, but leave a little range for a fast or underfed stroke.
 return kind===2?.955+.033*feed:.760+.088*feed
}
function silverGlassFinish190(x,b,s,kind){
 const [X,Y,w,h]=b,D=dpr,oil=kind===2,gw=stk.c.width,gh=stk.c.height;
 x.save();x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-atop';
 // A soft pane-sized reflection, not the image behind the glass copied
 // into the ink, and not the hard horizon stripe in the chrome renderer.
 const g=x.createLinearGradient(0,gh*.12,gw*.46,gh*.86);
 const stops=oil?[[0,'#e1e8ed'],[.27,'#aab8c2'],[.45,'#cdd8de'],[.70,'#929ea8'],[1,'#c3cbd2']]:
   [[0,'#d3dee6'],[.29,'#9daebb'],[.48,'#c0cdd5'],[.72,'#8d9ca8'],[1,'#afbfc8']];
 for(const [p,c] of stops)g.addColorStop(p,c);
 x.globalAlpha=oil?.73:.66;x.fillStyle=g;x.fillRect(X,Y,w,h);
 if(w*h<1450000){
  const layer=document.createElement('canvas');layer.width=w;layer.height=h;
  const q=layer.getContext('2d'),spread=Math.max(1,Math.min(3.8,R()*.18))*D;
  const rim=(dx,dy,tint,alpha)=>{
   q.globalCompositeOperation='source-over';q.clearRect(0,0,w,h);
   q.drawImage(stk.c,X,Y,w,h,0,0,w,h);
   q.globalCompositeOperation='destination-out';
   if('filter' in q)q.filter=`blur(${(.6*D).toFixed(2)}px)`;
   q.drawImage(stk.c,X,Y,w,h,dx,dy,w,h);
   if('filter' in q)q.filter='none';
   q.globalCompositeOperation='source-in';q.fillStyle=tint;q.fillRect(0,0,w,h);
   x.globalAlpha=alpha;x.drawImage(layer,X,Y)
  };
  // Light catches the upper bead; the lower edge stays slightly denser.
  // Both rims derive from the actual stroke alpha and add no outer halo.
  rim(spread*.58,spread,'#f3f8fa',oil?.32:.19);
  rim(-spread*.52,-spread*.8,'#506477',oil?.16:.065);
  freeC(layer)
 }
 x.restore()
}

// A transient reflection is not the pigment finish above. Keep its masks in
// small stroke-local crops so tilts, curing and compositing need no pixel reads.
const silverWet213=[];
let silverWetAt213=0;
function clearSilverWet213(){
 for(const p of silverWet213){freeC(p.film);freeC(p.pool)}
 if(silverWet213.length)dirty=true;
 silverWet213.length=0;silverWetAt213=0
}
function silverWetAlpha213(age,life){
 const u=clamp(1-age/life);return u*u*(3-2*u)
}
function silverWetLift213(){
 if(!silverWet213.length&&(demo||!lightOn||silverGlassPen190(stroke.s,stroke.ink)!==2))return;
 const [X,Y,w0,h0]=sBox(),w=Math.min(w0,stk.c.width-X),h=Math.min(h0,stk.c.height-Y),D=dpr;
 if(w<2||h<2)return;
 // An opaque crossing covers a previous reflection in the same footprint.
 if(stroke.ink.opacity>.83)for(const p of silverWet213){
  if(X+w<=p.x||Y+h<=p.y||X>=p.x+p.film.width||Y>=p.y+p.film.height)continue;
  for(const c of [p.film,p.pool]){const q=c.getContext('2d');q.globalCompositeOperation='destination-out';q.drawImage(stk.c,X,Y,w,h,X-p.x,Y-p.y,w,h);q.globalCompositeOperation='source-over'}
 }
 if(demo||!lightOn||playOn&&pen._silverWet213!==1||silverGlassPen190(stroke.s,stroke.ink)!==2)return;
 const m=document.createElement('canvas');m.width=w;m.height=h;
 const q=m.getContext('2d');q.drawImage(stk.c,X,Y,w,h,0,0,w,h);
 // Only the window-facing edge: a shifted inset minus a second inset.
 // The crop accepts a second, narrower flash only where there's a deep chord
 // behind the edge (broad painted turns/pools rather than fine, fast lines).
 const r=R(),a=clamp(.65+r*.11,.8,2.4)*D,b=clamp(.85+r*.125,1.05,2.5)*D;
 const layer=(pooled)=>{
  const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
  x.drawImage(m,a*.66,a, w,h);
  x.globalCompositeOperation='destination-out';x.drawImage(m,(a+b)*.66,a+b,w,h);
  x.globalCompositeOperation='destination-in';x.drawImage(m,0,0);
  if(pooled){const depth=clamp(r*2.15,5.4,39)*D;x.drawImage(m,-depth*.66,-depth,w,h)}
  x.globalCompositeOperation='source-in';
  const g=x.createLinearGradient(-X,-Y,stk.c.width*.78-X,stk.c.height*.34-Y);
  const scene=[[0,.29],[.16,.85],[.29,.79],[.43,.24],[.56,.86],[.70,.96],[.82,.38],[.94,.76],[1,.53]];
  for(const [t,k] of scene)g.addColorStop(t,`rgba(228,240,249,${pooled?k*k*k:k})`);
  x.fillStyle=g;x.fillRect(0,0,w,h);return c
 };
 const film=layer(false),pool=layer(true);freeC(m);
 const mass=clamp((stroke.dwell||0)/.32),pace=clamp(dryMul(),.62,1.75);
 silverWet213.push({x:X,y:Y,film,pool,age:0,quick:2.1*pace,slow:(5.2+1.6*mass)*pace});
 while(silverWet213.length>7||silverWet213.length>1&&silverWet213.reduce((n,p)=>n+p.film.width*p.film.height,0)>1_500_000){
  const p=silverWet213.shift();freeC(p.film);freeC(p.pool)
 }
 silverWetAt213=performance.now();dirty=true
}
function tickSilverWet213(dt,fd,now){
 if(!silverWet213.length)return;
 const d=dt*(fd?14:1);
 for(let i=silverWet213.length-1;i>=0;i--){
  const p=silverWet213[i];p.age+=d;
  if(p.age>=p.slow){freeC(p.film);freeC(p.pool);silverWet213.splice(i,1);dirty=true}
 }
 if(lightOn&&now-silverWetAt213>47){silverWetAt213=now;dirty=true}
}
function drawSilverWet213(x){
 if(!lightOn||!silverWet213.length)return;
 x.save();x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';
 for(const p of silverWet213){
  const f=silverWetAlpha213(p.age,p.quick),b=silverWetAlpha213(p.age,p.slow);
  if(f>.007){x.globalAlpha=f*.76;x.drawImage(p.film,p.x,p.y)}
  if(b>.007){x.globalAlpha=b*.72;x.drawImage(p.pool,p.x,p.y)}
 }
 x.restore()
}
function silverGlassBead213(d){
 return lightOn&&d.silverWet213&&!cur.wet&&(cur.id==='shop'||cur.id==='glass')
}
function silverBeadGlint213(x,cx,cy,r,live){
 // A short soft-cool arc plus one inset pin, not a white ring or an extra drop.
 x.globalCompositeOperation='source-over';x.globalAlpha=live?.75:.54;
 x.strokeStyle='#e7f2fa';x.lineWidth=Math.max(.56,Math.min(1.35,r*.23));x.lineCap='round';
 x.beginPath();x.arc(cx,cy,r*.68,-2.62,-1.48);x.stroke();
 x.globalAlpha=live?.81:.61;x.fillStyle='#f3f9ff';x.beginPath();
 x.ellipse(cx-r*.24,cy-r*.38,Math.max(.26,r*.18),Math.max(.3,r*.26),-.57,0,TAU);x.fill()
}
