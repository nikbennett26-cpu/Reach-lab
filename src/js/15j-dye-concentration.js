// Saturated alcohol-dye pools darken as the film sets. Put the same
// footprint into the buried stain so buffing reveals where dye collected.
function alcoholDye197(ty,pr){
 return (ty==='alcohol'||ty==='stain'||ty==='bleed'||ty==='flow')&&
   (!pr?.base||pr.base==='alcohol');
}
function alcoholBuff197(ty,pr,b){
 if(!alcoholDye197(ty,pr))return b;
 // Keep unusually resistant brews stronger, never reset their profile.
 return {...b,lift:Math.min(b.lift,.48),ghost:Math.max(b.ghost,.79),
  hold:Math.max(b.hold,.74),bite:Math.max(b.bite,.30)};
}
function concentrationTints197(col){
 const rgb=hex(col),hi=Math.max(...rgb,20);
 const css=v=>'#'+v.map(x=>Math.round(clamp(x,0,255)).toString(16).padStart(2,'0')).join('');
 // Transmit the dominant hue preferentially; do not stamp neutral black.
 return {filter:css(rgb.map(v=>7+58*Math.pow(v/hi,.88))),ghost:css(rgb.map(v=>v*.68))};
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
function drainLoad520(p,s){
 const feed=p.squeeze?((p.sat??0)-.45)/.55:p.valve?((p.flow??1)-.45)/.5:.62;
 return clamp(feed)*clamp((p.life??1)/.3)*(1-.85*clamp(s.absorb||0))*(1-unmixK(p))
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
 const T=new Float32Array(w*h),gap=Math.ceil(5*D),ink=(i,y)=>p[(row(y)*w+i)*4+3]>=70;let any=false;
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
   if(swag>.6)for(let q=-Math.ceil(D);q<swag+1&&e+q<h;q++){const z=(row(e+q)*w+i)*4;if(q>=0&&p[z+3]>=70)break;u[z+3]=Math.max(u[z+3],255*clamp(.55+.6*k)*clamp(swag+.5-q))}
  }
 }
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
