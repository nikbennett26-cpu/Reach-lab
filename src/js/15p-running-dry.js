// RUNNING DRY. One model for every pen. A nib is a bundle of fibres (or a ball, or
// a tube mouth) and each part of it holds its own thread of ink. As the barrel
// empties the threads let go one after another, always the same weak ones first, so
// a line goes from solid, to a few hairlines, to dry brush, to a last few scratches.
// What is still laid down keeps its colour: a dry line is broken, not a grey film.
let DRY524=0,_drySeed524=(Math.random()*1e9)|0;
const DRYSTEP524=[[0,.97],[.02,.86],[.04,.75],[.06,.64],[.09,.51],[.12,.39],[.16,.27],[.20,.175],[.25,.09],[.30,.03],[.35,0]];
// Share of the line left bare when this much ink is left in the barrel.
function bareAt524(life){
 const T=DRYSTEP524;if(life>=T[T.length-1][0])return 0;if(life<=0)return T[0][1];
 let i=1;while(T[i][0]<life)i++;const a=T[i-1],b=T[i],k=(life-a[0])/(b[0]-a[0]);
 return a[1]+(b[1]-a[1])*k
}
function dryPen524(p){return !!p&&!demo&&tool==='draw'&&p.ink!=='fluid'&&!p.multi&&!p.dauber&&!!INK[p.ink]&&!INK[p.ink].solid&&!INK[p.ink].etch&&(!playOn||p._dryLanes524===1)}
// The barrel sets the floor; a valve that needs pumping and a nib left open in the
// air starve the tip as well, and wake up as you write. A squeezer that has not been
// squeezed yet still has a wet foam, so a full one always draws solid.
function dryLevel524(p){
 const parts=[bareAt524(p.life??1),p.valve?.55*clamp((.32-(p.flow??1))/.32):0,.62*clamp(((p.tipDry||0)-.25)*1.35)];
 return 1-parts.reduce((k,b)=>k*(1-b),1)
}
// The older effects are given a pen that feeds properly, so nothing starves twice.
function fed524(run,d=0){
 const lv=DRY524;if(!(lv>.004))return run();
 const p=pen,l=p.life,f=p.flow,t=p.tipDry||0,s=p.sat,L=Math.max(l,.5),F=p.valve?Math.max(f??0,.8):f,S=p.squeeze?Math.max(s??0,.6):s;
 p.life=L;p.flow=F;p.sat=S;p.tipDry=0;
 try{return run()}finally{
  const used=L-p.life;p.life=used>0?Math.max(0,l-used):l;
  if(typeof f==='number')p.flow=Math.max(0,f+(p.flow-F));if(typeof s==='number')p.sat=Math.max(0,s+(p.sat-S));p.tipDry=Math.max(0,t-d*.0035);
  if(l>.15&&p.life<=.15)toast('Running low — the barrel is nearly empty');if(l>0&&p.life===0)toast('Empty. Time for a new pen')
 }
}
// Three sizes of thread: bundles, single fibres, and the tooth of the wall.
// l runs across the nib and r along the line, both in screen points.
function threads524(l,r,seed,kind){
 return kind===1?.27*noise522(l/6,r/70,seed)+.43*noise522(l/2.7,r/46,seed+7)+.30*noise522(l/1.4,r/17,seed+13)
  :kind===2?.34*noise522(l/3,r/38,seed)+.38*noise522(l/1.7,r/22,seed+7)+.28*noise522(l/1.1,r/8,seed+13)
  :.22*noise522(l/5,r/80,seed)+.44*noise522(l/1.95,r/50,seed+7)+.34*noise522(l/1.1,r/18,seed+13)
}
// The exact thread value that leaves a given share of the line bare.
let threadQ524=null;
function thread524(b,kind){
 if(!threadQ524)threadQ524=[0,1,2].map(k=>{const a=[];for(let i=0;i<6000;i++)a.push(threads524(i*3.7%211,i*17.3%2903,i%7*131,k));return Float32Array.from(a).sort()});
 const a=threadQ524[kind];if(b<=0)return -1;return a[Math.min(a.length-1,Math.floor(b*a.length))]+(b>.985?.2:0)
}
setTimeout(()=>{try{thread524(.5,0)}catch(_){}},2600);/* ready before it is needed, so no stroke waits for it */
function dryKind524(p){return p.tip==='roller'?'ball':p.metal||p.tip==='needle'?'tube':p.squeeze?'foam':'felt'}
function drySeg524(a,b,dt){
 const Q=stroke&&(stroke.dry524||(stroke.dry524={q:[],run:0,box:null}));if(!Q)return;
 const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d<.05)return;
 const kind=dryKind524(pen),ux=dx/d,uy=dy/d,blade=pen.tip==='chisel'?chiselWT(curScale):null,face=blade?chiselContactAngle():0,
  fx=blade?Math.cos(face):-uy,fy=blade?Math.sin(face):ux,across=blade?-uy*fx+ux*fy:1,
  reach=(blade?chiselContactExtent(blade.w,blade.t,blade.rr,across,ux*fx+uy*fy):pen.w*MM/2*curScale)*1.12+.6,cap=(blade?blade.w*.62:reach)+1.5;
 // A quick hand outruns the ink, a firm one squeezes a little more out.
 const speed=clamp((stroke.v||0)/2.4),lv=DRY524,step=Math.max(2.4,Math.min(9,reach*.3)),n=Math.max(1,Math.ceil(d/step));
 for(let i=1;i<=n;i++){
  const k=i/n,at=Q.run+d*k,ease=1-Math.exp(-d/n/(reach*.9));
  // While the pen is off the wall the tip soaks up a little ink: the first bit is fuller.
  const rest=.42+.58*Math.min(1,at/(5.2*reach));
  // The feed can't change in an instant, so neither does the line.
  const want=(.80+.48*speed)*(1.10-.28*clamp(pressNow));Q.k=Q.k===undefined?want:Q.k+(want-Q.k)*ease;
  Q.q.push({g:stroke.gap577||0,turn:stroke.gapBend577||0,x:a.x+dx*k,y:a.y+dy*k,ux,uy,at,b:Math.min(.97,lv*Q.k*rest),rw:reach,cap,kind,L:d/n,nom:pen.w*MM*.5/reach})
 }
 Q.run+=d;dryFlush524(b,false)
}
// Where this stroke has been, and what it left bare there, at full screen size.
let dryRun524=null,dryCut524=null,dryPix524=null;
function dryMaps524(Q){
 const w=stk.c.width,h=stk.c.height,n=w*h;
 if(!dryRun524||dryRun524.length!==n){dryRun524=new Uint16Array(n);dryCut524=new Uint8Array(n);dryMaps524.box=null}
 const b=dryMaps524.box;
 if(Q.fresh!==true){Q.fresh=true;if(b)for(let y=b[1];y<b[3];y++){dryRun524.fill(0,y*w+b[0],y*w+b[2]);dryCut524.fill(0,y*w+b[0],y*w+b[2])}dryMaps524.box=null}
 return w
}
function dryFlush524(now,all){
 const Q=stroke&&stroke.dry524;if(!Q||!Q.q.length&&!all)return;
 const q=Q.q,jobs=[];
 while(q.length&&(all||Math.hypot(q[0].x-now.x,q[0].y-now.y)>(q[0].g>.004&&!(q[0].b>.004)?Math.max(q[0].rw*1.3,q[0].cap*1.7)+4/* a speed gap opens once the whole blade is past, or its trailing corner fills it in again */:Math.max(q[0].rw,q[0].cap*.8)+2))){
  const p=q.shift(),o=Q.prev;p.from577=o?{gap:o.gap??-9,rw:o.rw,turn:o.turn}:null;
  // Reach back far enough to close the wedge on the outside of a turn.
  const bend=o?Math.abs(Math.atan2(o.ux*p.uy-o.uy*p.ux,o.ux*p.ux+o.uy*p.uy)):0;
  jobs.push([p,p.L+(o?Math.min(p.rw*1.1,p.rw*bend*1.2)+.8:p.cap),0]);Q.prev=p
 }
 if(all&&Q.prev)jobs.push([Q.prev,0,Q.prev.cap]);
 if(!jobs.length)return;
 const D=dpr,W2=dryMaps524(Q),H2=stk.c.height,dye=!!DYEINK[pen.ink],seed=(Array.from(String(pen.id)).reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619),2166136261)>>>0)&0xfffff,shift=(_drySeed524%9973)*3.1,shift577=((stroke.p0?stroke.p0.x*7.3+stroke.p0.y*3.1:0)%997+997+_drySeed524%991)%997;
 let X0=1e9,Y0=1e9,X1=0,Y1=0;
 for(const j of jobs){const [p,back,on]=j;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const t of [-back,on])for(const v of [-p.rw,p.rw]){const x=(p.x+p.ux*t-p.uy*v)*D,y=(p.y+p.uy*t+p.ux*v)*D;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}
  j.push(Math.max(0,Math.floor(x0)),Math.max(0,Math.floor(y0)),Math.min(W2,Math.ceil(x1)+1),Math.min(H2,Math.ceil(y1)+1));X0=Math.min(X0,j[3]);Y0=Math.min(Y0,j[4]);X1=Math.max(X1,j[5]);Y1=Math.max(Y1,j[6])}
 const w=X1-X0,h=Y1-Y0;if(w<1||h<1||w*h>3200000)return;
 const c=dryPix524||(dryPix524=document.createElement('canvas'));if(c.width<w||c.height<h){c.width=Math.max(c.width,w);c.height=Math.max(c.height,h)}
 const cx=c.getContext('2d'),im=cx.createImageData(w,h),o=im.data,mb=dryMaps524.box;
 dryMaps524.box=mb?[Math.min(mb[0],X0),Math.min(mb[1],Y0),Math.max(mb[2],X1),Math.max(mb[3],Y1)]:[X0,Y0,X1,Y1];
 for(const [p,back,on,x0,y0,x1,y1] of jobs){
  const kind=p.kind==='foam'?1:p.kind==='felt'?0:2,again=p.rw*4.4*4,sharp=dye?.095:.070,tone=(dye?.40:.08)*p.b,T=[],soft612=calm612()?.035:.012;
  // A ball runs dry in the middle and leaves two rails; a felt frays at its rim.
  for(let i=0;i<=16;i++){const u=i/16,b=p.kind==='ball'?p.b*(1.40-.90*u*u):p.kind==='tube'?p.b*(1.14-.32*u*u):p.b*(.93+.24*Math.pow(u,4));T.push(thread524(clamp(b,0,.99),kind))}
  // Everything about a gap is carried smoothly from the bit of line before, or its edges come out in steps where the nib turns.
  const base=Math.max(3,pen.w*MM*.5),gap=p.gap=p.g>.004?gapLevel577(p.g,(p.at+shift577)/base,p.turn,seed):-9,o7=p.from577,gap0=o7&&o7.gap>-9?o7.gap:gap,rw0=o7?o7.rw:p.rw,turn0=o7?o7.turn:p.turn;
  for(let y=y0;y<y1;y++){const py=(y+.5)/D-p.y;for(let x=x0;x<x1;x++){
   const px=(x+.5)/D-p.x,t=px*p.ux+py*p.uy;if(t<-back||t>on)continue;
   const v=py*p.ux-px*p.uy;if(v>p.rw||v<-p.rw)continue;
   const z=y*W2+x,mark=Math.min(65535,Math.max(1,(p.at+p.cap+t)*4+1))|0,was=dryRun524[z];
   if(was&&mark-was<again)continue;
   const u=Math.abs(v/p.rw)*16,ui=Math.min(15,u|0),lim=T[ui]+(T[ui+1]-T[ui])*(u-ui),n=p.b>.002?threads524(v*p.nom*1.1+400,p.at+t+shift+200,seed,kind):9;
   const k=Math.max(0,Math.min(1,(n-lim+sharp)/(2*sharp))),ink=k*k*(3-2*k);
   let cut=1-ink*(1-tone);
   if(gap>-9){const f=clamp(1+t/Math.max(.5,p.L)),rwf=rw0+(p.rw-rw0)*f,gk=clamp((gap0+(gap-gap0)*f-weak577(clamp(v/rwf*1.1,-1,1),(p.at+t+shift577)/base,turn0+(p.turn-turn0)*f,seed)+soft612)/(soft612*2));cut=1-(1-cut)*(1-gk*gk*(3-2*gk))}
   // Going back over your own line adds ink; only what both passes missed stays bare.
   if(was)cut*=dryCut524[z]/255;
   dryRun524[z]=mark;dryCut524[z]=cut*255;o[((y-Y0)*w+x-X0)*4+3]=cut*255
  }}
 }
 cx.putImageData(im,0,0);
 const g=stk.x;g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='destination-out';g.drawImage(c,0,0,w,h,X0,Y0,w,h);g.restore()
}
// A few finishing passes thicken the line; open its gaps again afterwards.
function dryAgain524(){
 const b=stroke&&stroke.dry524&&dryMaps524.box;if(!b||dryKind524(pen)!=='ball'&&!pen.metal)return;
 const w=b[2]-b[0],h=b[3]-b[1],W2=stk.c.width;if(w<1||h<1)return;
 const c=dryPix524;if(c.width<w||c.height<h){c.width=Math.max(c.width,w);c.height=Math.max(c.height,h)}
 const x=c.getContext('2d'),im=x.createImageData(w,h),o=im.data;
 for(let y=0;y<h;y++)for(let i=0;i<w;i++)o[(y*w+i)*4+3]=dryCut524[(y+b[1])*W2+i+b[0]];
 x.putImageData(im,0,0);const g=stk.x;g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='destination-out';g.drawImage(c,0,0,w,h,b[0],b[1],w,h);g.restore()
}
