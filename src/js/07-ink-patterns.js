/* ---------- ink patterns: ink colour with surface-height holes ---------- */
const IP_MAT=new DOMMatrix([1/dpr,0,0,1/dpr,0,0]);
<<<<<<< Updated upstream
// The pool of sodium light stays registered to the photograph across crops.
let sodium145=null;
function lampMap145(){
 const b=bands[0],im=phFor('night');
 if(!b||!im)return null;
 if(sodium145&&sodium145.b===b&&sodium145.rev===grainV)return sodium145;
 const q=photoRect('night',im,b.w,b.h);
 return sodium145={b,rev:grainV,x:b.x+q.x+.078*q.w,y:b.y+q.y+.119*q.h,r:.67*q.w,cache:new Map()}
}
// The floodlight throws down the boards. Use the same moving-centre
// gradient for the brush and an analytic sample for individual run pixels.
function sodiumGrad175(g,X,Y,R){
 return g.createRadialGradient(X,Y,0,X+.075*R,Y+.34*R,R)
}
function sodiumRange175(f,x,y){
 const a=(x-f.x)/f.r,b=(y-f.y)/f.r,p=.075*a+.34*b,k=1-.075*.075-.34*.34;
 return Math.min(1,(Math.sqrt(p*p+k*(a*a+b*b))-p)/k)
}
function paint145(c,x,y,ctx,scale=1,ox=0,oy=0){
 if(typeof c!=='string'||c.length!==7||c[0]!=='#')return c;
 const f=lampMap145();if(!f)return c;
 let pal=f.cache.get(c);
 if(!pal){
  if(f.cache.size>=80)f.cache.clear();
  const [r,g,b]=hex(c);
  const albedo=(.3*r+.6*g+.1*b)/255,neutral=Math.min(r,g,b)/255;
  pal=Array.from({length:97},(_,i)=>{
   const t=i/96,k=(1-sm(t))*(1-.34*t),hot=1-sm(Math.min(1,t*2.4));
   const spill=(.18+.82*albedo)*k;
   const R=r*(.89+.45*k)+29*spill+10*hot*neutral;
   const G=g*(.93-.17*k)+12*spill+39*hot*neutral;
   const B=b*(.99-.72*k)+3*spill+55*hot*neutral;
   return '#'+[R,G,B].map(a=>Math.round(clamp(a,0,255)).toString(16).padStart(2,'0')).join('')
  });f.cache.set(c,pal)
 }
 if(!ctx)return pal[Math.round(96*sodiumRange175(f,x,y))]||c;
 if(ctx===stk.x&&scale===1&&pal.gradient145)return pal.gradient145;
 const X=f.x*scale-ox,Y=f.y*scale-oy,g=sodiumGrad175(ctx,X,Y,f.r*scale);
 for(let i=0;i<=96;i+=6)g.addColorStop(i/96,pal[i]);
 if(ctx===stk.x&&scale===1)pal.gradient145=g;
 return g
}
// Match the parent paint's coverage over the local hoarding colour.
 // Blend once, so repeated stamps cannot turn translucent white solid.
const nightCoverage157=new Map();
function rememberNight157(st,s,ink){
 if(s.id!=='night'||s.wet||pen.multi||![INK.oil,INK.alcpaint,INK.water].includes(ink)||ink.comp!=='source-over')return;
 const a=st.v129Alpha;
 if(!(a>0))return;
 nightCoverage157.set(st.sid,{ty:pen.ink,a,base:lowCol(s),silver:silverFinishActive()?silverTable171(s):null});
 if(nightCoverage157.size>256)nightCoverage157.delete(nightCoverage157.keys().next().value)
}
function nightFilm157(d,c,x,y){
 const m=nightCoverage157.get(d.sid);
 const clean=m&&m.ty===d.ty&&!d.wet&&!d.pk&&!d.mx&&typeof m.base==='string'&&m.base[0]==='#'&&typeof c==='string'&&c[0]==='#';
 let lit=paint145(clean?m.base:c,x,y);
 if(clean&&m.silver&&typeof lit==='string'&&lit[0]==='#'){
  const u=.28*W,v=H,t=clamp((x*u+y*v)/(u*u+v*v));
  lit=mixHex(lit,m.silver.table[Math.round(t*255)],m.silver.amount);
  const f=lampMap145();if(f)lit=mixHex(lit,'#ffcd72',.48*(1-sm(sodiumRange175(f,x,y))))
 }
 if(!m||m.ty!==d.ty||d.wet||typeof lit!=='string'||lit[0]!=='#')return lit;
 if(m.a>=1)return lit;const lamp=lampMap145();if(!lamp)return lit;
 if(!lamp.wall157){
  const g=document.createElement('canvas');g.width=96;g.height=Math.max(1,Math.round(96*H/W));
  const ctx=g.getContext('2d');ctx.drawImage(bg.c,0,0,g.width,g.height);
  lamp.wall157=ctx.getImageData(0,0,g.width,g.height)
 }
 const wall=lamp.wall157,i=4*(clamp(Math.floor(y/H*wall.height),0,wall.height-1)*wall.width+clamp(Math.floor(x/W*wall.width),0,wall.width-1));
 return '#'+hex(lit).map((v,j)=>Math.round(v*m.a+wall.data[i+j]*(1-m.a)).toString(16).padStart(2,'0')).join('')
}
function nightBead145(d,c){if(cur&&cur.id==='tube')return tubeLit(c);
 return cur&&cur.id==='night'&&v120DripEligible(d)?nightFilm157(d,c,d.lx??d.x,d.ly??d.y):c
}
/*rl-tube-light*/const TUBE_LIGHT=[.95,.92,.80];function tubeLit(c){if(typeof c!=='string'||c[0]!=='#'||c.length!==7)return c;const r=parseInt(c.slice(1,3),16),g=parseInt(c.slice(3,5),16),b=parseInt(c.slice(5,7),16),y=.3*r+.59*g+.11*b,L=TUBE_LIGHT,f=v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0');return '#'+f((r+(y-r)*.08)*L[0])+f((g+(y-g)*.08)*L[1])+f((b+(y-b)*.08)*L[2])}function inkPat(s,col,q){col=alcoholGlassColor192(s,INK[pen?.ink],col);if(s.id==='tube')col=tubeLit(col);
 if(s.id==='night')return paint145(col,0,0,stk.x);
=======
function inkPat(s,col,q){
>>>>>>> Stashed changes
 // At zero threshold every sticker texel is opaque. Skip tile creation for previews and dots.
 if(s.id==='sticker'&&q===0)return col;
 const qk=Math.round(clamp(q)*20)/20,key=col+'|'+qk;if(s.pats[key])return s.pats[key];{const ks=Object.keys(s.pats);if(ks.length>160)for(const k of ks.slice(0,40))delete s.pats[k]}
 const c=document.createElement('canvas');c.width=c.height=TS;const x=c.getContext('2d'),im=x.createImageData(TS,TS),rgb=hex(col),lo=qk*1.15-.16;
 for(let k=0;k<s.h.length;k++){const a=clamp((s.h[k]-lo)/.14);im.data[k*4]=rgb[0];im.data[k*4+1]=rgb[1];im.data[k*4+2]=rgb[2];im.data[k*4+3]=255*a*a*(3-2*a)}
 x.putImageData(im,0,0);const p=stk.x.createPattern(c,'repeat');p.setTransform(IP_MAT);return s.pats[key]=p}
function isOpaqueInk(ink){return ink===INK.oil||ink===INK.alcpaint||ink===INK.water||ink===INK.fluid||ink===INK.solid}
function inkAlpha(ink,s){if(isOpaqueInk(ink)){let cv=1;try{cv=Math.min(1,.28+.86*inkProfile().cover)}catch(_){}/* Cover rating: a lean paint (low pigment load) lets the wall show through */return ((!s.wet||pen.ruff)?1:ink.wthin)*cv}if(ink.gloss)return (s.absorb>.3||lum(s.mean)>.6?.97:.8)*(s.wet&&!pen.ruff?ink.wthin:1);return ink.opacity*(s.wet&&!pen.ruff?ink.wthin:1)*(ink.comp!=='multiply'&&!ink.chrome&&lum(s.mean)<.3&&pen.brand!=='REF'?.88:1)}

