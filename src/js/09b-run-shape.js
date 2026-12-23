
/* WHAT A RUN REALLY LOOKS LIKE. Measured from a thin-film simulation of these inks on an upright wall (tools/drip-sim: weight, surface
   tension, drying, and ink that will not let go of wall it has wet), 4 sizes of each. Whatever the size, the shape is the same:
   it leaves the line two to three times as wide as it ends and eases down, and never comes to a point. */
const cleanRun531=d=>!!(d&&d.em&&d.rh&&!d.wet&&!d.soft&&!d.wash&&!d.et&&!d.led&&!d.ink?.chrome&&!d.ink?.solid);
/* about how far a run of this size gets, in px */
function runReach531(d){const V=Math.max(.5,(d.v0||.4)*VK);return MM*(DYEINK[d.ty]?26:d.ty==='oil'?34:33)*Math.pow(V/12,.65)}
/* half-width in px at t px from where it left the line */
function runHalf531(d,t){const V=Math.max(1,(d.v0||.4)*VK),end=Math.min((DYEINK[d.ty]?.93:1.02)*Math.pow(V/12,.22)*MM/2,Math.max(1,(d.w||12)*.17)),L=runReach531(d),f=Math.min(1,t/L);
 return Math.max(.7,end*(1+.62*Math.pow(1-f,1.3)+.55*Math.exp(-t/(.07*L+3))))}
/* WHERE THE DYE ENDS UP, against the letter it came from: it drains out of the top, runs down the middle, leaves a pale film at the
   sides and lower down, and what is left gathers in the tip. [share of the way down, dye down the middle] */
const DYERUN531=[[0,1.15],[.08,2],[.2,3.1],[.32,3],[.45,2.3],[.6,1.75],[.75,1.25],[.88,1],[1,1]];
/* the full tip fades up into the run above it: a flat fill there left a straight cut across the run */
function neckFade531(x,d,col,x0,y0,x1,y1){if(!cleanRun531(d)||typeof col!=='string'||col[0]!=='#')return col;const g=x.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,rgbaOf(col,0));g.addColorStop(.45,rgbaOf(col,.35));g.addColorStop(1,col);return g}
function dyeAt531(f){for(let i=1;i<DYERUN531.length;i++){const a=DYERUN531[i-1],b=DYERUN531[i];if(f<=b[0]){const t=(f-a[0])/(b[0]-a[0]);return a[1]+(b[1]-a[1])*t}}return 1}
function runTone531(d,s,ex,ey,rb){
 const p=d.pts,col=typeof d.col==='string'&&d.col[0]==='#'?d.col:null;if(!col||!p||p.length<9||!cleanRun531(d)||!DYEINK[d.ty]||s.absorb>.3)return;
 const D=dpr,seg=[];let L=0,x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
 for(let i=3;i<p.length;i+=3){if(p[i+2]<0||p[i-1]<0)continue;const l=Math.hypot(p[i]-p[i-3],p[i+1]-p[i-2]);if(l<.01)continue;const r=Math.max(p[i-1],p[i+2])+2;seg.push([p[i-3],p[i-2],p[i],p[i+1],p[i-1],p[i+2],L,l]);L+=l;
  x0=Math.min(x0,p[i-3]-r,p[i]-r);x1=Math.max(x1,p[i-3]+r,p[i]+r);y0=Math.min(y0,p[i-2]-r,p[i+1]-r);y1=Math.max(y1,p[i-2]+r,p[i+1]+r)}
 if(L<10||!seg.length)return;const tr=Math.max(1,rb)*1.5;x0=Math.min(x0,ex-tr);x1=Math.max(x1,ex+tr);y1=Math.max(y1,ey+tr*1.6);
 const X=Math.max(0,Math.floor(x0*D)),Y=Math.max(0,Math.floor(y0*D)),w=Math.min(bg.c.width-X,Math.ceil((x1-x0)*D)),h=Math.min(bg.c.height-Y,Math.ceil((y1-y0)*D));if(w<3||h<6||w*h>900000)return;
 let ink,wall;try{ink=RUNL.x.getImageData(X,Y,w,h).data;wall=bg.x.getImageData(X,Y,w,h).data}catch(_){return}
 const N=w*h,best=new Float32Array(N).fill(9),F=new Float32Array(N);
 for(const [ax,ay,bx,by,r0,r1,at,l] of seg){const ux=(bx-ax)/l,uy=(by-ay)/l,rm=Math.max(r0,r1)+1.5,a=Math.max(0,Math.floor((Math.min(ax,bx)-rm)*D)-X),b=Math.min(w-1,Math.ceil((Math.max(ax,bx)+rm)*D)-X),c=Math.max(0,Math.floor((Math.min(ay,by)-1)*D)-Y),e=Math.min(h-1,Math.ceil((Math.max(ay,by)+1)*D)-Y);
  for(let y=c;y<=e;y++)for(let x=a;x<=b;x++){const px=(x+X+.5)/D-ax,py=(y+Y+.5)/D-ay,t=clamp((px*ux+py*uy)/l),q=Math.hypot(px-ux*l*t,py-uy*l*t)/(r0+(r1-r0)*t),i=y*w+x;if(q<best[i]){best[i]=q;F[i]=(at+l*t)/L}}}
 const mk=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},A=mk(),B=mk(),ax=A.getContext('2d'),bx=B.getContext('2d'),I=ax.createImageData(w,h),J=bx.createImageData(w,h),o=I.data,q=J.data,deep=hex(dyeDeep(col,2.1)),g=runDir(d);
 const cy=ey+g[1]*rb*.1,cx=ex+g[0]*rb*.1;
 for(let i=0,z=0;i<N;i++,z+=4){const m=ink[z+3]/255;if(m<.05)continue;const X1=(i%w+X+.5)/D-cx,Y1=((i/w|0)+Y+.5)/D-cy,al=X1*g[0]+Y1*g[1],ac=X1*g[1]-Y1*g[0];
  /* the tip: a rounded pool, a little longer than it is wide, darkest in the middle and soft at the top */
  const tip=1-clamp((Math.hypot(ac,al*(al<0?.42:.8))/(rb*1.35)-.35)/.65),tp=tip*tip*(3-2*tip);let den=1;
  if(best[i]<3){const u=Math.min(1,best[i]),c=(1-u*u);den=dyeAt531(F[i])*(.30+.70*c*c)/1.25;const j=clamp(F[i]*L/12);den=1+(den-1)*j*j*(3-2*j)/* nothing changes where it joins the letter */}
  den=den*(1-tp)+3.4*tp;
  if(den>1){o[z]=deep[0];o[z+1]=deep[1];o[z+2]=deep[2];o[z+3]=255*m*Math.min(.62,(den-1)*.27)}
  else{q[z]=wall[z];q[z+1]=wall[z+1];q[z+2]=wall[z+2];q[z+3]=255*m*Math.min(.34,(1-den)*.46)}}
 ax.putImageData(I,0,0);bx.putImageData(J,0,0);const now=performance.now();
 bleedL.push({sid:d.sid,c:B,x:X,y:Y,t0:now+150,dur:2600,a:1},{sid:d.sid,c:A,x:X,y:Y,t0:now+250,dur:3200,a:1})}
