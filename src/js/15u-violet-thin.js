// STRONG DYES (owner's photo: violet tags on a train's inner panel; red and blue are the same kind of ink). The dye is so strong that
// a normal line looks nearly black. The colour only shows where a quick hand has pulled the ink out thin: a glow along the line,
// brightest at its fastest, combed into a few long streaks. Slow writing, stamps, ends, tight turns and anywhere two lines cross are
// thick, so they stay dark. Speed decides it, never chance.
// dark: the ink on the wall. show: its colour in a bottle, a nib or a swatch. thin: the ink's shade from thick to thinnest.
const STRONG601={
 'std-black-vio':{dark:'#160b20',show:'#4a1fb4',thin:['#160b20','#341a60','#55299c','#7a3fbd','#ab6cd6']},
 'std-alcohol-red':{dark:'#2a0408',show:'#aa0606',thin:['#2a0408','#5e0a10','#961318','#b82422','#d05648']},
 'std-alcohol-navy':{dark:'#0b0a28',show:'#1c0ab8',thin:['#0b0a28','#191862','#2a279c','#403fbd','#6d72d2']}};
const strongPal601=(p,c)=>{const q=p&&STRONG601[p.fill];return q&&q.dark===c?q:null};
// the colour to show people for the ink in a pen
const showCol601=(p,c)=>strongPal601(p,c)?.show||c;
function violetInk601(){return !!strongPal601(pen,color)&&!pen.multi&&!demo&&(!playOn||pen._violetThin601===1)}
// how thin the ink is pulled at this speed (screen points a millisecond): a fuller squeeze keeps up with a faster hand
function thinAt601(v){v/=Math.max(1,Math.sqrt(Math.min(W,H)/390));/* on an iPad the same hand covers more screen: judged like a phone, every line counted as fast */const full=pen.squeeze?clamp(((pen.sat??0)-1)/.6):0,low=clamp((.35-(pen.life??1))/.3);return sm(clamp((v-.36-.42*full+.25*low)/(.72+.25*full)))}
function thinTrack601(a,b){
 if(!stroke||!violetInk601())return;const d=Math.hypot(b.x-a.x,b.y-a.y);if(!(d>.05))return;
 const T=stroke.thin601||(stroke.thin601={p:[[a.x,a.y,0,0,1]],at:0,k:0}),r=Math.max(2,R());T.at+=d;
 // the film takes about a nib width to thin out, and a little less to fill up again
 const w=thinAt601(stroke.v||0);T.k+=(w-T.k)*(1-Math.exp(-d/(r*(w>T.k?1.5:.9))));
 const l=T.p[T.p.length-1];if(T.at-l[2]>=r*.45)T.p.push([b.x,b.y,T.at,T.k,clamp(curScale,.3,1.3)/* the line's real width here */])
}
// Thin ink has no light of its own: it only colours what the wall behind it sends back. On a dark wall (the night hoarding) there is little to
// send, so the bright violet, red and blue of a pale wall looked like neon there. l: how light the wall is right there, 0 to 1.
// The tube map used to be left out of both steps below, so every strong ink stayed plain near-black there (the owner: "the inks are dark on the tube map").
function mapColour635(){return !playOn||pen._mapColour635===1}
function filmLight619(l){return clamp(.23+1.35*l,.23,1)}
// WHAT IS UNDER THIS LINE: the wall with everything already on it, copied before the new line is laid. A new coat filters that, so thin over thin
// is a deeper violet, thin over thick stays dark, and only thick over thick is near black (the owner: "would the overlaps be that black?").
function coats620(){return !playOn||pen._underCoat620===1}
function under620(){
 if(!coats620()||!stroke||!violetInk601()||stroke.under620)return;const D=dpr,X=Math.max(0,Math.floor((stroke.x0-4)*D)),Y=Math.max(0,Math.floor((stroke.y0-4)*D)),w=Math.min(stk.c.width-X,Math.ceil((stroke.x1-stroke.x0+8)*D)),h=Math.min(stk.c.height-Y,Math.ceil((stroke.y1-stroke.y0+8)*D));
 if(w<4||h<4||w*h>6e6)return;const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),now=performance.now();x.drawImage(baked.c,X,Y,w,h,0,0,w,h);
 for(const L of bleedL){if(L.live||!L.c?.width||L.sid===stroke)continue;const a=L.a*(L.stain?1:L.t0>now?0:sm(clamp((now-L.t0)/L.dur)));if(!(a>.02))continue;x.globalAlpha=a;x.globalCompositeOperation=L.comp||'source-over';x.drawImage(L.c,L.x-X,L.y-Y)}
 stroke.under620={c,X,Y,w,h}
}
// Draw it (or the bare wall, if there is no copy) into a box of device pixels.
function drawUnder620(x,X,Y,w,h,dw=w,dh=h){const u=stroke.under620;if(!u){x.drawImage(bg.c,X,Y,w,h,0,0,dw,dh);return}const kx=dw/w,ky=dh/h;x.drawImage(u.c,(u.X-X)*kx,(u.Y-Y)*ky,u.w*kx,u.h*ky)}
// COLOUR ONLY ON LONG PULLS (the owner: "just on longer lines, it's a bit mad"). A nib lays thick for the first part of every pull and only runs thin
// once it has gone some way, so each stretch between corners is measured against the nib: short ones stay near black, long ones open up partway along.
// P: points [x,y,distance,...], at: full length, r: nib radius. Returns 0..1 for each point; tight curves get a hint.
function longPull620(P,at,r){const N=P.length,q=Math.max(r,7),big=screenPace610(),out=new Float32Array(N),A=new Float32Array(N),W=q*1.6;let i0=0;
 for(let i=0,a=0,b=0;i<N;i++){while(a<i&&P[i][2]-P[a][2]>W)a++;while(b<N-1&&P[b][2]-P[i][2]<W)b++;
  const x=Math.hypot(P[i][0]-P[a][0],P[i][1]-P[a][1]),y=Math.hypot(P[b][0]-P[i][0],P[b][1]-P[i][1]);if(x<q*.3||y<q*.3)continue;
  const t=Math.atan2(P[b][1]-P[i][1],P[b][0]-P[i][0])-Math.atan2(P[i][1]-P[a][1],P[i][0]-P[a][0]);A[i]=Math.abs(Math.atan2(Math.sin(t),Math.cos(t)))}
 // Mostly deep colour, as on his reference wall: about one pull in four goes bright, the rest only glow. It builds slowly along the pull and is strongest late on.
 const run=(a,b)=>{const s=P[a][2],e=b>=N-1?at:P[b][2],len=e-s,long=sm(clamp((len/big-q*8)/(q*12)));let h=(Math.imul(Math.round(P[a][0]*7+P[a][1]*13)+a+1,73856093)^Math.imul(N+3,83492791))>>>0;h=Math.imul(h^(h>>>15),0x45d9f3b)>>>0;const c=((h>>>6)%1009)/1009,top=c>.70?.82+.18*(c-.70)/.30:big>1.05?.26+.34*c/.70:.46+.28*c/.70;/* a phone's shorter lines need a little more to show it at all */
  for(let i=a;i<=b;i++)out[i]=long*top*sm(clamp((P[i][2]-s-q*3)/Math.max(q*(big>1.05?7:5),len*(big>1.05?.62:.42))))*sm(clamp((e-P[i][2]-q)/(q*3)))*(1-.7*sm(clamp((A[i]-.22)/.4)))};
 for(let i=1;i<N;i++)if(A[i]>.8&&A[i]>=A[i-1]&&(i===N-1||A[i]>A[i+1])){run(i0,i);i0=i}
 run(i0,N-1);return out}
// The colour is worked out point by point as a film of ink: thickness across and along the line, then the shade for that thickness.
// It is not a lit strip down the middle (the owner: "it feels back lit"): the thin places are uneven patches that lean to one side,
// combed along the stroke, mostly deep in colour and only here and there bright. No canvas blur anywhere: Safari has none, and the
// old blurred bands showed there as hard stripes.
function violetThin601(ink,s){
 const T=stroke&&stroke.thin601,K=strongPal601(pen,color)?.thin;if(!T||!K||!s||s.wet||(s.absorb||0)>.35||s.id==='tmap'&&!mapColour635())return;
 const P=T.p,at=T.at,r=R();if(P.length<4||r<1.4||!P.some(q=>q[3]>.05))return;
 const D=dpr,q=Math.min(D,1.6,Math.max(.55,17/r)),pad=4,X=Math.max(0,Math.floor((stroke.x0-pad)*D)),Y=Math.max(0,Math.floor((stroke.y0-pad)*D)),fw=Math.min(stk.c.width-X,Math.ceil((stroke.x1-stroke.x0+pad*2)*D)),fh=Math.min(stk.c.height-Y,Math.ceil((stroke.y1-stroke.y0+pad*2)*D));
 if(fw<6||fh<6||fw*fh>6e6)return;
 const w=Math.ceil(fw*q/D),h=Math.ceil(fh*q/D),kx=w/(fw/D),ky=h/(fh/D),X0=X/D,Y0=Y/D,V=new Float32Array(w*h),At=new Float32Array(w*h).fill(-1),coat=new Float32Array(w*h).fill(-1),seed=Math.imul(stroke.sid||1,2654435761)&0x7fffffff,N=P.length,G=new Float32Array(N),nx=new Float32Array(N),ny=new Float32Array(N);
 for(let i=0;i<N;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(N-1,i+1)],m=P[Math.max(0,i-3)],n=P[Math.min(N-1,i+3)],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;nx[i]=-(b[1]-a[1])/L;ny[i]=(b[0]-a[0])/L;
  const a1=Math.atan2(P[i][1]-m[1],P[i][0]-m[0]),a2=Math.atan2(n[1]-P[i][1],n[0]-P[i][0]),bend=i&&i<N-1?Math.abs(Math.atan2(Math.sin(a2-a1),Math.cos(a2-a1))):0;
  G[i]=P[i][3]*sm(clamp((Math.min(P[i][2],at-P[i][2])-r*.4)/(r*2.6)))*(1-sm(clamp((bend-.75)/.9)))}
 const far=coats620()?longPull620(P,at,r):null;if(far){let any=0;for(let i=0;i<N;i++){G[i]*=far[i];if(G[i]>.02)any=1}if(!any)return}
 const lanes=Math.max(7,Math.ceil(r*2.1*q/.55)),sp=.5/q;
 for(let i=1;i<N;i++){const p0=P[i-1],p1=P[i],d=p1[2]-p0[2];if(G[i]<.02&&G[i-1]<.02||!(d>0))continue;
  for(let e=0,n=Math.max(1,Math.ceil(d*1.35/sp));e<n;e++){const f=e/n,t=p0[2]+d*f,x=p0[0]+(p1[0]-p0[0])*f,y=p0[1]+(p1[1]-p0[1])*f,ax=nx[i-1]+(nx[i]-nx[i-1])*f,ay=ny[i-1]+(ny[i]-ny[i-1])*f,
    // patches: long stretches of the same quick line are thin, others hold more ink
    patch=noise522(t/(r*6.5),11,seed),g=(G[i-1]+(G[i]-G[i-1])*f)*(far?clamp(-.22+1.45*patch,0,1.02):clamp(.3+1.05*patch,0,1.02)),lean=far?(2*sm(clamp((noise522(t/(r*22),3,seed)-.30)/.40))-1)/* drifts across, never jumps */*(.18+.5*noise522(t/(r*9),31,seed)):(noise522(t/(r*9),3,seed)-.5)*1.5,wd=(.62+.5*noise522(t/(r*8),23,seed))*(far?.86:1),hw=r*(p0[4]+(p1[4]-p0[4])*f);
   if(g<.02)continue;
   for(let j=0;j<lanes;j++){const u=(j+.5)/lanes*2-1,U=u*1.08*hw,ix=((x+ax*U-X0)*kx)|0,iy=((y+ay*U-Y0)*ky)|0;if(ix<0||iy<0||ix>=w||iy>=h)continue;
    const z=iy*w+ix,o=At[z];if(o>=0&&t-o>r*3.2){if(!coats620()){V[z]=-1;continue}coat[z]=coat[z]<0?V[z]:coat[z]*V[z]}/* the line crosses itself: two coats, each as thin as it was laid */if(!coats620()&&V[z]<0)continue;
    const comb=.62*noise522(u*4.6+31,t/(r*7),seed+5)+.38*noise522(u*11+7,t/(r*13),seed+9);
    V[z]=g*(1-sm(clamp((Math.abs(u-lean)-wd*.45)/(wd*.95))))*(1-.85*sm(clamp((Math.abs(u)-.62)/.36)))*clamp(.45+1.05*comb,0,1.2);At[z]=t}}}
 for(let z=0;z<w*h;z++)if(coat[z]>=0)V[z]*=coat[z];
 if(s.id==='tmap')for(let z=0;z<w*h;z++)V[z]*=.62;/* the whole line is richer there, so its fast parts need less: brighter looked lit from behind */
 // even out the grain of the sampling
 for(let pass=0;pass<2;pass++){const o=V.slice();for(let y=1;y<h-1;y++)for(let x=1,z=y*w+1;x<w-1;x++,z++){const a=o[z],b=o[z-1],c=o[z+1],d=o[z-w],e=o[z+w];if(a||b||c||d||e)V[z]=(Math.max(0,a)*2+Math.max(0,b)+Math.max(0,c)+Math.max(0,d)+Math.max(0,e))/6}}
 const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');let wall=null,bare=null;try{x.drawImage(bg.c,X,Y,fw,fh,0,0,w,h);bare=x.getImageData(0,0,w,h).data;x.clearRect(0,0,w,h);drawUnder620(x,X,Y,fw,fh,w,h);wall=x.getImageData(0,0,w,h).data;x.clearRect(0,0,w,h)}catch(_){wall=null}
 const im=x.createImageData(w,h),d=im.data,C=K.map(hex);
 for(let z=0,o=0;z<w*h;z++,o+=4){const v=V[z];if(!(v>.02))continue;const k=clamp(v)*3.999,b=k|0,f=k-b,A=C[b],B=C[b+1];d[o]=A[0]+(B[0]-A[0])*f;d[o+1]=A[1]+(B[1]-A[1])*f;d[o+2]=A[2]+(B[2]-A[2])*f;if(wall){const n=.3*wall[o]+.59*wall[o+1]+.11*wall[o+2],b=.3*bare[o]+.59*bare[o+1]+.11*bare[o+2],l=filmLight619(b/255)*clamp((n/Math.max(8,b)-.07)*2.7+.05,.05,1);d[o]*=l;d[o+1]*=l;d[o+2]*=l}d[o+3]=255*sm(clamp(v/.3))}
 x.putImageData(im,0,0);
 // enlarging the small picture smooths it
 const f=document.createElement('canvas');f.width=fw;f.height=fh;const g=f.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(c,0,0,fw,fh);freeC(c);
 // See-through (the owner: "that ink isn't opaque"): a good part of what you see is the wall itself, sharp, filtered by the dye.
 {const m=document.createElement('canvas');m.width=fw;m.height=fh;const q=m.getContext('2d');q.drawImage(f,0,0);q.globalCompositeOperation='source-atop';q.globalAlpha=.10;q.fillStyle='#fff';q.fillRect(0,0,fw,fh);q.globalAlpha=1;
  q.globalCompositeOperation='multiply';drawUnder620(q,X,Y,fw,fh);g.globalCompositeOperation='source-atop';g.globalAlpha=.42;g.drawImage(m,0,0);g.globalAlpha=1;freeC(m)}
 if(!coats620()&&idm.c.width===stk.c.width){g.globalCompositeOperation='destination-out';g.drawImage(idm.c,X,Y,fw,fh,0,0,fw,fh)}// older recordings
 g.globalCompositeOperation='destination-in';g.drawImage(stk.c,X,Y,fw,fh,0,0,fw,fh);
 // dye darkens as it sets, but there is not enough of it here to do that
 keepThin604(f,X,Y);const old=stroke.thinKeep604;
 for(const L of bleedL)if((L.sid||L.tk||L.own604)===stroke&&!L.stain)cutThin604(L,old);
 bleedL.push({sid:stroke,c:f,x:X,y:Y,t0:performance.now(),dur:320,a:1,comp:'source-over',stain:1,slowFD:1/* shows at once, not when the writing stops */})
}

// THE THICK PARTS ARE STILL A STAIN. Even a slow line of alcohol dye lets some of the wall through: its seams, rust and lettering. Where
// lines cross it filters the ink below as well, so two thick coats go properly dark. base: what share of the wall's red, green and blue gets through.
const BASE619={'std-black-vio':[.17,.10,.26],'std-alcohol-red':[.38,.09,.09],'std-alcohol-navy':[.09,.10,.32]};
// On the map the white paper right behind clear perspex sends far more light back through the ink, so even a slow line reads as its own colour.
const MAPBASE635={'std-black-vio':[.25,.06,.48],'std-alcohol-red':[.58,.03,.04],'std-alcohol-navy':[.05,.08,.60]};
// Runs of the same ink match their letter: near-black drips under a blue letter looked like another pen. The trail is a film too, so it is worked out
// from what is behind it (v129Pattern): blue on the paper, almost nothing on the black poster below. A flat brighter blue glowed there. The full tip stays dark.
// The wall's own light shifts the shade a little (curCol), so the ink is known by the pen and only roughly by its colour.
const MAPRUN635={'std-black-vio':[.13,.03,.27],'std-alcohol-red':[.33,.02,.03],'std-alcohol-navy':[.03,.05,.33]};
function mapRunOf635(c){const k=strongPal601(pen,color);if(!k||!mapColour635()||typeof c!=='string'||c[0]!=='#')return null;const a=hex(c),b=hex(k.dark);return a.every((v,i)=>Math.abs(v-b[i])<18)?MAPRUN635[pen.fill]:null}
function seeThrough619(s){
 const K=strongPal601(pen,color)&&(s?.id==='tmap'?MAPBASE635:BASE619)[pen.fill];if(!K||!stroke||!violetInk601()||!s||s.wet||(s.absorb||0)>.35||s.id==='tmap'&&!mapColour635()||playOn&&pen._seeThrough619!==1)return;
 const D=dpr,X=Math.max(0,Math.floor((stroke.x0-4)*D)),Y=Math.max(0,Math.floor((stroke.y0-4)*D)),w=Math.min(stk.c.width-X,Math.ceil((stroke.x1-stroke.x0+8)*D)),h=Math.min(stk.c.height-Y,Math.ceil((stroke.y1-stroke.y0+8)*D));
 if(w<4||h<4||w*h>6e6)return;
 const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');drawUnder620(x,X,Y,w,h);
 x.globalCompositeOperation='multiply';x.fillStyle=`rgb(${K.map(v=>Math.round(v*255)).join()})`;x.fillRect(0,0,w,h);
 x.globalCompositeOperation='destination-in';x.drawImage(stk.c,X,Y,w,h,0,0,w,h);
 if(!coats620()&&idm.c.width===stk.c.width){x.globalCompositeOperation='destination-out';x.drawImage(idm.c,X,Y,w,h,0,0,w,h)}
 bleedL.push({sid:stroke,c,x:X,y:Y,t0:performance.now(),dur:320,a:1,comp:'lighter',stain:1,slowFD:1})
}
// The drying looks (deeper dried tone, dark rim, pooled edges) come in seconds later and used to paint near-black over the thin colour too.
// The owner likes the bright shade he sees while it is wet, with the thick parts drying black: so what comes later is kept off the thin parts.
function keepThin604(f,X,Y){
 const st=stroke,c=document.createElement('canvas');c.width=Math.max(1,f.width>>1);c.height=Math.max(1,f.height>>1);
 const x=c.getContext('2d');for(let i=0;i<4;i++)x.drawImage(f,0,0,c.width,c.height);/* even a faint glow is kept */
 st.thinKeep604={c,x:X,y:Y,w:f.width,h:f.height};setTimeout(()=>{const k=st.thinKeep604;st.thinKeep604=null;if(k)freeC(k.c)},20000)
}
function cutThin604(L,k){
 if(!k||!L.c?.getContext)return;const g=L.c.getContext('2d');g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='destination-out';g.globalAlpha=.95;g.drawImage(k.c,k.x-L.x,k.y-L.y,k.w,k.h);g.restore()
}
{const push=bleedL.push.bind(bleedL);bleedL.push=function(...a){for(const L of a)if(!L.stain){if(!L.sid&&!L.tk&&stroke)L.own604=stroke/* some layers do not say whose they are */;cutThin604(L,(L.sid||L.tk||L.own604)?.thinKeep604)}return push(...a)}}
