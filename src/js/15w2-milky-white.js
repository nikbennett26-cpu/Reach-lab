// THE WHITE MARKER'S PAINT (the owner's screen recording of the real one, writing on a black bin lid and on black leather). It goes on thin and milky:
// the dark wall shows through the middle of the line, while edges, ends, slow parts and crossings are whiter. Over the next few seconds it dries to a
// solid, chalky white. No dry lanes, no shine, and it hardly ever runs. It is whitest where the nib touches down, and fades along the line to a faintly
// thinner white (the owner, of the real pen); that stays when it is dry, and shows most on a dark wall.
const milky636=s=>!!(pen&&pen.id==='white56'&&!demo&&s&&!s.wet);
const MILK636=.60;/* how much of the wall the wet film hides */
{const lay=applyInk;applyInk=function(x,ink,s){lay(x,ink,s);if(milky636(s))x.globalAlpha=Math.min(x.globalAlpha,MILK636)}}/* the live line and the finished one alike, so nothing jumps when the pen lifts */
// how white the wet film is beyond that, at u across the line (-1 to 1) and at this thickness
function milkAt636(u,th,cloud){const a=Math.abs(u),rim=sm(clamp((a-.56)/.30));return clamp(.50*rim+.62*sm(clamp((th-.42)/.5))+.26*(cloud-.5))}
// how much paint is there from the nib coming down, stopping or slowing: 1 at the contact, 0 well along a moving line. t: how far along, at: full length, r: nib radius
function contact639(t,at,r,th){const down=1-sm(clamp((t-r*.8)/(r*9))),lift=.72*(1-sm(clamp((at-t-r*.3)/(r*3.2)))),slow=.62*sm(clamp((th-.58)/.36));return Math.max(down,lift,slow)}
const DRY639=c=>.50+.50*c;/* how far the dried white closes over */
let chalkPic636=null;function chalk636(){if(chalkPic636)return chalkPic636;const S=160,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d'),I=x.createImageData(S,S);let k=7717;for(let i=0;i<S*S;i++){k=(Math.imul(k,1664525)+1013904223)>>>0;const v=k/4294967296;I.data[i*4+3]=255*.13*v*v}x.putImageData(I,0,0);return chalkPic636=c}
function milkFinish636(s){
 const T=stroke&&stroke.body624;if(!milky636(s))return;
 const r=R(),D=dpr,pad=4,X=Math.max(0,Math.floor((stroke.x0-pad)*D)),Y=Math.max(0,Math.floor((stroke.y0-pad)*D)),fw=Math.min(stk.c.width-X,Math.ceil((stroke.x1-stroke.x0+pad*2)*D)),fh=Math.min(stk.c.height-Y,Math.ceil((stroke.y1-stroke.y0+pad*2)*D));if(fw<4||fh<4||fw*fh>6e6)return;
 const mk=(a,b)=>{const o=document.createElement('canvas');o.width=a;o.height=b;return o},now=performance.now(),inLine=x=>{x.globalCompositeOperation='destination-in';x.drawImage(stk.c,X,Y,fw,fh,0,0,fw,fh)};
 let thin=null;if(T&&T.p.length>=3&&r>=1.6){
  const q=Math.min(D,1.5,Math.max(.5,15/r),Math.sqrt(2.6e5*D*D/(fw*fh))),w=Math.ceil(fw*q/D),h=Math.ceil(fh*q/D),{U,A,H}=bodyMap624(T.p,T.at,r,X/D,Y/D,w,h,w/(fw/D),h/(fh/D),q),a=mk(w,h),ax=a.getContext('2d'),I=ax.createImageData(w,h),B=I.data,seed=Math.imul(stroke.sid||1,2654435761)&0x7fffffff,V=ax.createImageData(w,h),E=V.data;
  for(let z=0,o=0;z<w*h;z++,o+=4){const u=U[z],n=u>5?.5:noise522(A[z]/(r*5),u*.7+3,seed),c=u>5?1/* the round ends, where the nib came down */:clamp(contact639(A[z],T.at,r,H[z])+.16*(n-.5)),k=u>5?.80:Math.max(milkAt636(u,H[z],n),.80*c);E[o+3]=255*(1-DRY639(c));B[o]=B[o+1]=252;B[o+2]=248;B[o+3]=255*.86*k}
  thin=mk(w,h);thin.getContext('2d').putImageData(V,0,0);ax.putImageData(I,0,0);const f=mk(fw,fh),x=f.getContext('2d');x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(a,0,0,fw,fh);freeC(a);inLine(x);
  bleedL.push({sid:stroke,tk:stroke,body624:1,milk636:1,stain:1,slow:1,slowFD:1,c:f,x:X,y:Y,t0:now,dur:300,a:1})}
 /* drying: the solvent leaves and the white closes over */
 const f=mk(fw,fh),x=f.getContext('2d');x.fillStyle='#f8f7f2';x.fillRect(0,0,fw,fh);x.globalCompositeOperation='destination-out';if(thin){x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(thin,0,0,fw,fh);freeC(thin)}
 /* chalk never dries quite even: soft clouds, and a fine powdery grain */
 {const c=Math.max(3,r*D*.85),nw=Math.max(2,Math.ceil(fw/c)),nh=Math.max(2,Math.ceil(fh/c)),n=mk(nw,nh),nx=n.getContext('2d'),I=nx.createImageData(nw,nh);for(let i=0;i<nw*nh;i++)I.data[i*4+3]=255*.22*noise522((i%nw+X/c)*.8,((i/nw|0)+Y/c)*.8,41);nx.putImageData(I,0,0);x.imageSmoothingEnabled=true;x.drawImage(n,0,0,fw,fh);freeC(n);const g=x.createPattern(chalk636(),'repeat');if(g){x.save();x.translate(-(X%160),-(Y%160));x.fillStyle=g;x.fillRect(0,0,fw+160,fh+160);x.restore()}}
 inLine(x);
 bleedL.push({sid:stroke,tk:stroke,milk636:1,body624:1,live:1,stain:1,slow:1,lastT:0,c:f,x:X,y:Y,t0:now+900,dur:6500*dryMul(),a:0,upd(n){if(fastDry&&this.lastT)this.t0-=Math.min(200,n-this.lastT)*9;this.lastT=n;this.a=.94*sm(clamp((n-this.t0)/this.dur))}})
}
