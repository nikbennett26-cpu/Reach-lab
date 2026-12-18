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
