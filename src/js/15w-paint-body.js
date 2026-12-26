// PAINT HAS BODY (after an outside review the owner agreed heavy paint looked too even; matched to references/Real marks 001, 035, 073, 078).
// The line is worked out point by point as a film: thick where the hand was slow, stopped or turned, thin where it was quick. From that:
// the paint is richer where thick and shows its lanes where thin (stays), silver gets metal grain and light-to-dark bands along the line (stays),
// and while it is wet a reflection stretches along the line and the edge curls (both fade as it dries).
// He has twice called shading like this "embossed": never light one side and darken the other, never outline a dry letter.
const paintBody624=(ink,s)=>!!(stroke&&!demo&&ink&&s&&!s.wet&&(ink===INK.oil||ink===INK.alcpaint||ink===INK.water)&&!ink.chrome&&!pen.multi&&pen.tip!=='chisel'&&pen.tip!=='needle'&&(!playOn||pen._paintBody624===1));
function bodyTrack624(a,b){
 if(!stroke||!paintBody624(stroke.ink,stroke.s))return;const d=Math.hypot(b.x-a.x,b.y-a.y);if(!(d>.05))return;
 const T=stroke.body624||(stroke.body624={p:[[a.x,a.y,0,1,1]],at:0,k:1}),r=Math.max(2,R());T.at+=d;
 const v=(stroke.v||0)/screenPace610(),w=1-sm(clamp((v-.10)/.95));T.k+=(w-T.k)*(1-Math.exp(-d/(r*(w<T.k?2.2:1.1))));
 const l=T.p[T.p.length-1];if(T.at-l[2]>=r*.4)T.p.push([b.x,b.y,T.at,T.k,clamp(curScale,.3,1.3)])
}
// Lay the line out: for every small square, how far across the line it is (-1 to 1), how far along, how thick, and which way the line runs.
function bodyMap624(P,at,r,X0,Y0,w,h,kx,ky,q){
 const n=w*h,U=new Float32Array(n).fill(9),A=new Float32Array(n),H=new Float32Array(n),L=new Float32Array(n),N=P.length,lanes=Math.max(7,Math.ceil(r*2.2*q/.55)),sp=.55/q;
 const nx=new Float32Array(N),ny=new Float32Array(N);for(let i=0;i<N;i++){const a=P[Math.max(0,i-2)],b=P[Math.min(N-1,i+2)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;nx[i]=-(b[1]-a[1])/l;ny[i]=(b[0]-a[0])/l}
 const put=(x,y,ax,ay,hw,t,th)=>{const face=ax*-.42+ay*-.91;/* light from above, a little to the left */for(let j=0;j<lanes;j++){const u=((j+.5)/lanes*2-1)*1.06,ix=((x+ax*u*hw-X0)*kx)|0,iy=((y+ay*u*hw-Y0)*ky)|0;if(ix<0||iy<0||ix>=w||iy>=h)continue;const z=iy*w+ix;U[z]=u;A[z]=t;H[z]=th;L[z]=face}};
 for(let i=1;i<N;i++){const a=P[i-1],b=P[i],d=b[2]-a[2];if(!(d>0))continue;for(let e=0,m=Math.max(1,Math.ceil(d*1.35/sp));e<m;e++){const f=e/m,t=a[2]+d*f;put(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,nx[i-1]+(nx[i]-nx[i-1])*f,ny[i-1]+(ny[i]-ny[i-1])*f,r*(a[4]+(b[4]-a[4])*f),t,a[3]+(b[3]-a[3])*f)}}
 /* the round ends */for(const [e,sg] of [[0,-1],[N-1,1]]){const p=P[e],tx=ny[e]*sg,ty=-nx[e]*sg,hw=r*p[4];for(let o=0;o<hw;o+=sp){const c=Math.sqrt(Math.max(0,1-(o/hw)**2));for(let j=0;j<lanes;j++){const u=(j+.5)/lanes*2-1,ix=((p[0]+tx*o+nx[e]*u*c*hw-X0)*kx)|0,iy=((p[1]+ty*o+ny[e]*u*c*hw-Y0)*ky)|0;if(ix<0||iy<0||ix>=w||iy>=h)continue;const z=iy*w+ix;if(U[z]<5)continue;const f=o/hw;U[z]=Math.sign(u||1)*Math.max(Math.abs(u*c),f);A[z]=p[2]+o*sg;H[z]=Math.max(.75,p[3]);L[z]=(nx[e]*-.42+ny[e]*-.91)*(1-f*.6)}}}
 return{U,A,H,L}
}
// how much of a wet reflection shows at this spot across the line. face: how squarely the line's side meets the light
function wetGlow624(u,face,th,along){const f=Math.abs(face),at=Math.sign(face)*(.10+.42*f),d=(u-at)/(.13+.10*along);return Math.exp(-d*d)*(.30+.70*f)*th*sm(clamp((along-.38)/.34))}
// the curl at a thick wet edge: the same on both sides, or it looks embossed
function wetEdge624(u,th){const a=Math.abs(u);return sm(clamp((a-.76)/.12))*(1-sm(clamp((a-.93)/.09)))*sm(clamp((th-.45)/.4))}
let grain624=null;
function silverGrain624(){if(grain624)return grain624;const S=192,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d'),im=x.createImageData(S,S),d=im.data;let s=90721;const rnd=()=>(s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296;
 const V=new Float32Array(S*S);for(let i=0;i<S*S;i++)V[i]=rnd();for(let y=0;y<S;y++)for(let i=0;i<S;i++){const v=(V[y*S+i]*2+V[y*S+(i+1)%S]+V[((y+1)%S)*S+i])/4,k=(v-.5)*2,z=(y*S+i)*4,b=k>0;d[z]=b?255:58;d[z+1]=b?255:64;d[z+2]=b?255:74;d[z+3]=255*(b?.62*Math.pow(k,1.3):.41*Math.pow(-k,1.2))}
 x.putImageData(im,0,0);return grain624=c}
function paintFinish624(ink,s){
 const T=stroke&&stroke.body624;for(const L of bleedL)if(L.body624&&!(L.milk636&&milky636(s)/* two milky coats add up: crossings are whiter */)){const x=L.c.getContext('2d');x.save();x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='destination-out';x.drawImage(stk.c,-L.x,-L.y);x.restore()}/* a new line covers the old one's shine */
 if(milky636(s)){milkFinish636(s);return}
 if(!T||!paintBody624(ink,s))return;const P=T.p,r=R();if(P.length<3||r<2.2)return;
 const D=dpr,pad=4,X=Math.max(0,Math.floor((stroke.x0-pad)*D)),Y=Math.max(0,Math.floor((stroke.y0-pad)*D)),fw=Math.min(stk.c.width-X,Math.ceil((stroke.x1-stroke.x0+pad*2)*D)),fh=Math.min(stk.c.height-Y,Math.ceil((stroke.y1-stroke.y0+pad*2)*D));if(fw<8||fh<8||fw*fh>6e6)return;
 const q=Math.min(D,1.5,Math.max(.5,15/r),Math.sqrt(2.6e5*D*D/(fw*fh))),w=Math.ceil(fw*q/D),h=Math.ceil(fh*q/D),kx=w/(fw/D),ky=h/(fh/D),M=bodyMap624(P,T.at,r,X/D,Y/D,w,h,kx,ky,q),{U,A,H,L}=M;
 const silver=silverFinishActive(),c=hex(curCol()),l=lum(c),seed=Math.imul(stroke.sid||1,2654435761)&0x7fffffff,soak=1-.75*clamp(s.absorb||0),wall=s.mean||[170,170,170],pale=l>.72&&Math.max(...c)-Math.min(...c)<70;
 /* rich: its colour where it is thick. lean: where it is pulled thin the wall starts to tell */
 const rich=silver?[250,252,253]:pale?[255,255,254]:l<.08?[2,2,4]:c.map(v=>v*.70),lean=silver?[124,132,143]/* with silverStops171 this leaves the dark greys a tenth paler than they were: the owner found the darker greys too strong (735) */:l<.08?[46,46,52]:c.map((v,i)=>v*.80+wall[i]*.20+(pale?-14:16));
 const mk=(a,b)=>{const o=document.createElement('canvas');o.width=a;o.height=b;return o},small=()=>{const o=mk(w,h),x=o.getContext('2d');return[o,x,x.createImageData(w,h)]},[ba,bx,bi]=small(),[wa,wx,wi]=small(),B=bi.data,G=wi.data,gloss=(silver?.55:pale?.0:l>.45?.42:.60)*soak,edge=(pale?.14:.27)*soak;
 for(let z=0,o=0;z<w*h;z++,o+=4){const u=U[z];if(u>5)continue;const t=A[z],th=H[z],lane=noise522(u*3.4+31,t/(r*8),seed)*.6+noise522(u*8.5+7,t/(r*14),seed+3)*.4,patch=noise522(t/(r*4.5),u*.8+5,seed+9);
  let k;if(silver)k=(lane-.5)*1.7+(patch-.5)*1.5+(L[z]*u)*.10;else k=(th-.55)*1.25+(patch-.5)*1.0+(lane-.5)*(1.5-1.1*th);
  const C=k>0?rich:lean,a=Math.min(silver?.72:.62,Math.abs(k)*(silver?k<0?.70:.85:pale&&k<0?.5:.72))*(1-.35*u*u);B[o]=C[0];B[o+1]=C[1];B[o+2]=C[2];B[o+3]=255*a;
  const along=noise522(t/(r*5.5),2,seed+17)*.75+noise522(t/(r*1.9),6,seed+21)*.25,g=gloss*wetGlow624(u,L[z],.35+.65*th,along),e=edge*wetEdge624(u,th)*(.35+.65*noise522(t/(r*3),u>0?3:9,seed+31));
  if(pale){G[o]=G[o+1]=118;G[o+2]=126;G[o+3]=255*e}else{G[o]=246;G[o+1]=249;G[o+2]=255;G[o+3]=255*Math.min(.6,g+e*(1-g))}}
 const lay=(img,ctx,im,after)=>{ctx.putImageData(im,0,0);const f=mk(fw,fh),x=f.getContext('2d');x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(img,0,0,fw,fh);freeC(img);if(after)after(x);x.globalCompositeOperation='destination-in';x.globalAlpha=1;x.drawImage(stk.c,X,Y,fw,fh,0,0,fw,fh);return f},now=performance.now();
 bleedL.push({sid:stroke,tk:stroke,body624:1,stain:1,slow:1,slowFD:1,c:lay(ba,bx,bi,silver?x=>{const p=x.createPattern(silverGrain624(),'repeat');if(!p)return;x.save();x.translate(-(X%192),-(Y%192));x.fillStyle=p;x.globalAlpha=.62;x.fillRect(0,0,fw+192,fh+192);x.restore()}:null),x:X,y:Y,t0:now,dur:380,a:.92*soak});
 if(!(gloss+edge>.03)){freeC(wa);return}
 /* a handful of wet shines at once is plenty; the oldest goes first */const old=bleedL.filter(L=>L.wet624);for(let i=0;i<=old.length-9;i++)old[i].t0=Math.min(old[i].t0,now-old[i].dur*.8);
 bleedL.push({sid:stroke,tk:stroke,body624:1,wet624:1,live:1,stain:1,slow:1,lastT:0,c:lay(wa,wx,wi,null),x:X,y:Y,t0:now,dur:Math.min(22000,Math.max(9000,v130GlossTime(pen.ink,s,stroke)*dryMul()*5200)),a:0,upd(n){if(fastDry&&this.lastT)this.t0-=Math.min(200,n-this.lastT)*9;this.lastT=n;const k=clamp((n-this.t0)/this.dur);this.a=sm(clamp((n-this.t0)/160))*(1-sm(k))}})
}
