// A foam squeezer can drag the reflective film into fine parallel lanes.
// They follow the nib around bends, fade near pauses and stay in the stroke.
function chromeDragEnabled189(ink){
 return pen?.squeeze&&pen.tip==='round'&&!pen.metal&&!pen.dauber&&!pen.multi&&
   pen._chromeDrag189!==0&&(ink?.chrome||silverFinishActive());
}
function chromeDragWeight189(speed,supply){
 const pace=clamp((speed-.19)/1.28);
 return (.085+.915*pace)*(.68+.32*clamp((.98-supply)/.47))
}
function brightNibPaint191(ink){
 if(ink!==INK.oil&&ink!==INK.alcpaint&&ink!==INK.water)return false;
 if(/^std-(?:oil|paint)-(?:white|yellow)$/.test(pen.fill||''))return true;
 if(typeof color!=='string'||!/^#[a-f0-9]{6}$/i.test(color))return false;
 const [r,g,b]=hex(color);
 return Math.min(r,g,b)>170&&Math.max(r,g,b)-Math.min(r,g,b)<42 ||
  r>132&&g>106&&b<.68*Math.min(r,g);
}
function streakFoam191(){
 return pen?.squeeze&&pen.tip==='round'&&!pen.metal&&!pen.dauber&&!pen.multi;
}
function whiteNibPaint193(ink){
 if(!brightNibPaint191(ink))return false;
 if(/^std-(?:oil|paint)-white$/.test(pen.fill||''))return true;
 if(/^std-(?:oil|paint)-yellow$/.test(pen.fill||''))return false;
 if(typeof color!=='string'||!/^#[a-f0-9]{6}$/i.test(color))return false;
 const rgb=hex(color);
 return Math.min(...rgb)>170&&Math.max(...rgb)-Math.min(...rgb)<42
}
function streakKind191(ink,s){
 if(!streakFoam191()||!s||s.wet||pen._nibStreak191===0)return 0;
 const glass=s.id==='glass'||s.id==='shop'||s.glassZone||s.id==='tmap',
  glide=pen._glassGlide196!==0&&(s.id==='shop'||s.id==='glass'),
  hoard=s.id==='night',smooth=s.id==='passage'||(s.rough??1)<=.075&&(s.absorb??1)<=.12,
  dark=s.mean&&lum(s.mean)<.49,panels=pen._panelStreak193!==0&&!glass;
 if(ink?.chrome)return 1;
 if(silverFinishActive())return glide?8:panels&&hoard?4:panels&&smooth?5:1;
 if(!brightNibPaint191(ink))return 0;
 if(glass)return glide?9:3;
 if(panels&&whiteNibPaint193(ink)){
  if(hoard)return 7;
  if(smooth&&!dark)return 6;
 }
 return dark?2:0
}
function streakHash191(v){
 let n=Math.imul(v^0x9e3779b9,1597334677);
 n=Math.imul(n^(n>>>16),0x85ebca6b);return ((n^(n>>>13))>>>0)/4294967296
}
function streakChance191(kind,speed,supply){
 const glide=kind===8||kind===9,drag=clamp((speed-(glide?.112:.26))/(glide?.43:.76)),lean=clamp((.95-supply)/.53);
 if(drag<=.04)return 0;
 const base=[0,.46,.68,.76,.67,.57,.50,.80,.72,.79][kind]||0;
 return Math.min(.82,drag*(base+lean*.22))
}
// The phone's writing area encourages short hooks and flicks. Test
// actual drawable width, not screen DPI, and preserve the recorded mode.
function compactStreak195(){
 return pen._compactStreak195??(!ipad152&&W<=560&&H>W);
}
function compactStreakChance195(kind,mean,peak,feed,turn=0){
 const speed=.58*mean+.42*Math.min(peak,mean+.61);
 const glide=kind===8||kind===9;
 const quick=clamp((speed-(glide?.105:.125))/(glide?.32:.38)+turn*.28*clamp((peak-.14)/.10)),lean=clamp((.95-feed)/.58);
 if(quick<=.06)return 0;
 const base=[0,.59,.70,.75,.68,.65,.55,.77,.79,.81][kind]||0;
 return Math.min(.79,Math.sqrt(quick)*(base+lean*.16))
}
function streakPatches191(kind,pts,track,sqz,dist,r,key,compact=false){
 let speed=0,feed=0,peak=0;
 for(const p of pts){const v=Math.min(2.4,Math.max(0,track[p.k*2]??0));speed+=v;peak=Math.max(peak,v);feed+=clamp(sqz?.[p.k]??.9)}
 const avg=speed/pts.length,load=feed/pts.length;
 let turn=0;
 if(compact)for(let i=3;i<pts.length;i++){
  const a=pts[i-3],b=pts[i];
  turn=Math.max(turn,clamp(1-a.nx*b.nx-a.ny*b.ny));
 }
 const chance=compact?compactStreakChance195(kind,avg,peak,load,turn):
  streakChance191(kind,.27*peak+.73*avg,load);
 if(streakHash191(key)>chance)return [];
 const result=[],glide=kind===8||kind===9,metal=kind===1||kind===4||kind===5||kind===8;
 const count=!metal&&kind!==6&&dist>r*11&&streakHash191(key+509)<.38?2:1;
 for(let j=0;j<count;j++){
  const span=dist/count,base=span*j;
  let best=null,score=-1;
  for(const p of pts){
   if(p.d<base+span*.24||p.d>base+span*.77)continue;
   const q=chromeDragWeight189(track[p.k*2]??0,sqz?.[p.k]??.9)+.47*streakHash191(key+p.k*131+j*303);
   if(q>score){score=q;best=p}
  }
  if(best){
   const width=Math.min(span*(glide?(compact?.37:.32):compact?.32:.23),Math.max(r*(glide?2.1:kind===4?1.52:metal||kind===6?1.32:1.75),13));
   // Trim toward either end; never send fibres outside the written mark.
   result.push([best.d,Math.min(width,best.d,dist-best.d)])
  }
 }
 return result;
}
// Optical strength only: cadence, lane geometry and nib dynamics stay unchanged.
function streakContrast198(alpha,enabled){return Math.min(1,alpha*(enabled?1.10:1))}
function streakAccent199(ink){
 if(pen._streakAccent199===0)return 0;
 if(silverFinishActive())return 1;
 return brightNibPaint191(ink)&&!whiteNibPaint193(ink)?2:0;
}
function streakShade199(pigment,glide,accent){
 if(!glide)return '#778491';
 if(accent===1)return mixHex(pigment,'#293847',.79);
 if(accent===2)return mixHex(pigment,'#58390e',.74);
 return mixHex(pigment,'#3e4857',.64);
}
function chromeDragFilm189(){
 const st=stroke;
 if(demo||!st||!st.drag189||st.s.wet)return;
 const P=st.pts||[],D=dpr,r=R(),n=P.length>>1,track=st.drag189;
 const compact=!!st.dragKind191&&compactStreak195();
 if(n<(compact?5:9)||r<2.4||pen.life<=0)return;
 const b=sBox(),X=b[0],Y=b[1],w=Math.min(b[2],stk.c.width-X),h=Math.min(b[3],stk.c.height-Y);
 if(w<3||h<3||w*h>1900000)return;
 const step=Math.max(1,Math.ceil(n/460)),pts=[];let dist=0,prev;
 for(let k=0;k<n;k+=step){
  const a=Math.max(0,k-2)*2,z=Math.min(n-1,k+2)*2;
  const x=P[k*2],y=P[k*2+1],dx=P[z]-P[a],dy=P[z+1]-P[a+1],m=Math.hypot(dx,dy);
  if(m<.7)continue;
  if(prev)dist+=Math.hypot(x-prev.x,y-prev.y);
  prev={x,y,nx:-dy/m,ny:dx/m,d:dist,k};pts.push(prev)
 }
 if(dist<(compact?Math.max(16,r*1.65):Math.max(23,r*3))||pts.length<5)return;
 const kind=st.dragKind191||0,seed191=((P[0]*32768/Math.max(1,W))|0)^
  Math.imul((P[1]*32768/Math.max(1,H))|0,197)^Math.imul((P[P.length-2]*8192/Math.max(1,W))|0,101);
 const patches=kind?streakPatches191(kind,pts,track,st.sqz,dist,r,seed191,compact):null;
 if(patches&&!patches.length)return;
 for(const p of pts){
  p.cluster=patches?0:1;
  if(patches)for(const [centre,span] of patches){
   const envelope=clamp(1-Math.abs(p.d-centre)/span)**.70;
   if(envelope>p.cluster)p.cluster=envelope
  }
 }
 const glide=kind===8||kind===9, hoard=pen._glassGlide196!==0&&(kind===4||kind===7);
 const metal=kind===1||kind===4||kind===5||kind===8,pale=kind===6,accent=kind?streakAccent199(st.ink):0;
 const lanes=kind?(metal||pale?[-.51,.08,.48]:[-.62,-.30,.13,.49]):r<10?[-.61,-.32,.09,.44,.66]:[-.69,-.51,-.25,.06,.27,.43,.65];
 const film=document.createElement('canvas');film.width=w;film.height=h;
 const g=film.getContext('2d');g.setTransform(D,0,0,D,-X,-Y);
 g.lineCap='round';g.lineJoin='round';g.strokeStyle='#000';
 const seed=(st.sid||1)%31*.43,silver=!st.ink.chrome;
 for(let l=0;l<lanes.length;l++){
  const phase=seed+l*2.39,width=r*(l%3===1?.103:l%3===2?.061:.035);
  g.lineWidth=Math.max(glide||hoard?(compact?1.12:.80):compact?1.04:.53,Math.min(accent?2.6:2.3,width*(compact?1.16:1)*(accent?1.22:1)));
  let q=null;
  for(const p of pts){
   const end=clamp(Math.min(p.d,dist-p.d)/(compact?Math.max(3,r*.4):Math.max(6,r*.72))),
    speed=track[p.k*2]??.4,rr=track[p.k*2+1]??r,
    wave=Math.sin(p.d/(24+r*.49)+phase),patch=.14+.86*clamp(.44+.68*wave+.19*Math.sin(p.d/12+phase*1.3)),
    strength=p.cluster*(l%3===1?.81:l%3===2?.64:.53)*(glide?.71+.63*patch:hoard?1.14*(compact?.62+.64*patch:patch):compact?.62+.64*patch:patch)*end*
      chromeDragWeight189(glide?Math.max(.39,speed*1.54):compact?Math.max(.26,speed*1.35):speed,st.sqz?.[p.k]??.75),
    lat=rr*(lanes[l]+.042*Math.sin(p.d/21+phase)+.022*Math.sin(p.d/9+phase*1.8)),
    x=p.x+p.nx*lat,y=p.y+p.ny*lat;
   if(q&&strength>.018){
    g.globalAlpha=Math.min(accent?.96:.85,strength*(accent?1.30:1));
    g.beginPath();g.moveTo(q.x,q.y);g.lineTo(x,y);g.stroke()
   }
   q={x,y}
  }
 }
 // Subtract a little film rather than painting lines over it. The same
 // stroke alpha feeds the chrome finish, so streaks survive after curing.
 const sx=stk.x;sx.save();sx.setTransform(1,0,0,1,0,0);
 if(pale||glide){
  // On a light smooth panel, a bit of shaded pigment reads as a faint
  // nib lane; carving the white under it would simply disappear.
  g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-in';g.globalAlpha=1;
  const pigment=typeof color==='string'&&/^#[0-9a-f]{6}$/i.test(color)?color:'#c2c8cc';
  g.fillStyle=streakShade199(pigment,glide,accent);
  g.fillRect(0,0,w,h);
  // Shade the film on glass instead of exposing the scene behind it.
  sx.globalCompositeOperation='source-atop';sx.globalAlpha=glide?.73:compact?.32:.26;
 }else{
  sx.globalCompositeOperation='destination-out';
  sx.globalAlpha=kind?(kind===1?(silver&&silverDense192(st.s,st.ink)?.47:.62):
    kind===4?(hoard?.81:.69):kind===5?.61:kind===2?.73:hoard?.87:.77):silver?.73:.78;
 }
 sx.globalAlpha=Math.min(1,streakContrast198(sx.globalAlpha,pen._strongStreak198!==0)*(accent?1.12:1));
 sx.drawImage(film,X,Y);sx.restore();freeC(film);
}
