// THE WHITE MARKER'S PAINT (the owner's screen recording of the real one, writing on a black bin lid and on black leather). It goes on thin and milky:
// the dark wall shows through the middle of the line, while edges, ends, slow parts and crossings are whiter. Over the next few seconds it dries to a
// solid, chalky white. No dry lanes, no shine, and it hardly ever runs. It is whitest where the nib touches down, and fades along the line to a faintly
// thinner white (the owner, of the real pen); that stays when it is dry, and shows most on a dark wall.
const milky636=s=>!!(pen&&pen.id==='white56'&&!demo&&s&&!s.wet);
const MILK636=.60;/* how much of the wall the wet film hides */
{const lay=applyInk;applyInk=function(x,ink,s){lay(x,ink,s);if(milky636(s))x.globalAlpha=Math.min(x.globalAlpha,MILK636)}}/* the live line and the finished one alike, so nothing jumps when the pen lifts */
// both ends are fully white and hold for a nib's width before they fade (641, the owner: "the ends could be whiter").
// how much paint is there from the nib coming down, stopping or slowing: 1 at the contact, 0 well along a moving line. t: how far along, at: full length, r: nib radius
function contact639(t,at,r,th){const down=1-sm(clamp((t-r*1.6)/(r*13))),lift=1-sm(clamp((at-t-r*1.4)/(r*9))),slow=.55*sm(clamp((th-.52)/.45));return 1-(1-down)*(1-lift)*(1-slow)}
const DRY639=c=>.64+.36*c;/* how far the dried white closes over */
/* Where the paint is thick, as a soft map (640). The owner's first try had hard white patches at corners and ends, because each spot took the thickness of
   whichever part of the line came last. Here every part lays its share, the most wins, a line that comes back over itself adds a coat, and the whole
   map is smoothed so white melts into the thinner film as it does on the real one. */
function milkMap640(T,r,X0,Y0,w,h,k){
 const P=T.p,N=P.length,C=new Float32Array(N),V=new Float32Array(w*h),M=new Float32Array(w*h),At=new Float32Array(w*h).fill(-1),K=new Float32Array(w*h);
 {const th=new Float32Array(N);for(let i=0;i<N;i++){let a=0,b=0;for(let j=i;j>=0&&P[i][2]-P[j][2]<r*2.6;j--){a+=P[j][3];b++}for(let j=i+1;j<N&&P[j][2]-P[i][2]<r*2.6;j++){a+=P[j][3];b++}th[i]=a/b}for(let i=0;i<N;i++)C[i]=contact639(P[i][2],T.at,r,th[i])}
 const put=(x,y,t,c,hw)=>{const cx=(x-X0)*k,cy=(y-Y0)*k,R0=hw*k*1.12+1,x0=Math.max(0,Math.floor(cx-R0)),x1=Math.min(w-1,Math.ceil(cx+R0)),y0=Math.max(0,Math.floor(cy-R0)),y1=Math.min(h-1,Math.ceil(cy+R0));
  for(let b=y0;b<=y1;b++)for(let a=x0;a<=x1;a++){if((a-cx)**2+(b-cy)**2>R0*R0)continue;const z=b*w+a;if(At[z]>=0&&t-At[z]>r*3.4)K[z]=1;At[z]=t;M[z]=1;if(c>V[z])V[z]=c}};
 put(P[0][0],P[0][1],0,C[0],r*P[0][4]);
 for(let i=1;i<N;i++){const a=P[i-1],b=P[i],d=b[2]-a[2],n=Math.max(1,Math.ceil(d/(r*.35)));for(let e=1;e<=n;e++){const f=e/n;put(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+d*f,C[i-1]+(C[i]-C[i-1])*f,r*(a[4]+(b[4]-a[4])*f))}}
 for(let z=0;z<w*h;z++)V[z]=M[z]*(1-(1-V[z])*(1-.62*K[z]));
 /* smooth it inside the line only, so nothing leaks in from outside */
 const n=Math.max(1,Math.round(r*k*.34)),blur=F=>{for(let q=0;q<2;q++){const G=new Float32Array(w*h);for(let y=0;y<h;y++){let a=0;for(let x=-n;x<w;x++){if(x+n<w)a+=F[y*w+x+n];if(x-n-1>=0)a-=F[y*w+x-n-1];if(x>=0)G[y*w+x]=a}}for(let x=0;x<w;x++){let a=0;for(let y=-n;y<h;y++){if(y+n<h)a+=G[(y+n)*w+x];if(y-n-1>=0)a-=G[(y-n-1)*w+x];if(y>=0)F[y*w+x]=a/((2*n+1)**2)}}}};
 blur(V);blur(M);for(let z=0;z<w*h;z++)V[z]=M[z]>.002?clamp(V[z]/M[z]):1;return V}
let chalkPic636=null;function chalk636(){if(chalkPic636)return chalkPic636;const S=160,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d'),I=x.createImageData(S,S);let k=7717;for(let i=0;i<S*S;i++){k=(Math.imul(k,1664525)+1013904223)>>>0;const v=k/4294967296;I.data[i*4+3]=255*.13*v*v}x.putImageData(I,0,0);return chalkPic636=c}
function milkFinish636(s){
 const T=stroke&&stroke.body624;if(!milky636(s))return;
 const r=R(),D=dpr,pad=4,X=Math.max(0,Math.floor((stroke.x0-pad)*D)),Y=Math.max(0,Math.floor((stroke.y0-pad)*D)),fw=Math.min(stk.c.width-X,Math.ceil((stroke.x1-stroke.x0+pad*2)*D)),fh=Math.min(stk.c.height-Y,Math.ceil((stroke.y1-stroke.y0+pad*2)*D));if(fw<4||fh<4||fw*fh>6e6)return;
 const mk=(a,b)=>{const o=document.createElement('canvas');o.width=a;o.height=b;return o},now=performance.now(),inLine=x=>{x.globalCompositeOperation='destination-in';x.drawImage(stk.c,X,Y,fw,fh,0,0,fw,fh)};
 let thin=null;if(T&&T.p.length>=3&&r>=1.6){
  const k=Math.min(D,Math.max(.4,8/r),Math.sqrt(1.6e5*D*D/(fw*fh))),w=Math.ceil(fw*k/D),h=Math.ceil(fh*k/D),F=milkMap640(T,r,X/D,Y/D,w,h,k),a=mk(w,h),ax=a.getContext('2d'),I=ax.createImageData(w,h),B=I.data,V=ax.createImageData(w,h),E=V.data;
  for(let z=0,o=0;z<w*h;z++,o+=4){const c=clamp(F[z]+.14*(noise522(((z%w)/k+X/D)/(r*2.2),((z/w|0)/k+Y/D)/(r*2.2),57)-.5));E[o+3]=255*(1-DRY639(c));B[o]=B[o+1]=252;B[o+2]=248;B[o+3]=255*.93*c}
  thin=mk(w,h);thin.getContext('2d').putImageData(V,0,0);ax.putImageData(I,0,0);const f=mk(fw,fh),x=f.getContext('2d');x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(a,0,0,fw,fh);freeC(a);inLine(x);
  bleedL.push({sid:stroke,tk:stroke,body624:1,milk636:1,stain:1,slow:1,slowFD:1,c:f,x:X,y:Y,t0:now,dur:650,a:1})}
 /* drying: the solvent leaves and the white closes over */
 const f=mk(fw,fh),x=f.getContext('2d');x.fillStyle='#f8f7f2';x.fillRect(0,0,fw,fh);x.globalCompositeOperation='destination-out';if(thin){x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(thin,0,0,fw,fh);freeC(thin)}
 /* chalk never dries quite even: soft clouds, and a fine powdery grain */
 {const c=Math.max(3,r*D*.85),nw=Math.max(2,Math.ceil(fw/c)),nh=Math.max(2,Math.ceil(fh/c)),n=mk(nw,nh),nx=n.getContext('2d'),I=nx.createImageData(nw,nh);for(let i=0;i<nw*nh;i++)I.data[i*4+3]=255*.22*noise522((i%nw+X/c)*.8,((i/nw|0)+Y/c)*.8,41);nx.putImageData(I,0,0);x.imageSmoothingEnabled=true;x.drawImage(n,0,0,fw,fh);freeC(n);const g=x.createPattern(chalk636(),'repeat');if(g){x.save();x.translate(-(X%160),-(Y%160));x.fillStyle=g;x.fillRect(0,0,fw+160,fh+160);x.restore()}}
 inLine(x);
 bleedL.push({sid:stroke,tk:stroke,milk636:1,body624:1,live:1,stain:1,slow:1,lastT:0,c:f,x:X,y:Y,t0:now+900,dur:6500*dryMul(),a:0,upd(n){if(fastDry&&this.lastT)this.t0-=Math.min(200,n-this.lastT)*9;this.lastT=n;this.a=.94*sm(clamp((n-this.t0)/this.dur))}})
}
