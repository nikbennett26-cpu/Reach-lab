// STRONG DYES (owner's photo: violet tags on a train's inner panel; red and blue are the same kind of ink). The dye is so strong that
// a normal line looks nearly black. The colour only shows where a quick hand has pulled the ink out thin: a glow along the line,
// brightest at its fastest, combed into a few long streaks. Slow writing, stamps, ends, tight turns and anywhere two lines cross are
// thick, so they stay dark. Speed decides it, never chance.
// dark: the ink on the wall. show: its colour in a bottle, a nib or a swatch. thin: from the edge of the glow to its brightest thread, then the dark threads.
const STRONG601={
 'std-black-vio':{dark:'#160b20',show:'#4a1fb4',thin:['#46267a','#7a40c4','#b970ea','#dcaaf6','#1d1029']},
 'std-alcohol-red':{dark:'#2a0408',show:'#aa0606',thin:['#780b12','#c4161c','#f2473c','#ffa090','#240305']},
 'std-alcohol-navy':{dark:'#0b0a28',show:'#1c0ab8',thin:['#211d92','#352fda','#6670fa','#b0baff','#0b0924']}};
const strongPal601=(p,c)=>{const q=p&&STRONG601[p.fill];return q&&q.dark===c?q:null};
// the colour to show people for the ink in a pen
const showCol601=(p,c)=>strongPal601(p,c)?.show||c;
function violetInk601(){return !!strongPal601(pen,color)&&!pen.multi&&!demo&&(!playOn||pen._violetThin601===1)}
// how thin the ink is pulled at this speed (screen points a millisecond): a fuller squeeze keeps up with a faster hand
function thinAt601(v){const full=pen.squeeze?clamp(((pen.sat??0)-1)/.6):0,low=clamp((.35-(pen.life??1))/.3);return sm(clamp((v-.36-.42*full+.25*low)/(.72+.25*full)))}
function thinTrack601(a,b){
 if(!stroke||!violetInk601())return;const d=Math.hypot(b.x-a.x,b.y-a.y);if(!(d>.05))return;
 const T=stroke.thin601||(stroke.thin601={p:[[a.x,a.y,0,0]],at:0,k:0}),r=Math.max(2,R());T.at+=d;
 // the film takes about a nib width to thin out, and a little less to fill up again
 const w=thinAt601(stroke.v||0);T.k+=(w-T.k)*(1-Math.exp(-d/(r*(w>T.k?1.5:.9))));
 const l=T.p[T.p.length-1];if(T.at-l[2]>=r*.45)T.p.push([b.x,b.y,T.at,T.k])
}
function violetThin601(ink,s){
 const T=stroke&&stroke.thin601,K=strongPal601(pen,color)?.thin;if(!T||!K||!s||s.wet||(s.absorb||0)>.35||s.id==='tmap')return;
 const P=T.p,at=T.at,r=R();if(P.length<4||r<1.4||!P.some(q=>q[3]>.05))return;
 const D=dpr,q=Math.min(1,1.6/D),pad=4,X=Math.max(0,Math.floor((stroke.x0-pad)*D)),Y=Math.max(0,Math.floor((stroke.y0-pad)*D)),fw=Math.min(stk.c.width-X,Math.ceil((stroke.x1-stroke.x0+pad*2)*D)),fh=Math.min(stk.c.height-Y,Math.ceil((stroke.y1-stroke.y0+pad*2)*D));
 if(fw<6||fh<6||fw*fh>6e6)return;
 const c=document.createElement('canvas');c.width=Math.ceil(fw*q);c.height=Math.ceil(fh*q);const x=c.getContext('2d'),seed=Math.imul(stroke.sid||1,2654435761)&0x7fffffff;
 x.setTransform(D*q,0,0,D*q,-X*q,-Y*q);x.lineCap='round';x.lineJoin='round';
 // the strongest side of the glow wanders slowly from one side of the line to the other
 const side=t=>(noise522(t/(r*11),3,seed)-.5)*1.25,N=P.length,G=new Float32Array(N),nx=new Float32Array(N),ny=new Float32Array(N);
 for(let i=0;i<N;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(N-1,i+1)],m=P[Math.max(0,i-3)],n=P[Math.min(N-1,i+3)],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;nx[i]=-(b[1]-a[1])/L;ny[i]=(b[0]-a[0])/L;
  const a1=Math.atan2(P[i][1]-m[1],P[i][0]-m[0]),a2=Math.atan2(n[1]-P[i][1],n[0]-P[i][0]),bend=i&&i<N-1?Math.abs(Math.atan2(Math.sin(a2-a1),Math.cos(a2-a1))):0;
  G[i]=P[i][3]*sm(clamp((Math.min(P[i][2],at-P[i][2])-r*.55)/(r*1.5)))*(1-sm(clamp((bend-.75)/.9)))}
 const pull=(off,wide,tone,al,soft,own)=>{
  try{x.filter=`blur(${Math.max(.3,r*soft*D*q).toFixed(1)}px)`}catch(_){}x.strokeStyle=tone;x.lineWidth=Math.max(.5,r*wide);
  // a run of steps with nearly the same strength is drawn as one line, so there are no beads where steps meet
  for(let i=1;i<N;i++){const g=own(i);if(g<.02)continue;const o0=off(P[i-1][2])*r,o1=off(P[i][2])*r;x.globalAlpha=clamp(al*g);x.beginPath();x.moveTo(P[i-1][0]+nx[i-1]*o0,P[i-1][1]+ny[i-1]*o0);x.lineTo(P[i][0]+nx[i]*o1,P[i][1]+ny[i]*o1);x.stroke()}
  x.filter='none'};
 x.lineCap='butt';
 pull(t=>side(t)*.18,1.62,K[0],.74,.26,i=>G[i]);
 pull(t=>side(t)*.34,1.02,K[1],.82,.24,i=>G[i]*G[i]*.4+G[i]*.6);
 pull(t=>side(t)*.5,.50,K[2],.95,.15,i=>clamp((G[i]-.35)/.6));
 for(let j=0;j<6;j++){const u=(j+.5)/6*1.5-.75+(noise522(j*7.3,1,seed+3)-.5)*.2;
  pull(t=>u+side(t)*.22,.07+.09*noise522(j*3.1,9,seed),j%3?K[3]:K[4],j%3?.55:.5,.035,i=>{const near=clamp(1.15-Math.abs(u-side(P[i][2])*.5)*1.7);return clamp((G[i]-.3)/.6)*near*clamp((noise522(P[i][2]/(r*5),j*5.7,seed+17)-.34)/.22)})}
 x.globalAlpha=1;x.setTransform(1,0,0,1,0,0);
 x.globalCompositeOperation='destination-in';x.drawImage(stk.c,X,Y,fw,fh,0,0,c.width,c.height);
 // two coats are too thick to let the light through
 if(idm.c.width===stk.c.width){x.globalCompositeOperation='destination-out';x.drawImage(idm.c,X,Y,fw,fh,0,0,c.width,c.height)}
 const f=document.createElement('canvas');f.width=fw;f.height=fh;f.getContext('2d').drawImage(c,0,0,fw,fh);freeC(c);
 // dye darkens as it sets, but there is not enough of it here to do that
 for(const L of bleedL)if(L.sid===stroke&&L.c&&L.c.getContext){const g=L.c.getContext('2d');g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='destination-out';g.globalAlpha=.9;g.drawImage(f,X-L.x,Y-L.y);g.restore()}
 bleedL.push({sid:stroke,c:f,x:X,y:Y,t0:performance.now(),dur:650,a:1,comp:'source-over',stain:1})
}
