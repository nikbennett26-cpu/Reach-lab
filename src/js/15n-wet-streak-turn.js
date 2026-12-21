// Shift actual wet underpaint at a short, side-on crossing, including two
// passes of the same colour. The substrate itself is never dragged.
function wetTurnSites501(P,r,read){
 const out=[],step=Math.max(1.5,Math.min(4,r*.26));
 let phase=0,prev=null,hit=null,armed=false,n=0;
 for(let i=2;i+1<P.length&&n<1800&&out.length<8;i+=2){
  const x0=P[i-2],y0=P[i-1],dx=P[i]-x0,dy=P[i+1]-y0,L=Math.hypot(dx,dy);
  if(L<.001)continue;const u=dx/L,v=dy/L;
  for(let t=step-phase;t<=L&&n++<1800;t+=step){
   const x=x0+u*t,y=y0+v*t,h=read(x,y);
   if(!h){
    if(hit&&armed&&prev){
     const len=Math.hypot(x-hit.x,y-hit.y);
     if(hit.n>=2&&len>=Math.max(3,r*.33)&&len<=r*4.2&&u*hit.u+v*hit.v>.84){
      const cx=(hit.x+prev.x)/2,cy=(hit.y+prev.y)/2,q=hit.w/hit.n,
        half=Math.max(r*.58,Math.min(r*2,len*.50));
      // Along-track runs and nearby retraces are dealt with elsewhere.
      if(q>=.24&&!out.some(s=>Math.hypot(cx-s[0],cy-s[1])<Math.max(r*2,half*1.8)))
       out.push([cx,cy,hit.u,hit.v,half,Math.min(1,q)])
     }
    }
    hit=null;armed=true;
   }else if(!hit){hit={x,y,u,v,sid:h.sid,w:h.w,n:1}}
   else if(h.sid===hit.sid){hit.w+=h.w;hit.n++}
   else{hit=null;armed=false}
   prev={x,y};if(out.length>=8)break;
  }
  phase=(phase+L)%step;
 }
 return out
}
function wetTurnOffset501(s,t,r,half,wet){
 const smooth=x=>{const q=Math.max(0,Math.min(1,x));return q*q*(3-2*q)};
 const bank=1-smooth((Math.abs(t)-r*.16)/(r*.80));
 const sweep=smooth((s+half+r*.7)/(r*.95))*(1-smooth((s-half*.45)/(r*1.6)));
 const grain=.71+.11*Math.cos(t/r*12+1.05)+.14*Math.cos(t/r*22-.65);
 const shift=r*Math.min(.94,.41+.47*wet)*bank*sweep*grain;
 return [shift,bank*sweep*(.54+.36*wet)]
}
function primeWetTurn501(s,ink){
 if(!stroke||demo||!wg||s.wet||s.absorb>.46||!ink||ink.etch||ink.solid||ink.chrome||ink.future||pen.metal||pen.dauber||pen.multi)return;
 if(playOn){stroke.turns501=pen._wetTurn501||[];return}
 const P=stroke.pts||[],r=Math.max(2,Math.min(26,R()));
 if(P.length<8)return;
 const hit=(x,y)=>{const sid=v126InkAt(x,y);
  if(!sid||sid>=stroke.sid||!v126Visible(x,y))return null;
  const i=inkCell(x,y),w=wg[i]||0;return inkG[i]&&w>=.24?{sid,w}:null
 };
 const raw=wetTurnSites501(P,r,hit);
 if(!raw.length)return;
 stroke.turns501=raw.map(([x,y,u,v,a,q])=>[x/W,y/H,u,v,a/r,q]);
 if(recCur)recCur.wetTurn501=stroke.turns501;
}
function applyWetTurn501(){
 const sites=stroke?.turns501;
 if(!sites?.length)return;
 const D=dpr,r=Math.max(2,Math.min(26,R())),b=baked.x;
 for(const [xn,yn,u,v,a,wet] of sites){
  const x=xn*W,y=yn*H,half=a*r,pad=Math.ceil((half+r*2.9)*D);
  const X=Math.max(0,Math.floor(x*D)-pad),Y=Math.max(0,Math.floor(y*D)-pad),
    w=Math.min(baked.c.width,Math.ceil(x*D)+pad)-X,h=Math.min(baked.c.height,Math.ceil(y*D)+pad)-Y;
  if(w<4||h<4||w*h>130000)continue;
  const old=b.getImageData(X,Y,w,h),wall=bg.x.getImageData(X,Y,w,h).data,
    dst=b.createImageData(w,h),p=old.data,d=dst.data;
  d.set(p);
  for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){
   const dx=(X+i+.5)/D-x,dy=(Y+j+.5)/D-y,s=dx*u+dy*v,t=-dx*v+dy*u;
   if(Math.abs(t)>=r||s< -half-r*.7||s>half*.45+r*1.6)continue;
   const [shift,m]=wetTurnOffset501(s,t,r,half,wet);
   if(shift<.05||m<.01||!v126Visible((X+i+.5)/D,(Y+j+.5)/D))continue;
   const xx=i-u*shift*D,yy=j-v*shift*D,x0=Math.floor(xx),y0=Math.floor(yy);
   if(x0<0||y0<0||x0+1>=w||y0+1>=h)continue;
   const wx=xx-x0,wy=yy-y0,id=(j*w+i)*4,q=(y0*w+x0)*4,bottom=w*4;
   for(let c=0;c<3;c++){
    const z=q+c,k=id+c,g0=(p[z]-wall[z])*(1-wx)+(p[z+4]-wall[z+4])*wx,
      g1=(p[z+bottom]-wall[z+bottom])*(1-wx)+(p[z+bottom+4]-wall[z+bottom+4])*wx;
    d[k]=p[k]+m*(wall[k]+g0*(1-wy)+g1*wy-p[k]);
   }
  }
  b.putImageData(dst,X,Y);
 }
}
