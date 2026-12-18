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
function dyeConcentration197(s,ink){
 if(demo||!stroke||!isDyeInk(ink)||!alcoholDye197(pen.ink,pen.props)||pen._dyePool197===0||pen.multi||pen.dryCol)return;
 const col=_curCol0();if(!/^#[\da-f]{6}$/i.test(col)||METAL[col.toLowerCase()])return;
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
 const t=concentrationTints197(col),buried=make(),bx=buried.getContext('2d');
 bx.drawImage(c,0,0);bx.globalCompositeOperation='source-in';bx.fillStyle=col;bx.fillRect(0,0,w,h);
 const por=surfPorosity(s),g=ghostC.x;
 g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=.15+.15*por;
 g.drawImage(buried,X,Y);g.restore();freeC(buried);gvMark(X/D,Y/D,(X+w)/D,(Y+h)/D);
 x.globalCompositeOperation='source-in';x.fillStyle=t.filter;x.fillRect(0,0,w,h);
 bleedL.push({c,x:X,y:Y,t0:performance.now()+210,dur:s.wet?2900:1700,
  a:.94,comp:'multiply',concentration197:1});
}
