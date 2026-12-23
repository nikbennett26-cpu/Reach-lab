// BLACK INK DRYING ON A SMOOTH WALL (owner's photo: tags on a train's inner panel). Black marker dye is mostly deep violet. Where the
// line went on thin it dries see-through, so a soft violet glow comes up along the middle; the ends, the bends, the edges and every
// place a second line crossed stay black. It comes up as the ink dries, not while writing.
function blackDry600(ink,s){
 if(demo||!stroke||!s||s.wet||playOn&&pen._blackDry600!==1||!isDyeInk(ink)||pen.multi||pen.metal)return;
 if((s.absorb||0)>.35||s.id==='glass'||s.id==='shop'||s.id==='tmap'||lum(s.mean)<.2)return;
 const col=color;if(typeof col!=='string'||col[0]!=='#')return;const v=hex(col);if(Math.max(...v)>64||Math.max(...v)-Math.min(...v)>26)return;
 const Q=stroke.pts||[],r=R();if(Q.length<8||r<2.2)return;
 // even steps along the line, with how far along each one is
 const P=[[Q[0],Q[1],0]];let at=0;for(let i=2;i+1<Q.length;i+=2){const l=P[P.length-1],d=Math.hypot(Q[i]-l[0],Q[i+1]-l[1]);if(d>=r*.55){at+=d;P.push([Q[i],Q[i+1],at,i>>1])}}
 if(P.length<5||at<r*5)return;
 const D=dpr,q=Math.min(1,1.4/D),pad=4,X=Math.max(0,Math.floor((stroke.x0-pad)*D)),Y=Math.max(0,Math.floor((stroke.y0-pad)*D)),fw=Math.min(stk.c.width-X,Math.ceil((stroke.x1-stroke.x0+pad*2)*D)),fh=Math.min(stk.c.height-Y,Math.ceil((stroke.y1-stroke.y0+pad*2)*D));
 if(fw<6||fh<6||fw*fh>5e6)return;
 const c=document.createElement('canvas');c.width=Math.ceil(fw*q);c.height=Math.ceil(fh*q);const x=c.getContext('2d'),seed=Math.imul(stroke.sid||1,2654435761)&0x7fffffff,fed=pen.squeeze?clamp(((pen.sat??0)-.7)/.8):.35;
 x.setTransform(D*q,0,0,D*q,-X*q,-Y*q);x.lineCap='round';let any=0;
 for(const [wide,tone,al,soft] of [[1.2,'#53309f',.80,.33],[.66,'#8350de',.74,.23]]){
  try{x.filter=`blur(${(r*soft*D*q).toFixed(1)}px)`}catch(_){}x.strokeStyle=tone;x.lineWidth=r*wide;
  for(let i=1;i<P.length;i++){
   const [ax,ay]=P[i-1],[bx,by,t,k]=P[i],n=P[Math.min(P.length-1,i+2)],m=P[Math.max(0,i-3)],a1=Math.atan2(by-m[1],bx-m[0]),a2=Math.atan2(n[1]-by,n[0]-bx),bend=Math.abs(Math.atan2(Math.sin(a2-a1),Math.cos(a2-a1)));
   const ends=clamp(Math.min(t,at-t)/(r*2.6)-.5),thin=clamp((noise522(t/(r*9),1,seed)-.35-.10*fed)/.19),pool=clamp((stroke.pw?.[k]??0)*1.5);
   const g=sm(ends)*sm(thin)*(1-clamp(bend/1.1))*(1-pool);if(g<.03)continue;any=1;
   const L=Math.hypot(bx-ax,by-ay)||1,o=(noise522(t/(r*6),7,seed+5)-.5)*r*1.1,nx=-(by-ay)/L*o,ny=(bx-ax)/L*o;
   x.globalAlpha=al*g;x.beginPath();x.moveTo(ax+nx,ay+ny);x.lineTo(bx+nx,by+ny);x.stroke()
  }}
 x.filter='none';x.globalAlpha=1;x.setTransform(1,0,0,1,0,0);
 if(!any){freeC(c);return}
 x.globalCompositeOperation='destination-in';x.drawImage(stk.c,X,Y,fw,fh,0,0,c.width,c.height);
 // two coats are too thick to let the light through
 if(idm.c.width===stk.c.width){x.globalCompositeOperation='destination-out';x.drawImage(idm.c,X,Y,fw,fh,0,0,c.width,c.height)}x.globalCompositeOperation='source-over';
 // the drying film is kept at full size, like every other one
 const f=document.createElement('canvas');f.width=fw;f.height=fh;f.getContext('2d').drawImage(c,0,0,fw,fh);freeC(c);
 bleedL.push({sid:stroke,c:f,x:X,y:Y,t0:performance.now()+900,dur:5200,a:.92,comp:'source-over',stain:1})
}
