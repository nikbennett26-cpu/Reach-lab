// Saturated alcohol-dye pools darken as the film sets. Put the same
// footprint into the buried stain so buffing reveals where dye collected.
function alcoholDye197(ty,pr){
 return (ty==='alcohol'||ty==='stain'||ty==='bleed'||ty==='flow')&&
   (!pr?.base||pr.base==='alcohol');
}
function alcoholBuff197(ty,pr,b){
 if(!alcoholDye197(ty,pr))return b;
 // The violet stainer is all dye: the top wipes off as usual, what soaked in stays. hold .99 marks it on the wall for ghostLift202.
 if(pr&&pr.stainer)return {...b,lift:Math.min(b.lift,.5),ghost:1,hold:.99,bite:.8,tint:pr.ghostDye};
 // Keep unusually resistant brews stronger, never reset their profile.
 return {...b,lift:Math.min(b.lift,.48),ghost:Math.max(b.ghost,.79),
  hold:Math.max(b.hold,.74),bite:Math.max(b.bite,.30)};
}
function concentrationTints197(col){
 const rgb=hex(col),hi=Math.max(...rgb,20);
 const css=v=>'#'+v.map(x=>Math.round(clamp(x,0,255)).toString(16).padStart(2,'0')).join('');
 // Transmit the dominant hue preferentially; do not stamp neutral black.
 // A red dye stays red however deep it lies: it goes crimson, where blue and violet go nearly black.
 const warm=clamp((rgb[0]-Math.max(rgb[1],rgb[2]))/hi);
 return {filter:css(rgb.map(v=>7+22*warm+(58+88*warm)*Math.pow(v/hi,.88))),ghost:css(rgb.map(v=>v*.68))};
}
function concentrationSites197(s,R0){
 const a=[],p=s.pts||[];
 const add=(x,y,r,k)=>{
  if(!Number.isFinite(x+y+r+k)||k<.23||r<.45||a.length>160)return;
  a.push([x,y,clamp(r,R0*.34,R0*1.16),clamp(k,.28,1)])
 };
 for(const [x,y,r] of s.pools||[])add(x,y,r*.72,.88);
 const prev= Math.max(2,Math.round(R0/2.8))*2,step=Math.max(2,Math.ceil(p.length/420)*2);
 for(let i=0;i+1<p.length;i+=step){
  const lo=Math.max(0,i-prev),hi=Math.min(p.length-2,i+prev),x=p[i],y=p[i+1];
  const ax=x-p[lo],ay=y-p[lo+1],bx=p[hi]-x,by=p[hi+1]-y,
   la=Math.hypot(ax,ay),lb=Math.hypot(bx,by),feed=clamp(s.sqz?.[i>>1]??.75);
  const bend=la>R0*.23&&lb>R0*.23?clamp(.82-(ax*bx+ay*by)/(la*lb)):0;
  const load=clamp(s.pw?.[i>>1]??0),power=load*.77+bend*(.42+.29*feed);
  if(power>.30)add(x,y,R0*(.42+.18*bend+.14*load),power);
 }
 if(s.wetOrder194&&s.cover187?.length){
  const [x,y]=s.cover187[s.cover187.length>>1];
  const hasPooling=a.some(q=>Math.hypot(q[0]-x,q[1]-y)<R0*1.6);
  if(hasPooling)add(x,y,R0*.64,.62);
 }
 a.sort((u,v)=>v[3]-u[3]);
 const out=[];
 for(const q of a){
  if(out.length>=Math.max(2,Math.min(9,Math.round(p.length/26)+1)))break;
  if(out.every(o=>Math.hypot(o[0]-q[0],o[1]-q[1])>R0*1.42))out.push(q)
 }
 return out;
}
// Follow the nearest part of the path. Soft uneven shoulders connect
// the dense deposit to the stroke instead of leaving a stamped circle.
function concentrationAxis199(p,x,y,r){
 const n=p.length>>1;if(n<2)return Math.PI*.5;
 const stride=Math.max(1,Math.ceil((n-1)/180));
 let best=Infinity,at=-1,u=0,v=1;
 const look=(i,j)=>{
  const ax=p[i*2],ay=p[i*2+1],dx=p[j*2]-ax,dy=p[j*2+1]-ay,d=dx*dx+dy*dy;
  if(!(d>.0225))return;
  const t=clamp(((x-ax)*dx+(y-ay)*dy)/d),ex=x-ax-dx*t,ey=y-ay-dy*t,k=ex*ex+ey*ey;
  if(k>=best)return;
  best=k;at=i;u=dx;v=dy
 };
 for(let i=0;i<n-1;i+=stride)look(i,Math.min(n-1,i+stride));
 if(stride>1&&at>=0){
  const i0=Math.max(0,at-stride),i1=Math.min(n-1,at+stride*2);
  best=Infinity;for(let i=i0;i<i1;i++)look(i,i+1)
 }
 if(at<0)return Math.PI*.5;
 let a=at,b=at+1;
 const lim=Math.min(12,Math.max(3,Math.ceil(r)));
 while(a>0&&at-a<lim&&Math.hypot(p[2*a]-p[2*at],p[2*a+1]-p[2*at+1])<r*.9)a--;
 while(b<n-1&&b-at<lim&&Math.hypot(p[2*b]-p[2*at+2],p[2*b+1]-p[2*at+3])<r*.9)b++;
 const sx=p[2*b]-p[2*a],sy=p[2*b+1]-p[2*a+1];
 return Math.hypot(sx,sy)>r*.35&&sx*u+sy*v>0?Math.atan2(sy,sx):Math.atan2(v,u)
}
function concentrationLobes199(s,sites){
 const p=s.pts||[],out=[];
 for(let i=0;i<sites.length;i++){
  const [x,y,r,k]=sites[i],t=concentrationAxis199(p,x,y,r),dx=Math.cos(t),dy=Math.sin(t);
  const seed=(Math.imul((x*31)|0,73856093)^Math.imul((y*31)|0,19349663)^Math.imul(i+1,83492791))>>>0;
  const j=(seed&255)/255,h=((seed>>>8)&255)/255;
  const add=(along,across,a,b,turn,alpha)=>{
   const q=t+turn,A=a*r,B=b*r,cs=Math.cos(q),sn=Math.sin(q);
   out.push({x:x+r*(along*dx-across*dy),y:y+r*(along*dy+across*dx),A,B,q,alpha,
    ex:Math.hypot(A*cs,B*sn),ey:Math.hypot(A*sn,B*cs)})
  };
  add(.03+(j-.5)*.24,(h-.5)*.21,1.43+.24*j,.61+.11*h,(h-.5)*.18,.46+.25*k);
  add(-.70-.23*j,.06+.13*h,.88+.31*h,.41+.12*j,-.15+.17*h,.17+.24*k);
  add(.71+.34*h,-.14+.17*j,.94+.26*j,.37+.13*h,.13-.15*j,.15+.23*k)
 }
 return out
}
// A dense patch has a wide, uneven footprint. The strongest part is off-centre
// and overlaps two softer shoulders; none are thin enough to read as a stripe.
function concentrationClouds201(s,sites){
 const pts=s.pts||[],out=[];
 for(let i=0;i<sites.length;i++){
  const [x,y,r,k]=sites[i],t=concentrationAxis199(pts,x,y,r),dx=Math.cos(t),dy=Math.sin(t);
  const n=(Math.imul((x*31)|0,73856093)^Math.imul((y*31)|0,19349663)^Math.imul(i+1,83492791))>>>0;
  const j=(n&255)/255,h=((n>>>8)&255)/255,side=n&65536?1:-1;
  const add=(u,v,a,b,turn,alpha)=>{
   const q=t+side*turn,A=a*r,B=b*r,cs=Math.cos(q),sn=Math.sin(q);
   out.push({x:x+r*(u*dx-v*dy),y:y+r*(u*dy+v*dx),A,B,q,alpha,
    ex:Math.hypot(A*cs,B*sn),ey:Math.hypot(A*sn,B*cs)})
  };
  add((j-.5)*.27,side*.12,1.24+.23*j,.94+.19*h,.28+.40*j,.48+.22*k);
  add(-.43-.22*j,-side*(.20+.20*h),.86+.15*h,.70+.19*j,-.53,.21+.16*k);
  add(.37+.19*h,side*(.21+.16*j),.81+.16*j,.62+.20*h,.66,.17+.16*k)
 }
 return out
}
// DRAINING (reference: DOMES and FENSER clips, alcohol dye on sealed panels). A wet
// dye film slides down inside its own line: the upper edge is left thin and
// bright, the pigment gathers along the lower edge, the border between the two
// wanders, and the lower edge of a flat line swells into shallow scallops.
function drainWave520(v,seed){
 const f=Math.floor(v),t=v-f,u=t*t*(3-2*t),at=k=>{let h=Math.imul(k^seed,1597334677);h^=h>>>15;h=Math.imul(h,3812015801|0);return((h^h>>>13)>>>0)/4294967296};
 return at(f)*(1-u)+at(f+1)*u
}
// How much pigment has gathered d pixels below the top of a run of ink L long.
function drainTone520(d,L,w,front){
 const S=x=>{const k=Math.max(0,Math.min(1,x));return k*k*(3-2*k)};
 const near=S((d/Math.min(L,1.7*w)-front+.17)/.34);
 // A long upright line only drains at its ends; its middle stays even.
 const long=S((L/w-1.5)/1.6);
 return near*(1-long)+long*(.34*near+.62*S((d-L+2.1*w)/(1.9*w)))
}
// The hanging edge, one column at a time, eased along the line so it is a smooth curve and not a flight of
// stairs. A steep side has nowhere for ink to hang from.
function hangDrops520(L,u,p,row,w,h,D,al){
 const n=L.length,m=Math.max(2,Math.round(2.5*D));
 for(let c=0;c<n;c++){
  const [i,e]=L[c];let se=0,sw=0,k=0,ex=0,xx=0;
  // columns are in order, but one column can hold several edges: keep to the one that joins on
  for(const dir of [-1,1]){let at=e,x=i;for(let q=c+(dir>0?0:-1);q>=0&&q<n;q+=dir){const [j,f,g]=L[q];if(Math.abs(j-i)>m)break;if(Math.abs(j-x)>1||Math.abs(f-at)>2.2*D)continue;at=f;x=j;const v=m+1-Math.abs(j-i);se+=f*v;sw+=g*v;k+=v;ex+=(j-i)*(f-e)*v;xx+=(j-i)*(j-i)*v}}
  const slope=xx?Math.abs(ex/xx):0,hang=sw/Math.max(k,1)*clamp(1.9-slope*1.5)*clamp((k/((m+1)*(m+1))-.4)*1.9),bot=se/Math.max(k,1)+hang;if(hang<.35)continue;
  for(let y=Math.floor(e)-Math.ceil(D);y<bot+1&&y<h;y++){if(y<0)continue;const z=(row(y)*w+i)*4+3;if(y>=e&&p[z]>=200)break;u[z]=Math.max(u[z],al*clamp(bot-y+.5)*clamp((hang-.35)/1.1))}
 }
}
function drainLoad520(p,s){
 const feed=p.squeeze?((p.sat??0)-.45)/.55:p.valve?((p.flow??1)-.45)/.5:.62;
 return clamp(feed)*clamp((p.life??1)/.3)*(1-.85*clamp(s.absorb||0))*(1-unmixK(p))*(1-clamp(DRY524*6))/* a nib running dry has nothing to pool */
}
function dyeDrain520(s,col){
 if(playOn&&pen._drain520!==1||!upright)return false;
 const G=gDir(),k=drainLoad520(pen,s);
 if(G.flat||Math.abs(G.y)<Math.abs(G.x)*1.6||k<.12)return false;
 const D=dpr,wd=Math.max(4,2*R()*curScale*D),up=G.y<0,pad=Math.ceil(wd*.34)+2,
  X=Math.max(0,Math.floor((stroke.x0+R()*1.6)*D)-pad),Y=Math.max(0,Math.floor((stroke.y0+R()*1.6)*D)-pad),
  w=Math.min(stk.c.width,Math.ceil((stroke.x1-R()*1.6)*D)+pad)-X,h=Math.min(stk.c.height,Math.ceil((stroke.y1-R()*1.6)*D)+pad)-Y;
 if(w<4||h<4||w*h>2300000)return false;
 const top=stk.x.getImageData(X,Y,w,h),p=top.data,c=document.createElement('canvas');c.width=w;c.height=h;
 const x=c.getContext('2d'),im=x.createImageData(w,h),o=im.data,hang=x.createImageData(w,h),u=hang.data,seed=(Math.imul(stroke.sid||1,2654435761)>>>0)&0x7fffffff,row=y=>up?h-1-y:y;
 const drops=[],T=new Float32Array(w*h),gap=Math.ceil(5*D),ink=(i,y)=>p[(row(y)*w+i)*4+3]>=70;let any=false;
 for(let i=0;i<w;i++){
  const vx=(X+i)/wd,front=.60-.17*k+.20*(drainWave520(vx*1.15,seed)-.5)+.05*(drainWave520(vx*4,seed+9)-.5),
   wave=(.80*drainWave520(vx*1.5,seed+31)+.20*drainWave520(vx*3.6,seed+57))*(.35+.65*drainWave520(vx*.42,seed+71));
  for(let y=0;y<h;){
   if(!ink(i,y)){y++;continue}
   // A tile joint or a scratch does not stop the film, so read across it.
   const a=y;let e=y+1,last=y;for(let q=e;q<h&&q-e<gap;q++)if(ink(i,q)){if(q>e)last=q;e=q+1}y=e;
   const L=e-a;if(L<3)continue;any=true;
   for(let j=a;j<e;j++)T[row(j)*w+i]=.001+drainTone520(j-a,L,wd,front);
   // Surface tension holds the gathered ink in small swags below a flat line.
   if(e-last<wd*.45)continue;
   const swag=wd*.26*k*k*clamp(2.3-L/wd)*Math.max(0,wave-.27)*1.5;
   if(swag>.6)drops.push([i,e+(e<h?p[(row(e)*w+i)*4+3]/255:0),swag])
  }
 }
 hangDrops520(drops,u,p,row,w,h,D,255*clamp(.55+.6*k));
 // Neighbouring columns share the film: ease the change where a flat stretch
 // meets an upright one, without pulling tone in from bare wall.
 const rr=Math.max(1,Math.round(wd*.24)),B=new Float32Array(w);
 for(let y=0;y<h;y++){
  const at=y*w;let sum=0,n=0;
  for(let i=-rr;i<w;i++){
   const add=i+rr,drop=i-rr-1;
   if(add<w&&T[at+add]>0){sum+=T[at+add];n++}
   if(drop>=0&&T[at+drop]>0){sum-=T[at+drop];n--}
   if(i>=0)B[i]=T[at+i]>0?sum/Math.max(1,n):0
  }
  for(let i=0;i<w;i++){
   const t=B[i];if(!t)continue;const z=(at+i)*4,lift=1+.30*k*(1-t);
   o[z+3]=Math.max(o[z+3],k*.86*t*p[z+3]);
   p[z]=Math.min(255,p[z]*lift);p[z+1]=Math.min(255,p[z+1]*lift);p[z+2]=Math.min(255,p[z+2]*lift)
  }
 }
 if(!any)return false;
 stk.x.putImageData(top,X,Y);x.putImageData(im,0,0);
 const swags=document.createElement('canvas');swags.width=w;swags.height=h;swags.getContext('2d').putImageData(hang,0,0);
 return {c,x,X,Y,w,h,swags}
}
function dyeConcentration197(s,ink){
 if(demo||!stroke||!isDyeInk(ink)||!alcoholDye197(pen.ink,pen.props)||pen._dyePool197===0||pen.multi||pen.dryCol)return;
 const col=_curCol0();if(!/^#[\da-f]{6}$/i.test(col)||METAL[col.toLowerCase()])return;
 const drained=dyeDrain520(s,col);if(drained){dyeConcentrationLay197(s,col,drained);return}
 const R0=R(),q=concentrationSites197(stroke,R0);
 if(!q.length)return;
 const D=dpr,lobes=pen._featherDye199===0?
  q.map(([x,y,r,k])=>({x,y,A:r,B:r,q:0,ex:r,ey:r,alpha:.62+k*.34,legacy:k})):
  pen._cloudDye201===0?concentrationLobes199(stroke,q):concentrationClouds201(stroke,q),
  X=Math.max(0,Math.floor(Math.min(...lobes.map(a=>a.x-a.ex))*D)),
  Y=Math.max(0,Math.floor(Math.min(...lobes.map(a=>a.y-a.ey))*D)),
  w=Math.min(stk.c.width-X,Math.ceil(Math.max(...lobes.map(a=>a.x+a.ex))*D)-X),
  h=Math.min(stk.c.height-Y,Math.ceil(Math.max(...lobes.map(a=>a.y+a.ey))*D)-Y);
 if(w<2||h<2||w*h>1100000)return;
 const make=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
 const c=make(),x=c.getContext('2d');x.setTransform(D,0,0,D,-X,-Y);
 for(const {x:px,y:py,A,B,q:theta,alpha,legacy} of lobes){
  x.save();x.translate(px,py);x.rotate(theta);x.scale(A,B);
  const g=x.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,`rgba(0,0,0,${alpha})`);
  if(legacy!==undefined)g.addColorStop(.42,`rgba(0,0,0,${.25+legacy*.57})`);
  else{g.addColorStop(.36,`rgba(0,0,0,${alpha*.76})`);
   g.addColorStop(.71,`rgba(0,0,0,${alpha*.24})`)}
  g.addColorStop(1,'rgba(0,0,0,0)');
  x.fillStyle=g;x.fillRect(-1,-1,2,2);x.restore()
 }
 x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='destination-in';
 x.drawImage(stk.c,X,Y,w,h,0,0,w,h);
 dyeConcentrationLay197(s,col,{c,x,X,Y,w,h})
}
function dyeConcentrationLay197(s,col,{c,x,X,Y,w,h,swags}){
 const D=dpr,make=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
 const t=concentrationTints197(col),buried=make(),bx=buried.getContext('2d');
 bx.drawImage(c,0,0);bx.globalCompositeOperation='source-in';bx.fillStyle=col;bx.fillRect(0,0,w,h);
 const por=surfPorosity(s),g=ghostC.x;
 g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=.15+.15*por;
 g.drawImage(buried,X,Y);g.restore();freeC(buried);gvMark(X/D,Y/D,(X+w)/D,(Y+h)/D);
 x.globalCompositeOperation='source-in';x.fillStyle=t.filter;x.fillRect(0,0,w,h);
 if(swags){
  // Outside the line there is no ink underneath, so the swag brings its own.
  const F=hex(t.filter),g=swags.getContext('2d');g.globalCompositeOperation='source-in';
  g.fillStyle='rgb('+hex(col).map((v,i)=>Math.round(v*(.34+.66*F[i]/255)))+')';g.fillRect(0,0,w,h);
  x.globalCompositeOperation='source-over';x.drawImage(swags,0,0);freeC(swags)
 }
 bleedL.push({c,x:X,y:Y,t0:performance.now()+210,dur:s.wet?2900:1700,
  a:.94,comp:'multiply',concentration197:1});
}
// LIGHT PAINT ON A DARK WALL (reference: white oil mop tag on a black panel). A
// white or yellow coat only covers where it is thick. The wet film hangs along the
// upper side of its line and pools where the nib starts, turns and stops. Past that
// ragged front it is thin: the wall greys it and the fibre lanes show, running the
// way the nib went. Surface tension keeps a full, bright rim all the way round.
function noise522(x,y,seed){
 const a=Math.floor(x),b=Math.floor(y),f=x-a,g=y-b,u=f*f*(3-2*f),v=g*g*(3-2*g);
 // written out flat: it is called a million times when a line is finished
 const i0=Math.imul(a,374761393),i1=Math.imul(a+1,374761393),j0=Math.imul(b,668265263),j1=Math.imul(b+1,668265263);
 let p=i0+j0^seed,q=i1+j0^seed,r=i0+j1^seed,s=i1+j1^seed;p=Math.imul(p^p>>>13,1274126177);q=Math.imul(q^q>>>13,1274126177);r=Math.imul(r^r>>>13,1274126177);s=Math.imul(s^s>>>13,1274126177);
 return (((p^p>>>16)>>>0)/4294967296*(1-u)+((q^q>>>16)>>>0)/4294967296*u)*(1-v)+(((r^r>>>16)>>>0)/4294967296*(1-u)+((s^s>>>16)>>>0)/4294967296*u)*v
}
// How thin the coat is. v: -1 on the side the film hangs from, 1 on the far side.
// run: distance travelled in line widths, u: which fibre of the nib.
function lightThin522(v,run,u,load,seed,calm=0){
 const S=x=>{const k=Math.max(0,Math.min(1,x));return k*k*(3-2*k)};
 const slow=noise522(run*.42,0,seed),front=-.42+.62*load+1.15*(slow-.42)+.42*(noise522(run*1.9,3,seed)-.5)+.20*(noise522(run*6,7,seed)-.5),
  soft=.05+.42*S(noise522(run*.33,11,seed)*1.6-.45);
 const fibre=calm?.68*noise522(u*6.5,run*.22,seed+5)+.32*noise522(u*14,run*.4,seed+6):.62*noise522(u*10,run*.5,seed+5)+.38*noise522(u*27,run*1.1,seed+6);/* a big screen gets broad, long fibres: fine ones looked scratchy there */
 // Fibres poke through the front first, so it ends in fingers, not in a line.
 const t=S((v-front+(fibre-.5)*.55+soft)/(2*soft));
 return t*Math.max(.10,Math.min(1.15,.62+2.3*(fibre-.47)))
}
// ONE THIN SIDE (947). The owner sent yellow paint from a squeezer on glass (191958.jpg: look only). The paint lies thick and bright along
// one side of the line, and the other side is a clean thin band you can see the wall through, olive over dark. It stays on the SAME side as
// the nib travels, on a loop the inside; it comes and goes along a stroke, and starts, ends and corners are solid. Hardly any grain in it.
// Ours had short dark scratches anywhere across the line. v: -1 the thick side, 1 the thin one.
function sideThin947(v,run,u,load,seed){
 const S=x=>{const k=Math.max(0,Math.min(1,x));return k*k*(3-2*k)};
 const on=S((noise522(run*.17,41,seed)-.27+.10*(1-load))/.16);if(on<=0)return 0;
 const edge=-.24+.20*load+.80*(noise522(run*.24,43,seed)-.5)+.07*(noise522(run*1.5,47,seed)-.5),soft=.035+.10*noise522(run*.4,53,seed);
 const fibre=.7*noise522(u*9,run*.22,seed+5)+.3*noise522(u*23,run*.5,seed+6)-.5;
 return S((v-edge+fibre*.16+soft)/(2*soft))*on*(.90+.42*fibre)
}
function sideFilm947(){return !!(pen&&pen.squeeze&&pen.tip!=='chisel'&&(!playOn||pen._sideFilm947===1))}
function lightPaintDrain522(s,ink){
 if(demo||!stroke||!upright||solid530(pen)||milky636(s)||(playOn&&pen._lightDrain522!==1))return false;
 const one=sideFilm947(),calm=calm612(),film=one?1:calm?film614():1;/* on the iPad only some lines, and softer (see film614) */if(!film)return false;
 const col=curCol();if(typeof col!=='string'||METAL[col.toLowerCase()])return false;
 const K=lightFilmK(ink,s),G=gDir(),width=2*R()*curScale,Q=stroke.pts||[],m=Q.length;
 if(K<.08||m<8||G.flat||Math.abs(G.y)<Math.abs(G.x)*1.6)return false;
 const load=drainLoad520(pen,s),size=clamp((width-4)/9)*(pen.metal||pen.tip==='roller'?.4:1),most=(one?Math.min(.74,K*1.25)*(Math.min(...hex(col))>150?.55:1)/* white is the strongest pigment: it never goes as thin */*Math.min(1,size*1.5)*(.94-.12*load):K*size*(.80-.16*load))*(1-clamp(DRY524*3))*film;
 if(most<.06)return false;
 // Worked out below full size: it has to be quick on a phone.
 const q=Math.min(1,(calm?1:1.5)/dpr),D=dpr*q,wd=width*D,X=Math.max(0,Math.floor(stroke.x0*dpr)-2),Y=Math.max(0,Math.floor(stroke.y0*dpr)-2),
  fw=Math.min(stk.c.width,Math.ceil(stroke.x1*dpr)+2)-X,fh=Math.min(stk.c.height,Math.ceil(stroke.y1*dpr)+2)-Y,w=Math.ceil(fw*q),h=Math.ceil(fh*q);
 if(w<4||h<4||w*h>1700000)return false;
 const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});
 x.drawImage(stk.c,X,Y,fw,fh,0,0,w,h);
 const im=x.getImageData(0,0,w,h),p=im.data,n=w*h,sg=G.y<0?-1:1,seed=Math.imul(stroke.sid||1,2654435761)&0x7fffffff;
 const E=new Float32Array(n),T=new Float32Array(n),A=new Float32Array(n).fill(-1);
 // Distance to the edge of the line, for the rim.
 for(let i=0;i<n;i++)E[i]=p[i*4+3]<90?0:99;
 for(let y=0,i=0;y<h;y++)for(let a=0;a<w;a++,i++)if(E[i])E[i]=Math.min(E[i],(a?E[i-1]:0)+1,(y?E[i-w]:0)+1,(y&&a?E[i-w-1]:0)+1.41,(y&&a<w-1?E[i-w+1]:0)+1.41);
 for(let y=h-1,i=n-1;y>=0;y--)for(let a=w-1;a>=0;a--,i--)if(E[i])E[i]=Math.min(E[i],(a<w-1?E[i+1]:0)+1,(y<h-1?E[i+w]:0)+1,(y<h-1&&a<w-1?E[i+w+1]:0)+1.41,(y<h-1&&a?E[i+w-1]:0)+1.41);
 // Follow the nib, one narrow slice at a time.
 const P=[Q[0],Q[1]];let total=0;const far=Math.max(1.2,width*.07);
 for(let i=2;i<m;i+=2){const d=Math.hypot(Q[i]-P[P.length-2],Q[i+1]-P[P.length-1]);if(d<far)continue;P.push(Q[i],Q[i+1]);total+=d}
 const k=P.length;if(k<4)return false;
 const lanes=Math.max(6,Math.ceil(wd*1.25/.7)),blade=pen.tip==='chisel';let side=noise522(seed%97,1,seed)<.5?-1:1;
 if(one){let sum=0,abs=0;for(let i=2;i+3<k;i+=2){const t=Math.atan2((P[i]-P[i-2])*(P[i+3]-P[i+1])-(P[i+1]-P[i-1])*(P[i+2]-P[i]),(P[i]-P[i-2])*(P[i+2]-P[i])+(P[i+1]-P[i-1])*(P[i+3]-P[i+1]));if(Math.abs(t)<.7){sum+=t;abs+=Math.abs(t)}}if(Math.abs(sum)>1.1&&Math.abs(sum)>abs*.6)side=sum>0?1:-1}/* the inside of a loop */let ang=null,run=0;
 // A turn floods on both sides of the corner, so look ahead as well as back.
 const pool=new Float32Array(k);
 for(let i=2;i+3<k;i+=2)pool[i]=Math.min(1,Math.abs(Math.atan2((P[i]-P[i-2])*(P[i+3]-P[i+1])-(P[i+1]-P[i-1])*(P[i+2]-P[i]),(P[i]-P[i-2])*(P[i+2]-P[i])+(P[i+1]-P[i-1])*(P[i+3]-P[i+1])))/.9);
 const spill=(i,j)=>pool[i]=Math.max(pool[i],pool[j]*Math.exp(-Math.hypot(P[i]-P[j],P[i+1]-P[j+1])/(width*.55)));
 for(let i=2;i<k;i+=2)spill(i,i-2);for(let i=k-4;i>=0;i-=2)spill(i,i+2);
 for(let i=0;i+3<k;i+=2){
  const x0=P[i],y0=P[i+1],dx=P[i+2]-x0,dy=P[i+3]-y0,L=Math.hypot(dx,dy),to0=Math.atan2(dy,dx),from=ang===null?to0:ang;
  const bend=Math.atan2(Math.sin(to0-from),Math.cos(to0-from)),to=from+bend*.6;ang=to;
  const reach=blade?width*.62:width*.56,steps=Math.max(1,Math.ceil((L+reach*Math.abs(to-from))*D/.7));
  for(let z=0;z<steps;z++){
   const f=z/steps,a=from+(to-from)*f,nx=-Math.sin(a),ny=Math.cos(a),r=(run+L*f)/width,
    // The film hangs from the upper side; on an upright line it leans to one side.
    dir=one?side:Math.max(-1,Math.min(1,ny*sg*2.2+side*(1-Math.min(1,Math.abs(ny)*2.2))*(.45+.55*noise522(r*.5,29,seed)))),
    ends=Math.min(1,Math.max(0,Math.min(r-.25,(total-run-L*f)/width-.10)/.75)),fill=ends*(1-clamp((pool[i]*(1-f)+pool[i+2]*f-.12)*1.5));
   for(let j=0;j<lanes;j++){
    const u=j/(lanes-1)*2-1,ix=Math.floor((x0+dx*f+nx*u*reach)*D-X*q),iy=Math.floor((y0+dy*f+ny*u*reach)*D-Y*q);
    if(ix<0||iy<0||ix>=w||iy>=h)continue;const o=iy*w+ix;if(!E[o])continue;
    // Two passes of one line make a full coat.
    if(A[o]>=0&&r-A[o]>1.3){T[o]=0;A[o]=r;continue}
    if(A[o]>=0&&T[o]===0&&r-A[o]<.05)continue;
    A[o]=r;T[o]=fill>0?fill*(one?sideThin947(u*dir,r,u,load,seed):lightThin522(u*dir,r,u,load,seed,calm)):0
   }
  }
  run+=L
 }
 const rim=Math.max(1.1,wd*.065);
 for(let i=0,z=3;i<n;i++,z+=4){
  const t=T[i];if(!E[i]||t<.01){p[z]=0;continue}
  p[z]=255*clamp(most*t*clamp((E[i]-rim)/(rim*.8)))
 }
 x.putImageData(im,0,0);
 const o=stk.x;o.save();o.setTransform(1,0,0,1,0,0);o.globalAlpha=1;o.globalCompositeOperation='destination-out';o.imageSmoothingEnabled=true;o.drawImage(c,0,0,w,h,X,Y,fw,fh);o.restore();freeC(c);
 return true
}
