/* ---------- LIVE 3D LIQUID DRIP BEADS (plump moving teardrop meniscus + tilt specular glint) ---------- */
// Shared shape for the detailed and batched draw paths. Start wide and low,
// then stretch a narrower neck under the letter without creating a second head.
function dripGatherShape229(d,p){
 const v=Math.max(.1,d.vol||.1),q=clamp(Math.log2(1+v)/2.1),r=Math.min(Math.max(.7,(d.w||5)*.36),Math.max(.62,(d.r||1)*(.70+.43*q)));
 const t=sm(clamp(p)),pull=t*t;
 return {width:r*(.68+.32*t),depth:r*(.34+.66*t+1.14*q*pull),neck:r*(.65-.31*pull),r,t}
}
function dripGather229(d,now){
 const a=d.gather229;
 if(!a||fastDry||playOn||playTail||d.dead||d.vol<=0||d.lvis||d.fit180||d.rail182||now<a.start)return null;
 if(d._run&&now>d.t0+180)return null;
 if(!a.root){
  const G=gDir(),m=Math.hypot(G.x,G.y);if(m<.05)return null;
  const gx=G.x/m,gy=G.y/m,hit=(x,y)=>v126Own(x,y,d.sid,false);
  const pt=v126Find(d.ox??d.x,d.y0s??d.y,d.r||1,{x:gx,y:gy},hit);
  if(!pt)return null;
  let [x,y]=pt,len=0;
  while(len<6&&hit(x+gx,y+gy)){x+=gx;y+=gy;len++}
  if(len>=6)return null; // still inside a letter, not on its lower edge
  a.root={x,y,gx,gy}
 }
 const {x,y,gx,gy}=a.root;
 if(!v126Own(x,y,d.sid,false))return null;
 const shape=dripGatherShape229(d,(now-a.start)/Math.max(1,d.t0-a.start));
 if(!v126Visible(x+gx*shape.depth,y+gy*shape.depth))return null;
 return {x,y,gx,gy,...shape};
}
function traceDripGather229(path,b){
 const {x,y,gx,gy,width,depth,neck,r}=b,nx=-gy,ny=gx;
 const xy=(u,v)=>[x+nx*u+gx*v,y+ny*u+gy*v];
 const move=(u,v)=>path.moveTo(...xy(u,v));
 const bez=(a,b,c,d,e,f)=>path.bezierCurveTo(...xy(a,b),...xy(c,d),...xy(e,f));
 move(neck,-r*.55);
 bez(neck,-r*.13,width,depth*.32,width,depth*.58);
 bez(width,depth*.86,width*.48,depth,0,depth);
 bez(-width*.48,depth,-width,depth*.86,-width,depth*.58);
 bez(-width,depth*.32,-neck,-r*.13,-neck,-r*.55);
 path.closePath();
}
function drawLiveDrips(x){
 if(!drips.length)return;
 const P=dpr,now=performance.now(),tx=clamp((tilt&&tilt.x)||0,-1,1),ty=clamp((tilt&&tilt.y)||0,-1,1);
 let _nMov=0;for(const _d of drips)if(_d.lvis&&!_d.dead&&!_d.soft&&!_d.et&&!_d.wash&&_d.vol>0&&_d.lre)_nMov++;
 x.save();x.setTransform(P,0,0,P,0,0);
 if(_nMov>14||(down&&cur.id==="night"&&_nMov>3)){/* REACHLAB FAST RUN DRAW: with many runs falling, draw each run's body as one filled path grouped by colour (one fill per colour) and drop the per-run shadow/rim/glint. This is what keeps the frame rate up while a tag drips - the fancy per-bead shading returns once only a few runs are left. */
  const _G=new Map(),_silverGlints=[],_grp=(col,al,mul)=>{const k=col+'|'+(mul?1:0)+'|'+al.toFixed(2);let g=_G.get(k);if(!g){g={col,al,mul,pa:new Path2D()};_G.set(k,g)}return g.pa};
  for(const d of drips){
<<<<<<< Updated upstream
   const b=dripGather229(d,now);
   if(b){const col=nightBead145(d,d.col);if(typeof col==='string'&&col[0]==='#')traceDripGather229(_grp(col,d.ink?Math.min(1,d.ink.opacity+.04):1,false),b);continue}
   if(!d.gather229&&!d.dead&&(d.t0&&now<d.t0&&d.t0-now<260)&&!d.soft&&!d.wash&&!d.et&&d.tc){if(window.HSPhysicsV10&&!lmOwn(d.x|0,d.y|0,d.sid)&&!smAt(d.x|0,d.y|0))continue;const col=nightBead145(d,d.col);if(typeof col!=='string'||col[0]!=='#')continue;const p=clamp((now-d.tc)/Math.max(1,d.t0-d.tc)),r=Math.max(.8,(d.r||1)*(.45+.75*p)),[gx,gy]=runDir(d),cx=d.x+gx*r*.5*p,cy=d.y+gy*r*.5*p,pa=_grp(col,d.ink?Math.min(1,d.ink.opacity+.04):1,false);pa.moveTo(cx+r,cy);pa.ellipse(cx,cy,r,r*(1+.35*p),Math.atan2(gy,gx)-Math.PI/2,0,TAU);continue}
=======
   if(!d.dead&&((d.t0&&now<d.t0)||(d.v124Stage&&!d._run))&&!d.soft&&!d.wash&&!d.et&&d.tc){if(window.HSPhysicsV10&&!lmOwn(d.x|0,d.y|0,d.sid)&&!smAt(d.x|0,d.y|0))continue;const col=d.col;if(typeof col!=='string'||col[0]!=='#')continue;const p=clamp((now-d.tc)/Math.max(1,d.t0-d.tc)),r=Math.max(.8,(d.r||1)*(.45+.75*p)),[gx,gy]=runDir(d),cx=d.x+gx*r*.5*p,cy=d.y+gy*r*.5*p,pa=_grp(col,d.ink?Math.min(1,d.ink.opacity+.04):1,false);pa.moveTo(cx+r,cy);pa.ellipse(cx,cy,r,r*(1+.35*p),Math.atan2(gy,gx)-Math.PI/2,0,TAU);continue}
>>>>>>> Stashed changes
   if(!d.lvis||d.dead||d.soft||d.et||d.wash||d.vol<=0||!d.lre)continue;
   const col=nightBead145(d,d.lcol||d.col);if(typeof col!=='string'||col[0]!=='#')continue;
   const vr=clamp(d.vol/(d.v0||1)),hd=d.thick?1.22:1.12,rb=Math.min(Math.max(1.05,(d.r||1)*1.45)/* never a balloon: a real end bead is at most about one and a half times the run */,Math.max(1.05,d.lre*(.95+.28*(1-vr))*hd*(d.ink&&!DYEINK[d.ty]?1.05:1)/* paint runs end in a fat rounded bulb */));d.lrb=rb;
   const [gx,gy]=runDir(d),an=Math.atan2(gy,gx),bx=d.lx+gx*rb*.34,by=d.ly+gy*rb*.34,nx=-gy,ny=gx;
   const pa=_grp(col,d.ink?Math.min(1,d.ink.opacity+.04):1,!!(d.ink&&d.ink.comp==='multiply'));
   const tw=Math.max(.45,Math.min(rb*.92,d.lre)),bx0=d.lx-gx*rb*2.4,by0=d.ly-gy*rb*2.4;
   if(!cleanRun531(d)){pa.moveTo(bx0+nx*tw,by0+ny*tw);pa.quadraticCurveTo(d.lx-gx*rb*.9+nx*tw*1.02,d.ly-gy*rb*.9+ny*tw*1.02,bx+nx*rb*.96,by+ny*rb*.96);pa.lineTo(bx-nx*rb*.96,by-ny*rb*.96);pa.quadraticCurveTo(d.lx-gx*rb*.9-nx*tw*1.02,d.ly-gy*rb*.9-ny*tw*1.02,bx0-nx*tw,by0-ny*tw);pa.closePath()}
   pa.moveTo(bx+rb,by);pa.ellipse(bx,by,rb,rb*1.2,an-Math.PI/2,0,TAU);
   if(_silverGlints.length<9&&silverGlassBead213(d))_silverGlints.push([bx,by,rb]);
  }
  for(const g of _G.values()){x.globalCompositeOperation=g.mul?'multiply':'source-over';x.globalAlpha=g.al;x.fillStyle=g.col;x.fill(g.pa)}
  for(const [bx,by,rb] of _silverGlints)silverBeadGlint213(x,bx,by,rb,true);
  x.globalAlpha=1;x.globalCompositeOperation='source-over';x.restore();return}
 /* a run that hasn't let go yet: the bead swells on the letter's lower edge until it's heavy enough to fall */
<<<<<<< Updated upstream
 {const now=performance.now();for(const d of drips){
  const b=dripGather229(d,now);
  if(b){
   const col=nightBead145(d,d.col);if(typeof col!=='string'||col[0]!=='#')continue;
   x.globalCompositeOperation='source-over';x.globalAlpha=d.ink?Math.min(1,d.ink.opacity+.04):1;
   x.fillStyle=col;x.beginPath();traceDripGather229(x,b);x.fill();
   if(silverGlassBead213(d)&&b.t>.45)silverBeadGlint213(x,b.x+b.gx*b.depth*.54,b.y+b.gy*b.depth*.54,b.width,false);
   continue
  }
  if(d.gather229||d.dead||(!d.t0||now>=d.t0||d.t0-now>=260)||d.soft||d.wash||d.et||!d.tc)continue;if(window.HSPhysicsV10&&!lmOwn(d.x|0,d.y|0,d.sid)&&!smAt(d.x|0,d.y|0))continue;const col=nightBead145(d,d.col);if(typeof col!=='string'||col[0]!=='#')continue;
=======
 {const now=performance.now();for(const d of drips){if(d.dead||((!d.t0||now>=d.t0)&&!(d.v124Stage&&!d._run))||d.soft||d.wash||d.et||!d.tc)continue;if(window.HSPhysicsV10&&!lmOwn(d.x|0,d.y|0,d.sid)&&!smAt(d.x|0,d.y|0))continue;const col=d.col;if(typeof col!=='string'||col[0]!=='#')continue;
>>>>>>> Stashed changes
  const p=clamp((now-d.tc)/Math.max(1,d.t0-d.tc)),r=Math.max(.8,(d.r||1)*(.45+.75*p)),[gx,gy]=runDir(d),cx=d.x+gx*r*.5*p,cy=d.y+gy*r*.5*p;
  x.globalCompositeOperation='source-over';x.globalAlpha=d.ink?Math.min(1,d.ink.opacity+.04):1;x.fillStyle=col;x.beginPath();x.ellipse(cx,cy,r,r*(1+.35*p),Math.atan2(gy,gx)-Math.PI/2,0,TAU);x.fill();
  if(silverGlassBead213(d))silverBeadGlint213(x,cx,cy,r,false);
  else if(lum(hex(col))<.85){x.globalAlpha=.35*p;x.fillStyle='#ffffff';x.beginPath();x.arc(cx-r*.35,cy-r*.2,Math.max(.35,r*.28),0,TAU);x.fill()}}x.globalAlpha=1}
 for(let i=0;i<drips.length;i++){
  const d=drips[i];
  if(!d.lvis||d.dead||d.soft||d.et||d.wash||d.vol<=0||!d.lre)continue;
  const col=nightBead145(d,d.lcol||d.col);if(typeof col!=='string'||col[0]!=='#')continue;
  const vr=clamp(d.vol/(d.v0||1)),hd=d.thick?1.22:1.12;
  const rb=Math.min(!d.wet&&!d.soft&&!d.et&&!d.wash&&!d.led&&d.ink&&!d.ink.chrome?Math.max(.38,d.lre*1.12):Infinity,window.HSPhysicsV6?Math.max(.65,d.lre*1.22):Infinity,Math.max(1.05,(d.r||1)*1.45)/* never a balloon: a real end bead is at most about one and a half times the run */,Math.max(1.05,d.lre*(.95+.28*(1-vr))*hd*(d.ink&&!DYEINK[d.ty]?1.05:1)/* paint runs end in a fat rounded bulb */));d.lrb=rb;
  const [gx,gy]=runDir(d),an=Math.atan2(gy,gx);
  const bx=d.lx+gx*rb*.34,by=d.ly+gy*rb*.34;
  const nx=-gy,ny=gx,lv=lum(hex(col));
  /* 1. Soft contact shadow under the swollen liquid head */
  x.globalCompositeOperation='source-over';x.globalAlpha=.24;x.fillStyle='#080a0e';
  x.beginPath();x.ellipse(bx+1.1+tx*1.2,by+1.5+ty*1.2,rb*1.04,rb*1.32,an-Math.PI/2,0,TAU);x.fill();
  /* 2. Plump gravity-elongated liquid teardrop meniscus */
  const liveMul=d.ink&&d.ink.comp==='multiply';  x.globalCompositeOperation=liveMul?'multiply':'source-over';  x.globalAlpha=d.ink?Math.min(1,d.ink.opacity+.04):1;x.fillStyle=col;
  x.beginPath();
  {const tw=Math.max(.45,Math.min(rb*.92,d.lre)),bx0=d.lx-gx*rb*2.4,by0=d.ly-gy*rb*2.4;/* the neck is as wide as the run behind it and flares into the bead, like a real meniscus: no pointed tail */
  x.fillStyle=neckFade531(x,d,col,bx0,by0,bx,by);x.moveTo(bx0+nx*tw,by0+ny*tw);
  x.quadraticCurveTo(d.lx-gx*rb*.9+nx*tw*1.02,d.ly-gy*rb*.9+ny*tw*1.02,bx+nx*rb*.96,by+ny*rb*.96);
  x.lineTo(bx-nx*rb*.96,by-ny*rb*.96);
  x.quadraticCurveTo(d.lx-gx*rb*.9-nx*tw*1.02,d.ly-gy*rb*.9-ny*tw*1.02,bx0-nx*tw,by0-ny*tw);
  x.closePath();x.fill();x.fillStyle=col}
  x.beginPath();x.ellipse(bx,by,rb,rb*1.2,an-Math.PI/2,0,TAU);x.fill();
  /* 3. Cool lower-right rim shading so light/white beads read as glossy 3D drops */
  if(lv>.45){
   x.globalAlpha=.18+.14*lv;x.strokeStyle='#1f2636';x.lineWidth=Math.max(.65,rb*.26);
   x.beginPath();x.arc(bx,by,rb*.82,an-.4,an+1.15);x.stroke();
  }
  /* 4. Curved-bead Fresnel rim + tilt-driven overhead Blinn-Phong specular matching paintOverheadGlare() */
  if(silverGlassBead213(d))silverBeadGlint213(x,bx,by,rb,true);
  else if(lightOn){
   const nl145=cur.id==='night'&&lampMap145(),gxL=(nl145?nl145.x:W*.50)+W*tx*.82,gyL=(nl145?nl145.y:H*.36)+H*ty*.72,dxL=(bx-gxL)/Math.max(1,W*.275),dyL=(by-gyL)/Math.max(1,H*.198),d2L=dxL*dxL+dyL*dyL;
   const fallL=nl145?1-sm(sodiumRange175(nl145,bx,by)):d2L<2.6?Math.exp(-d2L*1.1):0;
   let lxL=-tx*1.35+.12,lyL=-ty*1.35-.42,lzL=1.0;const lML=Math.hypot(lxL,lyL,lzL)||1;lxL/=lML;lyL/=lML;lzL/=lML;
   const lAng=nl145?Math.atan2(gyL-by,gxL-bx):Math.atan2(lyL,lxL),fRim=clamp((.24+.76*fallL)*(d.thick?.85:.68)*clamp(1.1-lv*1.3,.25,1)/* bright neon paint: a full-strength white glint makes the bead glow far brighter than the ink */,0,.95);
   x.globalCompositeOperation='screen';
   /* Grazing Schlick Fresnel rim wrapping the light-facing curved edge of the teardrop meniscus */
   x.globalAlpha=fRim*.48*(window.HSPhysicsV18?wetShineK(d.ty)*(.7+.3*vr):1);x.strokeStyle=nl145&&fallL>.3?'#ffdf9c':'rgba(245,250,255,1)';x.lineWidth=Math.max(.55,rb*.22);x.lineCap='round';
   x.beginPath();x.arc(bx,by,rb*.86,lAng-.95,lAng+.95);x.stroke();
   /* Tight Blinn-Phong specular glint shifted along the curved dome toward the light vector */
   x.globalAlpha=fRim*(d.thick?.82:.62)*(window.HSPhysicsV18?wetShineK(d.ty)*(.7+.3*vr):1);x.fillStyle='#f8fbff';
   x.beginPath();x.ellipse(bx+lxL*rb*.42,by+lyL*rb*.48,Math.max(.4,rb*.22),Math.max(.6,rb*.40),an-Math.PI/2-.2,0,TAU);x.fill();
   x.globalCompositeOperation='source-over';
  }
 }
 x.restore();
}

