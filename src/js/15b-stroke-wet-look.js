// Safari (every iPad) ignores ctx.filter, so a soft edge asked for that way came out as raw blocks. softDraw615 blurs either way: with the
// filter where there is one, otherwise by shrinking the picture in halves and letting it grow back smoothly.
const BLUR615=typeof CanvasRenderingContext2D!=='undefined'&&'filter' in CanvasRenderingContext2D.prototype;
function softDraw615(x,src,px,...at){
 if(!at.length)at=[0,0];
 if(BLUR615||px<.7){if(BLUR615)x.filter=`blur(${px.toFixed(2)}px)`;x.drawImage(src,...at);if(BLUR615)x.filter='none';return}
 const cut=at.length===8,[sx,sy,w,h]=cut?at:[0,0,src.width,src.height],[dx,dy,dw,dh]=cut?at.slice(4):[at[0],at[1],w,h];
 let a=src,ax=sx,ay=sy,aw=w,ah=h;const n=Math.max(1,Math.round(Math.log2(px*1.7)));
 for(let i=0;i<n;i++){const c=document.createElement('canvas'),q=c.getContext('2d');c.width=Math.max(1,Math.ceil(aw/2));c.height=Math.max(1,Math.ceil(ah/2));q.imageSmoothingEnabled=true;q.drawImage(a,ax,ay,aw,ah,0,0,aw/2,ah/2);if(a!==src)freeC(a);a=c;ax=ay=0;aw/=2;ah/=2}
 // back up in two goes: one big stretch would show the small picture's pixels as diamonds
 if(n>1){const c=document.createElement('canvas'),q=c.getContext('2d');c.width=Math.ceil(aw*2);c.height=Math.ceil(ah*2);q.imageSmoothingEnabled=true;q.drawImage(a,0,0,aw,ah,0,0,aw*2,ah*2);freeC(a);a=c;aw*=2;ah*=2}
 x.imageSmoothingEnabled=true;x.drawImage(a,0,0,aw,ah,dx,dy,dw,dh);freeC(a)
}
/* how wet the ink already on the wall is, as a soft mask over a box (device px): from the wet grid, only where there is ink */
function wetMaskC(X,Y,w,h,k){const P=dpr,m=document.createElement('canvas');m.width=w;m.height=h;const mx=m.getContext('2d');let any=false;
 const gx0=Math.max(0,Math.floor(X/P/C)),gy0=Math.max(0,Math.floor(Y/P/C)),gx1=Math.min(GW-1,Math.ceil((X+w)/P/C)),gy1=Math.min(GH_-1,Math.ceil((Y+h)/P/C));
 for(let gy=gy0;gy<=gy1;gy++)for(let gx=gx0;gx<=gx1;gx++){const i=gy*GW+gx,wv=wg[i]||0;if(!inkG[i]||wv<.03)continue;any=true;mx.fillStyle=`rgba(0,0,0,${(k*clamp(wv/.16)).toFixed(3)})`;mx.fillRect(gx*C*P-X,gy*C*P-Y,C*P+1,C*P+1)}
 if(!any){freeC(m);return null}const o=document.createElement('canvas');o.width=w;o.height=h;const ox=o.getContext('2d');softDraw615(ox,m,C*P*(BLUR615?.6:1));freeC(m);return o}
function wetSoak(){if(demo||!stroke||!DYEINK[pen.ink]||carrier()==='alcohol')return null;/* alcohol dye stacks even wet: the crossing shows both dyes */const b=sBox(),X=b[0],Y=b[1],w=Math.min(b[2],stk.c.width-X),h=Math.min(b[3],stk.c.height-Y);if(w<4||h<4)return null;
 const m=wetMaskC(X,Y,w,h,.62);if(!m)return null;
 const o=document.createElement('canvas');o.width=w;o.height=h;const ox=o.getContext('2d');ox.drawImage(stk.c,X,Y,w,h,0,0,w,h);ox.globalCompositeOperation='destination-out';ox.drawImage(m,0,0);freeC(m);
 return {c:o,x:X,y:Y}}
/* WET-ON-WET MERGE: where a fresh stroke crosses a line that is still wet, the two don't stack like dried layers. The nib picks up
   the wet ink underneath and drags it a little way along the new stroke, so the crossing becomes a mix of both colours with
   streaks of the old colour pulled through it. Paint drags in visible streaks; dye just blends into the other dye. The colour
   underneath is read from the ink grid before this stroke is recorded, and the wetness from the wet grid. */
function wetMerge(s){if(demo||!stroke)return;const ink=INK[pen.ink];if(!ink||ink.etch||ink.chrome||ink.solid||pen.multi||s.absorb>.55)return;
 const P0=stroke.pts||[],r=R(),newC=curCol();if(P0.length<6||typeof newC!=='string'||newC[0]!=='#')return;
 const hits=[];let lastI=-1;
 /* a translucent dye crossing a DRY line of a different colour still deserves a true Kubelka-Munk mix, the
    same as a wet crossing gets — right now the base stroke only lays a flat canvas 'multiply' over it, which
    reads duller/muddier on complementary hues than real ink does. Quieter than the wet case: no drag streaks
    or re-dissolve fringe (nothing is actually wet to disturb), just a softer true-mixed patch at the crossing. */
 const dyeCross=!!DYEINK[pen.ink];
 for(let k=2;k<P0.length-2;k+=2){const x=P0[k],y=P0[k+1],gx=Math.floor(x/C),gy=Math.floor(y/C);if(gx<0||gy<0||gx>=GW||gy>=GH_)continue;const i=gy*GW+gx;if(i===lastI)continue;lastI=i;
  /* the wet grid dries fast once the pen is up, so anything still above a few % is visibly wet */const wet=clamp((wg[i]||0)/.16),dry=wet<.2&&dyeCross,w=dry?.42:wet,oc=colG[i];if(w<.2||!inkG[i]||typeof oc!=='string'||oc[0]!=='#'||oc===newC)continue;/* the same colour crossing itself (a loop over its own wet line, the ink only a shade different from lowCol or gloss tinting) is not a mix - it was smearing dark streaks across tight loops */{const A=hex(oc),B=hex(newC);if(Math.abs(A[0]-B[0])+Math.abs(A[1]-B[1])+Math.abs(A[2]-B[2])<90)continue}
  const dx=P0[k+2]-P0[k-2],dy=P0[k+3]-P0[k-1],dl=Math.hypot(dx,dy)||1;hits.push({x,y,oc,w,dry,ux:dx/dl,uy:dy/dl})}
 if(!hits.length)return;
 const P=dpr,b=sBox(),X=b[0],Y=b[1],W=Math.min(b[2],stk.c.width-X),H=Math.min(b[3],stk.c.height-Y);if(W<4||H<4)return;
 const snap=document.createElement('canvas');snap.width=W;snap.height=H;snap.getContext('2d').drawImage(stk.c,X,Y,W,H,0,0,W,H);const snapRaw=document.createElement('canvas');snapRaw.width=W;snapRaw.height=H;snapRaw.getContext('2d').drawImage(snap,0,0);
 const car=carrier(),paint=!DYEINK[pen.ink],oily=car==='oil',drag=paint||oily,alc=car==='alcohol'&&!paint&&!dyeCross,st=stroke,mulHex=(a,b)=>{const A=hex(a),B=hex(b);return '#'+A.map((v,i)=>('0'+Math.round(v*B[i]/255).toString(16)).slice(-2)).join('')};
 /* alcohol re-dissolving wet dye pushes it aside: a slightly lighter, frilly fringe round the crossing, on the old line */
 let idS=null;if(alc){idS=document.createElement('canvas');idS.width=W;idS.height=H;idS.getContext('2d').drawImage(idm.c,X,Y,W,H,0,0,W,H)}
 const wall=(s.mean?'#'+s.mean.map(v=>Math.round(v).toString(16).padStart(2,'0')).join(''):'#ffffff');
 liftJob(()=>{const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.setTransform(P,0,0,P,-X,-Y);x.lineCap='round';
  for(const h of hits){const mix=dyeCross?mulHex(h.oc,newC):kmMix([{c:h.oc,ts:1},{c:newC,ts:1}]),len=r*(drag?(oily?2.2+3*h.w:1.6+2.4*h.w):.9+.8*h.w);
   /* the blended body of the crossing */
   x.globalAlpha=(h.dry?.4:(drag?.5:(dyeCross?.5:.22)))*h.w;x.fillStyle=mix;x.beginPath();x.arc(h.x,h.y,r*.95,0,TAU);x.fill();
   if(h.dry)continue;/* nothing's actually wet to drag into streaks or lift a fringe off — just the quiet true-mixed patch above */
   /* streaks of the wet ink underneath, dragged along the direction the nib was travelling */
   const n=drag?(oily?4:3)+Math.round(Math.random()*3):2;
   for(let j=0;j<n;j++){const off=(Math.random()-.5)*r*1.5,px=-h.uy*off,py=h.ux*off,l=len*(.45+Math.random()*.7);
    x.globalAlpha=(drag?.55:.22)*h.w*(.5+Math.random()*.5);x.strokeStyle=dyeCross?mix:(Math.random()<.55?h.oc:mix);x.lineWidth=Math.max(.6,r*(drag?.12+Math.random()*.22:.3));
    x.beginPath();x.moveTo(h.x+px-h.ux*r*.4,h.y+py-h.uy*r*.4);x.lineTo(h.x+px+h.ux*l,h.y+py+h.uy*l);x.stroke()}}
  x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;
  /* soften, then keep it inside the new stroke */
  const o=document.createElement('canvas');o.width=W;o.height=H;const ox=o.getContext('2d');softDraw615(ox,c,(drag?.5:1.1)*P);ox.globalCompositeOperation='destination-in';ox.drawImage(snap,0,0);
  freeC(c);freeC(snap);bleedL.push({sid:st,c:o,x:X,y:Y,t0:performance.now(),dur:drag?260:700,a:1});
  if(idS){/* the lifted fringe: a ring just outside the new stroke, only on the old wet line */const f=document.createElement('canvas');f.width=W;f.height=H;const fx=f.getContext('2d');fx.setTransform(P,0,0,P,-X,-Y);fx.strokeStyle=wall;for(const h of hits){if(h.dry)continue;fx.globalAlpha=.3*h.w;fx.lineWidth=r*.45;fx.beginPath();for(let a=0;a<=TAU+.01;a+=TAU/14){const rr=r*(1.18+Math.random()*.18),px=h.x+Math.cos(a)*rr,py=h.y+Math.sin(a)*rr;a?fx.lineTo(px,py):fx.moveTo(px,py)}fx.stroke()}fx.setTransform(1,0,0,1,0,0);fx.globalAlpha=1;fx.globalCompositeOperation='destination-in';softDraw615(fx,idS,.8*P);fx.globalCompositeOperation='destination-out';fx.drawImage(snapRaw,0,0);freeC(idS);freeC(snapRaw);bleedL.push({sid:st,c:f,x:X,y:Y,t0:performance.now(),dur:500,a:1})}else freeC(snapRaw)});
}
function rimEdge(ink,s){/* an etch tag is one even frost — and opaque paint merges seamlessly with no overlap rim */if(INK[pen.ink]&&INK[pen.ink].etch&&ETCHABLE[s.id])return;if(ink.chrome||isOpaqueInk(ink))return;if(DYEINK[pen.ink]&&stroke&&stroke.sagF)return;if(pen.ink==='solid'||pen.multi)return;if(s.absorb>.3)return;const d=Math.max(1,Math.round(1.4*dpr));
 for(const o of [rimA,rimB]){o.x.save();o.x.setTransform(1,0,0,1,0,0);sClip(o.x);o.x.globalCompositeOperation='copy';o.x.drawImage(stk.c,0,0);o.x.restore()}
 const e=rimB.x;e.save();e.setTransform(1,0,0,1,0,0);sClip(e);e.globalCompositeOperation='destination-in';for(const [dx,dy] of [[d,0],[-d,0],[0,d],[0,-d]])e.drawImage(stk.c,dx,dy);e.restore();
 const r=rimA.x;r.save();r.setTransform(1,0,0,1,0,0);sClip(r);r.globalCompositeOperation='destination-out';r.drawImage(idm.c,0,0);if(stroke&&stroke.sagF&&stroke.sagF.c){const sf=stroke.sagF;r.drawImage(sf.c,sf.x,sf.y);r.drawImage(sf.c,sf.x,sf.y-Math.max(3,3.5*dpr));r.drawImage(sf.c,sf.x,sf.y-Math.max(5,6*dpr))}r.restore();
 const bx=baked.x;bx.save();bx.setTransform(1,0,0,1,0,0);sClip(bx);
 const lf=.25+.75*clamp(pen.life/.3);if(ink.comp==='multiply'){bx.globalCompositeOperation='multiply';bx.globalAlpha=.5*lf}else{bx.globalAlpha=(ink===INK.water||metalPaint()?.45:.25)*lf}
 bx.drawImage(rimA.c,0,0);bx.restore()}
/* LIGHT DYE ON A DARK WALL: a multiply dye can only darken, so a yellow or pink on black came out muddy brown. Real dye
   carries enough pigment to show its colour on a dark wall, muted and see-through, so a light dye gets a thin layer of
   its own colour on top. Stronger for lighter colours and darker walls. */
function dyeOverlapDark(x,ink,s,bm){try{if(alcoholGlassActive192(s,ink,curCol()))return;if((pen&&pen.dryCol)||!bm||!bm.cl||!isDyeInk(ink)||!s||!s.mean)return;const wl=lum(s.mean);if(wl>=.4)return;const c=curCol();if(typeof c!=='string'||c[0]!=='#')return;const rgb=hex(c),dk='#'+rgb.map(v=>('0'+Math.round(v*.8).toString(16)).slice(-2)).join('')/* a double pass of dye on a dark wall reads only a little deeper than one pass, never near black */;const t=document.createElement('canvas');t.width=bm.W;t.height=bm.H;const tx=t.getContext('2d');tx.fillStyle=dk;tx.fillRect(0,0,bm.W,bm.H);tx.globalCompositeOperation='destination-in';tx.drawImage(bm.cl,0,0);x.save();x.globalAlpha=.3*mixF()*clamp((.4-wl)/.25);x.drawImage(t,bm.X,bm.Y);x.restore()}catch(_){}}
function isDyeInk(k){return k===INK.alcohol||k===INK.stain||k===INK.bleed||k===INK.flow}
function dyeLift(x,ink,s){try{if(alcoholGlassLift192(x,ink,s))return;if(!ink||!(ink.comp==='multiply'||isDyeInk(ink))||!s||!s.mean)return;const wl=lum(s.mean);if(wl>=.4)return;const c=curCol();if(typeof c!=='string'||c[0]!=='#')return;const L=lum(hex(c));x.save();x.globalCompositeOperation='source-over';x.globalAlpha=.75*inkTr().lift/* lift: one ink system */*Math.max(.5,clamp((L-.3)/.4))*clamp((.4-wl)/.25)*mixF();x.drawImage(stk.c,0,0);x.restore()}catch(_){}}
/* WET INTO WET, TWO COLOURS: a line drawn through a still-wet line of another colour doesn't just sit on top. The nib churns the two
   together where they meet: marbled streaks of the old colour and of the mix are dragged along inside the new line, strongest
   where the old one was wettest, fading out a few nib widths past the crossing. Kept inside the new line's shape. */
function wetBlendModern208(){return !playOn||pen._wetBlend208===1}
function wetBlendAllowed208(s,ink,col){return !demo&&!!stroke&&!!wg&&!!colG&&!!ink&&!ink.etch&&!ink.chrome&&!ink.solid&&!ink.future&&!pen.multi&&(!pen.metal||pen.id==='eptroller3')&&s.absorb<=.55&&/^#[0-9a-f]{6}$/i.test(col)}
function wetBlendSites208(p,r,nc){
 const hits=[],b=hex(nc),d=Math.max(3,Math.min(21,r*1.12));let px=-1e8,py=-1e8;
 for(let k=0;k+1<p.length&&hits.length<48;k+=2){
  const x=p[k],y=p[k+1];if(x<0||y<0||x>=W||y>=H||(x-px)**2+(y-py)**2<d*d)continue;
  const a=Math.max(0,k-2),z=Math.min(p.length-2,k+4),dx=p[z]-p[a],dy=p[z+1]-p[a+1],L=Math.hypot(dx,dy);if(L<.3)continue;
  const ux=dx/L,uy=dy/L,f=Math.min(8,r*.43);
  for(const o of [0,-f,f]){const cx=x-uy*o,cy=y+ux*o,old=v126InkAt(cx,cy);if(old<=0||old>=stroke.sid)continue;
   const i=inkCell(cx,cy),w=wg[i]||0,oc=strokeTints151.get(old)||colG[i];
   if(w<.22||!/^#[0-9a-f]{6}$/i.test(oc)||hex(oc).reduce((v,c,j)=>v+Math.abs(c-b[j]),0)<60)continue;
   hits.push([cx/W,cy/H,ux,uy,clamp(w),oc]);px=x;py=y;break;}
 }return hits;
}
function primeWetBlend208(s,ink){
 // Capture the lower pass before markLetters publishes the new stroke's id.
 if(playOn||!wetBlendModern208()||!wetBlendAllowed208(s,ink,curCol()))return;
 stroke.wetBlendSites208=wetBlendSites208(stroke.pts||[],Math.max(.8,R()),curCol());
}
function wetBlend208(s,ink){
 const nc=curCol();if(!wetBlendAllowed208(s,ink,nc))return;
 const r=Math.max(.8,R()),BL=clamp(inkTr().blend*1.25)*(1-clamp(s.absorb||0)*.65);if(BL<.05)return;
 const hits=playOn?(pen._wetBlendSites208||[]):(stroke.wetBlendSites208||[]);if(!hits.length)return;
 if(recCur&&!playOn)recCur.wetBlendSites208=hits;
 const D=dpr,reach=2.45*r+2;let l=Infinity,t=Infinity,hx=-Infinity,hy=-Infinity;
 for(const q of hits){l=Math.min(l,q[0]*W);t=Math.min(t,q[1]*H);hx=Math.max(hx,q[0]*W);hy=Math.max(hy,q[1]*H)}
 const X=Math.max(0,Math.floor((l-reach)*D)),Y=Math.max(0,Math.floor((t-reach)*D)),w=Math.min(stk.c.width,Math.ceil((hx+reach)*D))-X,h=Math.min(stk.c.height,Math.ceil((hy+reach)*D))-Y;
 if(w<2||h<2||w*h>2200000)return;
 const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.setTransform(D,0,0,D,-X,-Y);const colors=new Map();
 for(let i=0;i<hits.length;i++){
  const [u,v,ux,uy,wet,old]=hits[i],q=clamp((wet-.21)/.65)*BL;if(q<.02)continue;
  let pair=colors.get(old);if(!pair){const mix=a=>typeof kmMix==='function'?kmMix([{c:old,ts:a},{c:nc,ts:1-a}]):mixHex(old,nc,1-a);pair=[mix(.41),mix(.25)];colors.set(old,pair)}
  const hash=j=>{let n=Math.imul(((i+1)*91771+(j+1)*13339)|0,0x45d9f3b);n=Math.imul(n^(n>>>16),0x45d9f3b);return ((n^(n>>>16))>>>0)/4294967296};
  const sign=hash(0)>.5?1:-1,angle=Math.atan2(uy,ux);
  for(let j=0;j<3;j++){
   const dir=j===1?-sign:sign,ahead=r*(j===0?.04+.18*hash(1):j===1?.42+.37*hash(2):.93+.31*hash(3)),side=r*dir*(j===0?.07+.14*hash(4):.18+.38*hash(j+4)),
    a=angle+dir*(.25+.69*hash(j+7)),ax=r*(j===0?.51+.24*hash(11):.30+.31*hash(j+11)),ay=r*(j===0?.35+.15*hash(14):.20+.16*hash(j+14)),strength=q*(j===0?.67:j===1?.38:.17),col=pair[j===0?0:1];
   g.save();g.translate(u*W+ux*ahead-uy*side,v*H+uy*ahead+ux*side);g.rotate(a);g.scale(ax,ay);
   const f=g.createRadialGradient(0,0,0,0,0,1);f.addColorStop(0,rgbaOf(col,strength));f.addColorStop(.40,rgbaOf(col,strength*.65));f.addColorStop(.76,rgbaOf(col,strength*.20));f.addColorStop(1,rgbaOf(col,0));
   g.fillStyle=f;g.fillRect(-1,-1,2,2);g.restore();
  }
 }
 g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='destination-in';g.drawImage(stk.c,X,Y,w,h,0,0,w,h);
 const b=baked.x;b.save();b.setTransform(1,0,0,1,0,0);b.drawImage(c,X,Y);b.restore();freeC(c);
}
function wetBlend(s,ink){if(wetBlendModern208())return wetBlend208(s,ink);if(demo||!stroke||!wg||!colG||!ink||ink.etch||ink.chrome||ink.solid||ink.future||pen.multi||pen.metal||s.absorb>.55)return;const nc=curCol();if(typeof nc!=='string'||nc[0]!=='#')return;
 const P=stroke.pts||[];if(P.length<4)return;const hits=[];let lastX=-1e6,lastY=-1e6;const radius=R(),spacing=Math.max(C,radius*.85); /* V114: sample physical distance, not event count. */
 for(let k=0;k<P.length;k+=2){const x=P[k],y=P[k+1],i=Math.floor(y/C)*GW+Math.floor(x/C),w=wg[i]||0;if(x<0||y<0||x>=W||y>=H||w<.22)continue;const oc=colG[i];if(typeof oc!=='string'||oc[0]!=='#'||oc===nc)continue;const a=hex(oc),b=hex(nc);if(Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])+Math.abs(a[2]-b[2])<60)continue;if(Math.hypot(x-lastX,y-lastY)<spacing)continue;lastX=x;lastY=y;const k2=Math.min(P.length-2,k+6),k0=k2===k?Math.max(0,k-2):k,dx=P[k2]-P[k0],dy=P[k2+1]-P[k0+1],L=Math.hypot(dx,dy)||1;hits.push({x,y,ux:dx/L,uy:dy/L,w,oc});if(hits.length>=96)break}
 if(!hits.length)return;const D=dpr,X=Math.max(0,Math.floor(stroke.x0*D)-8),Y=Math.max(0,Math.floor(stroke.y0*D)-8),W2=Math.min(stk.c.width-X,Math.ceil((stroke.x1-stroke.x0)*D)+16),H2=Math.min(stk.c.height-Y,Math.ceil((stroke.y1-stroke.y0)*D)+16);if(W2<4||H2<4)return;
 const c=document.createElement('canvas');c.width=W2;c.height=H2;const x=c.getContext('2d');x.setTransform(D,0,0,D,-X,-Y);x.lineCap='round';const r=R();
 const BL=clamp(inkTr().blend*1.25)*(1-clamp(s.absorb||0)*.65)*(stroke.wetOrder194&&stroke.cover187?.length ? .50 : 1);if(BL<.05){freeC(c);return}const mixes=new Map();for(const h of hits){const wk=clamp((h.w-.22)/.65)*BL;if(wk<.025)continue;let mix=mixes.get(h.oc);if(!mix){mix=typeof kmMix==='function'?kmMix([{c:h.oc,ts:.35},{c:nc,ts:.65}]):mixHex(h.oc,nc,.65);mixes.set(h.oc,mix)}const n=1+Math.round(wk*4);
  for(let j=0;j<n;j++){const off=(Math.random()-.5)*r*1.5,L=r*(.85+3.5*wk)*(.65+Math.random()*.7),sx=h.x-h.uy*off-h.ux*r*.6,sy=h.y+h.ux*off-h.uy*r*.6,wob=(Math.random()-.5)*r*.8;x.globalAlpha=(.12+.53*wk)*(.65+.35*Math.random());x.strokeStyle=Math.random()<.78?mix:h.oc;x.lineWidth=r*(.15+.35*Math.random());x.beginPath();x.moveTo(sx,sy);x.quadraticCurveTo(sx+h.ux*L*.5-h.uy*wob,sy+h.uy*L*.5+h.ux*wob,sx+h.ux*L,sy+h.uy*L);x.stroke()}
  const g=x.createRadialGradient(h.x,h.y,0,h.x,h.y,r*1.6);g.addColorStop(0,rgbaOf(mix,.42*wk));g.addColorStop(1,rgbaOf(mix,0));x.globalAlpha=1;x.fillStyle=g;x.beginPath();x.arc(h.x,h.y,r*1.6,0,TAU);x.fill()}
 x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='destination-in';x.drawImage(stk.c,X,Y,W2,H2,0,0,W2,H2);
 const b=baked.x;b.save();b.setTransform(1,0,0,1,0,0);b.drawImage(c,X,Y);b.restore();freeC(c)}
/* COLOUR SEPARATION at the letter's edge: the quickest dye in the mix travels out ahead of the rest as the ink soaks and spreads,
   leaving a thin fringe of that colour just outside the line (wider on a wall that drinks ink, narrow on a sealed one) */
<<<<<<< Updated upstream
function sepFringe(s,ink){if(demo||!stroke||!ink||ink.etch||ink.chrome||ink.solid||pen.multi)return;if(strongPal601(pen,color)&&!s.wet&&(s.absorb||0)<.35)return;/* a strong dye keeps a crisp edge on a smooth wall */let t=inkTr();if(!t||!t.sepC||t.sep<.04){if(!DYEINK[pen.ink]||pen.dryCol)return;const col=curCol();if(typeof col!=='string'||!/^#[0-9a-f]{6}$/i.test(col))return;const rgb=hex(col);if(Math.max(...rgb)-Math.min(...rgb)<32)return;const sepC='#'+v123DyeSeparation(rgb).map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');/* it wicks out into a porous wall; plastic, glass and gloss paint give it nothing to soak into, so the edge stays crisp */t={sepC,sep:.045*clamp(.12+6*(s.absorb||0))+.07*clamp(s.absorb||0),natural:1}}
=======
function sepFringe(s,ink){if(demo||!stroke||!ink||ink.etch||ink.chrome||ink.solid||pen.multi)return;let t=inkTr();if(!t||!t.sepC||t.sep<.04){if(!DYEINK[pen.ink]||pen.dryCol)return;const col=curCol();if(typeof col!=='string'||!/^#[0-9a-f]{6}$/i.test(col))return;const rgb=hex(col);if(Math.max(...rgb)-Math.min(...rgb)<32)return;const sepC='#'+v123DyeSeparation(rgb).map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');t={sepC,sep:.045+.07*clamp(s.absorb||0),natural:1}}
>>>>>>> Stashed changes
 const D=dpr,X=Math.max(0,Math.floor(stroke.x0*D)-16),Y=Math.max(0,Math.floor(stroke.y0*D)-16),W2=Math.min(stk.c.width-X,Math.ceil((stroke.x1-stroke.x0)*D)+32),H2=Math.min(stk.c.height-Y,Math.ceil((stroke.y1-stroke.y0)*D)+32);if(W2<4||H2<4)return;
 const ab=clamp(s.absorb||0),bl=(t.natural?.65+1.8*ab+(s.wet?1:0):1.8+3.2*ab+(s.wet?2:0))*D,c=document.createElement('canvas');c.width=W2;c.height=H2;const x=c.getContext('2d');try{x.filter=`blur(${bl}px)`}catch(_){}x.drawImage(stk.c,X,Y,W2,H2,0,0,W2,H2);x.filter='none';
 /* keep the ring outside the line, plus a hair of overlap so it reads as the line's own edge */x.globalCompositeOperation='destination-out';x.drawImage(stk.c,X,Y,W2,H2,0,0,W2,H2);x.globalCompositeOperation='source-in';x.fillStyle=t.sepC;x.fillRect(0,0,W2,H2);
 const b=baked.x;b.save();b.setTransform(1,0,0,1,0,0);b.globalAlpha=Math.min(.85,t.sep*(1.5+.6*ab))*mixF();b.drawImage(c,X,Y);b.restore();freeC(c)}
/* V63: thin light-pigment film, independent of nib wear and fluid simulation. */
function lightFilmK(ink,s){if(!s||s.wet||!pen||solid530(pen)||pen.multi||ink.chrome||ink.comp!=='source-over'||!(ink===INK.oil||ink===INK.alcpaint||ink===INK.water))return 0;const c=curCol();if(typeof c!=='string'||!/^#[0-9a-f]{6}$/i.test(c))return 0;const rgb=hex(c),lo=Math.min(...rgb),hi=Math.max(...rgb),yellow=rgb[0]>145&&rgb[1]>125&&rgb[2]<Math.min(rgb[0],rgb[1])*.62,white=lo>165&&hi-lo<65&&!METAL[c.toLowerCase()];return yellow||white?clamp((.58-lum(s.mean))/.48):0}
function silverFinishActive(){return !!(pen&&typeof color==='string'&&METAL[color.toLowerCase()]==='silver'&&!DYEINK[pen.ink]&&!INK[pen.ink].chrome&&!pen.multi)}
<<<<<<< Updated upstream
/* the dark steps are a tenth paler than they were, the bright ones unchanged (735) */const silverStops171=[[0,'#e5e9ed'],[.16,'#bfc6cd'],[.34,'#e3e7eb'],[.48,'#a7b0b9'],[.66,'#c8ced5'],[.85,'#dce1e6'],[1,'#b2b9c1']];
const silverTables171=new WeakMap();
function silverTable171(s){
 const ambient=s.mean||[170,170,170],cache=silverTables171.get(s);
 if(cache&&cache.key===ambient)return cache;
 const table=[],amount=.56*clamp(1-(s.rough||0)*.65-(s.absorb||0)*.5,.3,1);
 for(let i=0,j=1;i<256;i++){
  const t=i/255;
  while(t>silverStops171[j][0])j++;
  const [lo,a]=silverStops171[j-1],[hi,b]=silverStops171[j];
  table.push('#'+hex(mixHex(a,b,(t-lo)/(hi-lo))).map((v,k)=>Math.round(v*.94+ambient[k]*.06).toString(16).padStart(2,'0')).join(''))
 }
 const result={key:ambient,table,amount};silverTables171.set(s,result);return result
}
function silverFilmFinish(){if(demo||!stroke||!silverFinishActive()||!stroke.s||stroke.s.wet)return;const D=dpr,b=sBox(),X=b[0],Y=b[1],w=Math.min(b[2],stk.c.width-X),h=Math.min(b[3],stk.c.height-Y);if(w<2||h<2)return;const glass=silverGlassPen190(stroke.s,stroke.ink);if(glass){silverGlassFinish190(stk.x,[X,Y,w,h],stroke.s,glass);return}const x=stk.x,gw=stk.c.width,gh=stk.c.height,q=clamp(1-(stroke.s.rough||0)*.65-(stroke.s.absorb||0)*.5,.3,1);x.save();x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-atop';x.globalAlpha=.56*q;const g=x.createLinearGradient(0,0,gw*.28,Math.max(1,gh)),ambient=stroke.s.mean||[170,170,170];silverStops171.forEach(([t,c])=>{const rgb=hex(c).map((v,i)=>Math.round(v*.94+ambient[i]*.06));g.addColorStop(t,'#'+rgb.map(v=>clamp(v,0,255).toString(16).padStart(2,'0')).join(''))});x.fillStyle=g;x.fillRect(X,Y,w,h);
 if(stroke.s.id==='night'){
  const f=lampMap145();
  if(f){
   const p=sodiumGrad175(x,f.x*D,f.y*D,f.r*D);
   for(let i=0;i<=8;i++)p.addColorStop(i/8,'rgba(255,205,114,'+(1-sm(i/8))+')');
   x.globalAlpha=.48;x.fillStyle=p;x.fillRect(X,Y,w,h)
  }
 }
 x.restore()}
function lightFilmStreaks(){if(demo||!stroke||solid530(pen)||pen.metal||pen.dauber||pen.tip==='roller'||pen.tip==='needle')return;const ink=stroke.ink,s=stroke.s;if(streakFoam191()&&pen._nibStreak191!==0&&(silverFinishActive()||brightNibPaint191(ink)))return;if(!s||s.wet||pen.multi||ink.chrome||!(ink===INK.oil||ink===INK.alcpaint||ink===INK.water))return;/* V78: pigment lanes on ordinary paint, including silver-grey, not chrome. */const silver=silverFinishActive(),rgb=hex(curCol()),light=lightFilmK(ink,s),grey=Math.min(...rgb)>115&&Math.max(...rgb)-Math.min(...rgb)<45,glass=s.id==='glass'||s.id==='shop',K=Math.max(light,grey?.45: .22)*(glass?1.15:1),P=stroke.pts||[],r=R();if(K<.08||P.length<8||r<3)return;const D=dpr,X=Math.max(0,Math.floor((stroke.x0-2)*D)),Y=Math.max(0,Math.floor((stroke.y0-2)*D)),W2=Math.min(stk.c.width-X,Math.ceil((stroke.x1+2)*D)-X),H2=Math.min(stk.c.height-Y,Math.ceil((stroke.y1+2)*D)-Y);if(W2<4||H2<4||W2*H2>3000000)return;const c=document.createElement('canvas');c.width=W2;c.height=H2;const x=c.getContext('2d');x.setTransform(D,0,0,D,-X,-Y);x.lineCap='round';x.lineJoin='round';x.strokeStyle='#000';const stride=Math.max(1,Math.ceil(P.length/1100)),count=P.length>>1,feed=clamp(mixF()*primeF());for(let j=0;j<2;j++){const lane=[-.31,.27][j],ph=(stroke.sid||1)*.73+j*2.7;let travel=0,prev=null;x.lineWidth=Math.max(.55,Math.min(2.1,r*(j===1?.095:.065)));for(let k=1;k<count-1;k+=stride){const a=Math.max(0,k-2),b=Math.min(count-1,k+2),dx=P[2*b]-P[2*a],dy=P[2*b+1]-P[2*a+1],m=Math.hypot(dx,dy);if(m<.1)continue;const px=P[2*k],py=P[2*k+1];if(prev)travel+=Math.hypot(px-prev.cx,py-prev.cy);const off=r*(lane+.18*Math.sin(travel/37+ph)+.07*Math.sin(travel/13+ph)),q={x:px-dy/m*off,y:py+dx/m*off,cx:px,cy:py};if(prev){const fade=Math.pow(Math.max(0,Math.sin(travel/29+ph)),2.2);const local=stroke.sqz?.[k],supply=Number.isFinite(local)?clamp(local):feed;x.globalAlpha=fade*(.36+.64*(1-supply*.65));x.beginPath();x.moveTo(prev.x,prev.y);x.lineTo(q.x,q.y);x.stroke()}prev=q}}/* Apply once: overlapping lane segments cannot repeatedly eat through the paint. */const sx=stk.x;sx.save();sx.setTransform(1,0,0,1,0,0);sx.globalCompositeOperation='destination-out';sx.globalAlpha=(silver&&((stroke.sid||1)%4===1)?.17:.065)*K;sx.drawImage(c,X,Y);sx.restore();freeC(c)}
=======
function silverFilmFinish(){if(demo||!stroke||!silverFinishActive()||!stroke.s||stroke.s.wet)return;const D=dpr,b=sBox(),X=b[0],Y=b[1],w=Math.min(b[2],stk.c.width-X),h=Math.min(b[3],stk.c.height-Y);if(w<2||h<2)return;const x=stk.x,gw=stk.c.width,gh=stk.c.height,q=clamp(1-(stroke.s.rough||0)*.65-(stroke.s.absorb||0)*.5,.3,1);x.save();x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-atop';x.globalAlpha=.56*q;const g=x.createLinearGradient(0,0,gw*.28,Math.max(1,gh)),ambient=stroke.s.mean||[170,170,170];[[0,'#e5e9ed'],[.16,'#b5bdc5'],[.34,'#e3e7eb'],[.48,'#8e98a3'],[.66,'#c1c8cf'],[.85,'#dce1e6'],[1,'#a2aab3']].forEach(([t,c])=>{const rgb=hex(c).map((v,i)=>Math.round(v*.94+ambient[i]*.06));g.addColorStop(t,'#'+rgb.map(v=>clamp(v,0,255).toString(16).padStart(2,'0')).join(''))});x.fillStyle=g;x.fillRect(X,Y,w,h);x.restore()}
function lightFilmStreaks(){if(demo||!stroke||pen.metal||pen.dauber||pen.tip==='roller'||pen.tip==='needle')return;const ink=stroke.ink,s=stroke.s;if(!s||s.wet||pen.multi||ink.chrome||!(ink===INK.oil||ink===INK.alcpaint||ink===INK.water))return;/* V78: pigment lanes on ordinary paint, including silver-grey, not chrome. */const silver=silverFinishActive(),rgb=hex(curCol()),light=lightFilmK(ink,s),grey=Math.min(...rgb)>115&&Math.max(...rgb)-Math.min(...rgb)<45,glass=s.id==='glass'||s.id==='shop',K=Math.max(light,grey?.45: .22)*(glass?1.15:1),P=stroke.pts||[],r=R();if(K<.08||P.length<8||r<3)return;const D=dpr,X=Math.max(0,Math.floor((stroke.x0-2)*D)),Y=Math.max(0,Math.floor((stroke.y0-2)*D)),W2=Math.min(stk.c.width-X,Math.ceil((stroke.x1+2)*D)-X),H2=Math.min(stk.c.height-Y,Math.ceil((stroke.y1+2)*D)-Y);if(W2<4||H2<4||W2*H2>3000000)return;const c=document.createElement('canvas');c.width=W2;c.height=H2;const x=c.getContext('2d');x.setTransform(D,0,0,D,-X,-Y);x.lineCap='round';x.lineJoin='round';x.strokeStyle='#000';const stride=Math.max(1,Math.ceil(P.length/1100)),count=P.length>>1,feed=clamp(mixF()*primeF());for(let j=0;j<2;j++){const lane=[-.31,.27][j],ph=(stroke.sid||1)*.73+j*2.7;let travel=0,prev=null;x.lineWidth=Math.max(.55,Math.min(2.1,r*(j===1?.095:.065)));for(let k=1;k<count-1;k+=stride){const a=Math.max(0,k-2),b=Math.min(count-1,k+2),dx=P[2*b]-P[2*a],dy=P[2*b+1]-P[2*a+1],m=Math.hypot(dx,dy);if(m<.1)continue;const px=P[2*k],py=P[2*k+1];if(prev)travel+=Math.hypot(px-prev.cx,py-prev.cy);const off=r*(lane+.18*Math.sin(travel/37+ph)+.07*Math.sin(travel/13+ph)),q={x:px-dy/m*off,y:py+dx/m*off,cx:px,cy:py};if(prev){const fade=Math.pow(Math.max(0,Math.sin(travel/29+ph)),2.2);const local=stroke.sqz?.[k],supply=Number.isFinite(local)?clamp(local):feed;x.globalAlpha=fade*(.36+.64*(1-supply*.65));x.beginPath();x.moveTo(prev.x,prev.y);x.lineTo(q.x,q.y);x.stroke()}prev=q}}/* Apply once: overlapping lane segments cannot repeatedly eat through the paint. */const sx=stk.x;sx.save();sx.setTransform(1,0,0,1,0,0);sx.globalCompositeOperation='destination-out';sx.globalAlpha=(silver&&((stroke.sid||1)%4===1)?.17:.065)*K;sx.drawImage(c,X,Y);sx.restore();freeC(c)}
>>>>>>> Stashed changes
/* V77: restrain same-colour light-paint stacking using the existing ink mask and colour grid. */
function lightOverlapFilm(ink,s){if(silverDense192(s,ink))return null;const K=lightFilmK(ink,s);if(K<.08||!stroke||!colG||!idm.c.width)return null;const D=dpr,b=sBox(),X=b[0],Y=b[1],w=Math.min(b[2],stk.c.width-X,idm.c.width-X),h=Math.min(b[3],stk.c.height-Y,idm.c.height-Y);if(w<4||h<4||w*h>2500000)return null;const col=curCol(),gx0=Math.max(0,Math.floor(X/D/C)),gy0=Math.max(0,Math.floor(Y/D/C)),gx1=Math.min(GW-1,Math.floor((X+w)/D/C)),gy1=Math.min(GH_-1,Math.floor((Y+h)/D/C));let m=null,mx=null;for(let gy=gy0;gy<=gy1;gy++)for(let gx=gx0;gx<=gx1;gx++){if(colG[gy*GW+gx]!==col)continue;if(!m){m=document.createElement('canvas');m.width=w;m.height=h;mx=m.getContext('2d');mx.fillStyle='#fff'}const start158=gx;while(gx<gx1&&colG[gy*GW+gx+1]===col)gx++;mx.fillRect(start158*C*D-X,gy*C*D-Y,(gx-start158+1)*C*D,C*D)}if(!m)return null;mx.globalCompositeOperation='destination-in';mx.drawImage(idm.c,X,Y,w,h,0,0,w,h);excludeWetCover187(mx,X,Y);const c=document.createElement('canvas');c.width=w;c.height=h;const cx=c.getContext('2d');cx.drawImage(stk.c,X,Y,w,h,0,0,w,h);cx.globalCompositeOperation='destination-out';cx.globalAlpha=(.45-.09*clamp((pen.sat??pen.flow??1)-.5))*K;cx.drawImage(m,0,0);freeC(m);return {c,x:X,y:Y}}
function applyInk(x,ink,s){x.globalCompositeOperation=ink.comp;const base=inkAlpha(ink,s)*mixF()*primeF();x.globalAlpha=(isOpaqueInk(ink)&&(!s.wet||pen.ruff)&&mixF()*primeF()>.82)?inkAlpha(ink,s):base;if(feltMk(pen))x.globalAlpha=Math.max(x.globalAlpha,isDyeInk(INK[pen.ink])?.84:.95)/* a dry chisel stays dark: its dryness shows as fibre streaks, not a grey film */;/* a squeezer or rollerball lays down a full, solid line: no thinning from the mix */if(pen&&((!pen.metal&&((pen.squeeze&&pen.tip==='round')||pen.tip==='roller'))||pen.solidLine/* metal-tip squeezer: an even, opaque bead of paint */)&&pen.ink!=='fluid')x.globalAlpha=Math.max(x.globalAlpha,isDyeInk(INK[pen.ink])?.84/* dye stays a little see-through, so overlaps build up darker */:.97);if(window.HSPhysicsV23&&isDyeInk(ink)&&!pen.multi&&!pen.solidLine){const p=inkProfile(),cover=clamp(p.cover??.65),feed=clamp(mixF()*primeF()),density=clamp(.49+.43*cover+(ink===INK.stain?.07:ink===INK.bleed?.045:ink===INK.flow?.065:0),.49,.94);/* Preserve dye transparency even on applicators with a fixed opacity floor; denser formulations retain stronger coverage. */x.globalAlpha=Math.min(x.globalAlpha,1-Math.pow(1-density,.65+.35*feed));}if(ink.chrome&&!s.wet&&!pen.multi){x.globalAlpha=Math.max(x.globalAlpha,.97*clamp(.88+.12*mixF()*primeF()));} /* V62: light pigment coverage on dark substrates, applied after applicator opacity floors. Separate passes build through normal source-over compositing. */if((ink===INK.oil||ink===INK.alcpaint||ink===INK.water)&&!ink.chrome&&!pen.multi&&ink.comp==='source-over'){const c=curCol();if(typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c)){const rgb=hex(c),lo=Math.min(...rgb),hi=Math.max(...rgb),yellow=rgb[0]>145&&rgb[1]>125&&rgb[2]<Math.min(rgb[0],rgb[1])*.62,white=lo>165&&hi-lo<65&&!METAL[c.toLowerCase()];if(solid530(pen))x.globalAlpha=s.wet?x.globalAlpha:Math.max(x.globalAlpha,rzCover530(mixF()*primeF()));else if(yellow||white){const dark=clamp((.58-lum(s.mean))/.48),feed=clamp(mixF()*primeF()),pressure=clamp(stroke?.pmax??.5),speed=stroke?.v??.7,slow=1-clamp(speed/1.6),load=clamp(.38*feed+.32*pressure+.30*slow),loss=(yellow?.29:.20)*dark*(1-.40*load);x.globalAlpha*=1-loss;}}}if(alcoholGlassComposite192(x,ink,s))return;const silver190=silverGlassPen190(s,ink);if(silver190)x.globalAlpha=silverGlassAlpha190(silver190,clamp(mixF()*primeF()));}

/* wet non-porous wall: the film repels the ink — it reticulates into droplets (pinholes inside, satellite beads at the edge) */
const THICK=()=>['oil','alcpaint','water','solid','fluid'].includes(pen.ink)||!!pen.gloss;
/* HEAVY INK: thick paint sits proud — darker settled rim, a slow sag along the bottom edge, a soft shadow under it and a small highlight on top */
/* AIR IN THICK PAINT (reference tags GIGGS, NEVER): shaking and squeezing whips air into paint, and a thick paint can't let it
   out before it skins, so the bubbles pop as it dries and leave pinholes and a speckled, grainy surface. The thicker the
   brew (the profile's viscosity) the more there are; thin paint levels out and shows none. They appear as the paint dries. */
function bubbleLook(col,s){if(demo||!stroke||!THICK()||pen.ink==='solid'||pen.multi||typeof col!=='string'||col[0]!=='#')return;
 const pr=inkProfile(),A=clamp((pr.visc-1.05)/1.1);if(A<.08)return;
 const P=dpr,x0=Math.max(0,Math.floor((stroke.x0-4)*P)),y0=Math.max(0,Math.floor((stroke.y0-4)*P)),w=Math.min(stk.c.width-x0,Math.ceil((stroke.x1-stroke.x0+8)*P)),h=Math.min(stk.c.height-y0,Math.ceil((stroke.y1-stroke.y0+8)*P));if(w<6||h<6)return;
 const m=document.createElement('canvas');m.width=w;m.height=h;const mx=m.getContext('2d');mx.drawImage(stk.c,x0,y0,w,h,0,0,w,h);const md=mx.getImageData(0,0,w,h).data;
 const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),wall='#'+s.mean.map(v=>Math.round(v).toString(16).padStart(2,'0')).join(''),lite=mixHex(col,wall,.32),pin=mixHex(col,wall,.55);
 const len=Math.max(10,(stroke.wd||0)+Math.hypot(stroke.x1-stroke.x0,stroke.y1-stroke.y0)),n=Math.round(len*(.03+.28*A)),ns=Math.round(len*(.4+3*A))/* fewer pinholes: reels show a few, not a peppering */;
 /* fine speckle: tiny lighter grains all over the film */x.fillStyle=lite;x.globalAlpha=.18+.22*A;for(let i=0;i<ns;i++){const px=Math.random()*w|0,py=Math.random()*h|0;if(md[(py*w+px)*4+3]<200)continue;x.fillRect(px,py,Math.max(1,P*.6),Math.max(1,P*.6))}
 /* popped bubbles: a tiny shallow pit, a shade paler with a darker lip below. No glint: with one they looked like beads of water sitting on the paint */for(let i=0;i<n;i++){const px=Math.random()*w,py=Math.random()*h;if(md[((py|0)*w+(px|0))*4+3]<220)continue;const rb=P*(.30+Math.pow(Math.random(),2.6)*(.75+.6*A));
  x.globalAlpha=.30+.2*A;x.fillStyle=lite;x.beginPath();x.arc(px,py,rb,0,TAU);x.fill();
  x.globalAlpha=.35;x.fillStyle=mixHex(col,'#000000',.4);x.beginPath();x.arc(px,py+rb*.55,rb*.75,0,Math.PI);x.fill();
 }
 x.globalAlpha=1;x.globalCompositeOperation='destination-in';x.drawImage(m,0,0);freeC(m);
 bleedL.push({c,x:x0,y:y0,t0:performance.now()+500,dur:2600,a:1,slow:1})}
function thickLook(col){if(!THICK()||demo)return;if(pen.ink==='solid'||pen.multi)return;const pf=primeF();if(pf<.62)return;/* paint sticks are rubbed on as a thin waxy film: they dry flat, not as a raised bevel */const P=dpr,x0=Math.max(0,Math.floor((stroke.x0-6)*P)),y0=Math.max(0,Math.floor((stroke.y0-6)*P)),w=Math.min(stk.c.width-x0,Math.ceil((stroke.x1-stroke.x0+12)*P)),h=Math.min(stk.c.height-y0,Math.ceil((stroke.y1-stroke.y0+18)*P));if(w<4||h<4)return;
 const mk=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
 /* the bevel, sag and shadow layers are built a frame or two later from snapshots, so lifting the pen stays smooth */
 const stS=mk();stS.getContext('2d').drawImage(stk.c,x0,y0,w,h,0,0,w,h);if(stroke.flatSpl){const sx=stS.getContext('2d');sx.save();sx.globalCompositeOperation='destination-out';for(const f of stroke.flatSpl){const t=f.t;sx.setTransform(t.a,t.b,t.c,t.d,t.e-x0,t.f-y0);for(let q=0;q<4;q++)sx.drawImage(f.c,f.x,f.y,f.d,f.d)/* repeated so the soft edges of every fleck clear too: a faint leftover fringe was being thickened into a pale halo */}sx.restore()}const idS=document.createElement('canvas');idS.width=w;idS.height=h+40;idS.getContext('2d').drawImage(idm.c,x0,y0,w,h+40,0,0,w,h+40);const stroke0=stroke,penInk=pen.ink,thinLight=lightFilmK(INK[pen.ink],stroke.s);
 // A marker lays a film flush to the wall. Only the high-build tools
 // get a raised finish. Material shine, fibre lanes and actual drips
 // are drawn independently and should not be trimmed with the shadow.
 const raised=!!(pen.squeeze||pen.dauber||penInk==='fluid'||INK[penInk].chrome||INK[penInk].future)&&!(oilFinishMode509()&&INK[penInk]===INK.oil);
 const paintNow=!DYEINK[pen.ink]&&!INK[pen.ink].chrome&&!INK[pen.ink].etch&&INK[pen.ink].comp!=='multiply';
 liftJob(()=>{const stroke=stroke0;
 /* these layers used to be built before the stroke-end pass that clears fresh paint out of older layers, so they lost the part
    over the letter itself; that look is kept (only the edges, sag and shadow outside the letter show) */
 const bleedL={push:L=>{if(Number.isFinite(L.a)){if(thinLight>0)L.a*=1-.77*thinLight;if(penInk!=='fluid'&&(INK[penInk]===INK.oil||INK[penInk]===INK.alcpaint||INK[penInk]===INK.water)&&!INK[penInk].chrome)L.a*=.38;}if(paintNow&&!L.slow&&!L.stain){const lx=L.c.getContext('2d');lx.save();lx.globalCompositeOperation='destination-out';lx.drawImage(stS,x0-L.x,y0-L.y);lx.restore()}_bleedL.push(L)}};
 const src=(x,dx,dy)=>x.drawImage(stS,dx,dy),now=performance.now(),k=Math.max(1.5,R()*.16)*P,bl=(c,b,oy=0)=>{const o=mk(),x=o.getContext('2d');softDraw615(x,c,b);freeC(c);/* wet ink flows into wet/old ink underneath: no rim, sag, shadow or catch-light over an existing line */x.filter='none';x.globalCompositeOperation='destination-out';x.drawImage(idS,0,oy,w,h,0,0,w,h);return o};
 /* 1 rim skipped for opaque paints so overlapping strokes fuse seamlessly without dark seams */
 if(raised&&!isOpaqueInk(INK[penInk])){const e=mk(),ex=e.getContext('2d');src(ex,0,0);ex.globalCompositeOperation='destination-in';for(const [dx,dy] of [[k,0],[-k,0],[0,k],[0,-k]])src(ex,dx,dy);const r=mk(),rx=r.getContext('2d');src(rx,0,0);rx.globalCompositeOperation='destination-out';rx.drawImage(e,0,0);freeC(e);rx.globalCompositeOperation='source-in';rx.fillStyle=mixHex(col,'#000000',lum(hex(col))>.7?.16:.28);rx.fillRect(0,0,w,h);bleedL.push({tk:stroke,c:bl(r,.7*P),x:x0,y:y0,t0:now+150,dur:1400,a:.75})}
 /* 2 sag: the bottom edge slumps down a little on an upright wall — scaled by how drippy the ink actually is, so a thick low-drip fluid (correction pens) barely sags instead of growing little hanging legs */
 const sagK=Math.min(1,.1+(((INK[penInk]&&INK[penInk].drip)??1)*2.5));
 if(raised&&upright&&sagK>.08){const sg=Math.max(1.2,R()*.18)*P*sagK,c=mk(),x=c.getContext('2d');for(let i=1;i<=4;i++)src(x,0,sg*i/4);x.globalCompositeOperation='destination-out';src(x,0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,w,h);bleedL.push({tk:stroke,c:bl(c,.5*P),x:x0,y:y0,t0:now+500,dur:4500,a:sagK})}
 /* 6 shadow just below the lower edge */
 if(raised){const sd=Math.max(1.2,R()*.12)*P,c=mk(),x=c.getContext('2d');src(x,sd*.3,sd);x.globalCompositeOperation='destination-out';src(x,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#000';x.fillRect(0,0,w,h);bleedL.push({tk:stroke,c:bl(c,1.4*P,Math.round(sd*.6)),x:x0,y:y0+Math.round(sd*.6),t0:now+300,dur:2000,a:lum(hex(surfAt(stroke.x0,stroke.y0).mean.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('').replace(/^/,'#')))>.5?.38:.5})}
 /* raised bevel: inner bottom-right thickness shadow + diagonal top-left catchlight scaled by ink.raise (masked against idm.c so overlapping paint merges seamlessly) */
 const rz=Math.max(.14,(INK[penInk]&&INK[penInk].raise)||.22),isLt=lum(hex(col))>.72,isFluid=penInk==='fluid',isGlossy=(SHEEN[penInk]||0)>=.5;
 /* correction fluid is thick and glossy enough that even a near-white stroke should show a visible satin sheen —
    plain white-on-white is invisible, so its catchlight gets a faint cool tint and a stronger contact shadow */
 if(raised){const bk=Math.max(1.1,(0.8+rz*2.4+R()*.06))*P,c=mk(),x=c.getContext('2d');src(x,0,0);x.globalCompositeOperation='destination-out';src(x,-bk*.65,-bk);x.globalCompositeOperation='source-in';x.fillStyle='#000000';x.fillRect(0,0,w,h);bleedL.push({tk:stroke,c:bl(c,.7*P),x:x0,y:y0,t0:now+240,dur:1400,a:Math.min(.68,rz*(isLt?(isFluid?.92:.68):.95)*(isGlossy?1.15:1))})}
 if(raised){const hk=Math.max(1,(0.7+rz*2.0+R()*.07))*P*(isGlossy?1.4:1),c=mk(),x=c.getContext('2d');src(x,0,0);x.globalCompositeOperation='destination-out';src(x,hk*.65,hk);x.globalCompositeOperation='source-in';x.fillStyle=isLt&&isFluid?'#eaf4ff':'#ffffff';x.fillRect(0,0,w,h);bleedL.push({tk:stroke,c:bl(c,isGlossy?.45*P:.6*P),x:x0,y:y0,t0:now+200,dur:1200,a:Math.min(.88,(isLt?(isFluid?.62:.42):Math.min(.82,.55+rz*.55))*(isGlossy?1.25:1))})}
 /* correction fluid: the thick bead piles up at its edges and sits thinner down the middle, so a fat line reads as a glossy ridge with a clearer channel along its centre (seen on real tags) */
 if(isFluid){try{const sh=Math.max(1.2,R()*.28)*P,c=mk(),x=c.getContext('2d');src(x,0,0);for(const[dx,dy]of[[sh,0],[-sh,0],[0,sh],[0,-sh]]){const t=mk(),tx=t.getContext('2d');src(tx,dx,dy);x.globalCompositeOperation='destination-in';x.drawImage(t,0,0)}x.globalCompositeOperation='source-in';x.fillStyle='#7f8ba0';x.fillRect(0,0,w,h);bleedL.push({tk:stroke,c:bl(c,.5*P),x:x0,y:y0,t0:now+260,dur:1200,a:isLt?.2:.12})}catch(_){}}
 /* Tactile opaque paint texture & layered overlap depth (subtle pigment mottle, micro-drag ridges, and soft shadow cast onto strokes underneath) */
 if(isOpaqueInk(INK[penInk])&&!INK[penInk].chrome&&!INK[penInk].solid){
  /* (no cast shadow onto paint underneath: a dried paint film is ~0.03–0.1 mm thick, far too thin to throw a visible
     shadow at this scale — a crossing just reads as the same paint, with only the fine lip from C below at its edge) */
  /* B. Subtle organic pigment mottle & micro-blemish texture inside the thick paint body */
  {if(!thickLook._pt){
    const S=160,tc=document.createElement('canvas');tc.width=tc.height=S;const tx=tc.getContext('2d'),im=tx.createImageData(S,S),dd=im.data;
    let rs=41927;const rnd=()=>(rs=(Math.imul(rs,1664525)+1013904223)>>>0)/4294967296;
    for(let y=0;y<S;y++)for(let x2=0;x2<S;x2++){
     const u=x2/S,v=y/S,m=n(14,14,u,v)*.58+n(36,36,u,v)*.28+n(72,72,u,v)*.14;
     const q=(y*S+x2)*4;
     /* subtle dark mottle + rare tiny air-pinhole/ridge speck */
     const dark=m<.42?Math.pow((.42-m)/.42,1.4)*.55:0;
     const speck=rnd()<.0045?(.45+rnd()*.45):0;
     const a=Math.min(1,dark+speck);
     dd[q]=28;dd[q+1]=30;dd[q+2]=34;dd[q+3]=Math.round(a*255);
    }
    tx.putImageData(im,0,0);thickLook._pt=tc;
   }
   const c=mk(),x=c.getContext('2d');
   src(x,0,0);
   x.globalCompositeOperation='source-in';
   const pat=x.createPattern(thickLook._pt,'repeat');
   const ox=(Math.random()*160)|0,oy=(Math.random()*160)|0;
   x.save();x.translate(ox,oy);x.fillStyle=pat;x.fillRect(-ox,-oy,w,h);x.restore();
   /* faint lighter ridge highlights on dark paints, subtle warm-cool shadow mottle on light paints */
   const tAl=isLt?.17:(lum(hex(col))<.22?.10:.14);
   bleedL.push({tk:stroke,c,x:x0,y:y0,t0:now+140,dur:1100,a:tAl,comp:'multiply'});
  }
  /* C. Delicate inner edge ridge so thick paint reads with a proud physical lip */
  if(raised){const ek=Math.max(1.0,R()*.11)*P,e=mk(),ex=e.getContext('2d');
   src(ex,0,0);ex.globalCompositeOperation='destination-in';
   for(const [dx,dy] of [[ek,0],[-ek,0],[0,ek],[0,-ek]])src(ex,dx,dy);
   const r=mk(),rx=r.getContext('2d');src(rx,0,0);rx.globalCompositeOperation='destination-out';rx.drawImage(e,0,0);freeC(e);
   rx.globalCompositeOperation='source-in';rx.fillStyle=isLt?'#8e949c':mixHex(col,'#000000',.22);rx.fillRect(0,0,w,h);
   bleedL.push({tk:stroke,c:bl(r,.55*P),x:x0,y:y0,t0:now+160,dur:1100,a:isLt?.26:.22});
  }
 }
;freeC(stS);freeC(idS)})}
/* SETTLING: runny ink on an upright wall — the dense dye sinks while it's wet, so each mark dries thin and lighter
   at the top and deep and dark at the bottom (pigment piles up low) */
let wetSpan={x0:0,y0:0,x1:0,y1:0,t:0};
function rgbaOf(hx,a){const c=hex(hx);return `rgba(${c[0]},${c[1]},${c[2]},${a})`}
/* a dye film made more concentrated: each colour channel's transmission raised to a power (Beer's law), so yellow deepens to amber
   and blue to navy, keeping its hue, instead of greying toward black (mixing with black turned yellow olive) */
function dyeDeep(col,k){const L=hex(col).map(v=>Math.pow(clamp(v/255,.002,1),2.2)),B=L.map(v=>Math.pow(v,k));
 /* Beer's law darkens each channel by its own absorbance, which also swings the hue (a yellow film would go orange, then red).
    Real heavy films of one colourant read as a deeper, richer version of the same colour, so keep the darkening and the
    extra saturation but hold the hue within a few degrees of the ink's own */
 let out=B;try{const o0=okFromLin(L),oB=okFromLin(B),h0=Math.atan2(o0[2],o0[1]),hB=Math.atan2(oB[2],oB[1]),cB=Math.hypot(oB[1],oB[2]);if(cB>.02&&Math.hypot(o0[1],o0[2])>.02){let dh=hB-h0;dh=Math.atan2(Math.sin(dh),Math.cos(dh));const h=h0+Math.max(-.07,Math.min(.07,dh)),Lk=Math.min(oB[0],o0[0]*(1-.16*Math.max(0,k-1)));out=okToLin([Lk,cB*Math.cos(h),cB*Math.sin(h)]).map(v=>clamp(v,0,1))}}catch(_){}
 return '#'+out.map(v=>Math.round(Math.pow(v,1/2.2)*255).toString(16).padStart(2,'0')).join('')}
function settle(col,s){if(demo||!upright||s.absorb>.5)return;/* unmixed squeezer ink: the pigment never came through, so it must not dry down dark either */const _thin=1-.85*unmixK(pen);if(_thin<.2)return;const ink=INK[pen.ink];if((!DYEINK[pen.ink]&&!s.wet)||ink.solid||ink.chrome||ink.etch)return;/* paint only settles when the wall is wet: the water film lets the pigment sink before the binder grabs */
 const P=dpr,x0=Math.max(0,Math.floor(stroke.x0*P)),y0=Math.max(0,Math.floor(stroke.y0*P)),w=Math.min(stk.c.width-x0,Math.ceil((stroke.x1-stroke.x0)*P)),h=Math.min(stk.c.height-y0,Math.ceil((stroke.y1-stroke.y0)*P));if(w<3||h<6)return;
 const span=Math.max(h,90*P),top0=y0+h-span,now=(stroke.dryT0=stroke.dryT0||performance.now()),dark=lum(hex(col))<.3,str=(DYEINK[pen.ink]?1:.7)*(1-s.absorb)*dripLife()*(s.wet?1:.3);if(str<.03)return;/* on a wet wall the dye has water to sink through, so it settles a long way down the letter; on a dry wall it mostly sets where it lands */
 /* OVER-PRIMED: a flooded nib lays a much heavier wet film, so gravity drags far more of the dye down — the top thins right out and the bottom goes near-black */
 const ov=pen.valve?clamp((pen.flow-.95)/.35):pen.squeeze?clamp(((pen.sat??0)-.98)/.25):clamp((flowNow(null)-.95)/.4),wv=s.wet?.7:0,O=Math.min(1,ov+wv);const wk=s.wet?1:0;/* a wet wall lets far more of the dye sink: paler top, heavier bottom */
 /* light end / dark end follow gravity, and span every stroke that's still wet together, so a crossbar added
   to fresh letters takes the tone of where it sits in the tag */
 {const t=now;if(t-wetSpan.t>(TAUS[pen.ink]||1.5)*dryMul()*3500){wetSpan={x0:stroke.x0,y0:stroke.y0,x1:stroke.x1,y1:stroke.y1,t}}else{wetSpan.x0=Math.min(wetSpan.x0,stroke.x0);wetSpan.y0=Math.min(wetSpan.y0,stroke.y0);wetSpan.x1=Math.max(wetSpan.x1,stroke.x1);wetSpan.y1=Math.max(wetSpan.y1,stroke.y1);wetSpan.t=t}}
 const Gd=gDir(),cxw=(wetSpan.x0+wetSpan.x1)/2,cyw=(wetSpan.y0+wetSpan.y1)/2,gexw=(Math.abs(Gd.x)*(wetSpan.x1-wetSpan.x0)+Math.abs(Gd.y)*(wetSpan.y1-wetSpan.y0))/2,gspw=Math.max(2*gexw,90),ewx=cxw+Gd.x*gexw,ewy=cyw+Gd.y*gexw,
  GS={ex:ewx*P-x0,ey:ewy*P-y0,sx:(ewx-Gd.x*gspw)*P-x0,sy:(ewy-Gd.y*gspw)*P-y0};
 const LM1=.6-.12*O+.06*wk,LA1=.35-.1*O+.4*wk,LM2=Math.min(.92,.75-.1*O+.12*wk);
 stroke.settleGS={sx:GS.sx+x0,sy:GS.sy+y0,ex:GS.ex+x0,ey:GS.ey+y0,O,LM1,LA1,LM2,a:Math.min(1,(.92+.08*O)*str)};/* the wet black-body layer (dyeSplit) is thinned with this same gradient, so the light top shows through on a wet wall */
 const mk=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
 /* flung splats keep their own deep colour: the light top and dark bottom layers must not paint over them */const splOut=x=>{if(!stroke.flatSpl||!pen||pen.brand!=='REF')return;x.save();x.globalCompositeOperation='destination-out';for(const f of stroke.flatSpl){const t=f.t;x.setTransform(t.a,t.b,t.c,t.d,t.e-x0,t.f-y0);for(let q=0;q<4;q++)x.drawImage(f.c,f.x,f.y,f.d,f.d)}x.restore()};
 const PL=DYEINK[pen.ink]&&stroke.pools&&stroke.pools.length?stroke.pools:null,poolMask=x=>{x.fillStyle='#000';x.beginPath();for(const q of PL){const cx=q[0]*P-x0,cy=q[1]*P-y0,rr=q[2]*P;x.moveTo(cx+rr,cy);x.arc(cx,cy,rr,0,TAU)}x.fill()};
 /* light top: the thinned film lets the wall and the dye's own hue through */
 {const c=mk(),x=c.getContext('2d');x.drawImage(stk.c,x0,y0,w,h,0,0,w,h);x.globalCompositeOperation='source-in';const g=x.createLinearGradient(GS.sx,GS.sy,GS.ex,GS.ey),wall='#'+s.mean.map(v=>Math.round(v).toString(16).padStart(2,'0')).join(''),lite0=dark?(CAST(pen.ink,col)?mixHex(col,CAST(pen.ink,col),.5+.35*O):mixHex(col,wall,.36+.42*O)):mixHex(col,wall,.58+.3*O),lite=!DYEINK[pen.ink]?mixHex(col,wall,.18+.1*O)/* opaque paint keeps covering: only a slight thinning */:wk?mixHex(lite0,wall,dark?.42:.3):lite0;
  g.addColorStop(0,lite);g.addColorStop(.55,lite);g.addColorStop(1,col);x.fillStyle=g;x.fillRect(0,0,w,h);x.globalCompositeOperation='destination-in';const m=x.createLinearGradient(GS.sx,GS.sy,GS.ex,GS.ey);m.addColorStop(0,'rgba(0,0,0,1)');m.addColorStop(LM1,`rgba(0,0,0,${LA1.toFixed(2)})`);m.addColorStop(LM2,'rgba(0,0,0,0)');x.fillStyle=m;x.fillRect(0,0,w,h);if(PL){x.globalCompositeOperation='destination-out';poolMask(x)}splOut(x);/* overlaps only ever go darker: the thinned light top never lightens ink that was already there */x.globalCompositeOperation='destination-out';x.drawImage(idm.c,x0,y0,w,h,0,0,w,h);bleedL.push({sid:stroke,c,x:x0,y:y0,t0:now+300,dur:8200,a:Math.min(1,(.92+.08*O)*str)*_thin})}
 /* dark bottom: pigment piles up */
 {const c=mk(),x=c.getContext('2d');x.drawImage(stk.c,x0,y0,w,h,0,0,w,h);x.globalCompositeOperation='source-in';x.fillStyle=dyeDeep(col,1.6+((dark?.72:.55)+.25*O)*.9+.7*wk);x.fillRect(0,0,w,h);x.globalCompositeOperation='destination-in';const m=x.createLinearGradient(GS.sx,GS.sy,GS.ex,GS.ey);m.addColorStop(.4-.15*O-.1*wk,'rgba(0,0,0,0)');m.addColorStop(.75-.1*O,`rgba(0,0,0,${(.85+.15*O).toFixed(2)})`);m.addColorStop(1,'rgba(0,0,0,1)');x.fillStyle=m;x.fillRect(0,0,w,h);splOut(x);stroke.settleL={v129Colour:dyeDeep(col,1.6+((dark?.72:.55)+.25*O)*.9+.7*wk),sid:stroke,c,x:x0,y:y0,t0:now+500,dur:8600,a:Math.min(1,(.95+.05*O)*str)*_thin}
 /* dots and splats: pooled dye is deep wherever it sits and however dry the wall, not just at the bottom of a wet letter. Tinted straight into the stroke so it dries in as the base colour */
 if(PL&&!((pen.squeeze&&pen.tip==='round'&&pen.brand!=='REF')||feltMk(pen))/* squeezer ends: no darker contact circle */){const X=stk.x;X.save();X.setTransform(1,0,0,1,0,0);X.globalCompositeOperation='source-atop';X.globalAlpha=Math.min(1,.9*Math.max(str,.7))*_thin;X.fillStyle=(pen.brand==='REF'?darkSplat(col):dyeDeep(col,1.45+((dark?.72:.55)+.25*O)*.7));X.beginPath();for(const q of PL){const cx=q[0]*P,cy=q[1]*P,rr=q[2]*P;X.moveTo(cx+rr,cy);X.arc(cx,cy,rr,0,TAU)}X.fill();X.restore()}}}

/* DRIP SETTLING: dye runs go through the exact same drying & heavy-pigment settling stages as the main tag */
/* a run's travel direction as a unit vector; 0 is a real value here (a run going exactly sideways), so no `||` fallbacks */
function runDir(d){const gx=d.gx??0,gy=d.gy??1,m=Math.hypot(gx,gy);return m>1e-6?[gx/m,gy/m]:[0,1]}
/* CHROME RUN: once a chrome run stops, its whole length is drawn as a mirror tube (reels): a near-white streak down the lit side,
   a dark band just past the crown, a thin bright rim on the far edge. */
function chromeRun(d,s,ex,ey,rb){if(demo||!d||!d.pts||d.pts.length<6||!d.ink||!d.ink.chrome||d.soft||d.wash||d.et||s.absorb>.5)return;const P=d.pts,x=baked.x,base=typeof d.col==='string'&&d.col[0]==='#'?d.col:'#c8ced4';
 const pass=(off,wk,col,al)=>{x.save();x.lineCap='round';x.lineJoin='round';x.strokeStyle=col;x.globalAlpha=al;for(let i=3;i<P.length;i+=3){const r0=P[i-1],r1=P[i+2];if(r0<0||r1<0)continue;const dx=P[i]-P[i-3],dy=P[i+1]-P[i-2],L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,o0=off*r0,o1=off*r1;x.lineWidth=Math.max(.35,(r0+r1)*.5*wk);x.beginPath();x.moveTo(P[i-3]-nx*o0,P[i-2]-ny*o0);x.lineTo(P[i]-nx*o1,P[i+1]-ny*o1);x.stroke()}x.restore()};
 pass(0,1.7,mixHex(base,'#7d858e',.25),.48);pass(.32,.42,mixHex(base,'#ffffff',.72),.76);pass(-.3,.38,mixHex(base,'#171b20',.65),.55);pass(-.78,.12,'#ffffff',.35);
 /* the end blob is a little mirror ball: dark lower half reflecting the floor, a sharp window highlight up and left, a thin bright rim at the bottom */
 if(rb>.8&&ex!=null){const cy=ey+rb*.28,R=rb*1.12;x.save();x.beginPath();x.ellipse(ex,cy,R,R*1.3,0,0,TAU);x.clip();x.globalAlpha=.55;x.fillStyle=mixHex(base,'#14181d',.75);x.beginPath();x.ellipse(ex+R*.15,cy+R*.45,R*.95,R*.75,0,0,TAU);x.fill();x.globalAlpha=.95;x.fillStyle='#ffffff';x.beginPath();x.ellipse(ex-R*.35,cy-R*.4,R*.3,R*.22,-.5,0,TAU);x.fill();x.globalAlpha=.5;x.strokeStyle='#ffffff';x.lineWidth=Math.max(.4,R*.16);x.beginPath();x.ellipse(ex,cy,R*.88,R*1.18,0,.35*Math.PI,.75*Math.PI);x.stroke();x.restore()}}
/* a light dye's run on a dark wall gets the same thin layer of its own colour as its letter (dyeLift) */
function dyeRunLift(d,s){if(demo||!d||!d.pts||d.pts.length<6||!d.ink||!(d.ink.comp==='multiply'||isDyeInk(d.ink))||d.soft||d.wash||d.et||!s||!s.mean)return;const wl=lum(s.mean);if(wl>=.4)return;/* lift in the letter's own colour as it looks on this wall (sampled where the run leaves it), never the raw pen colour: that made runs on a dark wall brighter than the letter */const c=typeof d.exC==='string'&&d.exC[0]==='#'?d.exC:null;if(!c)return;const c0=typeof d.col==='string'&&d.col[0]==='#'?d.col:c,L=lum(hex(c0));const P=d.pts,x=baked.x;/* the whole run is redrawn every step, so a see-through stroke piled up to the raw pen colour: lay one fixed colour with 'lighten' instead (redrawing changes nothing) */const K=Math.min(.5,.9*(d.tr&&typeof d.tr.lift==='number'?d.tr.lift:.65)*Math.max(.5,clamp((L-.3)/.4))*clamp((.4-wl)/.25));if(K<.02)return;x.save();x.lineCap='round';x.lineJoin='round';x.strokeStyle=mixHex(c,c0,K);x.globalAlpha=1;x.globalCompositeOperation='lighten';/* one path per unbroken piece, so overlapping round ends don't bead up */let rs=0,n=0;for(let i=2;i<P.length;i+=3)if(P[i]>0){rs+=P[i];n++}x.lineWidth=Math.max(.6,n?rs/n*1.8:1);x.beginPath();let on=false;for(let i=0;i<P.length;i+=3){if(P[i+2]<0){on=false;continue}if(!on){x.moveTo(P[i],P[i+1]);on=true}else x.lineTo(P[i],P[i+1])}x.stroke();x.restore()}
function runShift(d){/* a colour-change ink's run develops to the dry colour like its letter */try{if(!d||!d.dcol||d._sh||!d.pts||d.pts.length<6)return;d._sh=1;const P=dpr,Q=d.pts;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,rs=0,n=0;for(let i=0;i<Q.length;i+=3){x0=Math.min(x0,Q[i]);y0=Math.min(y0,Q[i+1]);x1=Math.max(x1,Q[i]);y1=Math.max(y1,Q[i+1]);if(Q[i+2]>0){rs+=Q[i+2];n++}}const rr=Math.max(.8,n?rs/n:1.2),pad=Math.max(rr*3+4,(typeof R==='function'?R():3)*2+6),X=Math.max(0,Math.floor((x0-pad)*P)),Y=Math.max(0,Math.floor((y0-pad)*P)),w=Math.min(baked.c.width-X,Math.ceil((x1-x0+pad*2)*P)),h=Math.min(baked.c.height-Y,Math.ceil((y1-y0+pad*2)*P));if(w<2||h<2)return;const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.setTransform(P,0,0,P,-X,-Y);x.strokeStyle=d.dcol;x.fillStyle=d.dcol;x.lineCap='round';x.lineJoin='round';x.lineWidth=rr*3.4;x.beginPath();let on=false;for(let i=0;i<Q.length;i+=3){if(Q[i+2]<0){on=false;continue}if(!on){x.moveTo(Q[i],Q[i+1]);on=true}else x.lineTo(Q[i],Q[i+1])}x.stroke();const lx=Q[Q.length-3],ly=Q[Q.length-2];x.beginPath();x.arc(lx,ly,rr*2.4,0,6.283);x.fill();{/* the root, where the run leaves the letter: the little bead/tab there stayed dark as a black dot */const sx=Q[0],sy=Q[1],rt=Math.max(rr*2.8,(typeof R==='function'?R():3)*.7);x.beginPath();x.arc(sx,sy,rt,0,6.283);x.fill();x.lineWidth=rt*1.6;x.beginPath();x.moveTo(sx,sy-rt*1.6);x.lineTo(sx,sy+rt);x.stroke()}x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='destination-in';x.drawImage(idm.c,X,Y,w,h,0,0,w,h)/* only on the run's own ink, edge to edge */;x.globalCompositeOperation='source-over';bleedL.push({sid:d.sid,c,x:X,y:Y,t0:performance.now()+2500,dur:7000,a:.92,slowFD:1});try{/* at an angle the run shows dark too, like its letter */const g=needSh().x;g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(c,X,Y);g.restore();shiftOn=true;shDirty=true}catch(_){}}catch(_){}}
function dripSettle(d,s,ex,ey,rb,hd){runShift(d);const m129=v129Source(d);
 try{chromeRun(d,s,ex,ey,rb*(hd||1.12));if(!m129)dyeRunLift(d,s)}catch(_){}if(demo||!upright||!d||!d.pts||d.pts.length<2||d.soft||d.et||d.wash||d.wet||(!m129&&s.absorb>.5))return;
 if(!d.ink||d.ink.solid||d.ink.etch||d.ink.chrome)return;/* chrome runs stay mirror-bright (reels): no dark settling wash over their streaks */const dye=!!DYEINK[d.ty],chr=!!d.ink.chrome;
 const col=typeof d.col==='string'&&d.col[0]==='#'?d.col:null;if(!col)return;
 const P=dpr,pts=d.pts;
 let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
 for(let i=0;i<pts.length;i+=3){const px=pts[i],py=pts[i+1],pr=pts[i+2]+2;if(px-pr<x0)x0=px-pr;if(py-pr<y0)y0=py-pr;if(px+pr>x1)x1=px+pr;if(py+pr>y1)y1=py+pr}
 const drag=d.drag574;if(drag){x0=Math.min(x0,drag.b[0]-1);y0=Math.min(y0,drag.b[1]-1);x1=Math.max(x1,drag.b[2]+1);y1=Math.max(y1,drag.b[3]+1)}
 if(rb){const mr=rb*(hd||1.15)*1.6+3;x0=Math.min(x0,ex-mr);y0=Math.min(y0,ey-mr);x1=Math.max(x1,ex+mr);y1=Math.max(y1,ey+mr)}
 const X=Math.max(0,Math.floor(x0*P)),Y=Math.max(0,Math.floor(y0*P)),w=Math.min(baked.c.width-X,Math.ceil((x1-x0)*P)),h=Math.min(baked.c.height-Y,Math.ceil((y1-y0)*P));
 if(w<3||h<4)return;
 const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
 x.setTransform(P,0,0,P,-X,-Y);x.lineCap='round';x.lineJoin='round';x.strokeStyle='#000';x.fillStyle='#000';
 for(let i=3;i<pts.length;i+=3){
  if(pts[i+2]<0||pts[i-1]<0)continue;
  x.lineWidth=Math.max(.7,(pts[i-1]+pts[i+2]))*1.02;
  x.beginPath();x.moveTo(pts[i-3],pts[i-2]);x.lineTo(pts[i],pts[i+1]);x.stroke();
 }
 if(drag)x.fill(drag.p);
 if(rb){
  const [dgx,dgy]=runDir(d),an=Math.atan2(dgy,dgx),bxC=ex+dgx*rb*.28,byC=ey+dgy*rb*.28;
  x.beginPath();x.ellipse(bxC,byC,rb*(hd||1.15),rb*(hd||1.15)*1.38,an-Math.PI/2,0,TAU);x.fill();
 }
 x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-in';
<<<<<<< Updated upstream
 if(dye)try{runTone531(d,s,ex,ey,rb||Math.max(1,pts[pts.length-1]))}catch(_){}
=======
>>>>>>> Stashed changes
 if(m129){v129Finish(m129,c,X,Y);freeC(c);return}
 const O=Math.min(1,(d.ov||0)+(s.wet?.4:0)),dark=lum(hex(col))<.3,str=(1-s.absorb)*dripLife()*(s.wet?1:.3)/* as much as the letter itself settles: light on a dry wall */;
 /* the run is where the ink pooled: it dries with more pigment per area than the letter, so darker - dyes a lot, paints less, chrome goes to a dark gunmetal */const deepCol=dye?dyeDeep(col,1.45+((dark?.72:.55)+.25*O)*.7):chr?mixHex(col,'#2b2f35',.68+.15*O):mixHex(col,'#000000',((dark?.4:.3)+.15*O)*Math.pow(1-lum(hex(col)),1.5));/* extra pigment makes a paint run richer, not greyer: a white or pale run dries as solid as the letter (reference photos) */
 /* the gradient runs along the run itself, from where it leaves the letter (the letter's own colour) to its end, so the
    join is invisible and it deepens smoothly instead of the whole run turning one darker colour */
 const ry0=pts[1],ry1=rb?ey+rb:pts[pts.length-2],g=x.createLinearGradient(0,ry0*P-Y,0,Math.max(ry0+20,ry1)*P-Y);
 /* fade from the SAME colour at zero alpha: fading from transparent black makes the in-between a semi-transparent grey,
    which is what turned light runs grey part-way down */g.addColorStop(0,rgbaOf(deepCol,0));
 g.addColorStop(.35,rgbaOf(deepCol,.25));
 g.addColorStop(1,deepCol);
 x.fillStyle=g;x.fillRect(0,0,w,h);
 bleedL.push({c,x:X,y:Y,t0:(d.st0||performance.now())+500,dur:8600,a:Math.min(1,(.95+.05*O)*str)});
}
/* FAST FLICK: when the hand whips off the wall the nib is still moving but leaving it — the line thins out and
   breaks into dry scratches along the exit direction. Slow lifts keep the blunt end. */
/* FLUNG INK: a loaded squeezer moving fast throws paint off the tip. On a hard flick at the end of a line, and at a sharp change
   of direction, drops fly on in the way the tip was going, as round dots and short teardrops that get smaller further out.
   Needs real squeeze (more past 100%) and speed; thick paint throws fewer, runny ink more. */
function flingK(){if(!pen.squeeze||pen.metal||pen.dauber||demo)return 0;const I=INK[pen.ink];if(!I||I.solid||I.etch)return 0;const sq=clamp(((pen.sat??0)-.72)/.73);if(sq<=0)return 0;let rn=.5;try{rn=inkProfile().runny}catch(_){}return sq*(.55+.6*rn)}
<<<<<<< Updated upstream
function flingDrops(x,y,ux,uy,v,k,n0){
 if(!playOn||pen._flickSpecks217===1)return flickSpecks217(x,y,ux,uy,v,k,n0);
 return flingDropsLegacy217(x,y,ux,uy,v,k,n0)
}
function fleckSize217(r0,far,j){return Math.max(.39,Math.min(3.2,r0*(.255-.19*far)*(.61+.66*j)))}
function fleckCanRun217(s,sz,k,rn,far){
 return sz>=.9&&far<.78&&k>.24&&s.absorb<.42&&s.rough<.44&&
  sz*(.72+.38*rn)*(1-s.absorb*.68-s.rough*.38)>.84
}
// Now and then a heavy fleck carries enough paint to let go and run down the wall.
// Bigger drops go further and faster, thick paint less far; it slows as it empties.
function fleckRun525(sz,rn,s,u){
 const load=clamp((sz-.9)/1.7),far=5+(12+58*load)*(.30+.70*u*u)*(.62+.55*rn);
 const length=Math.min(78,far*(1-s.absorb*.9)*(1-s.rough*.42));
 return {length,duration:.55+length/(17+20*load+12*rn)}
}
function flickSpecks217(x,y,ux,uy,v,k,n0){
 if(k<=0)return;
 const n=Math.min(18,Math.round(n0*k*(.6+Math.random()*.8)));
 if(n<1)return;
 const X=baked.x,col=darkSplat(curCol()),r0=pen.w*MM/2*curScale,candidates=[];
 X.save();X.fillStyle=col;
 for(let i=0;i<n;i++){
  const sp=(Math.random()-.5)*(.30+.32*clamp(v/2))*(i%4===0?1.65:1),ca=Math.cos(sp),sa=Math.sin(sp),
   dx=ux*ca-uy*sa,dy=ux*sa+uy*ca,far=Math.pow(Math.random(),1.6),d=r0*(1.2+far*(6+18*Math.min(1.5,v))),
   sz=fleckSize217(r0,far,Math.random()),px=x+dx*d,py=y+dy*d+(upright?far*far*r0*1.5:0),
   el=1+Math.min(.78,v*.46)*(1-far*.5);
  X.globalAlpha=.88+.12*Math.random();
  if(!v126Visible(px,py))continue;
  X.beginPath();X.ellipse(px,py,sz*el,sz,Math.atan2(dy,dx),0,TAU);X.fill();
  if(sz>1.1&&Math.random()<.30){X.globalAlpha=.62;X.lineCap='round';X.strokeStyle=col;X.lineWidth=sz*.40;
   X.beginPath();X.moveTo(px,py);X.lineTo(px-dx*sz*1.9,py-dy*sz*1.9);X.stroke()}
  if(sz>=.9&&far<.78)candidates.push({px,py,sz,el,dx,dy,far})
 }
 X.restore();
 // Only a few landed beads have enough liquid to run. The fine mist stays put.
 const long525=!playOn||pen._fleckRun525===1,most=long525?3:2;
 if(upright&&flowable()&&pen.ink!=='fluid'&&candidates.length&&(!stroke||(stroke.fleckRuns217||0)<most)){
  let rn=.5;try{rn=inkProfile().runny}catch(_){}
  candidates.sort((a,b)=>b.sz-a.sz||a.far-b.far);
  const G=gDir(),gm=Math.hypot(G.x,G.y)||1,gx=G.x/gm,gy=G.y/gm;
  let queued=0;
  for(const p of candidates){
   if(G.m<.18||queued>0&&n<(long525?6:10)||queued>=(long525?3:2)||stroke&&(stroke.fleckRuns217||0)>=most)break;
   const sf=surfAt(p.px,p.py);
   if(!fleckCanRun217(sf,p.sz,k,rn,p.far)||Math.random()>(long525?(queued?.22:.50):queued?.25:.63))continue;
   if(long525&&(fh[Math.floor(p.py/C)*GW+Math.floor(p.px/C)]||0)>.25)continue;/* it landed in the letter: it is part of that paint now */
   if(drips.some(q=>q.fleck217&&!q.dead&&Math.hypot(q.ox-p.px,q.y0s-p.py)<5))continue;
   const c=gx*p.dx+gy*p.dy,r=p.sz/Math.sqrt(1-c*c+c*c/(p.el*p.el)),
    rx=p.px+gx*r*.62,ry=p.py+gy*r*.62,before=drips.length;
   drip(rx,ry,.21,{ty:pen.ink,col:curCol(),r:Math.max(.45,p.sz*.32),rMax:Math.max(.50,p.sz*.40),
     force:1,delay:125+Math.random()*360,flickSource:1,v126Proof:1});
   if(drips.length<=before)continue;
   const q=drips.at(-1),travel=Math.min(16,Math.max(3.4,(2.5+p.sz*(3.25+rn*1.55))*(1-sf.absorb*.78-sf.rough*.38)));
   q.fleck217={length:travel,duration:.32+travel*.026,age:0,walk:0,w:Math.min(1.28,Math.max(.62,p.sz*.73)),col};
   if(long525)Object.assign(q.fleck217,fleckRun525(p.sz,rn,sf,Math.random()),{long:1,w:Math.min(2.2,Math.max(.8,p.sz*.80)),ph:Math.random()*6.3,y0:q.y});
   q.sx=q.ex=q.lx=q.x;q.sy=q.ey=q.ly=q.y;q.em=1;q.out=2;q.snap=1;q.v126Checked=1;q.settled=1;
   if(stroke)stroke.fleckRuns217=(stroke.fleckRuns217||0)+1;
   queued++;
  }
 }
 try{g3Mark(x-80,y-80,x+80,y+80,4)}catch(_){}
 dirty=true
}
function advanceFleck217(d,dt){
 const p=d.fleck217;
 if(down&&stroke?.sid===d.sid)return;
 const G=gDir(),gm=Math.hypot(G.x,G.y);
 if(G.m<.18||gm<.01){d.dead=1;return}
 p.age=Math.min(p.duration,p.age+dt);
 const t=p.age/p.duration,goal=p.length*(p.long?1-Math.pow(1-t,1.9)*(1+.9*t):t*t*(3-2*t));/* a long run starts gently and slows as it empties */
 // Sub-pixel steps check the photo mask, then draw one continuous short tail.
 let rem=goal-p.walk;
 if(rem<=1e-5){if(t>=1)d.dead=1;return}
 const L525=p.long&&ledgeLive()?LDG():null,shelf=L525?L525.y:0;
 const gx=G.x/gm,gy=G.y/gm,a=d.x,b=d.y;
 while(rem>1e-5){
  const step=Math.min(rem,.65),sway=p.long?.10*Math.sin(p.walk*.17+p.ph)*Math.sin(p.walk*.061+p.ph*2):0,x=d.x+(gx-gy*sway)*step,y=d.y+(gy+gx*sway)*step;
  if(!v126Visible(x,y)||shelf&&d.y<shelf&&y>=shelf){d.dead=1;break}
  d.x=x;d.y=y;p.walk+=step;rem-=step
 }
 if(d.x!==a||d.y!==b){
  const g=baked.x;g.save();g.setTransform(dpr,0,0,dpr,0,0);
  g.globalCompositeOperation='source-over';g.strokeStyle=p.col;g.globalAlpha=.90;g.lineCap='round';
  g.lineWidth=p.long?p.w*(.92-.34*Math.min(1,t*1.6)+.75*Math.max(0,1-p.walk/3.2)+.52*sm(clamp((p.walk/p.length-.86)/.12)))/* leaves the drop as a neck, thins as it goes, then rests in a small bead */:p.w*(.98-.43*t);g.beginPath();g.moveTo(a,b);g.lineTo(d.x,d.y);g.stroke();g.restore();
  dirty=true
 }
 if(t>=1)d.dead=1
}
function flingDropsLegacy217(x,y,ux,uy,v,k,n0){if(k<=0)return;const n=Math.min(18,Math.round(n0*k*(.6+Math.random()*.8)));if(n<1)return;const X=baked.x,col=darkSplat(curCol()),r0=pen.w*MM/2*curScale;X.save();X.fillStyle=col;
=======
function flingDrops(x,y,ux,uy,v,k,n0){if(k<=0)return;const n=Math.min(18,Math.round(n0*k*(.6+Math.random()*.8)));if(n<1)return;const X=baked.x,col=darkSplat(curCol()),r0=pen.w*MM/2*curScale;X.save();X.fillStyle=col;
>>>>>>> Stashed changes
 for(let i=0;i<n;i++){const sp=(Math.random()-.5)*(.30+.32*clamp(v/2))*(i%4===0?1.65:1),ca=Math.cos(sp),sa=Math.sin(sp),dx=ux*ca-uy*sa,dy=ux*sa+uy*ca,far=Math.pow(Math.random(),1.6),d=r0*(1.2+far*(6+18*Math.min(1.5,v))),sz=Math.max(.5,r0*(.42-.3*far)*(.6+Math.random()*.6)),px=x+dx*d,py=y+dy*d+(upright?far*far*r0*1.5:0),el=1+Math.min(1.2,v*.8)*(1-far*.5);
  X.globalAlpha=.88+.12*Math.random();X.beginPath();X.ellipse(px,py,sz*el,sz,Math.atan2(dy,dx),0,TAU);X.fill();
  /* V34: only a visibly deposited, sufficiently large flick can feed a short gravity run. */
  if(upright&&flowable()&&sz/MM>.48&&Math.random()<.24){const sf=surfAt(px,py),rh=rheoFor(pen.ink,pen.props,penRecipe()),st=rheoAt(rh,0,sf.wet),a=sz/MM,V=Math.min(12,Math.PI*a*a*el*Math.min(.85,a*.75)),G=gDir();if(sf.absorb<.6&&V>=.1*VK&&slideSpeed(rh,st,V,beadGeo(rh,V,Math.max(.12,a*.35),sf),gEffOf(G.m),sf)>0){const gm=Math.hypot(G.x,G.y)||1,rx=px+G.x/gm*sz*.65,ry=py+G.y/gm*sz*.65;const before=drips.length;drip(rx,ry,V/VK,{ty:pen.ink,col:curCol(),r:Math.max(.45,sz*.25),rMax:Math.max(.6,sz*.42),w:Math.max(2,sz*2),rh,delay:180+Math.random()*650,maxT:Math.max(5,Math.min(34,sz*5)),flickSource:1,v126Proof:1});if(drips.length>before){const q=drips[drips.length-1];q.sx=q.ex=q.lx=q.x;q.sy=q.ey=q.ly=q.y;q.em=1;q.out=2;q.snap=1;q.fq=.04;}}}
  /* some leave a short thinning tail back toward the pen */if(sz>1&&Math.random()<.45){X.globalAlpha=.7;X.lineCap='round';X.strokeStyle=col;X.lineWidth=sz*.55;X.beginPath();X.moveTo(px,py);X.lineTo(px-dx*sz*(2+3*Math.random()),py-dy*sz*(2+3*Math.random()));X.stroke()}
}
 X.restore();try{g3Mark(x-80,y-80,x+80,y+80,4)}catch(_){}}
function cornerFling(b,ivx,ivy){const S=stroke;if(!S)return;const iv=Math.hypot(ivx,ivy);if(iv<.05)return;const ux=ivx/iv,uy=ivy/iv,now=performance.now();
 if(S.pT==null){S.pux=ux;S.puy=uy;S.pv=iv;S.pT=now;return}if(now-S.pT<35)return;const k=flingK(),fm=window.__flingMin??.72,dot=ux*S.pux+uy*S.puy,speed=clamp((S.pv-fm)/(fm*.9)),turn=clamp((.55-dot)/1.55);
 if(k>0&&speed>0&&turn>0&&(!S.flT||now-S.flT>300)){S.flT=now;flingDrops(b.x,b.y,S.pux,S.puy,S.pv,k*speed*(.75+.79*turn),Math.round(8+8*turn))}
 S.pux=ux;S.puy=uy;S.pv=iv;S.pT=now}
function flickTail(){const S=stroke,P=S.sp||last;if(!P||demo||pen.metal||pen.dauber||markerContact500(pen,playOn))return;const v=S.v||0;{const fm=window.__flingMin??.72,speed=clamp((v-fm)/(fm*.85)),k=flingK();if(speed>0&&k>0&&Math.random()<.4+.55*speed){const vm=Math.hypot(S.vx||0,S.vy||0);if(vm>.001)flingDrops(P.x,P.y,S.vx/vm,S.vy/vm,v,k*speed*1.35,14)}}if(v<(window.__flickMin??.85))return;if(pen.ink!=='fluid'&&(pen.squeeze||pen.tip==='round'||pen.tip==='bullet'))return;
 const vm=Math.hypot(S.vx||0,S.vy||0)||1,ux=(S.vx||0)/vm,uy=(S.vy||0)/vm,nx=-uy,ny=ux,r0=pen.w*MM/2*curScale*.92,len=Math.min(130,(v-.55)*48)*(.8+Math.random()*.4),n=Math.max(3,Math.min(9,Math.round(r0/1.6)+2)),X=stk.x,solid=INK[pen.ink].solid,dry=solid?1.4:1;
 const curl=(Math.random()-.5)*.35;X.save();X.lineCap='round';
 for(let j=0;j<n;j++){const o=(j/(n-1)*2-1),stop=(1-Math.abs(o)*.55)*(.45+Math.random()*.55),w=Math.max(.45,r0*2/n*1.35);let px=P.x+nx*o*r0*.85,py=P.y+ny*o*r0*.85,on=true;
  X.strokeStyle=pen.multi?pen.multi[(j*pen.multi.length/n)|0]:curCol();
  for(let t=0;t<stop;t+=2/len){const t2=Math.min(stop,t+2/len),a=curl*t2*t2,cx=ux*Math.cos(a)-uy*Math.sin(a),cy=ux*Math.sin(a)+uy*Math.cos(a),sq=1-t2*.55,
    qx=P.x+cx*len*t2+nx*o*r0*.85*sq,qy=P.y+cy*len*t2+ny*o*r0*.85*sq;
   /* dry-out: gaps get more frequent toward the end of each strand */if(Math.random()<.06+Math.pow(t2/stop,2)*.55*dry)on=!on;
   if(on){X.globalAlpha=Math.min(1,1.15-t2*.6);X.lineWidth=w*(1-t2*.75);X.beginPath();X.moveTo(px,py);X.lineTo(qx,qy);X.stroke()}px=qx;py=qy}}
 X.restore();S.x0=Math.min(S.x0,P.x-len-r0);S.y0=Math.min(S.y0,P.y-len-r0);S.x1=Math.max(S.x1,P.x+len+r0);S.y1=Math.max(S.y1,P.y+len+r0)}
/* flow / squeeze at 100%+ on a dry upright wall: a few runs break off the lower edge of the stroke when you lift —
   sparser than on a wet wall, more the further past 100% you've pushed it */
/* WET-ON-WET BLEED: hold the nib still on a line of another colour that's still wet and the new colour seeps into it —
   feathered tongues that follow the old paint (they stop at its edge), the longer you hold, the further they go */
/* a rag, roller or jet passing over a run that's still moving: a rag or solvent soaks the head up and the run stops dead; the roller
   paints it over; the jet blasts it on down the wall, thinned */
function liveRunHit(a,b,mode){const R0=mode==='paint'?26:mode==='jet'?18:16,mx=b.x-a.x,my=b.y-a.y;for(const d of drips){if(d.dead||d.soft||!d.em)continue;const dx=d.x-b.x,dy=d.y-b.y;if(dx*dx+dy*dy>(R0+d.r)*(R0+d.r))continue;
 if(mode==='jet'){d.vol*=.45;d.spd=(d.spd||0)+120;d.wet=1}else{d.vol*=mode==='paint'?0:.15;if(d.vol<.06){d.vol=-1;d.dead=1}d.lx=d.x;d.ly=d.y}}}
function wetBleed(x,y,dw){const nc=curCol();if(!nc||nc[0]!=='#')return;const r0=R();let oc=null,wv=0;
 for(let i=0;i<10&&!oc;i++){const a=i/10*TAU,dd=r0*(1.2+Math.random()*1.3),px=x+Math.cos(a)*dd,py=y+Math.sin(a)*dd,c=colG[inkCell(px,py)],w=wetAt(px,py);if(c&&typeof c==='string'&&c[0]==='#'&&c!==nc&&w>.25){oc=c;wv=w}}
 if(!oc)return;const rad=r0*(1.5+Math.min(4,dw*2.2)),P=dpr,D=Math.ceil(rad*2*P)+4,t=tcan(D,'wb'),X=Math.round((x-rad)*P)-2,Y=Math.round((y-rad)*P)-2,cc=hex(nc);
 t.x.setTransform(1,0,0,1,0,0);t.x.globalCompositeOperation='source-over';t.x.clearRect(0,0,D,D);
 for(let i=0;i<5;i++){const a=Math.random()*TAU,dd=r0*1.5+Math.random()*Math.max(0,rad-r0*1.5),cx=(x+Math.cos(a)*dd)*P-X,cy=(y+Math.sin(a)*dd)*P-Y,rr=r0*(.45+Math.random()*.9)*P,g=t.x.createRadialGradient(cx,cy,0,cx,cy,rr);g.addColorStop(0,`rgba(${cc[0]},${cc[1]},${cc[2]},${(.34*wv).toFixed(3)})`);g.addColorStop(1,`rgba(${cc[0]},${cc[1]},${cc[2]},0)`);t.x.fillStyle=g;t.x.fillRect(cx-rr,cy-rr,rr*2,rr*2)}
 t.x.globalCompositeOperation='destination-in';t.x.drawImage(idm.c,X,Y,D,D,0,0,D,D);t.x.globalCompositeOperation='source-over';
 const b=baked.x;b.save();b.setTransform(1,0,0,1,0,0);b.drawImage(t.c,X,Y);b.restore();
 const ci=inkCell(x+(Math.random()-.5)*rad,y+(Math.random()-.5)*rad);if(colG[ci]&&colG[ci]!==nc&&typeof colG[ci]==='string'&&colG[ci][0]==='#')colG[ci]=mixHex(colG[ci],nc,.2);dirty=true}

// A cured pigment layer can lift the leading edge of the next nib for a
// moment. Only the new film gets a short transfer loss. No tint is fetched,
// and the underlying film is neither displaced nor redrawn as wet paint.
function railCrossSites215(P,r,read,verify){
 const hits=[],stride=1.5,minOutside=Math.max(2.6,Math.min(5,r*.37)),
  rise=Math.max(2.4,Math.min(5.5,r*.37)),sep=Math.max(7,Math.min(20,r*.82));
 let out=0,old=0,px,py,n=0;
 for(let k=2;k+1<P.length&&hits.length<16&&n<2200;k+=2){
  const ax=P[k-2],ay=P[k-1],dx=P[k]-ax,dy=P[k+1]-ay,len=Math.hypot(dx,dy);
  if(len<.15)continue;
  const u=dx/len,v=dy/len,count=Math.ceil(len/stride),step=len/count;
  for(let j=1;j<=count&&hits.length<16&&n++<2200;j++){
   const x=ax+dx*j/count,y=ay+dy*j/count,sid=read(x,y);
   if(!sid){out+=step;old=0;px=x;py=y;continue}
   // Only an entry from clear of the old stroke. Never texture a path
   // just following the same ridge or a stroke that starts on it.
   if(!old&&out>=minOutside&&read(x+u*rise,y+v*rise)===sid){
    let lo=0,hi=1;
    for(let i=0;i<4;i++){const m=(lo+hi)*.5;if(read(px+(x-px)*m,py+(y-py)*m)===sid)hi=m;else lo=m}
    const cx=px+(x-px)*hi,cy=py+(y-py)*hi;
    const floor=rise+1.6,wing=2.3;
    // At a true transverse crossing, both wings have crossed a small
    // distance ahead and were outside a little behind. A skim doesn't.
    const probes=[-wing,wing];
    if(probes.every(f=>read(cx+u*floor-v*f,cy+v*floor+u*f)===sid&&
      read(cx-u*floor-v*f,cy-v*floor+u*f)!==sid)&&
      !hits.some(q=>Math.hypot(cx-q[0],cy-q[1])<sep)){
     const q=verify(cx+u*rise,cy+v*rise,sid,u,v);
     if(q>0)hits.push([cx,cy,u,v,q]);
    }
   }
   old=sid;out=0;px=x;py=y;
  }
 }
 return hits
}
function primeRailCross215(s,ink){
 if(demo||!stroke||!ink||ink.comp!=='source-over'||ink.chrome||ink.future||ink.etch||
  ink.solid||isDyeInk(ink)||s.wet||pen.multi||pen.ink==='fluid')return;
 if(playOn){if(pen._railCross215===1&&pen._railSites215?.length)stroke.railSites215=pen._railSites215;return}
 const P=stroke.pts,r=Math.max(.9,R());if(P?.length<6)return;
 const raised=Object.values(INK),read=(x,y)=>{
  const sid=v126InkAt(x,y);
  return sid>0&&sid<stroke.sid?sid:0
 };
 const verify=(x,y,sid,u,v)=>{
  if(!v126Visible(x,y))return 0;
  // The moisture grid records the body of a mark, not every feathered
  // edge. Look a little farther into the same owned stroke before calling
  // it cured; do not suppress a dry crossing because of adjacent wetness.
  const scan=Math.max(9,Math.min(26,r*1.25+C));
  for(let d=0;d<=scan;d+=2.6)for(const side of [0,-2.5,2.5]){
   const X=x+u*d-v*side,Y=y+v*d+u*side;
   if(read(X,Y)===sid&&(wg[inkCell(X,Y)]||0)>.075)return 0;
  }
  // idm is the actual stamped footprint and ink family (not the wider
  // coarse film grid). Reject see-through liquids and stale ownership.
  const a=idm.x.getImageData(Math.floor(x*dpr),Math.floor(y*dpr),1,1).data,
   k=raised[Math.round(a[0]/20)-1];
  if(a[3]<150||!k||k.chrome||k.raise<.11||isDyeInk(k))return 0;
  return Math.min(.25, .115+k.raise*.32)
 };
 const sites=railCrossSites215(P,r,read,verify).map(([x,y,u,v,a])=>[x/W,y/H,u,v,a]);
 if(sites.length){stroke.railSites215=sites;if(recCur)recCur.railSites215=sites}
}
function applyRailCross215(){
 const sites=stroke?.railSites215;if(!sites?.length)return;
 const g=stk.x,r=Math.max(.9,R()),a=Math.max(1.05,Math.min(4.1,r*.27)),
  b=Math.max(.88,Math.min(13,r*.77));
 g.save();g.setTransform(dpr,0,0,dpr,0,0);g.globalCompositeOperation='destination-out';
 for(const [x,y,u,v,q] of sites){
  g.save();const advance=a*.73;
  g.translate(x*W+u*advance,y*H+v*advance);g.rotate(Math.atan2(v,u)-.15);g.scale(a,b);
  const grad=g.createRadialGradient(0,0,0,0,0,1);
  grad.addColorStop(0,'rgba(0,0,0,'+q+')');
  grad.addColorStop(.38,'rgba(0,0,0,'+q*.75+')');
  grad.addColorStop(.72,'rgba(0,0,0,'+q*.26+')');
  grad.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=grad;g.fillRect(-1,-1,2,2);
  g.restore()
 }
 g.restore()
}

// On a sustained retrace the nib moves some of the first pass sideways.
// Separation at the two thin banks is visible even with identical pigment.
function retraceSites220(P,r,read){
 const result=[],stride=Math.max(2.4,r*.24),reach=Math.max(1.7,r*.48),min=Math.max(24,r*3.4);
 let run=[],length=0,last=null,sid=0,wet=0,walk=0,prevX,prevY,ux=0,uy=0,n=0;
 const flush=()=>{
  if(length>=min&&run.length>=6&&result.length<4){
   const pts=run.filter((q,i)=>i===0||i===run.length-1||i%Math.max(1,Math.ceil(run.length/19))===0);
   result.push({pts,wet:wet/run.length});
  }
  run=[];last=null;length=0;sid=0;wet=0;
 };
 for(let i=2;i+1<P.length&&n<1700&&result.length<4;i+=2){
  const ax=P[i-2],ay=P[i-1],dx=P[i]-ax,dy=P[i+1]-ay,len=Math.hypot(dx,dy);
  if(len<.08)continue;
  const u=dx/len,v=dy/len;
  for(let j=stride-walk;j<=len&&n++<1700&&result.length<4;j+=stride){
   const x=ax+u*j,y=ay+v*j,h=read(x,y),p=h?read(x-v*reach,y+u*reach):null,q=h?read(x+v*reach,y-u*reach):null;
   const good=h&&p&&q&&h.sid===p.sid&&h.sid===q.sid;
   if(!good||(sid&&(h.sid!==sid||u*ux+v*uy<.79||Math.hypot(x-prevX,y-prevY)>stride*1.6)))flush();
   if(good&&result.length<4){
    if(last)length+=Math.hypot(x-last[0],y-last[1]);
    last=[x,y];run.push(last);sid=h.sid;wet+=Math.min(h.w,p.w,q.w);
   }
   prevX=x;prevY=y;ux=u;uy=v;
  }
  walk=(walk+len)%stride;
 }
 flush();return result
}
function primeRetrace220(s,ink){
 if(demo||!stroke||!ink||ink.comp!=='source-over'||ink.chrome||ink.future||ink.etch||ink.solid||
    isDyeInk(ink)||s.wet||s.absorb>.24||s.rough>.31||pen.metal||pen.dauber||pen.multi||
    !['oil','alcpaint','water'].includes(pen.ink))return;
 if(playOn){if(pen._wetRetrace220===1&&pen._retraceSpans220?.length)stroke.retraceSpans220=pen._retraceSpans220;return}
 const P=stroke.pts,r=Math.max(.9,R()),col=curCol();if(!P||P.length<8||!/^#[0-9a-f]{6}$/i.test(col))return;
 const rgb=hex(col),matching=new Map(),types=Object.keys(INK);
 const read=(x,y)=>{
  const sid=v126InkAt(x,y);
  if(!sid||sid>=stroke.sid||!v126Visible(x,y))return null;
  const i=inkCell(x,y),w=wg[i]||0,ty=types[(inkG[i]||0)-1];
  if(w<.32||!['oil','alcpaint','water'].includes(ty))return null;
  let same=matching.get(sid);
  if(same===undefined){
   const c=strokeTints151.get(sid)||colG[i];
   same=!!c&&/^#[0-9a-f]{6}$/i.test(c)&&hex(c).reduce((v,z,j)=>v+Math.abs(z-rgb[j]),0)<=27;
   matching.set(sid,same)
  }
  return same?{sid,w}:null
 };
 const spans=retraceSites220(P,r,read).map(q=>[clamp(q.wet),...q.pts.flatMap(([x,y])=>[x/W,y/H])]);
 if(!spans.length)return;
 stroke.retraceSpans220=spans;
 if(recCur)recCur.retraceSpans220=spans;
}
function applyRetrace220(){
 const spans=stroke?.retraceSpans220;if(!spans?.length)return;
 const D=dpr,r=Math.max(.9,R()),col=curCol();if(!/^#[0-9a-f]{6}$/i.test(col))return;
 const light=lum(hex(col)),thick=mixHex(col,light>.52?'#1e262b':'#080a0b',light>.52?.15:.24),
  lip=mixHex(col,light>.52?'#c3d0d5':'#829098',light>.52?.12:.29);
 for(const [wt,...q] of spans){
  const pts=[];
  for(let i=0;i<q.length;i+=2)pts.push([q[i]*W,q[i+1]*H]);
  if(pts.length<2)continue;
  const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),pad=r+4;
  const X=Math.max(0,Math.floor((Math.min(...xs)-pad)*D)),Y=Math.max(0,Math.floor((Math.min(...ys)-pad)*D)),
   w=Math.min(stk.c.width,Math.ceil((Math.max(...xs)+pad)*D))-X,h=Math.min(stk.c.height,Math.ceil((Math.max(...ys)+pad)*D))-Y;
  if(w<2||h<2||w*h>850000)continue;
  const m=document.createElement('canvas'),layer=document.createElement('canvas');m.width=layer.width=w;m.height=layer.height=h;
  const g=m.getContext('2d'),out=layer.getContext('2d');
  const bearings=pts.map((p,i)=>{
   const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],x=b[0]-a[0],y=b[1]-a[1],d=Math.hypot(x,y)||1;return [-y/d,x/d];
  });
  const point=(i,off)=>[pts[i][0]+bearings[i][0]*off,pts[i][1]+bearings[i][1]*off];
  const draw=(offset,width,strength,color)=>{
   const first=pts[0],end=pts.at(-1),v=wt*.55+.45;
   const path=(n)=>{g.beginPath();g.moveTo(...point(0,n));for(let i=1;i<pts.length;i++)g.lineTo(...point(i,n));g.stroke()};
   // Taper both ends so the pass blends back into the full stroke.
   const fade=g.createLinearGradient(first[0],first[1],end[0],end[1]);
   for(const [x,a] of [[0,0],[.12,.68],[.24,1],[.77,.91],[.88,.56],[1,0]])fade.addColorStop(x,'rgba(255,255,255,'+a+')');
   g.setTransform(D,0,0,D,-X,-Y);g.strokeStyle=fade;g.globalAlpha=strength*v;g.lineWidth=width;g.lineCap='round';g.lineJoin='round';path(offset);
   g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;
   g.globalCompositeOperation='destination-in';g.drawImage(stk.c,X,Y,w,h,0,0,w,h);
   out.globalCompositeOperation='copy';
   if(color){out.fillStyle=color;out.fillRect(0,0,w,h)}else out.drawImage(bg.c,X,Y,w,h,0,0,w,h);
   out.globalCompositeOperation='destination-in';out.drawImage(m,0,0);
   const b=baked.x;b.save();b.setTransform(1,0,0,1,0,0);b.globalAlpha=1;b.globalCompositeOperation='source-over';b.drawImage(layer,X,Y);b.restore();
   g.globalCompositeOperation='source-over';g.clearRect(0,0,w,h);
  };
  // Two low banks stay inside the old mark. Borrow a little of the actual
  // wall colour down the centre, rather than drawing a bright outline.
  const band=Math.max(.75,Math.min(3.2,r*.18)),off=Math.max(1.0,Math.min(6.7,r*.39));
  draw(-off,band,.43,thick);draw(off,band,.35,lip);
  draw(0,Math.max(1.25,Math.min(6.9,r*.45)),.075,null);
  draw(0,Math.max(.75,Math.min(3.5,r*.23)),.090,null);
  freeC(m);freeC(layer);
 }
}
