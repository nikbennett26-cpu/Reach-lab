// Shift actual wet underpaint at a short, side-on crossing, including two
// passes of the same colour. The substrate itself is never dragged.
function wetTurnSites501(P,r,read,ends=false){
 const out=[],step=Math.max(1,Math.min(2,r*.18)),side=Math.min(8,r*.45);
 let phase=0,hit=null,armed=false,n=0,last=null,walk=0;
 const push=(h,tail,edge)=>{
  const len=Math.hypot(tail.x-h.x,tail.y-h.y),cx=h.cx/h.n,cy=h.cy/h.n;
  const q=Math.max(.24,Math.min(1,h.w/h.n*(edge?.72:1)));
  const k=Math.max(r*.58,Math.min(r*2,(len-step)*.56));
  if(out.length<8&&len<=Math.max(25,r*6.2)&&(!edge||h.n>=2&&walk>=Math.max(7,r*.68))&&
     tail.u*h.u+tail.v*h.v>.58&&(h.core||h.n>=2)&&
     !out.some(p=>Math.hypot(cx-p[0],cy-p[1])<Math.max(4,r*.62)))out.push([cx,cy,h.u,h.v,k,q,h.time/h.n]);
 };
 for(let i=2;i+1<P.length&&n<1800&&out.length<8;i+=2){
  const x0=P[i-2],y0=P[i-1],dx=P[i]-x0,dy=P[i+1]-y0,L=Math.hypot(dx,dy);
  if(L<.001)continue;const u=dx/L,v=dy/L;walk+=L;
  for(let t=step-phase;t<=L&&n++<1800;t+=step){
   const x=x0+u*t,y=y0+v*t,phaseAt=(i-2+2*t/L)/(P.length-2),m=read(x,y,phaseAt),h=m||read(x-v*side,y+u*side,phaseAt)||read(x+v*side,y-u*side,phaseAt);
   last={x,y,u,v};
   if(h){
    if(!hit)hit={x,y,u,v,n:0,w:0,cx:0,cy:0,gap:0,core:0,time:0};
    hit.n++;hit.w+=h.w;hit.time+=h.time||0;hit.cx+=x;hit.cy+=y;hit.gap=0;if(m)hit.core++;
   }else if(hit&&++hit.gap<2)continue;
   else{
    if(hit&&(armed||ends))push(hit,last,!armed);
    hit=null;armed=true;
   }
   if(out.length>=8)break;
  }
  phase=(phase+L)%step;
 }
 if(ends&&armed&&hit&&last)push(hit,last,true);
 return out
}
function wetTurnOffset501(s,t,r,half,wet,enhanced=false){
 const smooth=x=>{const q=Math.max(0,Math.min(1,x));return q*q*(3-2*q)};
 const bank=1-smooth((Math.abs(t)-r*.16)/(r*(enhanced?.83:.80)));
 const sweep=smooth((s+half+r*(enhanced?.86:.7))/(r*.95))*(1-smooth((s-half*(enhanced?.5:.45))/(r*(enhanced?1.75:1.6))));
 const grain=(enhanced?.81:.71)+(enhanced?.10:.11)*Math.cos(t/r*12+1.05)+(enhanced?.08:.14)*Math.cos(t/r*22-.65);
 const shift=r*(enhanced?Math.min(1.18,.58+.59*wet):Math.min(.94,.41+.47*wet))*bank*sweep*grain;
 return [shift,bank*sweep*(enhanced?.67+.27*wet:.54+.36*wet)]
}
// The nip pulls a narrow shoulder of the old wet film along with it.
// Most of the central displacement is hidden by opaque incoming paint.
function wetTurnShoulder511(s,t,r,half,wet,contact,inner,local){
 const f=x=>{const k=Math.max(0,Math.min(1,x));return k*k*(3-2*k)};
 const sweep=f((s+half+r*.70)/(r*1.12))*(1-f((s-half*.62)/(r*1.45)));
 const edge=f((inner-.42)/.5)*(1-f((local-.32)/.67));
 const bank=1-f((Math.abs(t)-r*1.44)/(r*.24));
 const fibres=.86+.14*Math.cos(t/r*16+s/r*1.4);
 const fluid=f((wet-.16)/.58);
 return [r*(.25+.27*fluid)*sweep*bank*edge*fibres,
         (.24+.57*fluid)*sweep*bank*edge*contact];
}
// Fresh paint at the edge leaves a short, gradually thinning movement,
// not a second mark. Follow filtered nib coverage to zero on the wall.
function featherWetShoulder512(s,t,r,half,wet,near,inner,local){
 const ease=x=>{const k=Math.max(0,Math.min(1,x));return k*k*(3-2*k)};
 const sweep=ease((s+half+r*.56)/(r*1.15))*(1-ease((s-half*.56)/(r*1.36)));
 const bound=1-ease((Math.abs(t)-r*1.42)/(r*.22));
 const reach=ease((.62*inner+.38*near-.085)/.79);
 const wetness=ease((wet-.16)/.60),cover=ease(local/.67);
 const fibre=.93+.07*Math.cos(t/r*12+s/r*1.8);
 return [Math.min(2.5,r*.22)*(.55+.45*wetness)*reach*sweep*fibre,
         (.24+.31*wetness)*(.68+.32*cover)*reach*sweep*bound];
}
function softenWetDelta512(delta,alpha){
 // No flat grey/lighter copy of the old edge on uncovered surface.
 const limit=31+75*alpha;
 return delta/(1+Math.abs(delta)/limit);
}
function wetTurnBox503(site,r,shoulder=false){
 const [xn,yn,u,v,a]=site,D=dpr,x=xn*W,y=yn*H,half=a*r;
 // Bound both the written band and the furthest bilinear source behind it.
 const lo=-half-2.10*r,hi=shoulder?half*.62+1.78*r:half*.5+1.77*r,b=r*(shoulder?1.70:1);
 const X=Math.max(0,Math.floor((x+Math.min(lo*u,hi*u)-Math.abs(v)*b)*D)-2),
  Y=Math.max(0,Math.floor((y+Math.min(lo*v,hi*v)-Math.abs(u)*b)*D)-2),
  w=Math.min(baked.c.width,Math.ceil((x+Math.max(lo*u,hi*u)+Math.abs(v)*b)*D)+2)-X,
  h=Math.min(baked.c.height,Math.ceil((y+Math.max(lo*v,hi*v)+Math.abs(u)*b)*D)+2)-Y;
 return w>=4&&h>=4&&w*h<=130000?{X,Y,w,h}:null
}
// Read before markLetters replaces the previous ink owners. Support comes
// from the old deposit: bare surface may receive wet pigment, dried ink may not.
// The idle frame clock deliberately rushes the finishing artwork; it is
// not a measure of whether the nib can still move pigment underneath.
let wetContact504=null,wetFastCredit504=0;
function wetContactTau504(tau){
 return Math.max(2,Math.min(9.5,1.9+.80*Math.sqrt(Math.max(0,tau))));
}
function wetContactNow504(){return performance.now()/1000+wetFastCredit504}
// Give the ink a working time separate from the animated drip/dry look.
// A full tag can still rake the first line; age keeps running and quietly
// falls away even if the writer keeps adding unrelated strokes.
function wetContactOpen514(age,tau){
 const hold=14+Math.min(7,tau*.72),release=18+Math.min(9,tau*.95);
 const x=Math.max(0,Math.min(1,(age-hold)/release));
 return 1-x*x*(3-2*x);
}
function noteWetContact504(sid,ink,tau,initial){
 if(!sid||!ink||ink.etch||ink.solid)return;
 if(wetContact504?.grid!==wg)wetContact504={grid:wg,strokes:new Map()};
 const map=wetContact504.strokes,now=wetContactNow504();
 map.set(sid,{t:now,tau:wetContactTau504(tau),initial,fullTag:!playOn||pen._wetOpen514===1});
 if(map.size>160)for(const [id,stamp] of map){
  if(now-stamp.t>=(stamp.fullTag?55:25)||map.size>320)map.delete(id);else break;
 }
}
function wetContactAt504(sid,now){
 const stamp=wetContact504?.grid===wg?wetContact504.strokes.get(sid):null;
 if(!stamp)return 0;
 const age=Math.max(0,now-stamp.t);
 return stamp.initial*(stamp.fullTag?wetContactOpen514(age,stamp.tau):Math.exp(-age/stamp.tau));
}
function wetTurnProtect503(site,r,when=null){
 const box=wetTurnBox503(site,r,stroke.turnShoulder511);if(!box)return null;
 const {X,Y,w,h}=box,step=Math.max(1,Math.round(dpr*1.65)),
  width=Math.ceil(w/step),height=Math.ceil(h/step),states=new Uint8Array(width*height);
 for(let j=0;j<height;j++)for(let i=0;i<width;i++){
  const x=(X+Math.min(w-.5,i*step+step*.5))/dpr,y=(Y+Math.min(h-.5,j*step+step*.5))/dpr,sid=v126InkAt(x,y);
  if(sid&&sid<stroke.sid){const c=inkCell(x,y);states[j*width+i]=(when===null?(wg[c]||0):wetContactAt504(sid,when))>=.15?1:2}
 }
 return {box,step,width,states}
}
function primeWetTurn501(s,ink){
 if(!stroke||demo||!wg||!ink||ink.etch||ink.solid)return;
 const r=Math.max(2,Math.min(26,R()));
 if(playOn){
  stroke.turns501=pen._wetTurn501||[];stroke.turnFoot506=pen._wetTurnMode503>=3;stroke.turnShoulder511=pen._wetTurnMode503>=4;stroke.turnFeather512=pen._wetTurnMode503===5;
  stroke.turn503=[1,2,3,4,5].includes(pen._wetTurnMode503);
  if(stroke.turn503)stroke.turnMask503=stroke.turns501.map(q=>wetTurnProtect503(q,r,pen._wetTurnMode503>=2?wetContactNow504():null));
  return
 }
 const P=stroke.pts||[];
 if(P.length<4)return;
 const now=wetContactNow504(),started=Math.min(now,Math.max(now-55,(stroke.p0t||performance.now())/1000+wetFastCredit504));
 const hit=(x,y,f)=>{
  const sid=v126InkAt(x,y);
  if(!sid||sid>=stroke.sid||!v126Visible(x,y)||!inkG[inkCell(x,y)])return null;
  const t=started+(now-started)*f,w=wetContactAt504(sid,t);
  return w>=.16?{sid,w:Math.max(.24,w),time:t}:null
 };
 const raw=wetTurnSites501(P,r,hit,true);
 if(!raw.length)return;
 stroke.turns501=raw.map(([x,y,u,v,a,q])=>[x/W,y/H,u,v,a/r,q]);
 stroke.turn503=true;stroke.turnShoulder511=isOpaqueInk(ink)&&ink.comp==='source-over'&&!ink.chrome&&!ink.future;stroke.turnFeather512=stroke.turnShoulder511;stroke.turnMask503=stroke.turns501.map((q,i)=>wetTurnProtect503(q,r,raw[i][6]));
 stroke.turnFoot506=true;
 if(recCur){recCur.wetTurn501=stroke.turns501;recCur.wetTurnMode503=stroke.turnShoulder511?5:3}
}
function applyWetTurn501(){
 const sites=stroke?.turns501;
 if(!sites?.length)return;
 const D=dpr,r=Math.max(2,Math.min(26,R())),b=baked.x,needle=leanNeedle517();
 for(let index=0;index<sites.length;index++){
  const site=sites[index],[xn,yn,u,v,a,wet]=site,x=xn*W,y=yn*H,half=a*r,
   enhanced=!!stroke.turn503,shoulder=!!stroke.turnShoulder511,feather=!!stroke.turnFeather512,mask=stroke.turnMask503?.[index],box=mask?.box||wetTurnBox503(site,r,shoulder);
  if(!box)continue;
  const {X,Y,w,h}=box,at=(i,j)=>mask?mask.states[Math.floor(j/mask.step)*mask.width+Math.floor(i/mask.step)]:0;
  const old=b.getImageData(X,Y,w,h),wall=bg.x.getImageData(X,Y,w,h).data,
    dst=b.createImageData(w,h),p=old.data,d=dst.data,top=stroke.turnFoot506?stk.x.getImageData(X,Y,w,h).data:null;
  d.set(p);
  const alpha=(i,j)=>i>=0&&j>=0&&i<w&&j<h?top[(j*w+i)*4+3]/255:0;
  const subAlpha=(x,y)=>{
   const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j;
   return (alpha(i,j)*(1-a)+alpha(i+1,j)*a)*(1-b)+
          (alpha(i,j+1)*(1-a)+alpha(i+1,j+1)*a)*b;
  };
  for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){
   const dx=(X+i+.5)/D-x,dy=(Y+j+.5)/D-y,s=dx*u+dy*v,t=-dx*v+dy*u;
   if(Math.abs(t)>=r*(shoulder?1.68:1)||s< -half-r*(enhanced?.86:.7)||
      s>(shoulder?half*.62+r*1.75:half*(enhanced?.5:.45)+r*(enhanced?1.75:1.6))||at(i,j)===2)continue;
   const id=(j*w+i)*4,local=top?top[id+3]/255:1;
   let [shift,m]=wetTurnOffset501(s,t,r,half,wet,enhanced);
   if(top){
    m*=Math.max(0,Math.min(1,(local*255-46+23*needle)/148));
    // With less fresh paint over it, a fine nib's rake is more visible.
    if(needle>.1&&local>.1){const lane=.62+.38*Math.cos(t/r*10+s/r*.52)**2;m=Math.min(.95,m*(1+.32*needle*lane));shift*=1+.19*needle*lane}
   }
   let feathered=false;
   if(feather&&top&&local<.97){
    const side=t<0?-1:1,dd=Math.min(3.05,Math.max(1.65,r*.25))*D,di=-v*side,dj=u*side;
    const near=subAlpha(i-di*dd*.39,j-dj*dd*.39),tx=i-di*dd,ty=j-dj*dd;
    const inner=.50*subAlpha(tx,ty)+.25*(subAlpha(tx-D*u*.55,ty-D*v*.55)+subAlpha(tx+D*u*.55,ty+D*v*.55));
    if(inner>.09){
     const [push,mix]=featherWetShoulder512(s,t,r,half,wet,near,inner,local);
     if(mix>m){m=mix;shift=push;feathered=true}
    }
   }
   else if(shoulder&&top&&local<.98){
    const side=t<0?-1:1,dd=Math.max(1,r*.29*D),di=-v*side,dj=u*side;
    const near=alpha(Math.round(i-di*dd*.49),Math.round(j-dj*dd*.49));
    const inner=alpha(Math.round(i-di*dd),Math.round(j-dj*dd));
    const [push,mix]=wetTurnShoulder511(s,t,r,half,wet,Math.max(local,near*.9,inner*.67),inner,local);
    if(mix>m){m=mix;shift=push}
   }
   if(shift<.05||m<.01||!v126Visible((X+i+.5)/D,(Y+j+.5)/D))continue;
   const xx=i-u*shift*D,yy=j-v*shift*D,x0=Math.floor(xx),y0=Math.floor(yy);
   if(x0<0||y0<0||x0+1>=w||y0+1>=h||at(x0,y0)===2||at(x0+1,y0)===2||at(x0,y0+1)===2||at(x0+1,y0+1)===2)continue;
   const wx=xx-x0,wy=yy-y0,q=(y0*w+x0)*4,bottom=w*4;
   for(let c=0;c<3;c++){
    const z=q+c,k=id+c,g0=(p[z]-wall[z])*(1-wx)+(p[z+4]-wall[z+4])*wx,
      g1=(p[z+bottom]-wall[z+bottom])*(1-wx)+(p[z+bottom+4]-wall[z+bottom+4])*wx;
    const delta=m*(wall[k]+g0*(1-wy)+g1*wy-p[k]);
    d[k]=p[k]+(feathered?softenWetDelta512(delta,local):delta);
   }
  }
  b.putImageData(dst,X,Y);
 }
}

// At a short crossing a loaded opaque nib lays its own fibres over the old
// ones, whether or not the lower film is wet. This is extra deposition, never
// an eraser or relief effect: only a wet lower film can be moved above.
function overlapPaint506(ink){
 return !pen.multi&&!ink.chrome&&!ink.future&&isOpaqueInk(ink)&&ink.comp==='source-over'&&ink!==INK.fluid;
}
function primeOverlap506(ink){
 if(!stroke||demo||!overlapPaint506(ink)||!idm.c.width)return;
 if(playOn){stroke.overlap506=pen._overlap506;return}
 const feed=clamp(mixF()*primeF()),P=stroke.pts||[];
 if(P.length<4||feed<.37)return;
 const r=Math.max(2,Math.min(26,R()));
 const hits=wetTurnSites501(P,r,(x,y)=>{
  const id=v126InkAt(x,y);
  return id&&id<stroke.sid&&v126Visible(x,y)?{w:feed}:null
 },wallGrainMode508());
 if(!hits.length)return;
 stroke.overlap506=hits.map(([x,y,u,v,k,f])=>[x/W,y/H,u,v,k/r,f]);
 if(recCur)recCur.overlap506=stroke.overlap506;
}
function overlapEnvelope506(s,t,r,half){
 const smooth=x=>{const q=Math.max(0,Math.min(1,x));return q*q*(3-2*q)};
 return (1-smooth((Math.abs(s)-half*.62)/(r*1.18)))*
        (1-smooth((Math.abs(t)-r*.48)/(r*.52)));
}
function finishOverlap506(ctx){
 const sites=stroke?.overlap506;
 if(!sites?.length)return;
 const r=Math.max(2,Math.min(26,R())),D=dpr;
 for(const site of sites){
  const box=wetTurnBox503(site,r);if(!box)continue;
  const [xn,yn,u,v,a,feed]=site,{X,Y,w,h}=box,x=xn*W,y=yn*H;
  const old=idm.x.getImageData(X,Y,w,h).data;
  const film=stk.x.getImageData(X,Y,w,h),p=film.data;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const k=(j*w+i)*4+3;
   // Leave thin fibre gaps open instead of painting a second solid band.
   if(p[k]<84||old[k]<16){p[k]=0;continue}
   const dx=(X+i+.5)/D-x,dy=(Y+j+.5)/D-y;
   const support=overlapEnvelope506(dx*u+dy*v,-dx*v+dy*u,r,a*r);
   p[k]=Math.round(p[k]*support*(.17+.36*feed)*Math.min(1,old[k]/180)*Math.min(1,(p[k]-84)/128));
  }
  const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').putImageData(film,0,0);
  ctx.save();ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;ctx.drawImage(c,X,Y);ctx.restore();freeC(c);
 }
}

// Matching paint should pass over itself without doubling its brightness or
// darkness. Use the new stroke's own deposited colour and coverage against
// the original panel; reduce only excess density in the old-and-new area.
function penFilm507(){return !playOn||pen._penFilm507===1}
function flattenOverlap507(ctx){
 const sites=stroke?.overlap506;if(!sites?.length)return;
 const col=curCol(),r=Math.max(2,Math.min(26,R())),D=dpr,lay=stroke.v129Alpha;
 if(typeof col!=='string'||!Number.isFinite(lay)||lay<=0)return;
 const rgb=hex(col);
 for(let index=0;index<sites.length;index++){
  const site=sites[index],saved=stroke.edgeBase510?.[index],box=saved?.box||wetTurnBox503(site,r);if(!box)continue;
  const [xn,yn,u,v,a]=site,{X,Y,w,h}=box,cx=xn*W,cy=yn*H;
  const old=idm.x.getImageData(X,Y,w,h).data,top=stk.x.getImageData(X,Y,w,h).data,
    wall=bg.x.getImageData(X,Y,w,h).data,now=ctx.getImageData(X,Y,w,h),out=now.data;
  let changed=false;
  for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){
   const k=(j*w+i)*4,alpha=top[k+3]/255;
   if(alpha<(saved?.pixels?.length ? .055 : .28)||old[k+3]<36)continue;
   const x=(X+i+.5)/D,y=(Y+j+.5)/D,lower=colG[inkCell(x,y)];
   if(lower!==col)continue;
   const dx=x-cx,dy=y-cy,along=dx*u+dy*v;
   // Use the true nib width, not a cylindrical cross-section: even oblique
   // chisel shoulders must remain part of the same visible stroke.
   const reach=overlapEnvelope506(along,0,r,a*r);
   if(reach<=0||!v126Visible(x,y))continue;
   const t=alpha*lay;
   const norm=(rgb[0]-wall[k])**2+(rgb[1]-wall[k+1])**2+(rgb[2]-wall[k+2])**2;
   if(norm<160)continue;
   const e0=out[k]-wall[k]-(top[k]-wall[k])*t,
     e1=out[k+1]-wall[k+1]-(top[k+1]-wall[k+1])*t,
     e2=out[k+2]-wall[k+2]-(top[k+2]-wall[k+2])*t;
   if(!stroke.evenFilm513&&e0*(rgb[0]-wall[k])+e1*(rgb[1]-wall[k+1])+e2*(rgb[2]-wall[k+2])>0){
    let f=clamp((alpha-.28)/.55);f=f*f*(3-2*f)*reach*clamp(old[k+3]/178)*.94;
    if(f>=.012){out[k]-=e0*f;out[k+1]-=e1*f;out[k+2]-=e2*f;changed=true}
   }
   if(saved?.pixels){
    const before=saved.pixels,g=edgeGuard510(alpha,old[k+3]/255)*reach;
    if(g<.012)continue;
    const d0=before[k]-out[k],d1=before[k+1]-out[k+1],d2=before[k+2]-out[k+2],
     gain=d0*(rgb[0]-wall[k])+d1*(rgb[1]-wall[k+1])+d2*(rgb[2]-wall[k+2]);
    // Keep resolved lower paint under the upper nib's soft edge when it
    // would otherwise be replaced by a narrow trace of bare substrate.
    if(gain>norm*.0025){out[k]+=g*d0;out[k+1]+=g*d1;out[k+2]+=g*d2;changed=true}
   }
  }
  if(changed)ctx.putImageData(now,X,Y);
 }
}

// Light marker paint is opaque in character but its local film still has a
// partial coverage. Don't add that coverage twice on a matching solid pass.
function evenLightFilm513(s,ink){
 if(playOn&&pen._evenFilm513!==1||demo||!stroke||!s||s.wet||s.glassZone||
    ['glass','shop','tmap','sticker'].includes(s.id)||!overlapPaint506(ink))return false;
 const col=curCol();if(typeof col!=='string'||!/^#[0-9a-f]{6}$/i.test(col))return false;
 const rgb=hex(col),lo=Math.min(...rgb),hi=Math.max(...rgb);
 return lo>154&&hi-lo<67;
}
function paintMergeMode517(){return !playOn||pen._paintMerge517===1}
function paintMergeEligible517(s,ink){
 return paintMergeMode517()&&!demo&&!!s&&!s.wet&&s.id!=='sticker'&&!pen.multi&&
  isOpaqueInk(ink)&&!ink.solid&&!ink.chrome&&!ink.future&&ink.comp==='source-over'&&!silverDense192(s,ink)
}
function paintOverlapCandidate517(){
 if(!paintMergeEligible517(stroke.s,stroke.ink)||!colG||!idm.c.width)return;
 const [X,Y,w,h]=sBox(),D=dpr,col=curCol();
 if(typeof col!=='string'||col[0]!=='#'||w*h>1850000)return;
 const right=Math.min(GW-1,Math.floor((X+w)/D/C)),bottom=Math.min(GH_-1,Math.floor((Y+h)/D/C));
 for(let y=Math.max(0,Math.floor(Y/D/C));y<=bottom;y++)for(let x=Math.max(0,Math.floor(X/D/C));x<=right;x++){
  if(colG[y*GW+x]===col){stroke.paintOwners517=LM.slice();return}
 }
}
function paintLevel517(under,top,fresh,starved){
 const ease=x=>{const k=Math.max(0,Math.min(1,x));return k*k*(3-2*k)};
 return .85*ease((under-.38)/.44)*ease((top-.55)/.38)*ease((fresh-.15)/.42)*(1-.94*starved);
}
function leanNeedle517(){return paintMergeMode517()&&pen.tip==='needle'?penLowK():0}
function captureEvenFilm513(s,ink){
 const owners=stroke.paintOwners517;
 if(!owners&&!evenLightFilm513(s,ink)||!colG||!idm.c.width)return null;
 const [X,Y,w,h]=sBox(),D=dpr;
 if(w<4||h<4||w*h>1850000)return null;
 const col=curCol(),gx0=Math.max(0,Math.floor(X/D/C)),gy0=Math.max(0,Math.floor(Y/D/C)),
  gx1=Math.min(GW-1,Math.floor((X+w)/D/C)),gy1=Math.min(GH_-1,Math.floor((Y+h)/D/C));
 let found=false;
 for(let y=gy0;y<=gy1&&!found;y++)for(let x=gx0;x<=gx1;x++)if(colG[y*GW+x]===col){found=true;break}
 return found?{X,Y,w,h,col,owners,old:baked.x.getImageData(X,Y,w,h).data}:null;
}
function capFilm513(old,next,mask){
 const x=Math.max(0,Math.min(1,(mask-.24)/.44)),fade=x*x*(3-2*x);
 // Allow mild extra body and preserve the antialiased edges of two strokes.
 return Math.max(old,next)+Math.min(.002,Math.min(old,next)*.005)+
  (1-fade)*Math.min(old,next)*(1-Math.max(old,next));
}
// which ink cell each point of a box lies in: worked out once along the top and once a row, not for every point
function cellRows646(X,Y,w,D){const col=new Int32Array(w);for(let i=0;i<w;i++)col[i]=inkCell((X+i+.5)/D,0);let row=-1,at=0;return (i,j)=>{if(j!==row){row=j;at=inkCell(0,(Y+j+.5)/D)}return at+col[i]}}
function finishEvenFilm513(ctx,q){
 const {X,Y,w,h,col,old,owners}=q,D=dpr,lay=stroke.v129Alpha;
 if(!(lay>0))return;
 const top=stk.x.getImageData(X,Y,w,h).data,mask=idm.x.getImageData(X,Y,w,h).data,
  wall=bg.x.getImageData(X,Y,w,h).data,after=ctx.getImageData(X,Y,w,h),out=after.data;
 const inkId=(Object.keys(INK).indexOf(pen.ink)+1)*20,low=owners?penLowK():0,nowTime=wetContactNow504(),
  ws=owners?new Map():null;
 let changed=false;const cells=cellRows646(X,Y,w,D);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const k=(j*w+i)*4;
  if(top[k+3]<25||mask[k+3]<64||Math.abs(mask[k]-inkId)>11)continue;
  const x=(X+i+.5)/D,y=(Y+j+.5)/D;
  if(colG[cells(i,j)]!==col||coverOn&&!v126Visible(x,y)||x<0||y<0||x>=W||y>=H)continue;
  // Project excess pigment on its own colour direction, not white/grey:
  // the rest of the surface and nib detail is left in the original pixel.
  const r=top[k]-wall[k],g=top[k+1]-wall[k+1],b=top[k+2]-wall[k+2],den=r*r+g*g+b*b;
  if(den<(owners?820:2000))continue;
  const prior=((old[k]-wall[k])*r+(old[k+1]-wall[k+1])*g+(old[k+2]-wall[k+2])*b)/den;
  if(prior<.25)continue;
  const now=((out[k]-wall[k])*r+(out[k+1]-wall[k+1])*g+(out[k+2]-wall[k+2])*b)/den,
   excess=now-capFilm513(clamp(prior),top[k+3]*lay/255,mask[k+3]/255);
  if(excess>.0015){out[k]-=r*excess;out[k+1]-=g*excess;out[k+2]-=b*excess;changed=true}
  if(!owners||prior<.52||top[k+3]<141||mask[k+3]<100)continue;
  const sid=owners[(y>>1)*LMW+(x>>1)];if(!sid)continue;
  if(!ws.has(sid))ws.set(sid,wetContactAt504(sid,nowTime));
  const f=paintLevel517(mask[k+3]/255,top[k+3]/255,ws.get(sid),low);
  if(f<.012)continue;
  // Let the newer nib's film take over old directional detail inside the
  // wet join. Keep the wall grain in the new pass and never stamp a rim.
  const a=top[k+3]*lay/255;
  for(let c=0;c<3;c++){
   const i=k+c,one=wall[i]+(top[i]-wall[i])*a;
   out[i]+=Math.max(-10,Math.min(10,one-out[i]))*f;
  }
  changed=true;
 }
 if(changed)ctx.putImageData(after,X,Y);
}
// Silver paint keeps a flat reflective film. The old source-over mask
// promoted .66 -> .88 -> .96 at intersections, although the paint colour
// underneath already matched. Use a coverage union only on matching silver.
function silverCoverage516(under,upper){return Math.max(Math.min(168,under),upper*.66)}
function depositSilver516(ctx,s){
 if(demo||playOn&&pen._silverEven516!==1||!silverFinishActive()||
    !evenLightFilm513(s,stroke.ink)||!ctx.canvas.width)return false;
 const col=curCol(),D=dpr,[X,Y,bw,bh]=sBox(),w=Math.min(bw,stk.c.width-X),h=Math.min(bh,stk.c.height-Y);
 if(w<2||h<2||w*h>1850000)return false;
 const gx0=Math.max(0,Math.floor(X/D/C)),gx1=Math.min(GW-1,Math.floor((X+w)/D/C)),
  gy0=Math.max(0,Math.floor(Y/D/C)),gy1=Math.min(GH_-1,Math.floor((Y+h)/D/C));
 let overlaps=false;
 for(let y=gy0;y<=gy1&&!overlaps;y++)for(let x=gx0;x<=gx1;x++)if(colG[y*GW+x]===col){overlaps=true;break}
 if(!overlaps)return false;
 const prev=ctx.getImageData(X,Y,w,h).data,top=stk.x.getImageData(X,Y,w,h).data,oldType=Object.keys(INK).indexOf(pen.ink)+1;
 // Other pigment and fresh areas go through the normal metal compositor.
 ctx.drawImage(stk.c,0,0);
 const mixed=ctx.getImageData(X,Y,w,h),out=mixed.data;
 let changed=false;const cells=cellRows646(X,Y,w,D);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const k=(j*w+i)*4+3;if(!top[k]||!prev[k])continue;const c=cells(i,j);
  if(!top[k]||!prev[k]||colG[c]!==col||inkG[c]!==oldType)continue;
  const cap=silverCoverage516(prev[k],top[k]);
  if(out[k]>cap){out[k]=cap;changed=true;}
 }
 if(changed)ctx.putImageData(mixed,X,Y);
 return true
}
// The same small-scale surface detail is visible through every paint pass.
// Shade the pigment, not its alpha, so the surface never appears as holes
// or a raised border. Strong panel seams and stickers are not microtexture.
function wallGrainMode508(){return !playOn||pen._wallGrain508===1}
function wallGrainStrength508(s){
 if(!s||s.wet||s.glassZone||['glass','shop','tmap','sticker'].includes(s.id))return 0;
 if(s.id==='plastic')return 1.85;
 if(s.id==='night')return 1.28;
 return (s.rough??0)>=.15?.88:0;
}
function wallGrainValue508(c,n,e,s,w){
 const low=(n+e+s+w)*.25,edge=Math.max(c,n,e,s,w)-Math.min(c,n,e,s,w);
 const reject=1-Math.max(0,Math.min(1,(edge-23)/24));
 return Math.max(-7.8,Math.min(5.8,c-low))*reject;
}
function carryWallGrain508(){
 if(!stroke||demo||waxStick637()/* its own grain is already in the line */||!wallGrainMode508()||!markerContact500(pen,playOn)||!overlapPaint506(stroke.ink))return;
 const strength=wallGrainStrength508(stroke.s)*(solid530(pen)?.38:1);if(!strength)return;/* thick paint fills the grain */
 const D=dpr,d=Math.max(1,Math.round(D*1.5)),sw=stk.c.width,sh=stk.c.height;
 const X=Math.max(0,Math.floor(stroke.x0*D)-d-2),Y=Math.max(0,Math.floor(stroke.y0*D)-d-2),
  w=Math.min(sw,Math.ceil(stroke.x1*D)+d+2)-X,h=Math.min(sh,Math.ceil(stroke.y1*D)+d+2)-Y;
 if(w<=2*d||h<=2*d||w*h>1850000)return;
 const ink=stk.x.getImageData(X,Y,w,h),p=ink.data,wall=bg.x.getImageData(X,Y,w,h).data;
 const lum=(k)=>(wall[k]*54+wall[k+1]*183+wall[k+2]*19)/256;
 const pitch=w*4,step=d*4,span=d*pitch;
 for(let j=d;j<h-d;j++)for(let i=d;i<w-d;i++){
  const k=j*pitch+i*4,alpha=p[k+3];
  if(alpha<112)continue;
  const delta=wallGrainValue508(lum(k),lum(k-span),lum(k+step),lum(k+span),lum(k-step));
  if(Math.abs(delta)<.26)continue;
  const tone=.46+.54*Math.max(p[k],p[k+1],p[k+2])/255,
   value=delta*strength*tone*Math.min(1,(alpha-112)/122);
  p[k]+=value;p[k+1]+=value;p[k+2]+=value;
 }
 stk.x.putImageData(ink,X,Y);
}

// Oil meniscus: only well-fed, high-deposit tools get this surface finish.
// Unlike the old displaced outline, it is a colour change INSIDE the ink.
function oilFinishMode509(){return !playOn||pen._oilFinish509===1}
function oilLoad509(ink,p,feed){
 if(ink!==INK.oil||!p||(!p.squeeze&&!p.dauber)||p.multi||p.metal||p.life<=.16)return 0;
 const supply=p.squeeze?Math.max(0,Math.min(1,((p.sat??0)-.72)/.34)):
  Math.max(0,Math.min(1,((p.flow??.86)-.72)/.34));
 return supply*Math.max(0,Math.min(1,(feed-.54)/.40));
}
function oilLipValue509(a,inside,near,far,light){
 // Reject weak coverage, worn-fibre gaps, and an outline outside the film.
 if(a<154||inside<202||near>174||far>72)return 0;
 const f=Math.max(0,Math.min(1,(a-154)/79))*
  Math.max(0,Math.min(1,(174-near)/132));
 return f*(light>=0?5.6*light:3.9*light);
}
function oilFinish509(){
 if(!stroke||demo||stroke.s?.wet||!oilFinishMode509())return;
 const load=oilLoad509(stroke.ink,pen,primeF()*mixF()),r=R();
 if(load<.30||r<3||stroke.pts?.length<4)return;
 const D=dpr,near=Math.max(1,Math.round(D*1.12)),far=Math.max(near+1,Math.ceil(Math.min(4.1,Math.max(2.8,r*.30))*D)),
  sw=stk.c.width,sh=stk.c.height,X=Math.max(0,Math.floor(stroke.x0*D)-far-1),Y=Math.max(0,Math.floor(stroke.y0*D)-far-1),
  w=Math.min(sw,Math.ceil(stroke.x1*D)+far+1)-X,h=Math.min(sh,Math.ceil(stroke.y1*D)+far+1)-Y;
 if(w<=2*far||h<=2*far||w*h>1500000)return;
 const p=stk.x.getImageData(X,Y,w,h),a=p.data,wallK=wallGrainStrength508(stroke.s),
  wall=wallK?bg.x.getImageData(X,Y,w,h).data:null,old=idm.c.width?idm.x.getImageData(X,Y,w,h).data:null;
 const p4=w*4,t=near*4,v=near*p4,dirs=[[-v,-far*p4,.83],[-t,-far*4,.55],[v,far*p4,-.83],[t,far*4,-.55]],
  lum=k=>(wall[k]*54+wall[k+1]*183+wall[k+2]*19)/256;
 for(let j=far;j<h-far;j++)for(let i=far;i<w-far;i++){
  const k=j*p4+i*4,b=k+3,alpha=a[b];if(alpha<116)continue;
  const m=Math.min(a[b-v],a[b-t],a[b+v],a[b+t]);
  let lip=0;
  if(m<=174&&alpha>=154){
   for(const [d,f,l] of dirs)if(a[b+d]===m){
    // Existing paint is not a cliff. Fade the lip out through the join.
    lip=oilLipValue509(alpha,a[b-d],m,a[b+f],l)*(1-Math.min(1,(old?.[b]||0)/146))*
      (.78+.22*Math.sin(i/D*.32+Math.sin(j/D*.29)*1.2));
    break;
   }
  }
  const grain=wall?wallGrainValue508(lum(k),lum(k-v),lum(k+t),lum(k+v),lum(k-t))*
   Math.min(1.22,.71*wallK)*Math.min(1,(alpha-116)/106):0;
  const value=(grain+lip)*load;
  if(Math.abs(value)<.32)continue;
  a[k]+=value;a[k+1]+=value;a[k+2]+=value;
 }
 stk.x.putImageData(p,X,Y);
}

// Remember actual underpaint after any legitimate wet movement and before
// the soft upper edge is blended. Only short matching-paint joins use this.
function captureEdgeBase510(){
 const sites=stroke?.overlap506;
 if(!sites?.length||(playOn&&pen._seamGuard510!==1))return;
 const r=Math.max(2,Math.min(26,R())),col=curCol();let budget=430000;
 stroke.edgeBase510=sites.map(site=>{
  const x=site[0]*W,y=site[1]*H;
  if(![-.54,0,.54].some(k=>colG[inkCell(clamp(x+site[2]*r*k,0,W-1),clamp(y+site[3]*r*k,0,H-1))]===col))return null;
  const box=wetTurnBox503(site,r);if(!box||box.w*box.h>budget)return null;
  budget-=box.w*box.h;
  return {box,pixels:baked.x.getImageData(box.X,box.Y,box.w,box.h).data};
 });
}
function edgeGuard510(upper,lower){
 const smooth=x=>{const y=Math.max(0,Math.min(1,x));return y*y*(3-2*y)};
 return smooth((upper-.045)/.16)*(1-smooth((upper-.75)/.20))*smooth((lower-.57)/.30);
}

// WET MOVEMENT (reference: worn RZ30, silver oil on a painted wall). One rule for
// every fluid: the nib scrapes up the detail it meets and lays it down again
// further along its own path, together with the grooves cut by its own fibres. So
// an older line bends the way the new one travelled, and the last pass always sets
// the direction, also where one long line loops back over itself.
// Fluids differ only in how far they carry detail and how well they hold it.
function wetMoveMode518(){return !playOn||pen._combPaint518===1}
const WETMOVE518={oil:[1,1],water:[.8,.75],alcpaint:[.8,.8],fluid:[.7,.85],chrome:[.6,.35],alcohol:[.6,.85],stain:[.65,.9],bleed:[.6,.85],flow:[.65,.75]};
// The same nib keeps the same grooves from one stroke to the next.
function nibLanes518(p){
 let q=2166136261;for(const ch of String(p.id))q=Math.imul(q^ch.charCodeAt(0),16777619)>>>0;
 const rnd=()=>{q=(Math.imul(q,1664525)+1013904223)>>>0;return q/4294967296},wear=clamp(Math.max(p.fray||0,(p.round||0)*.8,(p.mush||0)*.7)),
  soft=p.squeeze||p.dauber?.8:p.metal?.22:1,lanes=[];
 for(let k=0;k<30;k++)lanes.push([rnd()*1.9-.95,.35+rnd()*.7,(rnd()<.62?-1:1)*(1.1+2.6*rnd())*soft,70+rnd()*230,rnd()*TAU]);
 const deep=[-.58+rnd()*.3,.18+rnd()*.42,rnd()*1.2-.6];
 for(let k=0;k<(wear>.35?3:2);k++)lanes.push([deep[k],.55+.5*wear,-(k?7:12)*(.62+.75*wear)*soft,260+rnd()*420,rnd()*TAU]);
 return lanes
}
// WET PAINT IS PUSHED ALONG (the owner: "wet lines should move previous wet lines like it does on the phone"). Above, only hair-fine detail is
// carried. That fills a phone's thin line; on the iPad's wide one the crossing looked like a flat coat laid on top. There the nib also
// picks up the old film's thin patches, pulls them out along its own path as broad soft lanes, and lets go slowly past the crossing.
function wetDrag615(){return calm612()&&(!playOn||pen._wetDrag615===1)}
// How readily each fibre across the nib carries: long quiet lanes, never hairs. u -1..1 across, r along in nib widths.
function dragLane615(u,r,seed){const n=.7*noise522(u*4.2+7,r*.16,seed)+.3*noise522(u*9+3,r*.3,seed+3);return sm(clamp((n-.30)/.38))}
function wetMove518(s,ink){
 if(demo||!wetMoveMode518()||!s||!ink||ink.solid||ink.etch||ink.future||pen.multi||pen.w<2||milky636(s))return;
 const Q=stroke.pts||[],m=Q.length,rule=WETMOVE518[pen.ink]||[.7,.7];if(m<8)return;
 const D=dpr,pad=R()*1.8+5,X=Math.max(0,Math.floor((Math.min(...Q.filter((_,i)=>!(i&1)))-pad)*D)),Y=Math.max(0,Math.floor((Math.min(...Q.filter((_,i)=>i&1))-pad)*D)),
  w=Math.min(stk.c.width,Math.ceil((Math.max(...Q.filter((_,i)=>!(i&1)))+pad)*D))-X,h=Math.min(stk.c.height,Math.ceil((Math.max(...Q.filter((_,i)=>i&1))+pad)*D))-Y;
 if(w<3||h<3||w*h>3400000)return;
 const [carry,hold]=rule,gain=hold*(s.wet?.45:1)*(1-.55*clamp(s.absorb||0)),reach=R()*1.3,P=[];
 const end=(x,y,a,b)=>{const L=Math.hypot(x-a,y-b);return L>.5?[x+(x-a)/L*reach,y+(y-b)/L*reach]:null};
 const e0=end(Q[0],Q[1],Q[4],Q[5]),e1=end(Q[m-2],Q[m-1],Q[m-6],Q[m-5]);
 if(e0)P.push(e0);for(let i=0;i<m;i+=2)P.push([Q[i],Q[i+1]]);if(e1)P.push(e1);
 const top=stk.x.getImageData(X,Y,w,h),px=top.data,H=new Float32Array(w*h),seen=new Int32Array(w*h);
 // Old detail comes from the wall itself, so undo, wipe and buff need no extra state.
 let met=false;for(let i=0;i<m&&!met;i+=2)for(const [a,b] of [[0,0],[-1,0],[1,0],[0,-1],[0,1]]){const id=v126InkAt(Q[i]+a*R(),Q[i+1]+b*R());if(id&&id!==stroke.sid){met=true;break}}
 const has=met&&idm.c.width>0,old=has?baked.x.getImageData(X,Y,w,h).data:null,cov=has?idm.x.getImageData(X,Y,w,h).data:null,
  wetOf=new Map(),now=wetContactNow504(),SA=new Float64Array(192),SB=new Int32Array(192);let lastId=0,lastWet=0;
 const wetHere=(ix,iy)=>{const id=LM[Math.min(LMH-1,Math.floor((iy+Y)/D/2))*LMW+Math.min(LMW-1,Math.floor((ix+X)/D/2))];
  if(!id||id===stroke.sid)return 0;if(id===lastId)return lastWet;if(!wetOf.has(id))wetOf.set(id,wetContactAt504(id,now));lastId=id;return lastWet=wetOf.get(id)};
 const blade=pen.tip==='chisel'?chiselWT(1):null,a0=chiselContactAngle(),lanes=nibLanes518(pen),
  low=penLowK(),N=Math.max(8,Math.min(190,Math.ceil(R()*2.5*D/.72))),C=new Float32Array(N),V=new Float32Array(N),G=new Float32Array(N),ok=new Float32Array(N);
 // A groove is thin paint, so it leans towards the wall: dark on a dark wall,
 // light through black ink on a pale one.
 const rgb=hex(curCol()),lm=(.3*rgb[0]+.59*rgb[1]+.11*rgb[2])/255,
  wp=bg.x.getImageData(Math.max(0,Math.min(bg.c.width-1,Math.round(Q[m>>2<<1]*D))),Math.max(0,Math.min(bg.c.height-1,Math.round(Q[(m>>2<<1)+1]*D))),1,1).data,
  thin=lm<.2||(.3*wp[0]+.59*wp[1]+.11*wp[2])/255-lm>.25?-1:1;
 // Picked-up detail is already at its real strength, so it is carried, never boosted.
 const g=Math.max(.05,gain*(thin<0?(DYEINK[pen.ink]?3.4:1.9):1.25+.95*lm)*(METAL[color]?1.55:1));
 const drag=wetDrag615()&&has&&!METAL[color]&&overlapPaint506(ink),wl=.3*wp[0]+.59*wp[1]+.11*wp[2],lit=lm*255>wl?1:-1,span=Math.max(40,Math.abs(lm*255-wl)),mine=curCol(),B=new Float32Array(N),F=new Float32Array(N),TH=new Float32Array(N),under=drag?bg.x.getImageData(X,Y,w,h).data:null,HB=drag?new Float32Array(w*h):null,dseed=Math.imul((stroke.pts[0]*7|0)+1,2654435761)&0x7fffffff,
  pick=1-Math.exp(-.72/(R()*.5*D)),keep=Math.exp(-.72/(R()*2.4*D));let full=-999;
 const LAT=Float64Array.from({length:N},(_,j)=>j/(N-1)*2-1),RIM=Float64Array.from(LAT,u=>1-sm(clamp((Math.abs(u)-.72)/.24)));
 const same=(ix,iy)=>colG[inkCell((ix+X)/D,(iy+Y)/D)]===mine;
 let ang=null,run=0,tick=1;const back=Math.max(6,R()*1.6*D);
 for(let k=0;k+1<P.length;k++){
  const [x0,y0]=P[k],dx=P[k+1][0]-x0,dy=P[k+1][1]-y0,L=Math.hypot(dx,dy);if(L<.15)continue;
  const from=ang===null?Math.atan2(dy,dx):ang,to=from+Math.atan2(Math.sin(Math.atan2(dy,dx)-from),Math.cos(Math.atan2(dy,dx)-from))*.6;ang=to;
  const nx=-Math.sin(to),ny=Math.cos(to),hw=(blade?chiselContactExtent(blade.w,blade.t,blade.rr,nx*Math.cos(a0)+ny*Math.sin(a0),-nx*Math.sin(a0)+ny*Math.cos(a0)):R()*1.05)*1.06,
   n=Math.max(1,Math.min(60,Math.ceil((L+hw*Math.abs(to-from))*D/.72)));
  // This nib's own fibres for this short run; they swell and fade slowly.
  G.fill(0);
  for(const [at,wd,amp,len,ph] of lanes){
   const f=Math.max(0,.45+.55*Math.sin(run/len*TAU+ph));if(f<.02)continue;
   const c=(at+1)*.5*(N-1),sd=Math.max(.6,wd*D*.42*N/(2*hw*D)),A=amp*f*(1+.7*low);
   for(let j=Math.max(0,Math.floor(c-3*sd));j<=Math.min(N-1,Math.ceil(c+3*sd));j++){const z=(j-c)/sd;G[j]+=A*Math.exp(-z*z)}
  }
  for(const sd of [-1,1])for(const [at,amp] of [[.86,-5.5],[.95,3]]){const c=(sd*at+1)*.5*(N-1),q=Math.max(.7,.5*D*N/(2*hw*D));for(let j=Math.max(0,Math.floor(c-3*q));j<=Math.min(N-1,Math.ceil(c+3*q));j++){const z=(j-c)/q;G[j]+=amp*Math.exp(-z*z)*(pen.metal?.3:1)}}
  for(let q=0;q<n;q++,tick++){
   const f=q/n,a=from+(to-from)*f,ux=-Math.sin(a),uy=Math.cos(a),x=((x0+dx*f)*D)-X,y=((y0+dy*f)*D)-Y;
   for(let j=0;j<N;j++){
    const t=LAT[j]*hw*D,ix=Math.floor(x+ux*t),iy=Math.floor(y+uy*t);ok[j]=0;V[j]=0;
    if(ix<0||iy<0||ix>=w||iy>=h)continue;
    const c=iy*w+ix;
    if(seen[c]){if(tick-seen[c]>back){V[j]=H[c];ok[j]=2}}
    else if(has&&cov[c*4+3]>120){const wv=wetHere(ix,iy);if(wv>.08){const z=c*4;V[j]=.3*old[z]+.59*old[z+1]+.11*old[z+2];ok[j]=.35+.65*wv}}
   }
   if(drag){
    // full = what this paint looks like where it covers; anything duller is thin film, and that is what shows as it is pulled
    for(let j=0;j<N;j++)if(ok[j]>0&&ok[j]<2)full=Math.max(full-.004,V[j]*lit);
    // Thin only counts when its neighbours are thin too: a panel seam is a hair wide and must not be dragged.
    for(let j=0;j<N;j++){let q=999;for(let k=Math.max(0,j-2);k<=Math.min(N-1,j+2);k++)q=Math.min(q,ok[k]>0&&ok[k]<2?full-V[k]*lit:0);TH[j]=q}
    for(let j=0;j<N;j++){
     const t=LAT[j]*hw*D,on=ok[j]>0&&ok[j]<2&&same(Math.floor(x+ux*t),Math.floor(y+uy*t));
     if(on){const e=RIM[j];B[j]+=(clamp(TH[j]*1.6/span,0,.68)*ok[j]*e-B[j])*pick;F[j]+=(ok[j]*e-F[j])*pick}
     else{B[j]*=keep;F[j]*=keep}
    }
   }
   SA[0]=SB[0]=0;for(let j=0;j<N;j++){const on=ok[j]>0&&ok[j]<2;SA[j+1]=SA[j]+(on?V[j]:0);SB[j+1]=SB[j]+(on?1:0)}/* running totals: the average round each lane without adding fifteen numbers up every time */
   for(let j=0;j<N;j++){
    let v=0,wv=ok[j];
    if(wv===2){v=V[j];wv=1}
    else if(wv>0){const lo=Math.max(0,j-7),hi=Math.min(N-1,j+7)+1,a=SA[hi]-SA[lo],b=SB[hi]-SB[lo];v=b>5?Math.max(-20,Math.min(20,V[j]-a/b))/g:0}
    // Scrape up quickly, let go slowly: that is what trails an old line along.
    if(wv>0)C[j]+=(v*carry*wv-C[j])*.16;else C[j]*=.985;
   }
   for(let j=0;j<N;j++){
    const t=LAT[j]*hw*D,ix=Math.floor(x+ux*t),iy=Math.floor(y+uy*t);
    if(ix<0||iy<0||ix>=w||iy>=h)continue;const c=iy*w+ix;H[c]=G[j]*thin+C[j];seen[c]=tick;
    if(drag&&F[j]>.02){const l=dragLane615(LAT[j],(run+L*f)/(2*R()),dseed);HB[c]=Math.min(.6,B[j]*(.25+.75*l)+.2*F[j]*l)}
   }
  }
  run+=L
 }
 for(let c=0,z=0;c<H.length;c++,z+=4){
  if(px[z+3]<24||!seen[c])continue;const v=H[c]*g,q=HB?HB[c]:0;
  if(q>.004){px[z]+=(under[z]-px[z])*q;px[z+1]+=(under[z+1]-px[z+1])*q;px[z+2]+=(under[z+2]-px[z+2])*q}/* thin paint lets the wall behind it through */
  px[z]+=v;px[z+1]+=v;px[z+2]+=v
 }
 stk.x.putImageData(top,X,Y)
}
