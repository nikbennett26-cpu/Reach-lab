
/* WHAT A RUN REALLY LOOKS LIKE. Measured from a thin-film simulation of these inks on an upright wall (tools/drip-sim: weight, surface
   tension, drying, and ink that will not let go of wall it has wet), 4 sizes of each. Whatever the size, the shape is the same:
   it leaves the line two to three times as wide as it ends and eases down, and never comes to a point. */
const cleanRun531=d=>!!(d&&d.em&&d.rh&&!d.wet&&!d.soft&&!d.wash&&!d.et&&!d.led&&!d.ink?.chrome&&!d.ink?.solid);
/* about how far a run of this size gets, in px */
function runReach531(d){const V=Math.max(.5,(d.v0||.4)*VK);return MM*(DYEINK[d.ty]?26:d.ty==='oil'?34:33)*Math.pow(V/12,.65)}
/* half-width in px at t px from where it left the line. THE OWNER'S REFERENCE PHOTOS set this, not the simulation (which came out half as
   wide again): against its line a dye run is about a fifth to a quarter as wide, a paint run up to a third; it flares only at the root and
   then keeps nearly the same width all the way down. */
/* THICK RUNS OF OIL AND PAINT (949). The owner, with a photo of a yellow squeezer tag on glass (191958: look only): "Match the drips for oil and
   paint fluids". Measured there: a run is 30 to 42% of its line wide, short ones and long ones alike, leaves the line through a small round
   fillet, keeps that width all the way down and ends blunt and round. They stand apart, and most are one to four line widths long. Dyes stay thin. */
const FATINK949={oil:1,alcpaint:1};
function fatRun949(ty){return !!(FATINK949[ty]&&pen&&!pen.metal&&pen.ink===ty&&(!playOn||pen._fatRun949===1))}
function fatShare949(x,y){const a=hash623(Math.round(x/5)+17,Math.round(y/9)+5);return .42+.14*a}
/* yellow, white and other light or strong colours run as solid paint: taking the look of the spot they leave made them olive below the see-through side of a line (947). Silver keeps its letter's look */
function solidRun949(h){if(typeof h!=='string'||h[0]!=='#')return false;const [r,g,b]=hex(h);return Math.min(r,g,b)>225||Math.max(r,g,b)-Math.min(r,g,b)>90&&lum([r,g,b])>.45}
function fatHalf949(d,t){const e=d.f949*(d.w||12);return e*(1+.20*Math.exp(-Math.max(0,t)/(e*.6+.5)))}
/* its tip: flat and round, as wide as the run. No ball, rim or glint: on the photo they are plain paint. Over a painted line it has run into that paint, so nothing is drawn there */
function fatTip949(pa,d){d.lrb=d.lre;if(lmAt(d.lx|0,d.ly|0))return;const [gx,gy]=runDir(d);halfTip949(pa,d.lx,d.ly,d.lre,gx,gy)}
/* only the half below the end of the run: a whole round lay twice on it and showed as a lighter coin */
function halfTip949(p,x,y,r,gx,gy){const a=Math.atan2(gy,gx)-Math.PI/2;p.moveTo(x+Math.cos(a)*r-gx*.4,y+Math.sin(a)*r-gy*.4);p.ellipse(x-gx*.4,y-gy*.4,r,r*1.1,a,0,Math.PI);p.closePath()}
function fatEnd949(c,x,y,r,gx,gy){c.beginPath();halfTip949(c,x,y,r,gx,gy);c.fill()}
function runHalf531(d,t){if(d.f949)return fatHalf949(d,t);const V=Math.max(1,(d.v0||.4)*VK),dye=DYEINK[d.ty],w=d.w||12,end=Math.min((dye?.62:.8)*Math.pow(V/12,.22)*MM/2*1.15,Math.max(.8,w*(dye?.10:.135))),L=runReach531(d),f=Math.min(1,t/L);
 return Math.max(.6,end*(d.wv623||1)*(1+.22*Math.pow(1-f,1.3)+.7*Math.exp(-t/(.035*L+3))))}
/* WHERE THE DYE ENDS UP, against the letter it came from: it drains out of the top, runs down the middle, leaves a pale film at the
   sides and lower down, and what is left gathers in the tip. [share of the way down, dye down the middle] */
const DYERUN531=[[0,1.15],[.08,2],[.2,3.1],[.32,3],[.45,2.3],[.6,1.75],[.75,1.25],[.88,1],[1,1]];
/* the full tip fades up into the run above it: a flat fill there left a straight cut across the run */
function neckFade531(x,d,col,x0,y0,x1,y1){if(!cleanRun531(d)||typeof col!=='string'||col[0]!=='#')return col;const g=x.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,rgbaOf(col,0));g.addColorStop(.28,rgbaOf(col,.36));g.addColorStop(.62,rgbaOf(col,.86));g.addColorStop(1,col);/* full well before the bead: a run that ends on a line has no trail under its neck, and a longer fade left a see-through gap there */return g}
function dyeAt531(f){for(let i=1;i<DYERUN531.length;i++){const a=DYERUN531[i-1],b=DYERUN531[i];if(f<=b[0]){const t=(f-a[0])/(b[0]-a[0]);return a[1]+(b[1]-a[1])*t}}return 1}
/* Only ever adds a little of the run's own colour, and only on bare wall: painting wall colour back in at the sides left pale strips and
   boxes wherever a run crossed a letter or another run. */
function runTone531(d,s,ex,ey,rb){
 const p=d.pts,col=typeof d.col==='string'&&d.col[0]==='#'?d.col:null;if(!col||!p||p.length<9||!cleanRun531(d)||!DYEINK[d.ty]||s.absorb>.3)return;
 const D=dpr,seg=[];let L=0,x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
 for(let i=3;i<p.length;i+=3){if(p[i+2]<0||p[i-1]<0)continue;const l=Math.hypot(p[i]-p[i-3],p[i+1]-p[i-2]);if(l<.01)continue;const r=Math.max(p[i-1],p[i+2])+2;seg.push([p[i-3],p[i-2],p[i],p[i+1],p[i-1],p[i+2],L,l]);L+=l;
  x0=Math.min(x0,p[i-3]-r,p[i]-r);x1=Math.max(x1,p[i-3]+r,p[i]+r);y0=Math.min(y0,p[i-2]-r,p[i+1]-r);y1=Math.max(y1,p[i-2]+r,p[i+1]+r)}
 if(L<10||!seg.length)return;const tr=Math.max(1,rb)*1.5;x0=Math.min(x0,ex-tr);x1=Math.max(x1,ex+tr);y1=Math.max(y1,ey+tr*1.6);
 const X=Math.max(0,Math.floor(x0*D)),Y=Math.max(0,Math.floor(y0*D)),w=Math.min(bg.c.width-X,Math.ceil((x1-x0)*D)),h=Math.min(bg.c.height-Y,Math.ceil((y1-y0)*D));if(w<3||h<6||w*h>900000)return;
 /* never read the run back off the canvas: a read makes a phone wait for its graphics chip, and drips finish while the next letter is
    being drawn. The shape is worked out from the run's own path and then cut to the run by the canvas itself. */
 const N=w*h,best=new Float32Array(N).fill(9),F=new Float32Array(N);
 for(const [ax,ay,bx,by,r0,r1,at,l] of seg){const ux=(bx-ax)/l,uy=(by-ay)/l,rm=Math.max(r0,r1)+1.5,a=Math.max(0,Math.floor((Math.min(ax,bx)-rm)*D)-X),b=Math.min(w-1,Math.ceil((Math.max(ax,bx)+rm)*D)-X),c=Math.max(0,Math.floor((Math.min(ay,by)-1)*D)-Y),e=Math.min(h-1,Math.ceil((Math.max(ay,by)+1)*D)-Y);
  for(let y=c;y<=e;y++)for(let x=a;x<=b;x++){const px=(x+X+.5)/D-ax,py=(y+Y+.5)/D-ay,t=clamp((px*ux+py*uy)/l),q=Math.hypot(px-ux*l*t,py-uy*l*t)/(r0+(r1-r0)*t),i=y*w+x;if(q<best[i]){best[i]=q;F[i]=(at+l*t)/L}}}
 const A=document.createElement('canvas');A.width=w;A.height=h;const ax=A.getContext('2d'),I=ax.createImageData(w,h),o=I.data,deep=hex(dyeDeep(col,1.7)),g=runDir(d),cy=ey+g[1]*rb*.2,cx=ex+g[0]*rb*.2;let any=0;
 for(let i=0,z=0;i<N;i++,z+=4){const px=(i%w+X+.5)/D,py=((i/w|0)+Y+.5)/D;if(lmAt(px|0,py|0))continue;
  const X1=px-cx,Y1=py-cy,al=X1*g[0]+Y1*g[1],ac=X1*g[1]-Y1*g[0],tp=1-sm(clamp(Math.hypot(ac*.55,al*(al<0?.26:.5))/(rb*1.15)));let k=0;
  if(best[i]<3){const u=Math.min(1,best[i]),j=sm(clamp(F[i]*L/14));k=.24*(1-u*u)*j*clamp((dyeAt531(F[i])-1)/2.1)}
  k=Math.max(k,.34*tp);if(k<.01)continue;any=1;o[z]=deep[0];o[z+1]=deep[1];o[z+2]=deep[2];o[z+3]=255*k}
 if(!any)return;ax.putImageData(I,0,0);ax.globalCompositeOperation='destination-in';ax.drawImage(RUNL.c,X,Y,w,h,0,0,w,h);bleedL.push({sid:d.sid,c:A,x:X,y:Y,t0:performance.now()+250,dur:3200,a:1})}
