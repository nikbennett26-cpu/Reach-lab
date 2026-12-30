<<<<<<< Updated upstream
/* Neighbouring drips travel independently until their visible liquid
   touches. A nearby wet track can feed a run in contact, not pull it in. */
const exCache=[];let exRead=0;// A short record of each visible run, in wall coordinates. Only the two
// adjacent roots of a continuous line can stretch a shared film.
// Stable per-run pigment width. Never draw from the simulation's random stream.
const widths169=new WeakMap();
function width169(d,dist){
 let q=widths169.get(d);
 if(!q){
  const hash=Math.sin((d.sx??d.x)*12.9898+(d.sy??d.y)*78.233+(d.sid||0)*.759)*43758.5453;
  const f=hash-Math.floor(hash);
  q={scale:.765+.455*f,phase:f*21,rate:1/(18+25*f)};
  widths169.set(d,q)
 }
 const t=clamp(dist/20);
 return 1+t*(q.scale-1+.049*Math.sin(q.phase+dist*q.rate)-.035*clamp(dist/180))
}
const filmTracks161=new WeakMap();
// The paired film describes the feed directly beneath the stroke, not the falling
// runs. Bound its length in wall pixels even if two trails meet much farther down.
const FILM_TRACK_ROWS=26;
// Trace the underside of the same continuous mark, including curved shoulders.
// Never cross cut-outs, intervening paint or a real break between letters.
function roof167(l,b,sid){
 const n=Math.ceil(b.x-l.x),rise=Math.min(13,Math.ceil(n*.62)+2),edge=[];
 for(let i=0;i<=n;i++){
  const f=i/n,x=l.x+(b.x-l.x)*f,base=Math.round(l.y+(b.y-l.y)*f);
  let y=base;
  for(;y>=base-rise;y--){
   const id=v126InkAt(x,y);
   if(!v126Visible(x,y)||v126GapMask[(y>>1)*LMW+(x>>1)]||(id&&id!==sid))return null;
   if(id===sid)break
  }
  if(y<base-rise||i&&Math.abs(y-edge[i-1][1])>4)return null;
  edge.push([x,y])
 }
 return edge
}
function curtain161(d,x,y,r,ctx,wet){
 if(!d.sid||d.led||d.stp||d.over||d.et||d.wash||d.soft||d.wet||d.gy<.83||d.ink.chrome||d.pkK>.02||r<.44)return;
 let t=filmTracks161.get(d);
 if(!t){
  if(d.xx==null||y-d.xy>4||!Number.isFinite(d.xx+d.xy))return;
  const Y=Math.floor(d.xy),X=d.xx;
  const bound=Math.min(12,Math.max(6,Math.ceil(3*d.r)));
  let back=0;
  while(back<=bound&&!v126Own(X,Y-back,d.sid)){
   if(v126InkAt(X,Y-back)||!v126Visible(X,Y-back)||v126GapMask[((Y-back)>>1)*LMW+(X>>1)])return;
   back++
  }
  if(back>bound)return;
  t={x:X,y:Y-back,rows:[],links:[],limit:Math.min(FILM_TRACK_ROWS,Math.max(0,Math.ceil(H)-Y+back-1))};
  filmTracks161.set(d,t);
  const near=[null,null],dist=[Infinity,Infinity];
  for(const other of drips){
   const a=filmTracks161.get(other);
   if(!a||a===t||other.sid!==d.sid||other.ty!==d.ty||other.col!==d.col||other.dead)continue;
   const dx=Math.abs(X-a.x),side=X<a.x?0:1;
   if(dx<1||dx>=dist[side]||dx>Math.min(26,Math.max((other.r+d.r)*2.85,Math.min(d.w||8,other.w||8)*1.8))||Math.abs(t.y-a.y)>Math.min(11,dx*.9+3))continue;
   near[side]=a;dist[side]=dx
  }
  for(const a of near){
   if(!a)continue;
   const width=Math.abs(X-a.x),l=X<a.x?t:a,right=X<a.x?a:t;
   const roof=roof167(l,right,d.sid);if(!roof)continue;
   const pair={l,r:right,width,top:Math.max(t.y,a.y),last:-1,filled:-1};
   a.links.push(pair);t.links.push(pair)
  }
 }
 const down=Math.floor(y)-t.y,end=Math.min(down,t.limit);
 if(end<0||end<t.rows.length)return;
 const n=t.rows.length,start=n?t.rows[n-1]:t.x;
 for(let i=n;i<=end;i++)t.rows.push(start+(x-start)*(i-n+1)/(down-n+1));
 t.rad=r;t.style165=ctx.fillStyle;t.alpha165=ctx.globalAlpha;t.comp165=ctx.globalCompositeOperation;

 // A separate shoulder for each side allows a taper on sloping strokes.
 // Grow it with the visible trail and anchor it only in the parent mark.
 if(!t.neck&&end>=2){
  const radius=t.startRadius??(t.startRadius=Math.max(.65,Math.min(r,3.4)));
  const full=Math.ceil(2.8*radius+2),reach=Math.min(full,end);
  if(reach===full||!t.started168){
   t.started168=true;t.neck=reach===full;
   const sides=[];
   for(const side of [-1,1]){
    let half=radius*.78;
    for(let step=1;step<=Math.ceil(radius*2.4);step++){
     const xx=t.x+side*step;
     if(!v126Own(xx,t.y,d.sid)&&!v126Own(xx,t.y-1,d.sid))break;
     half=Math.max(half,step)
    }
    if(half<=radius)continue;
    const pts=[];
    for(let j=0;j<=reach;j++){
     const mid=t.rows[j],f=1-j/reach,width=.78*radius+(half-.78*radius)*f*f*f;
     let safe=true;
     for(let k=0;k<=Math.ceil(width);k++){
      const xx=mid+side*Math.min(width,k),yy=t.y+j,id=v126InkAt(xx,yy);
      if((id&&id!==d.sid)||!v126Visible(xx,yy)||v126GapMask[(yy>>1)*LMW+(xx>>1)]){safe=false;break}
     }
     if(!safe)break;
     pts.push([mid+side*width,t.y+j])
    }
    if(pts.length>=3)sides.push(pts)
   }
   if(sides.length){
    const draw=g=>{
     g.beginPath();
     for(const pts of sides){
      g.moveTo(t.rows[0],t.y);
      for(const pt of pts)g.lineTo(pt[0],pt[1]);
      for(let j=pts.length-1;j>=0;j--)g.lineTo(t.rows[j],t.y+j);
      g.closePath()
     }
     g.fill()
    };
    draw(ctx);for(const g of [idm.x,wet])if(g){g.save();g.fillStyle=g===wet?'#fff':'rgb('+d.id*20+',0,0)';draw(g);g.restore()}
   }
  }
 }
 for(const pair of t.links){
  if(pair.closed)continue;
  stretch165(pair,d,ctx,wet,false)
 }
}
function finishCurtain165(lead,tail){
 const l=filmTracks161.get(lead),r=filmTracks161.get(tail);
 if(!l||!r||lead.sid!==tail.sid||lead.col!==tail.col||lead.ty!==tail.ty||lead.led||tail.led||lead.pkK>.02||tail.pkK>.02)return;
 const pair=l.links.find(p=>p.l===r||p.r===r);
 if(!pair||pair.closed||!l.style165||!r.style165)return;
 const g=baked.x;g.save();
 try{
  g.fillStyle=l.style165;g.globalAlpha=l.alpha165;g.globalCompositeOperation=l.comp165;
  stretch165(pair,lead,g,WET[lead.wk]?.active?WET[lead.wk].x:null,true)
 }finally{g.restore()}
}
function stretch165(pair,d,ctx,wet,fused){
  const {l,r:b,top,width}=pair,bot=Math.min(l.y+l.rows.length,b.y+b.rows.length)-1;
  if((!fused&&bot<=pair.last)||bot<top+1)return;
  pair.last=bot;
  const gap=b.rows[bot-b.y]-l.rows[bot-l.y],span=l.rad+b.rad;
  if(gap>width+5||gap<-2){pair.closed=true;return}
  // A close pair can share a shallow, scalloped shoulder. Do not turn the
  // long gap between their already-drawn trails into a solid ribbon on merge.
  const travelled=bot-top,loss=width-gap,slack=Math.min(1.6,.11*width);
  const close=(fused&&loss>slack&&gap<=span+3)||(gap<=Math.min(4,span*1.12)&&gap<width*.59);
  const pull=clamp((loss-slack)/Math.max(1,width-span-slack));
  const crowd=clamp((span*3.8+3-width)/Math.max(5,span*2.8));
  const group=clamp((l.links.length+b.links.length-2)*.5);
  const load=crowd*crowd*(3-2*crowd)*(.72+.28*group);
  const sag=Math.max(0,Math.min(3,span*.96-width*.16))
    +load*Math.min(9,span*1.8)*clamp(travelled/12);
  const ceiling=Math.round(Math.min(19,4+span*1.4+width*.13));
  const depth=Math.min(travelled,ceiling,Math.floor(sag+pull*ceiling*.58));
  if(depth<1||depth<=pair.filled||(!fused&&pair.filled>0&&depth-pair.filled<2)){
   if(close||travelled>=FILM_TRACK_ROWS)pair.closed=true;
   return
  }
  const start=Math.min(l.y,b.y),first=pair.filled<1?start:Math.max(start,top+pair.filled-Math.ceil(width*.45)-2);
  const last=top+depth,rows=[];
  for(let j=first;j<=last;j++){
   const a=l.rows[Math.max(0,j-l.y)],z=b.rows[Math.max(0,j-b.y)];
   if(z<a-2||z-a>width+5){pair.closed=true;break}
   for(let k=a;k<=z;k+=1.5){
    const id=v126InkAt(k,j);
    if((id&&id!==d.sid)||!v126Visible(k,j)||v126GapMask[(j>>1)*LMW+(k>>1)]){pair.closed=true;break}
   }
   if(pair.closed)break;
   rows.push([Math.min(a,z),Math.max(a,z),j])
  }
  if(pair.closed||rows.length<2)return;
  const cap=first===start?roof167(l,b,d.sid):null;
  if(first===start&&!cap){pair.closed=true;return}
  const paint=g=>{
   g.beginPath();g.moveTo(rows[0][0],first);
   for(const [a,z,j] of rows)g.lineTo(a,j);
   const [a,z]=rows[rows.length-1];
   // A concave meniscus rises in the middle, leaving the two falling
   // strands visible. Round the ends where the film meets either strand.
   const w=z-a,rise=Math.min(depth*.86,w*(.8-.22*load));
   g.bezierCurveTo(a+w*.24,last-rise*.92,z-w*.29,last-rise*1.08,z,last);
   for(let i=rows.length-1;i>=0;i--)g.lineTo(rows[i][1],rows[i][2]);
   if(cap)for(let i=cap.length-1;i>=0;i--)g.lineTo(cap[i][0],cap[i][1]);
   g.closePath();g.fill()
  };
  paint(ctx);
  for(const g of [idm.x,wet])if(g){g.save();g.globalCompositeOperation='source-over';g.globalAlpha=1;g.fillStyle=g===wet?'#fff':'rgb('+d.id*20+',0,0)';paint(g);g.restore()}
  pair.filled=depth;if(close||depth>=ceiling||travelled>=FILM_TRACK_ROWS)pair.closed=true
 }
// RUNS CROSSING A WET LINE (reference: VENIS clip, silver paint at night). The run
// gives up paint to the line it meets, and the line hands it back along its lower
// edge: a funnel gathers there, wider on the uphill side where the line drains
// towards the run, and narrows into the run again.
function funnelShape521(edge,x,neck,wet,len){
 const span=neck*(1.5+2.5*wet)+1.2,near=Math.max(2,span*.5);
 const yL=edge(x-near),yR=edge(x+near),y0=edge(x);if(y0==null)return null;
 const slope=clamp(((yR??y0)-(yL??y0))/(2*near),-1,1);// screen y grows downwards
 const a={l:span*(1+1.3*Math.max(0,slope)),r:span*(1+1.3*Math.max(0,-slope))};
 const side=(dir,w)=>{const p=[];let was=y0;for(let k=1;k<=5;k++){const y=edge(x+dir*w*k/5);if(y==null||Math.abs(y-y0)>w*1.5+3||Math.abs(y-was)>w*.22+1.4/* a step in the edge is another mark, not this line: following it left a spur */)break;was=y;p.push([x+dir*w*k/5,y])}return p};
 return {x,y0,neck,len:len*(.8+.5*wet)+span*.25,left:side(-1,a.l),right:side(1,a.r)}
}
/* What a run drags down from a line on glass is that line's own thin film: it starts see-through at the line and is solid by the time it
   has drawn into the run. Laid as finished colour, not as see-through paint, because the web is painted again at every step. */
function dragWeb587(ctx,d,s,fs){
 const g=d.fun521&&d.fun521.g;if(!g||g.own||d.mk640/* thin milky white dries solid: a see-through web stayed grey */||!isOpaqueInk(d.ink)||!(s.glassZone||s.id==='glass'||s.id==='shop')||typeof fs!=='string'||fs[0]!=='#'||!d.wallHex)return null;
 const w=ctx.createLinearGradient(0,g.y0,0,g.y0+g.len);w.addColorStop(0,mixHex(fs,d.wallHex,.30));w.addColorStop(.3,mixHex(fs,d.wallHex,.16));w.addColorStop(.8,fs);w.addColorStop(1,fs);return w
}
function crossFunnel521(d,xw,yw,px0,py0,neck){
 if(!d.em||d.soft||d.wash||d.et||d.led||d.ink?.chrome||(d.gy??1)<.75||d.r<.5)return null;
 const sid=lmAt(xw|0,yw|0),other=sid&&sid!==d.sid&&trackOut521(d);
 if(other){
  const wet=wetContactAt504(sid,wetContactNow504());
  d.in521={sid,wet:Math.max(wet,d.in521?.sid===sid?d.in521.wet:0),y0:d.in521?.sid===sid?d.in521.y0:py0};d.fun521=null;return null
 }
 // A run swells out of its own line the same way, with shoulders, not as a bead
 // stuck to the edge.
 if(!d.own521&&d.v124Stage&&!sid){d.own521=1;if(!d.in521&&d.sid)d.in521={sid:d.sid,wet:.3,own:1}}
 if(d.in521){
  const q=d.in521;d.in521=null;
  if(q.wet>.2){
   const edge=x=>{// lowest painted point of that line under x, near where the run left it
    let y=Math.round(py0)+7;const top=y-22;while(y>top&&lmAt(x|0,y|0)!==q.sid)y--;return y>top?y+.6:null};
   const g=q.own?funnelShape521(edge,px0,Math.max(.7,neck),-.08,Math.max(4,neck*2.6)):funnelShape521(edge,px0,Math.max(.7,neck),clamp(q.wet),Math.max(7,neck*7));
   // Only a line it really went through is dragged down. One it just brushed past has no edge above the run,
   // and the drag hung in the air beside it like a torn scrap.
   if(g)g.own=!!q.own;
   if(g&&(q.own?g.left.length>1||g.right.length>1:yw-q.y0>Math.max(5,R()*.55)&&g.left.length>2&&g.right.length>2))d.fun521={g,grow:1,k:0}
  }
 }
 const f=d.fun521;if(!f?.grow)return null;
 const g=f.g,k=clamp((yw-g.y0)/g.len);
 if(k<=f.k+.04&&k<1)return null;
 f.k=k;if(k>=1)f.grow=0;
 const lap=g.own?1.4:.5;const p=new Path2D(),reach=.45+.55*k,yN=g.y0+g.len*k,cut=a=>a.slice(0,Math.max(1,Math.round(a.length*reach))),l=cut(g.left),rr=cut(g.right),
  A=l.at(-1)||[g.x-neck,g.y0],B=rr.at(-1)||[g.x+neck,g.y0],n=g.neck*(1.25-.2*k);
 p.moveTo(A[0],A[1]-lap);for(let i=l.length-2;i>=0;i--)p.lineTo(l[i][0],l[i][1]-lap);p.lineTo(g.x,g.y0-lap);for(const q of rr)p.lineTo(q[0],q[1]-lap);
 p.quadraticCurveTo(g.x+n+(B[0]-g.x-n)*.22,g.y0+(yN-g.y0)*.34,xw+n,yN);
 p.lineTo(xw-n,yN);p.quadraticCurveTo(g.x-n+(A[0]-g.x+n)*.22,g.y0+(yN-g.y0)*.34,A[0],A[1]-lap);p.closePath();
 // The line dragged down by the run is the same ink: remember it so it dries with the run (dripSettle).
 const b=d.drag574||(d.drag574={p:new Path2D(),b:[1e9,1e9,-1e9,-1e9]});b.p.addPath(p);
 b.b=[Math.min(b.b[0],A[0],xw-n),Math.min(b.b[1],A[1]-2,B[1]-2,g.y0-2),Math.max(b.b[2],B[0],xw+n),Math.max(b.b[3],yN)];
 return p
}
// Only count a line the run has reached from outside, never the letter it hangs from.
function trackOut521(d){return d.out===2||d.out===1&&(d.tr||0)>d.r*3+4}
function runTouch200(a,b){
 if(!a.lvis||!b.lvis||!Number.isFinite(a.lx+a.ly+b.lx+b.ly+a.lre+b.lre))return false;
 if(a.lre<=0||b.lre<=0)return false;
 // Simulation radii include liquid mass that isn't in the visible thread.
 // Use the last drawn tips; no extra allowance or artificial connector.
 const r=a.lre+b.lre,dx=b.lx-a.lx,dy=b.ly-a.ly;
 return Math.abs(dx)<=r&&Math.abs(dy)<=r&&dx*dx+dy*dy<=r*r
}
function mergeRuns(){
 if(drips.length<2)return;
 const G=gDir(),now=performance.now(),A=[];
 for(const d of drips)if(d._run&&d.lvis&&!d.fit180&&!d.rail182&&!(d.t0&&now<d.t0)&&!d.et&&!d.soft&&!d.wash&&!d.dead&&d.sy!==undefined&&d.vol>0&&Math.hypot(d.x-d.sx,d.y-d.sy)>d.r*5+10)A.push(d);
 if(A.length<2)return;
 for(let a=0;a<A.length;a++)for(let b=a+1;b<A.length;b++){
  const p=A[a],q=A[b];if(p.dead||q.dead||!runTouch200(p,q))continue;
  const along=(q.ly-p.ly)*G.y+(q.lx-p.lx)*G.x;
  const lead=along>=0?q:p,tail=lead===q?p:q,w=tail.vol/(lead.vol+tail.vol+1e-6),dry=!lead.wet&&!tail.wet;
  const ratio=clamp(lead.vol/Math.max(.03,lead.v0),.05,1);
  lead.vol+=tail.vol*(dry?.78:.65);lead.v0=lead.vol/ratio;
  const swell=Math.min(3.8,Math.cbrt(lead.r**3+tail.r**3*.52));
  lead.r=Math.max(lead.r,swell*.94);lead.rT=Math.max(lead.rT||0,swell);
  if(typeof lead.col==='string'&&typeof tail.col==='string'&&lead.col[0]==='#'&&tail.col[0]==='#'&&lead.col!==tail.col){
   lead.col=typeof kmMix==='function'?kmMix([{c:lead.col,ts:Math.max(.1,1-w)},{c:tail.col,ts:Math.max(.1,w*.85)}]):mixHex(lead.col,tail.col,Math.min(.45,w));
   if(lead.pg&&lead.wall)lead.pg={lite:lead.col,deep:lead.col,root:lead.pg.root}
  }
  lead.spd=Math.max(lead.spd||0,tail.spd||0);
  if(lead.stl){lead.stl=0;lead.rBk=lead.rS}
  if(v129Source(tail)&&tail.pts&&tail.pts.length>=6)dripSettle(tail,surfAt(tail.x,tail.y),tail.x,tail.y,0,1);
  // Both marks already meet on the wall. The leading drip simply carries on
  // from its own path. Don't bend or paint a joining stroke onto the tail.
  tail.settled=1;tail.dead=1
 }
}
=======
/* RUNS MERGE: a run just behind another is pulled sideways into its wet path (surface tension), and when they touch they
   join — the leading run carries on with both runs' paint. It only gets a little fuller (≤15% wider), never a fat stripe. */
const exCache=[];let exRead=0;function mergeRuns(dt){if(window.HSPhysicsV11&&drips.length<2)return;const G=gDir(),gm=Math.hypot(G.x,G.y)||1,ux=G.x/gm,uy=G.y/gm,nx=-uy,ny=ux,now=performance.now(),A=[],anx=Math.abs(nx),any=Math.abs(ny),axPad=Math.abs(ux)*34+1e-7,ayPad=Math.abs(uy)*34+1e-7;
 for(const d of drips)if(d._run&&!(d.t0&&now<d.t0)&&!d.et&&!d.soft&&!d.wash&&!d.dead&&d.sy!==undefined&&d.vol>0&&Math.hypot(d.x-d.sx,d.y-d.sy)>d.r*5+10)A.push(d);/* REACHLAB: only runs actually moving (not ones still queued by the budget) enter this pairwise merge, so it stays cheap no matter how many are waiting *//* only once clear of the fat root */if(A.length<2)return;
 for(let a=0;a<A.length;a++)for(let b=a+1;b<A.length;b++){const p=A[a],q=A[b];if(p.dead||q.dead)continue;const dx=q.x-p.x,dy=q.y-p.y,rr=p.r+q.r;if(window.HSPhysicsV26){const lim=rr*1.9+2;/* conservative axis-aligned rejection: no eligible pair is excluded */if(Math.abs(dx)>anx*lim+axPad||Math.abs(dy)>any*lim+ayPad)continue}const lat=dx*nx+dy*ny,alo=dx*ux+dy*uy;
  if(Math.abs(lat)>rr*1.9+2||Math.abs(alo)>34)continue;const lead=alo>=0?q:p,tail=lead===q?p:q,gap=Math.abs(alo),side=tail===p?Math.sign(lat):-Math.sign(lat),dryPair=!lead.wet&&!tail.wet,contact=Math.hypot(dx,dy)<=rr;/* V105: dry heads must touch before joining. */
  if(Math.abs(lat)<rr*.7&&gap<Math.max(lead.r,tail.r)*5+3&&(!dryPair||contact)&&(!(lead.localFilm||tail.localFilm)||Math.hypot(dx,dy)<=rr*.85)){const w=tail.vol/(lead.vol+tail.vol+1e-6);{const add=tail.vol*(dryPair?.78:.65),rt=clamp(lead.vol/lead.v0,.05,1);lead.vol+=add;lead.v0=lead.vol/rt}/* Volume-conserving head swell (r ~ V^(1/3)) + Kubelka-Munk pigment mixing */
   const rSw=Math.min(3.8,Math.cbrt(lead.r*lead.r*lead.r+tail.r*tail.r*tail.r*.52));lead.r=Math.max(lead.r,rSw*.94);lead.rT=rSw;
   if(typeof lead.col==='string'&&typeof tail.col==='string'&&lead.col[0]==='#'&&tail.col[0]==='#'&&lead.col!==tail.col){lead.col=typeof kmMix==='function'?kmMix([{c:lead.col,ts:Math.max(.1,1-w)},{c:tail.col,ts:Math.max(.1,w*.85)}]):mixHex(lead.col,tail.col,Math.min(.45,w));if(lead.pg&&lead.wall)lead.pg={lite:lead.col,deep:lead.col,root:lead.pg.root}}
   /* the joining run tapers into the other one — a smooth Y, not a stub with a round head */
   {const tc=tail.pg?tail.pg.lite:tail.col,hid=(x,y)=>lmOwn(x|0,y|0,tail.sid)||smAt(x|0,y|0);/* a join under a letter stays out of sight like the runs themselves */if(typeof tc==='string'&&tc[0]==='#'&&!hid(tail.x,tail.y)&&!hid(lead.x,lead.y)){const w0=Math.max(.5,tail.r*(.4+.6*clamp(tail.vol/tail.v0))*.85),w1=Math.max(.4,lead.r*.5),bx=baked.x,ex=lead.x-ux*Math.min(gap*.5,lead.r*2),ey=lead.y-uy*Math.min(gap*.5,lead.r*2),ddx=ex-tail.x,ddy=ey-tail.y,L=Math.hypot(ddx,ddy)||1,px=-ddy/L,py=ddx/L;
    bx.save();bx.globalAlpha=Math.min(.97,tail.ink?tail.ink.opacity:1);bx.fillStyle=tc;bx.beginPath();bx.moveTo(tail.x+px*w0,tail.y+py*w0);bx.quadraticCurveTo(tail.x+ux*L*.6+px*w0*.7,tail.y+uy*L*.6+py*w0*.7,ex+px*w1,ey+py*w1);bx.lineTo(ex-px*w1,ey-py*w1);bx.quadraticCurveTo(tail.x+ux*L*.6-px*w0*.7,tail.y+uy*L*.6-py*w0*.7,tail.x-px*w0,tail.y-py*w0);bx.closePath();bx.fill();bx.restore()}}
   lead.spd=window.HSPhysicsV11?Math.max(lead.spd||0,tail.spd||0):Math.max(lead.spd||0,(tail.spd||0)*1.15)*1.25;if(lead.stl){lead.stl=0;lead.rBk=lead.rS}if(v129Source(tail)&&tail.pts&&tail.pts.length>=6)dripSettle(tail,surfAt(tail.x,tail.y),tail.x,tail.y,0,1);tail.settled=1;tail.dead=1}
  else if((!dryPair||contact)&&(!(lead.localFilm||tail.localFilm)||Math.hypot(dx,dy)<=rr*.85)&&gap<Math.max(3.5,(lead.r+tail.r)*1.35)&&Math.abs(lat)<Math.max(rr*.85,gap*.6)/* only runs that actually touch fuse: bridging two side-by-side runs drew a flat sideways bar (the stepped L / bracket shapes) */&&!tail.et&&!lead.et&&!tail.wash&&!lead.wash&&tail.vol>0&&lead.vol>0){/* two active runs crossing paths fuse into a swollen bead with Kubelka-Munk colour blend */const bx=baked.x,wM=Math.max(.6,Math.min(tail.r,lead.r)*.95),wC=tail.vol/(lead.vol+tail.vol+1e-6);if(typeof lead.col==='string'&&typeof tail.col==='string'&&lead.col[0]==='#'&&tail.col[0]==='#'&&lead.col!==tail.col){lead.col=typeof kmMix==='function'?kmMix([{c:lead.col,ts:Math.max(.1,1-wC)},{c:tail.col,ts:Math.max(.1,wC*.85)}]):mixHex(lead.col,tail.col,Math.min(.45,wC))}if(typeof tail.col==='string'&&tail.col[0]==='#'){bx.save();bx.globalAlpha=Math.min(.97,tail.ink?tail.ink.opacity:1);bx.strokeStyle=tail.col;bx.beginPath();bx.moveTo(tail.x,tail.y);bx.lineTo(lead.x,lead.y);bx.lineWidth=wM*1.6;bx.lineCap='round';bx.stroke();bx.restore()}{const add=tail.vol*.65;if(dryPair){const ratio=clamp(lead.vol/Math.max(.03,lead.v0),.05,1);lead.vol+=add;lead.v0=lead.vol/ratio}else lead.vol=Math.min(lead.v0*1.5,lead.vol+add);}lead.r=Math.min(3.8,Math.cbrt(lead.r*lead.r*lead.r+tail.r*tail.r*tail.r*.58));tail.vol=-1;if(v129Source(tail)&&tail.pts&&tail.pts.length>=6)dripSettle(tail,surfAt(tail.x,tail.y),tail.x,tail.y,0,1);tail.settled=1;tail.dead=1}
  else if(!dryPair&&!(lead.localFilm||tail.localFilm)&&gap>1&&(tail.ph%1)<.45){/* only some runs get drawn across — most hang straight */const m=Math.min(Math.abs(lat),dt*(6+10*(1-Math.abs(lat)/(rr*1.9+2))),.4*Math.max(.5,(tail.spd||0)*dt))*side;/* drawn across at a slant, never faster sideways than ~0.4 of its fall */tail.x+=nx*m;tail.y+=ny*m}}}
>>>>>>> Stashed changes
/* END SIZE: every run's end is its own size, set by how much paint it still carries when it stops — a stub that stopped soon
   after leaving the letter ends in a small rounded tip, a run that ran out of paint tapers almost to nothing, a long run that
   arrives with paint to spare ends a little fuller, and now and then a bead gathers where one paused */
function endSize(d){if(d.endK)return d.endK;const vr=clamp((d.vol||0)/(d.v0||1)),stub=d.maxT&&(d.tr||0)<=d.maxT*1.2;let k=vr<.08?.55+Math.random()*.2:.78+.5*clamp(vr*1.6);if(stub)k*=.82;if(Math.random()<.08)k*=1.3;return d.endK=clamp(k*(.9+Math.random()*.2),.5,1.45)}
function runHaze(xa,ya,xb,yb,r,a,col){const P=dpr,pad=Math.ceil(16+r*2),X=Math.max(0,Math.floor((Math.min(xa,xb)-pad)*P)),Y=Math.max(0,Math.floor((Math.min(ya,yb)-pad)*P)),w=Math.ceil((Math.abs(xb-xa)+pad*2)*P),h=Math.ceil((Math.abs(yb-ya)+pad*2)*P);if(w<2||h<2)return;
 const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');try{x.filter=`blur(${(4.2+r*.55)*P}px)`}catch(_){}x.strokeStyle=col||'#5a3aa8';x.lineCap='round';x.lineWidth=(r*2.4+3.5)*P;x.beginPath();x.moveTo(xa*P-X,ya*P-Y);x.lineTo(xb*P-X,yb*P-Y);x.stroke();x.filter='none';
 /* the haze is dye carried in the wall's water film: it stops at the ledge like the runs do, it doesn't carry on behind it */
 if(ledgeLive()&&!LDG().sl){const xl=X/P,xr=(X+w)/P;x.globalCompositeOperation='destination-out';x.beginPath();x.moveTo(0,ledgeY(xl)*P-Y);x.lineTo(w,ledgeY(xr)*P-Y);x.lineTo(w,h);x.lineTo(0,h);x.closePath();x.fill();x.globalCompositeOperation='source-over'}
 bleedL.push({c,x:X,y:Y,t0:performance.now()+140,dur:1700,a,comp:'multiply'})}
/* smooth 1-D value noise for drip wander */
function vnz(t,sd){const i=Math.floor(t),f=t-i,u=f*f*(3-2*f),h=k=>{let v=Math.imul((k+sd*7919)|0,374761393)>>>0;v=Math.imul(v^(v>>>13),1274126177)>>>0;return((v^(v>>>16))>>>0)/4294967296};return h(i)+(h(i+1)-h(i))*u}
/* DROPS THAT LET GO: a bead hanging off an overhang (a ledge or cill edge) swells until its weight beats surface tension,
   pinches off and falls clear of the wall — you see it drop, it doesn't paint the wall on the way down */
const falls=[];
function dropFall(x,y,r,col){if(falls.length>40||!col||col[0]!=='#')return;col=darkSplat(col);falls.push({x,y,r:Math.max(1,r),col,ty:pen.ink,vy:10,vx:0,t:0,hang:.45+Math.random()*.7})}
/* A FULL LEDGE LETS GO IN DROPLETS: paint that spills off the lip hangs as a bead and falls clear as round drops (one to three,
   staggered) — it doesn't start a new run down the wall below the ledge */
function ledgeLetGo(x,y,vol,r,col){const n=vol>1.3?2:1;for(let k=0;k<n;k++){const rr=Math.min(4.2,Math.max(1.5,(r||1)*1.25+vol*(k?.5:.7))),b=falls.length;
  dropFall(x+(k?(Math.random()-.5)*7:0),y,rr,col);if(falls.length>b)falls[falls.length-1].hang+=k*(.25+Math.random()*.35)}}
/* A LEDGE THAT IS TOO FULL RUNS OVER: the excess spills over the lip as a continuous thread that falls clear of the wall, thinning as
   the pool drops back to the brim (outflow ~ excess^1.5, like a weir). Once the flow is weak the thread necks and breaks into drops,
   and those get further apart as it slows, until the last bead lets go and the ledge stops: it only drips again if more ink arrives. */
const spills=[];
function ledgeSpill(x,y,ex,r,col){if(!col||col[0]!=='#'||ex<=0)return;ex*=.5;col=darkSplat(col);for(const s of spills)if(Math.abs(s.x-x)<9){s.ex+=ex;s.col=col;s.r=Math.max(s.r,r||1);return}if(spills.length>6)return;spills.push({x,y,ex,r:r||1.5,col,t:0,hang:.2+Math.random()*1.1,acc:0,dv:.1+Math.random()*.3,head:null,on:false,w:1,reach:false})}
function ledgeThread(x,y,q,col){col=darkSplat(col);for(const s of spills)if(s.ext&&Math.abs(s.x-x)<22){s.q=Math.max(q,s.q*.9);s.life=.3;if(Math.abs(s.x-x)<5){s.col=col;s.y=y}return}if(spills.length>12)return;spills.push({x,y,ext:1,q,life:.3,col,r:2,t:1,hang:0,acc:0,dv:1,ex:1,head:null,on:false,w:1,reach:false})}
function spillDrop(s,r){const b=falls.length;dropFall(s.x+(Math.random()-.5)*1.4,s.y,r,s.col);if(falls.length>b)falls[falls.length-1].hang=.04}
function runSpills(dt){for(let i=spills.length-1;i>=0;i--){const s=spills[i];
  if(s.ext){s.life-=dt;if(s.life<=0){if(s.head)s.head.sp=null;spills.splice(i,1);continue}
   if(!s.on){s.on=true;s.reach=false;const b=falls.length;dropFall(s.x,s.y,Math.min(3.6,1.6+s.q*.12),s.col);if(falls.length>b){const f=falls[falls.length-1];f.hang=.05;f.sp=s;s.head=f}}s.w=Math.min(3.4,.9+s.q*.3);continue}
  s.t+=dt;if(s.t<s.hang)continue;
  const Q=.65*Math.pow(Math.max(s.ex,0),1.5)+.07,q=Math.min(s.ex,Q*dt);s.ex-=q;
  if(Q>.32){if(!s.on){s.on=true;s.reach=false;const b=falls.length;dropFall(s.x,s.y,Math.min(3.6,s.r*1.2+.9),s.col);if(falls.length>b){const f=falls[falls.length-1];f.hang=.05;f.sp=s;s.head=f}}s.w=Math.min(3.4,.9+Q*2.4)}
  else{if(s.on){s.on=false;if(s.head)s.head.sp=null;s.head=null;s.reach=false}s.acc+=q;if(s.acc>=s.dv){spillDrop(s,Math.min(3.6,Math.max(1.4,1.3+s.acc*4.5)));s.acc-=s.dv;s.dv=.1+Math.random()*.3}}
  if(s.ex<.015){if(!s.on&&s.acc>.05)spillDrop(s,Math.min(3,1.2+s.acc*3.5));if(s.head)s.head.sp=null;spills.splice(i,1)}}
 if(spills.length)dirty=true}
function drawSpills(x){for(const s of spills){x.fillStyle=s.col;
  if(s.on){const hy=s.head?s.head.y:(s.reach?H+10:s.y),hx=s.head?s.head.x:s.x,w=s.w;if(hy>s.y){x.globalAlpha=.93;x.beginPath();x.moveTo(s.x-w*.5,s.y);x.lineTo(s.x+w*.5,s.y);x.lineTo(hx+w*.3,hy);x.lineTo(hx-w*.3,hy);x.fill();x.globalAlpha=.3;x.fillStyle='#ffffff';x.fillRect(s.x-w*.22,s.y,Math.max(.4,w*.2),Math.max(0,hy-s.y));x.fillStyle=s.col}}
  else{const k=s.t<s.hang?s.t/s.hang:1,fr=s.t<s.hang?0:Math.min(1,s.acc/s.dv),rb=s.t<s.hang?1+(Math.min(3,s.r*1.1+.6)-1)*k:Math.min(3,1.2+fr*(s.r*.5+.9)),ry=rb*(1+.55*fr*fr);x.globalAlpha=.95;x.beginPath();x.ellipse(s.x,s.y+ry*.5,rb,ry,0,0,TAU);x.fill();x.globalAlpha=.45;x.fillStyle='#ffffff';x.beginPath();x.arc(s.x-rb*.3,s.y+ry*.3,Math.max(.4,rb*.22),0,TAU);x.fill();x.fillStyle=s.col}}}
/* A DROP THAT HAS FALLEN LEAVES ITS MARK: it lands as a flattened splat with a few satellite droplets, and where it let go it leaves a
   thin stain down the face of the ledge from the lobe it hung from (building up if more drops follow the same path). */
function inkIdOf(ty){return Object.keys(INK).indexOf(ty)+1}
function ledgeStain(x,y,h,r,col){if(!col||col[0]!=='#')return;try{const bx=baked.x,w0=Math.max(.8,r*.5),y1=y+Math.max(4,h*.95);bx.save();bx.globalCompositeOperation='multiply';bx.globalAlpha=.5;bx.fillStyle=col;bx.beginPath();bx.moveTo(x-w0,y-1);bx.quadraticCurveTo(x-w0*.75,(y+y1)/2,x-w0*.35,y1);bx.lineTo(x+w0*.35,y1);bx.quadraticCurveTo(x+w0*.75,(y+y1)/2,x+w0,y-1);bx.closePath();bx.fill();bx.restore();markInk(x,(y+y1)/2,w0*2,inkIdOf(pen.ink),col);dirty=true}catch(_){}}
function runFalls(dt){runSpills(dt);for(let i=falls.length-1;i>=0;i--){const f=falls[i];f.t+=dt;if(f.t<f.hang)continue;const G=gDir(),gm=Math.hypot(G.x,G.y)||1;f.vy+=520*dt*(G.y/gm);f.vx+=520*dt*(G.x/gm);f.vy=Math.min(f.vy,900);/* a heavy drop peels off slowly and falls slower than free-fall at this scale */f.x+=f.vx*dt;f.y+=f.vy*dt;if(f.land626&&f.y>=f.land626){try{vanLand626(f)}catch(_){}falls.splice(i,1);continue}if(f.t>=f.hang&&ledgeLive()&&f.y>ledgeY(f.x)+LDG().h+3){/* it drops behind the ledge face: out of sight, nothing lands on screen */if(f.sp){f.sp.head=null;f.sp.reach=true}falls.splice(i,1);continue}if(f.t>=f.hang&&f.y>=H-5&&f.x>-5&&f.x<W+5){if(f.sp){f.sp.head=null;f.sp.reach=true}falls.splice(i,1);continue}if(f.y>H+30||f.y<-30||f.x<-30||f.x>W+30){if(f.sp){f.sp.head=null;f.sp.reach=true}falls.splice(i,1)}}if(falls.length)dirty=true}
function darkSplat(c){/* a loose drop or spit has pooled and gone deep like the runs do - never the bright wet-stroke colour */if(!pen||pen.brand!=='REF'||typeof c!=='string'||c[0]!=='#'||c.length<7)return c;const k=.11,h=v=>('0'+Math.round(parseInt(c.substr(v,2),16)*k).toString(16)).slice(-2);return '#'+h(1)+h(3)+h(5)}
function drawFalls(x){if(!falls.length&&!spills.length)return;x.save();x.setTransform(dpr,0,0,dpr,0,0);drawSpills(x);for(const f of falls){const hang=f.t<f.hang,k=hang?f.t/f.hang:1,sp=Math.hypot(f.vx,f.vy),st=Math.min(5,sp*.012),r=f.r*(hang?.7+.45*k:1);
  x.fillStyle=f.col;x.globalAlpha=.95;x.beginPath();x.ellipse(f.x,f.y+(hang?r*.6*k:0),r*(hang?1:.85),r*(hang?1+.4*k:1+st*.35),0,0,TAU);x.fill();
  if(!hang&&st>.3){x.globalAlpha=.35;x.beginPath();x.ellipse(f.x,f.y-r*st*.8,r*.5,r*st,0,0,TAU);x.fill()}
  x.globalAlpha=pen&&pen.brand==='REF'?.18:.5;x.fillStyle='#ffffff';x.beginPath();x.arc(f.x-r*.35,f.y-r*.25,Math.max(.4,r*.25),0,TAU);x.fill()}x.restore()}
/* RUN CHANNELS: every run leaves a slick paint track; a later run that passes close is pulled into it and slides faster
   down the same path — so drips gather into the same lines the way they do on a real wall */
const RCH=new Map();let rchN=0,rchId=0;
/* each track point remembers when it was laid and how long that ink stays wet: a run is only drawn into a track that is still wet
   (a dried run is just a ridge), and the wetter the track the harder it pulls, the faster it slides and the fatter the run gets */
let _chP=0;function chanPrune(){const now=performance.now();_chP=now;for(const [b,a] of RCH){if(window.HSPhysicsV26){const n=a.length;let w=0;for(let j=0;j<n;j++){const e=a[j];if(now-(e[2]||0)<(e[3]||9000))a[w++]=e}a.length=w;rchN-=n-w;if(!w)RCH.delete(b)}else{const k=a.filter(e=>now-(e[2]||0)<(e[3]||9000));rchN-=a.length-k.length;if(k.length)RCH.set(b,k);else RCH.delete(b)}}}
function chanAdd(x,y,id,life,r){
 if(rchN>24000){if(performance.now()-_chP>1500)chanPrune();if(rchN>24000)return}
 const b=Math.floor(y/8);let a=RCH.get(b);if(!a)RCH.set(b,a=[]);
 const l=a[a.length-1],now=performance.now();
 if(l&&l[1]===id&&Math.abs(l[0]-x)<1){l[2]=now;l[4]=y;l[5]=r;return}
 a.push([x,id,now,life||9000,y,r]);rchN++
}

/* RAISED BEAD: a bulb or bead of ink stands up off the wall, so it catches the light on its upper side and shades on its lower
   side, unlike the flat run beside it. Glossy inks get a crisp glint, matte ones only the shading. */
function beadLight(ctx,x,y,r,fs,d,an){if(r<1.2||typeof fs!=='string'||fs[0]!=='#'||DYEINK[d.ty]||d.wash)return;const lv=lum(hex(fs)),sh=SHEEN[d.ty]??.4;ctx.save();ctx.lineCap='round';
 ctx.globalCompositeOperation='source-over';ctx.globalAlpha=lv>.45?.14+.1*lv:.16;ctx.strokeStyle=lv>.45?'#222938':mixHex(fs,'#000000',.45);ctx.lineWidth=Math.max(.6,r*.26);ctx.beginPath();ctx.arc(x,y,r*.82,an-.45,an+1.15);ctx.stroke();
 if(sh>.5&&r>1.6){ctx.globalAlpha=Math.min(.42,(.1+.35*sh)*(lv>.8?.5:1));ctx.fillStyle='#ffffff';ctx.beginPath();ctx.ellipse(x-r*.38,y-r*.42,Math.max(.4,r*.28),Math.max(.3,r*.18),-.6,0,TAU);ctx.fill()}
 ctx.restore()}
let chW=0;
function chanNear(x,y,rad,id){
 let best=null,bd=Infinity,bw=0;
 const now=performance.now(),band=Math.floor(y/8);
 for(const b of [band-1,band,band+1]){
  const a=RCH.get(b);if(!a)continue;
  for(const e of a){
   if(e[1]===id||!Number.isFinite(e[4]+e[5]))continue;
   const w=1-(now-(e[2]||0))/(e[3]||9000);if(w<.04)continue;
   const reach=rad+e[5],dx=e[0]-x,dy=e[4]-y,d=dx*dx+dy*dy;
   if(d<=reach*reach&&d<bd){bd=d;best=e[0];bw=w}
  }
 }
 chW=bw;return best
}

function chanClear(){RCH.clear();rchN=0}
/* RUNS FOLLOW THE REAL WALL: on a photo wall the run used to wander over a made-up noise tile, so it ignored the seams, ribs and
   rivets you could see. This height map is read off the wall photo itself (its fine light/dark relief: seams and grooves are dark,
   bolt heads and rib tops light), so a run slides into a groove and follows it, and steps round a bolt instead of through it. */
let PHM=null;const PHK=2.5;
function phmFor(s){if(PHM&&PHM.s===s&&PHM.bw===bg.c.width&&PHM.bh===bg.c.height)return PHM;if(!s||typeof PHSRC==='undefined'||!PHSRC[s.id]||!bg||!bg.c||!bg.c.width)return null;/* glass, perspex and glazed tile are smooth: the print and reflections in their photos are not relief */if(typeof DTXK!=='undefined'&&(DTXK[s.id]??.6)<.5)return null;const w=Math.max(8,Math.round(W)),h=Math.max(8,Math.round(H)),key=s.id+'|'+w+'x'+h+'|'+bg.c.width;if(PHM&&PHM.key===key)return PHM;try{const m=shapeRelief(s,w,h);if(m){PHM={key,w,h,m,s,bw:bg.c.width,bh:bg.c.height};return PHM}}catch(_){}
 try{const mk2=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},a=mk2(),b=mk2(),ax=a.getContext('2d',{willReadFrequently:true}),bx=b.getContext('2d',{willReadFrequently:true});
  ax.filter='blur(3px)'/* a groove pulls in runs from a few px either side, like a real seam's shoulder */;ax.drawImage(bg.c,0,0,w,h);bx.filter='blur(9px)';bx.drawImage(bg.c,0,0,w,h);const A=ax.getImageData(0,0,w,h).data,B=bx.getImageData(0,0,w,h).data,m=new Float32Array(w*h);let ss=0;
  for(let i=0;i<w*h;i++){const j=i*4,v=(A[j]*.3+A[j+1]*.59+A[j+2]*.11)-(B[j]*.3+B[j+1]*.59+B[j+2]*.11);m[i]=v;ss+=v*v}const sd=Math.sqrt(ss/(w*h))||1;for(let i=0;i<w*h;i++)m[i]=Math.max(-2.5,Math.min(2.5,m[i]/sd));
  PHM={key,w,h,m,s,bw:bg.c.width,bh:bg.c.height}}catch(_){PHM=null}return PHM}
function surfGrad(s,x,y){{const P=phmFor(s);if(P){const xi=Math.max(1,Math.min(P.w-2,Math.round(x))),yi=Math.max(1,Math.min(P.h-2,Math.round(y))),i=yi*P.w+xi,M=P.m;const dz=v=>v>.3?v-.3:v<-.3?v+.3:0/* flat parts don't steer: only a real seam, rib or bolt edge does */;return{gx:dz((M[i-1]-M[i+1])*.5)*PHK,gy:dz((M[i-P.w]-M[i+P.w])*.5)*PHK}/* the run code reads h as depth: a dark seam is deep */}}if(!s||!s.h)return{gx:0,gy:0};const ix=((Math.round(x*dpr)%TS)+TS)%TS,iy=((Math.round(y*dpr)%TS)+TS)%TS;const xp=(ix+1)%TS,xm=(ix-1+TS)%TS,yp=(iy+1)%TS,ym=(iy-1+TS)%TS;return{gx:s.h[iy*TS+xp]-s.h[iy*TS+xm],gy:s.h[yp*TS+ix]-s.h[ym*TS+ix]}}
/* LEDGE FEED: after a run's head lands on the ledge, the wet run above it keeps draining into the pool in a few pulses, so the pool
   keeps growing for a moment and can fill up and spill over the front later, not only at the instant of arrival */
const ledFeed=[];function runLedFeed(){if(!ledFeed.length)return;const now=performance.now();for(let i=ledFeed.length-1;i>=0;i--){const f=ledFeed[i];if(now<f.next)continue;if(!ledgeLive()){ledFeed.splice(i,1);continue}f.d.vol=f.dv;f.d.v0=Math.max(f.d.v0||0,f.dv);try{ledgeHit(f.d,f.x,f.col,f.r*(.7+.3*f.n/6))}catch(_){}dirty=true;f.n--;f.next=now+f.gap;f.gap*=1.25;if(f.n<=0)ledFeed.splice(i,1)}}
// A fleck of spatter is not a letter: a run only joins paint that carries on below it.
function solidLetter525(x,y,d){
 const g=gDir(),m=Math.hypot(g.x,g.y)||1,ux=g.x/m,uy=g.y/m,far=Math.max(6,(d.r||1)*3);let n=0;
 for(let i=1;i<=4;i++)if(lmAt((x+ux*far*i/4)|0,(y+uy*far*i/4)|0))n++;
 return n>=3
}
function runOverHere(d){try{const b=bands[0],s=b.s,z=s.runOverZone;if(!z||!(PHI[s.id+'L']&&W>H))return false;const im=phFor(s.id),q=photoRect(s.id,im,b.w,b.h),fx=(d.x-b.x-q.x)/q.w,fy=(d.y-b.y-q.y)/q.h;return fx>=z[0]&&fx<=z[2]&&fy>=z[1]&&fy<=z[3]}catch(_){return false}}
/* ---------- RUN PHYSICS (SI units; the wall is drawn at MM px per mm) ----------
   Viscosity comes from what's in the ink: binder resin raises the liquid's viscosity steeply (resin solutions climb roughly
   exponentially with concentration), pigment particles raise it further (Krieger–Dougherty, max packing 0.62), and solvent
   evaporation concentrates both — so a run thickens and stops by itself.
   A bead hanging off the letter only lets go once its weight beats the surface tension pinning its edge (contact-angle
   hysteresis) plus the paint's yield stress. It then slides at the speed where gravity balances viscous friction at its
   moving edge (Cox–Voinov), and leaves a film behind whose thickness follows Landau–Levich–Derjaguin — so how far a run
   gets comes from its volume. The bead can only stand as thick as surface tension allows (h = 2·l_c·sin(θ/2)); more
   volume makes it wider, not taller. */
const RHB={alcohol:{ms:.0015,rho:830,gam:.023,tev:4},water:{ms:.001,rho:1000,gam:.045,tev:25},oil:{ms:.0015,rho:1050,gam:.029,tev:30},paint:{ms:.001,rho:1150,gam:.035,tev:25}};
/* stock inks as equivalent recipes: [base, pigment, binder, thinner, particles (0 = dissolved dye), extra yield stress Pa] */
const RHD={alcohol:['alcohol',40,10,60,0,0],stain:['alcohol',55,20,55,0,0],bleed:['alcohol',50,15,65,0,0],flow:['alcohol',45,35,45,0,0],future:['alcohol',45,15,60,0,0],
 alcpaint:['alcohol',55,30,45,1,0],oil:['oil',60,35,45,1,0],water:['water',55,30,45,1,0],fluid:['paint',85,30,30,1,6],chrome:['alcohol',30,15,60,1,0],etch:['water',10,5,70,0,0],solid:['oil',90,95,5,1,400]};
const VK=16;/* mm³ of ink per unit of run volume (calibrated against reference footage: squeezed paint runs leave at ~15 mm/s, thin mop ink at ~60–80 mm/s) */
const tyPart=phi=>3*Math.pow(phi/.62,2)/Math.max(.05,1-phi/.62);/* pigment network yield stress, Pa */
/* thick, binder-rich paint holds on the wall: fewer drips start. 1 for stock pens and light mixes, down to about .35 for a heavy-binder, low-thinner mix */
/* INK PROFILE: the numbers the Brew Lab card shows (Runny, thickness, drying) worked out ONCE, here, and read by the card, the drips and the dab rule below, so a brew behaves the way its ratings say */
let _ipK=null,_ipV=null;function carrier171(b){
 if(b&&(b.id==='std-paint-silver'||b.id==='std-oil-silver')){
  const w=BOTTLES.find(q=>q.id===b.id.replace('silver','white'));
  if(w&&w.recipe)return w.recipe
 }
 return b?.recipe
}
function inkProfile(){try{const b=pen&&pen.fill&&BOTTLES.find(q=>q.id===pen.fill),k=b?b.id:'~'+pen.ink;if(k===_ipK&&_ipV)return _ipV;_ipK=k;
 if(b&&b.recipe){_ipV=profileOf(recipeM(carrier171(b)))}else{const I=INK[pen.ink]||{},pr=(b&&b.props)||{},vm=pr.viscMul??1;_ipV={t:pen.ink,kd:isOpaqueInk(I)?(I.chrome?'metal':'paint'):'dye',runny:clamp(runnyOf((b&&b.juice)||0,I,vm)),visc:vm,dry:pr.tauMul??1,cover:clamp((I.opacity||.9)*(isOpaqueInk(I)?1:.7)),stain:0,gloss:b&&b.gloss?1:0};_ipV.tr=inkTraits(_ipV)}return _ipV}catch(_){const P={t:'',kd:'dye',runny:.6,visc:1,dry:1,cover:1,stain:0,gloss:0};P.tr=inkTraits(P);return P}}
/* the traits of the ink in the pen right now (see inkTraits) */function inkTr(){return inkProfile().tr||inkTraits(inkProfile())}
/* how readily this ink lets a drip start: runny inks always, thick binder-rich paint only sometimes (but see the dab rule: any ink drips when built up) */
/* BREW-SPECIFIC RUN CHARACTER (reference groups):
   thinRun  - a thin, runny dye (low binder, lots of thinner: ADAM, ELECTRO, KRSONE): runs that go a very long way, and a few
              that go the full height of the wall
   paintFlood - an over-squeezed paint or enamel with no thickener in it (OSCAR, LUBER, BTM): far more runs once flooded.
   Anything with a gel thickener, wax or tar stays held. */
function thinRun(){try{const P=inkProfile();return (P.kd==='dye'&&P.runny>=.9&&(P.visc??1)<.75)?1:0}catch(_){return 0}}
function paintFlood(){try{if(!pen||!pen.squeeze)return 0;const P=inkProfile(),r=penRecipe();if(!r||!(P.kd==='paint'||P.t==='oil'||P.t==='alcpaint'))return 0;const a=r.add||[];if(a.includes('silica')||a.includes('wax')||a.includes('bitu'))return 0;return clamp(((pen.sat??0)-1)/.3)}catch(_){return 0}}
function bindDripK(){return Math.max(.35,Math.min(1,.35+inkProfile().runny+(pen&&pen.squeeze?clamp(((pen.sat??0)-1)/.25):0)))}
/* HOW FAR A RUN GOES: harder squeeze and more ink on the letter push more through, so the run travels further; a thin brew keeps flowing, a binder-rich one stops sooner */
function runLenK(load){const sq=clamp(.45+.55*(load==null?1:load),.5,1.8);/* how far a run goes = how hard it's pushed x how runny the brew is (the Runny rating) */return clamp(sq*(.5+1.1*inkProfile().runny),.45,2.2)}
function penRecipe(){try{const b=pen&&pen.fill&&BOTTLES.find(q=>q.id===pen.fill);return carrier171(b)||null}catch(_){return null}}
function rheoFor(ty,props,rec){
 const d=RHD[ty]||RHD.alcpaint;let base=d[0],P=d[1],B=d[2],T=d[3],part=d[4],tyX=d[5],addV=1;
 if(rec){base=rec.base||base;P=rec.pot??P;B=rec.bind??B;T=rec.thin??T;
  try{const kd=mixKind({base,pot:P,bind:B,thin:T,pigs:new Set(rec.pigs||[]),add:new Set(rec.add||[]),amt:rec.amt||{}});part=(kd==='paint'||kd==='metal')?1:0}catch(_){}
  const a=new Set(rec.add||[]);
  addV=(a.has('bitu')?1.6:1)*(a.has('rosin')?1.45:1)*(a.has('wax')?1.25:1)*(a.has('dot3')?1.15:1)*(a.has('fish')?.9:1)*(a.has('pen')?.78:1)*(a.has('xylene')?.78:1)*(a.has('garvey')?.76:1)*(a.has('mek')?.74:1)*(a.has('surf')?.72:1)*(a.has('methl')?.68:1)*(a.has('silic')?.86:1);
  tyX+=(a.has('silica')?18:0)+(a.has('wax')?6:0)}
 const S=RHB[base]||RHB.alcohol,liq=B+T+30,phi0=part?.35*P/(P+liq):0;
 return {rho:S.rho*(1+1.5*phi0),ms:S.ms*addV,gam:S.gam*((props&&props.bleedAdd>.15)?.82:1),tev:S.tev*((props&&props.tauMul)||1),b0:B/liq,phi0,tyX,solv:(T+30)/liq}}/* the base itself is solvent too: it all evaporates */
/* the ink after `age` seconds of drying: lost solvent concentrates resin and pigment */
function rheoAt(rh,age,wet){return rheoEv(rh,1-Math.exp(-age/(rh.tev*(wet?3:1))))}
/* the ink once a fraction ev of its solvent has evaporated */
function rheoEv(rh,ev){const L=Math.max(.05,1-rh.solv*.9*ev),b=Math.min(.92,rh.b0/L),phi=Math.min(.6,rh.phi0/L);
 const mu0=Math.min(5e4,rh.ms*Math.exp(9*b/Math.max(.08,1-.9*b))*Math.pow(Math.max(.03,1-phi/.62),-1.55));/* worked paint drops to its high-shear viscosity (paint makers' 'ICI' figure, ~0.1-0.5 Pa·s) and stiffens back as its solvent goes */
 return {mu:rh.thx!=null?Math.min(mu0,2.5*rh.thx*Math.exp((rh.thx<.5?4.5:7)*ev)):mu0,/* well-worked (flooded) paint stays thin a little longer as it runs */ty:((phi>0?tyPart(phi):0)+rh.tyX)*(rh.thx??1),L}}/* thx: THIXOTROPY. Worked paint (dabbed, scrubbed) loses most of its yield strength for a while, which is why a thick paint that never runs will still sag once it's piled up and worked *//* L: fraction of the liquid still there */
function beadGeo(rh,V,aTrail,s){const lc=Math.sqrt(rh.gam/(rh.rho*9.81))*1000,th=(25+50*clamp(s.repel??.5))*Math.PI/180,hmax=2*lc*Math.sin(th/2),
 a=Math.max(aTrail,Math.sqrt(Math.max(0,V)/(2.1*hmax)));return {a,h:Math.min(hmax,Math.max(0,V)/(2.1*a*a)),lc,th,hmax}}
/* sliding speed, mm/s: θ·(weight − edge pinning − yield) / (3μ·ln(a/λ)·perimeter) */
/* reel footage (Krink, MODUS, Nekst): a run moves fast at first, then its contact line catches and it stops dead within a few seconds; it never creeps on for 15 s. So a run moves at its own physical speed for its first few seconds (tauR: ~4 s dye, ~6 s paint), then fades fast, and pins once it is down to about a tenth of its top speed. Flooded paint starts quicker (spK). */
/* TOP SPEED: even a very thinned, flooded run is a heavy bead dragging a film behind it — on real walls it tops out around
   2–3 cm a second. Without this the inertial ceiling (~10 cm/s) let super-runny drips hit the floor almost instantly. */
const RUN_UMAX=26;
function runPin(d,u){/* a flooded pen's heavier runs go faster, but inside the same real-world speed limit (the boost used to be applied after the limit, up to 5x, so max-squeeze runs shot down like bolts) */u=RUN_UMAX*Math.tanh(u*(1+.3*((d.spK||1)-1))/RUN_UMAX);if(d.frc)return u;/* a dabbed-through bead creeps on its own clock */
 /* the run's own clock is simulation time, not wall-clock time: when frames get heavy (drawing the next letter, a busy wall)
    the run's movement is capped per frame, so a wall-clock timer would run out while the drip had barely moved and freeze it */
 const t=d.age||0;u*=(t>(d.tauR||4)?Math.exp(-(t-(d.tauR||4))/2):1);d.u0=Math.max(d.u0||0,u);return t>2&&u<Math.max(.8,.12*d.u0)?0:u}
function slideSpeed(rh,st,V,geo,gEff,s){const a=geo.a*1e-3,dH=(.18+s.rough*1.4+s.absorb*.5)*(s.wet?.35:1)*hs22Factors(s)[3],
 F=rh.rho*9.81*gEff*V*1e-9-rh.gam*2*a*dH-st.ty*Math.PI*a*a*.6;return F<=0?0:Math.min(geo.th*F/(3*st.mu*7*Math.PI*a)*1000,Math.sqrt(9.81*gEff*Math.max(.05,geo.h)*1e-3)*1000)}/* and inertia caps a very runny bead near √(g·h) *//* ln(a/λ) ≈ 7: bead ~1 mm over an effective slip length of ~1 µm (wall roughness, pigment) */
/* film left behind, mm: Landau–Levich–Derjaguin, never thinner than the yield-stress layer nor thicker than the bead */
function trailFilm(rh,st,u,geo){const Ca=st.mu*(u/1000)/rh.gam;return Math.min(geo.h*.6,Math.max(.94*geo.lc*Math.pow(Math.max(0,Ca),2/3),st.ty/(rh.rho*9.81)*1000,.004))}

/* ---------- WHERE RUNS START (physics) ----------
   The nib lays a wet film. Paint up to the pinned thickness (or the yield-stress layer, for paint with body) stays put; anything
   thicker drains down through the letter to its lower edge. There the film front breaks into fingers at the wavelength measured
   for gravity-driven films (Huppert 1982; Troian et al. 1989): λ ≈ 14·(h·l_c²)^⅓. Each finger gathers the excess from its own
   λ-wide strip into a bead, and the bead only lets go once its weight beats the pinning at its edge (same balance as a run).
   The wait before it lets go is the time the film takes to drain across the stroke: t ≈ 3μ·w / (ρ·g·h²). */
const HK=.3;/* mm of film per unit of the flow model's film height (pinned film FPIN ≈ 0.1 mm) */
const _rhC={};let rhGen=0;const _rhM={g:-1};/* per-frame memo: the wet-film solver asks for the same ink's flow constants for every wet cell */
function rhFor(ty){if(_rhM.g===rhGen&&_rhM[ty])return _rhM[ty];if(_rhM.g!==rhGen){for(const k in _rhM)delete _rhM[k];_rhM.g=rhGen}return _rhM[ty]=rhFor0(ty)}
/* A run that dries out mid-creep (no liquid left to move it) used to vanish from the live layer without its end bead being
   painted into the wall, so the drip's tip shrank back up as it dried. Paint the bead exactly where and as big as it was. */
/* STOPPED BUT STILL WET: a run that has stopped isn't finished while its paint is still liquid. Fresh paint arriving at its top
   (a second pass over the same spot) feeds the stalled bead and it sets off again: a new surge starts there, is pulled into the
   old run's wet track (RUN CHANNELS) and carries on past where it stopped. Once the run has skinned over it stays put. */
const stopRuns=[];
function recStop(d){if(!d||d._rs||d.soft||d.et||d.wash||d.led||d.sk||d.sx==null||demo)return;d._rs=1;const now=performance.now();stopRuns.push({d,sx:d.sx,sy:d.sy,until:now+(TAUS[d.ty]||1.5)*2200*(d.tauM||1),u:0});if(stopRuns.length>60)stopRuns.shift()}
function refeedRuns(){if(!stopRuns.length||!down||!stroke||!last||demo)return;const ink=INK[pen.ink];if(!ink||ink.solid||ink.etch||!(pen.life>0))return;
 const now=performance.now(),rr=R()*1.15+3;for(let i=stopRuns.length-1;i>=0;i--){const q=stopRuns[i];if(now>q.until){stopRuns.splice(i,1);continue}if(now-q.u<900)continue;
  if(Math.hypot(last.x-q.sx,last.y-q.sy)<rr){q.u=now;stopRuns.splice(i,1);const d=q.d;if(!d||d.sk||drips.includes(d))continue;
   /* the new paint runs down the wet track and the stopped bead lets go: the SAME run carries on from where it stopped, with its
      trail, colour and look intact. Fresh paint re-wets it, so its drying clock is wound back. */
   const add=.6+.5*clamp(pen.sat??1,0,1.6);d.vol=Math.max(0,d.vol)+add;d.v0=Math.max(d.v0||0,d.vol);if(v129Source(d))d.pts=[];d.dead=0;d.settled=0;d._rs=0;d.stl=0;d.stlN=0;d.z0=0;d.vEnd=undefined;d.maxT=0;d.ev=0;d.age=(d.age||0)*.3;d.spd=Math.max(d.spd||0,4);d.rBk=0;d.bk=0;d.gapB=0;drips.push(d)}}}
<<<<<<< Updated upstream
function bakeLiveBead(d){try{recStop(d);if(demo||!d.lvis||!(d.lrb>0)||d.lx==null)return;const col=nightBead145(d,d.lcol||d.col);if(typeof col!=='string'||col[0]!=='#')return;
 const c=baked.x,rb=d.lrb,[gx,gy]=runDir(d),an=Math.atan2(gy,gx),bx=d.lx+gx*rb*.34,by=d.ly+gy*rb*.34,nx=-gy,ny=gx,tw=Math.max(.45,Math.min(rb*.92,d.lre||rb*.7)),bx0=d.lx-gx*rb*2.4,by0=d.ly-gy*rb*2.4;
 c.save();c.globalCompositeOperation=d.ink&&d.ink.comp==='multiply'?'multiply':'source-over';c.globalAlpha=d.ink?Math.min(1,d.ink.opacity+.04):1;c.fillStyle=col;
 const m129=v129Source(d);if(m129&&DYEINK[d.ty]&&!d._onL){const p=v129Pattern(m129,bx,by,bx0,by0,rb*3);if(p){c.globalAlpha=1;c.globalCompositeOperation='source-over';c.fillStyle=p}}
 const full531=c.fillStyle;if(!(m129&&DYEINK[d.ty]&&!d._onL))c.fillStyle=neckFade531(c,d,col,bx0,by0,bx,by);
=======
function bakeLiveBead(d){try{recStop(d);if(demo||!d.lvis||!(d.lrb>0)||d.lx==null)return;const col=d.lcol||d.col;if(typeof col!=='string'||col[0]!=='#')return;
 const c=baked.x,rb=d.lrb,[gx,gy]=runDir(d),an=Math.atan2(gy,gx),bx=d.lx+gx*rb*.34,by=d.ly+gy*rb*.34,nx=-gy,ny=gx,tw=Math.max(.45,Math.min(rb*.92,d.lre||rb*.7)),bx0=d.lx-gx*rb*2.4,by0=d.ly-gy*rb*2.4;
 c.save();c.globalCompositeOperation=d.ink&&d.ink.comp==='multiply'?'multiply':'source-over';c.globalAlpha=d.ink?Math.min(1,d.ink.opacity+.04):1;c.fillStyle=col;
 const m129=v129Source(d);if(m129&&DYEINK[d.ty]&&!d._onL){const p=v129Pattern(m129,bx,by,bx0,by0,rb*3);if(p){c.globalAlpha=1;c.globalCompositeOperation='source-over';c.fillStyle=p}}
>>>>>>> Stashed changes
 c.beginPath();c.moveTo(bx0+nx*tw,by0+ny*tw);c.quadraticCurveTo(d.lx-gx*rb*.9+nx*tw*1.02,d.ly-gy*rb*.9+ny*tw*1.02,bx+nx*rb*.96,by+ny*rb*.96);c.lineTo(bx-nx*rb*.96,by-ny*rb*.96);c.quadraticCurveTo(d.lx-gx*rb*.9-nx*tw*1.02,d.ly-gy*rb*.9-ny*tw*1.02,bx0-nx*tw,by0-ny*tw);c.closePath();c.fill();
 c.fillStyle=full531;c.beginPath();c.ellipse(bx,by,rb,rb*1.2,an-Math.PI/2,0,TAU);c.fill();if(cleanRun531(d))beadLight(c,bx,by,rb,col,d,an);c.restore();dirty=true}catch(_){}}
function rhFor0(ty){const rec=(pen&&ty===pen.ink)?penRecipe():null,k=ty+'|'+(rec?pen.fill+'|'+(rec.pot||0)+'|'+(rec.bind||0)+'|'+(rec.thin||0):'')+((pen&&ty===pen.ink&&pen.props)?'|'+(pen.props.tauMul||0)+'|'+(pen.props.bleedAdd||0)+'|'+(pen.props.viscMul||0):'');return _rhC[k]||(_rhC[k]=rheoFor(ty,(pen&&ty===pen.ink)?pen.props:null,rec))}
function fingerGap(rh,hMm){const lc=Math.sqrt(rh.gam/(rh.rho*9.81))*1000;return 14*Math.cbrt(Math.max(.005,hMm)*lc*lc)}/* mm */
function drainMs(rh,st,wMm,hMm){const h=Math.max(1e-6,hMm*1e-3);return clamp(3*st.mu*(wMm*1e-3)/(rh.rho*9.81*h*h)*1000,60,60000)}
let _fr=null;
/* ---------- WINDOW FRAME (glass photo): the glazing seal stands proud of the glass along its bottom edge ----------
   A run reaching it stops in the inside corner. Liquid wicks sideways along a corner (capillary corner flow: speed ~ γ/μ times a
   small geometric factor), so the paint spreads along the seal line. Where enough gathers over a finger's width to beat the
   pinning at the lip's edge (weight > γ·w·(1+cos θ), Gibbs edge pinning) it overflows and runs on down the frame. */
const LIPF=779/1024;/* top of the frame's bottom rail in the photo *//* the glass's bottom edge, as a fraction of the photo's height (measured from the photo) */
let LIP=null;
const GLASS_SEAL=true;/* the pane sits in a timber frame whose bottom rail stands on the stone cill: runs gather at the glass/rail joint first */
function lipY(){if(!GLASS_SEAL||!isGlassPhoto())return null;const L=LDG();if(!L||!L.q)return null;return Math.round(L.q.y+L.q.h*LIPF)}
function lipNeed(){const y=lipY();if(y==null){LIP=null;return null}const n=Math.ceil(W/C)+1;if(!LIP||LIP.n!==n||LIP.y!==y)LIP={n,y,v:new Float32Array(n),col:new Array(n),rh:new Array(n),ty:new Array(n),run:new Array(n),t:0};return LIP}
function lipPaint(L,i,col){if(!col||col[0]!=='#')return;const v=L.v[i],hp=Math.min(3.2,.6+Math.sqrt(Math.max(0,v))*.55),bx=baked.x;bx.save();bx.fillStyle=col;bx.globalAlpha=.9;bx.beginPath();bx.ellipse(i*C+C/2,L.y-hp*.5,C*.62,hp,0,0,TAU);bx.fill();bx.restore();dirty=true}
function lipCatch(d,x,col){const L=lipNeed();if(!L)return false;L.last=performance.now();const i=clamp(Math.floor(x/C),0,L.n-1);L.v[i]+=Math.max(0,d.vol)*VK;L.col[i]=col;L.rh[i]=d.rh;L.ty[i]=d.ty;lipPaint(L,i,col);return true}
// Only mobile material at the seal keeps Fast Dry busy. A pinned pool
// that can no longer break away may cure in place.
function pendingLipRun209(){
 const L=LIP;if(!L||lipY()!==L.y)return false;
 const G=gDir();if(G.flat||G.m<.14)return false;
 const s=surfAt(W/2,L.y+3),g=gEffOf(G.m);
 for(let i=0;i<L.n;i++){
  if(L.v[i]<.5)continue;
  const rh=L.rh[i]||rhFor(L.ty[i]||pen.ink),h=Math.min(1.5,L.v[i]/((C/MM)*.8)),half=Math.max(1,Math.round(fingerGap(rh,h)*MM/C/2));
  let V=0,best=true;for(let j=Math.max(0,i-half);j<=Math.min(L.n-1,i+half);j++){V+=L.v[j];if(L.v[j]>L.v[i])best=false}
  if(best){const q=beadGeo(rh,V,.3,s);if(rh.rho*9.81*g*V*1e-9>rh.gam*(q.a*1e-3)*(1+Math.cos(q.th)))return true}
 }
 return false
}
function runLip(dt){const L=LIP;if(!L)return;if(lipY()!==L.y){LIP=null;return}let any=false;const nv=L.v.slice();
 for(let i=0;i<L.n;i++){const v=L.v[i];if(v<=.01)continue;any=true;const rh=L.rh[i]||rhFor(L.ty[i]||pen.ink),st=rheoEv(rh,0),dxm=C/MM,hm=Math.sqrt(v/dxm)/* mm: size of the meniscus filling the corner */,D=.02*rh.gam/st.mu*1000*hm/* mm²/s: corner flow spreads like diffusion with D ∝ γ·h/μ (Weislogel & Lichter 1998), so a fat bead creeps fast, a thin film hardly moves, and the spread slows as √t */,k=Math.min(.25,D*dt/(dxm*dxm));
  for(const j of [i-1,i+1]){if(j<0||j>=L.n)continue;const dv=(v-L.v[j])*k*.5;if(dv>0){nv[i]-=dv;nv[j]+=dv;if(!L.col[j]){L.col[j]=L.col[i];L.rh[j]=L.rh[i];L.ty[j]=L.ty[i]}if(dv>.05)lipPaint(L,j,L.col[j])}}}
 L.v.set(nv);if(!any)return;
 for(let i=0;i<L.n;i++)if(L.v[i]>0){const rh=L.rh[i];L.v[i]=Math.max(0,L.v[i]-L.v[i]*dt/((rh?rh.tev:5)*6))}/* the trapped paint slowly sets */
 L.t+=dt;if(L.t<.1)return;L.t=0;
 const G=gDir(),gEff=gEffOf(G.m),s=surfAt(W/2,L.y+3);
 for(let i=0;i<L.n;i++){if(L.v[i]<.5)continue;const rh=L.rh[i]||rhFor(L.ty[i]||pen.ink),st=rheoEv(rh,0),hMm=Math.min(1.5,L.v[i]/((C/MM)*.8)),lam=fingerGap(rh,hMm),half=Math.max(1,Math.round(lam*MM/C/2));
  let V=0,best=true;for(let j=i-half;j<=i+half;j++){if(j<0||j>=L.n)continue;V+=L.v[j];if(L.v[j]>L.v[i])best=false}if(!best)continue;
  const geo=beadGeo(rh,V,.3,s);if(rh.rho*9.81*gEff*V*1e-9<=rh.gam*(geo.a*1e-3)*(1+Math.cos(geo.th)))continue;/* still pinned at the lip's edge */
  /* once a bead has broken over the edge, the wetted path it leaves is a channel: the receding contact line drains the whole
     local trough into it, and paint arriving later feeds the same rivulet while it is still running, rather than starting a new one */
  const take=Math.min(V,40);for(let j=i-half;j<=i+half;j++){if(j<0||j>=L.n)continue;L.v[j]-=Math.min(L.v[j],take*L.v[j]/V)}
  const r0=L.run[i];if(r0&&drips.includes(r0)&&r0.vol>0&&r0.y<L.y+40*MM/4){r0.vol+=take/VK;r0.v0=Math.max(r0.v0,r0.vol);continue}
  const x=i*C+C/2,y=L.y+2,n0=drips.length;drip(x,y,take/VK,{ty:L.ty[i]||pen.ink,col:L.col[i],r:.6,rh,w:R(),v126Proof:1});
  if(drips.length>n0){const d=drips[drips.length-1];d.sy=d.y;d.sx=d.x;d.fq=.025+.035*((i*.618034)%1);d.em=1;d.ex=d.x;d.ey=d.y;d.out=2;d.lipDone=1;for(let j=i-half;j<=i+half;j++)if(j>=0&&j<L.n)L.run[j]=d}}}

/* WET-WALL SEPARATION. A brew is two things travelling together: a light part (dye that dissolves in the water on the wall) and a
   heavy part (pigment, plus the resin/binder, which crashes out as flocs the moment its solvent mixes into water and takes bound dye
   with it). A run leaves a thin film behind it (Landau–Levich). Flocs ~25 µm across can't ride in a film thinner than about two of
   them; and in a run down a steep wall the particles are pushed out of the slow, high-shear layer next to the wall towards the fast
   outer flow, which carries them to the front ridge (the 'ridged regime' of particle-laden films, Zhou, Dupeyrat & Bertozzi 2005).
   So the trail keeps only a fraction e ≈ min(h/50 µm, 0.8·h/h_bead) of them, while the dissolved dye goes into it at full strength. That's Rayleigh-type enrichment: as the bead spends itself its heavy load climbs as (V/V₀)^(e−1), so a run starts pale,
   darkens as it goes and ends in a dense bead. Meanwhile it soaks up the wall's own water film, which dilutes both parts. */
function wetSep(d,s,ds,hf,hb,dt){
 const rh=d.rh||rhFor(d.ty||pen.ink);
 if(d.cH===undefined){d.fH=clamp(.25+2.2*(rh.phi0||0)+1.4*(rh.b0||0),.25,.95);d.cH=1;d.cL=1;d._pv=Math.max(1e-4,d.vol);d.trK=1;d.sepH=d.fH;d.xs=0}
 const pv=d._pv,f=pv>0?clamp((pv-Math.max(0,d.vol))/pv,0,.5):0;d._pv=Math.max(1e-4,d.vol);
 const w=2*d.r/MM,V=Math.max(.05,d.vol*VK),hw=.08*(s&&s.wet?1:0)/* the wall's own water film */,uw=1e3*9.81*(hw*1e-3)*(hw*1e-3)/(3e-3)*1e3/* the wall's water film drains at ρgh²/3μ too, so the run only sweeps up what it overtakes */,cap=clamp(1-uw/Math.max(1,(d.spd||0)/MM)),dil=w*hw*ds*cap/V,e=Math.min(clamp(hf/.05,.1,1),clamp(.8*hf/Math.max(.05,hb||1),.1,.7)),r=(f+dil)/(1+dil);
 /* the bead takes in the wall's water as fast as it lays it back down, so its size is unchanged: the dye is diluted, but the flocs are
    filtered — water leaves through the trail, most of the flocs don't */
 if(window.HSPhysicsV24&&DYEINK[d.ty]&&!d.ink?.solid&&!d.ink?.chrome){
  /* V24: incoming liquid dilutes the existing load; avoid concentrating pigment on a stationary or growing bead. */
  const gain=pv>0?Math.max(0,(d.vol-pv)/pv):0;
  const loss=pv>0?clamp((pv-Math.max(0,d.vol))/pv,0,.95):0;
  d.cH=clamp((d.cH*(1-e*loss)+gain)/Math.max(.05,1-loss+gain),.05,4);
  d.cL=clamp((d.cL+gain)/(1+gain+dil),.01,1);
 }else{d.cH=Math.min(4,d.cH*(1-e*r)/Math.max(.05,1-f));d.cL=d.cL/(1+dil);}
 /* and an alcohol or water-based solvent mixes into the wall's water: its lower surface tension pulls it outward (Marangoni
    spreading, centimetres a second), taking the dissolved dye out of the run's core and into the halo. Oil-based brews don't mix. */
 {const mis={alcohol:1,stain:1,bleed:1,flow:1,future:1,water:.7,alcpaint:.6,chrome:.1,oil:.05}[d.ty]??.3,dg=Math.max(0,.072-(rh.gam||.03))/.04,wv=s&&s.wet?1:0;
  d.cL*=Math.exp(-.3*mis*dg*wv*(dt||0))}
 /* the top of a run stays joined to the letter, which keeps feeding it, so it leaves the tag at the tag's own colour and strength.
    Going down, the heavy part (pigment, resin flocs) stays in the core and concentrates, while the dissolved dye is diluted by the
    wall's water and wicks out sideways: the core shifts towards the pigment colour and the dye shows as a widening halo. */
 const hv=d.fH*d.cH;d.trK=hv+(1-d.fH)*Math.max(d.cL,.35);d.sepH=hv/Math.max(.01,hv+(1-d.fH)*d.cL)}

/* ---------- SHELVES: what happens to paint once it reaches a ledge or the stone cill ----------
   A level shelf holds a puddle. Its height is set by surface tension: a puddle stands at h = 2·l_c·sin(θ/2) and spreads only while
   it is taller than that — below it the edge is pinned and it stops (so a small arrival stays a small pool). Inside a puddle, liquid
   flows from deep to shallow like any thin film under gravity: flux = ρg·h³/(3μ)·∂h/∂x, so runny ink levels out in a second or two and
   thick paint takes far longer. The puddle dries from its top surface, so a deep one stays liquid much longer than a run; as its
   solvent goes, μ climbs and it stops moving — it sets, it isn't frozen on arrival.
   At the front edge the puddle can bulge out a little past the edge before it spills (Gibbs edge pinning, ~30% more). What spills
   coats the front face and gathers in a hanging drop, which falls once its weight beats the surface tension holding it up:
   m·g = 2π·r·γ (Tate's law), about 20–30 mm³ for paint off a 1–1.5 mm wide neck. */
const LEDGE_D=6;/* mm: the top of a plain ledge */
const LPL={v:null};let lplC=null;
function shelfHcap(rh){const lc=Math.sqrt(rh.gam/(rh.rho*9.81))*1000;return 2*lc*Math.sin(40*Math.PI/360)}/* mm: puddle height, θ≈40° for paint on a painted/stone ledge */
function tateV(rh,rNeck){return 2*Math.PI*(rNeck*1e-3)*rh.gam/(rh.rho*9.81)*1e9}/* mm³ */
function lplNeed(){if(!ledgeLive())return null;const L=LDG();if(L.sl||L.stone)return null;const n=Math.ceil(W/C)+1;
 if(!LPL.v||LPL.n!==n||LPL.y!==L.y)Object.assign(LPL,{n,y:L.y,h:L.h,v:new Float32Array(n),c:new Array(n),rh:new Array(n),ev:new Float32Array(n),sp:new Float32Array(n),hg:new Float32Array(n),inn:new Float32Array(n),t:0,live:0,last:0,dirty:true,seed:Math.random()*1e3,rt:null,thr:null,coat:null});return LPL}
function ledPoolAdd(d,xw,col,re){const P=lplNeed();if(!P)return false;const i=clamp(Math.floor(xw/C),0,P.n-1),V=Math.max(.3,Math.max(0,d.vol)*VK*.6),rh=d.rh||rhFor(d.ty||pen.ink);
 const old=P.v[i];P.v[i]+=V;P.ev[i]=P.ev[i]*old/(old+V);/* fresh paint mixes into what's there */P.c[i]=(P.c[i]&&old>V*.5&&typeof col==='string'&&col[0]==='#')?mixHex(P.c[i],col,V/(old+V)):col;P.rh[i]=rh;
 P.inn[i]=Math.max(P.inn[i],Math.min(2.5,re||d.r||1));P.last=performance.now();P.live=1;P.dirty=true;dirty=true;markInk(xw,P.y,(re||1)*2,d.id,col);return true}
/* one step of the puddles along a shelf. Each strip holds V = reach·dx·h_cap (a puddle stands at its natural height, so what it
   holds shows as how far it reaches out from the back wall). A puddle spreads the same way in every direction, so its footprint
   is a half-disc against the back wall, A = V/h_cap; once that disc reaches the front edge it can only grow sideways (a stadium:
   straight along the front, round at the ends). Each puddle relaxes towards that shape at the speed of a viscous gravity current,
   u ≈ ρg·h²/(3μ) (Huppert 1982): runny paint opens out in a second, thick paint creeps, and as it dries μ climbs until it stops.
   Where it touches the front edge, the forward fall of the shelf (a few degrees, so rain runs off) drains it over the edge.
   Returns the volume that went over the front edge in each strip. V: mm³ per strip, dx: strip width mm, D: shelf depth mm. */
const SHELF_FALL=Math.sin(5*Math.PI/180);
function shelfStep(V,ev,rhA,n,dx,dt,D,spill){let moved=0,j=0;
 for(let k=0;k<n;k++){if(V[k]<=0)continue;const rh=rhA(k);if(!rh)continue;const hc=shelfHcap(rh);ev[k]=Math.min(1,ev[k]+dt/(rh.tev*Math.max(1,Math.min(40,hc/.1))))/* dries from its top surface: a puddle ~1 mm deep lasts far longer than a run */}
 while(j<n){if(V[j]<=.01){j++;continue}let e=j;while(e<n&&V[e]>.01)e++;
  let Vs=0,xc=0,evs=0;for(let k=j;k<e;k++){Vs+=V[k];xc+=V[k]*k;evs+=V[k]*ev[k]}xc/=Vs;evs/=Vs;const rh=rhA(Math.round(xc))||rhA(j);if(!rh){j=e;continue}
  const hc=shelfHcap(rh),A=Vs/hc,mu=rheoEv(rh,evs).mu,u=rh.rho*9.81*(hc*1e-3)*(hc*1e-3)/(3*mu)*1e3/* mm/s */;
  let R=Math.sqrt(2*A/Math.PI),Lf=0;if(R>D){R=D;Lf=(A-Math.PI*D*D/2)/D}/* half-disc, or a stadium once it fills the depth */
  const half=Lf/2+R,k0=Math.max(0,Math.floor(xc-half/dx)-1),k1=Math.min(n-1,Math.ceil(xc+half/dx)+1),f=Math.min(.3,u*dt/Math.max(1,R));
  const T=[];let Ts=0;for(let k=k0;k<=k1;k++){const xd=Math.max(0,Math.abs(k-xc)*dx-Lf/2),r=xd<R?Math.sqrt(R*R-xd*xd):0;T.push(r);Ts+=r}
  if(Ts>0){for(let k=k0;k<=k1;k++){const t=T[k-k0]/Ts*Vs,dv=(t-V[k])*f;if(Math.abs(dv)>1e-5){if(V[k]<=.01&&dv>0)ev[k]=evs;V[k]+=dv;moved+=Math.abs(dv)}}}
  /* over the front edge where it touches it */
  if(spill&&R>=D*.98&&evs<.85){const wTouch=Math.max(dx,Lf),xo=Vs/(Math.PI*D*D/2*hc),hf=Math.min(4,Math.pow(Math.max(0,(xo-.9)/.6),1.3))/* the fuller it is past the brim, the harder it pours; level with the brim it barely creeps */,Q=u*SHELF_FALL*hc*wTouch*dt*hf;let tot=0;for(let k=k0;k<=k1;k++){if(T[k-k0]>=D*.97)tot++}
   if(tot){const per=Math.min(Q,Vs*.2)/tot;for(let k=k0;k<=k1;k++)if(T[k-k0]>=D*.97&&V[k]>per){V[k]-=per;spill[k]+=per;moved+=per}}}
  j=Math.max(e,k1+1)}
 return moved}
function pendingShelfRun209(){
 const L=ledgeLive()?LDG():null;if(!L||L.sl)return false;
 const P=L.stone?CP:LPL,V=L.stone?P.mm:P.v;
 if(!P.live||!V||!P.ev)return false;
 const D=L.stone?L.top/MM:LEDGE_D;
 let vol=0,minHC=Infinity;
 for(let i=0;i<V.length;i++){
  if((P.ev[i]||0)<.9){
   const rh=(L.stone?null:P.rh[i])||rhFor(P.ty||pen.ink);
   const v=P.hg[i]||0;
   if(v>0&&v+(P.coat?.[i]||0)+V[i]+(V[i-1]||0)+(V[i+1]||0)+(V[i-2]||0)+(V[i+2]||0)>=tateV(rh,L.stone?1.4:1.2))return true;
   if((P.ev[i]||0)<.85&&V[i]>.01){vol+=V[i];minHC=Math.min(minHC,shelfHcap(rh));continue}
  }
  if(vol>=Math.PI*(D*.98)**2/2*minHC)return true;
  vol=0;minHC=Infinity;
 }
 return vol>=Math.PI*(D*.98)**2/2*minHC
}
function runShelves(dt){dt=Math.min(dt,.05);
 /* plain ledge */
 const P=LPL.v&&ledgeLive()&&!LDG().sl&&!LDG().stone?LPL:null;
 if(P&&P.live){const dx=C/MM,rhA=j=>P.rh[j]||(P.v[j]>0?rhFor(pen.ink):null);if(!P.spl||P.spl.length!==P.n)P.spl=new Float32Array(P.n);P.spl.fill(0);let act=shelfStep(P.v,P.ev,rhA,P.n,dx,dt,LEDGE_D,P.spl);
  for(let j=0;j<P.n;j++){if(P.inn[j]>0)P.inn[j]=Math.max(0,P.inn[j]-dt*.6);/* the run's foot levels into the puddle once it stops pouring */
   if(!P.coat||P.coat.length!==P.n)P.coat=new Float32Array(P.n);if(P.spl[j]>0){P.hg[j]+=P.spl[j];P.coat[j]+=P.spl[j]*.7;P.sp[j]=Math.min(P.h*1.15,P.sp[j]+P.spl[j]*.5)}const v=P.v[j];if(v<=0&&P.hg[j]<=0)continue;if(!P.c[j])P.c[j]=P.c[j-1]||P.c[j+1];const rh=rhA(j)||rhFor(pen.ink);
   {if(!P.rt||P.rt.length!==P.n)P.rt=new Float32Array(P.n);const sl=P.spl[j];if(sl>0){P.rt[j]=P.rt[j]*.85+.15*sl/Math.max(dt,.001)/Math.max(1e-6,tateV(rh,1.2));if(P.rt[j]>(P.thr&&P.thr[j]?1.2:1.8)&&P.c[j]&&P.c[j][0]==='#'){/* a full ledge pours over the lip as a thread, not a string of separate drops */const q=ledgeFace231(P,j);ledgeThread(q.x,q.y,P.rt[j],P.c[j]);P.hg[j]=Math.max(0,P.hg[j]-sl);if(!P.thr)P.thr=new Uint8Array(P.n);P.thr[j]=1}else if(P.thr)P.thr[j]=0}else{P.rt[j]*=.9;if(P.thr)P.thr[j]=0}}
   /* GRAVITY NEVER LETS A WET BEAD STAY: the coat on the front face and the puddle behind it keep draining down into the bead (at the
      viscous drainage rate), so it swells until its weight beats the pinning and it falls. It only stays put once its ink has set. */
   if(P.hg[j]>0&&(P.ev[j]||0)<.9){const vd0=tateV(rh,1.2),need=vd0-P.hg[j];if(need>0){const tau=Math.max(1.5,Math.min(18,drainMs(rh,rheoEv(rh,P.ev[j]||0),4,.3)/1000));let q=Math.min(need,vd0/tau*dt);const fc=Math.min(q,P.coat[j]);P.coat[j]-=fc;let fp=0;if(q>fc){for(const jj of [j,j-1,j+1,j-2,j+2]){if(jj<0||jj>=P.n||P.v[jj]<=.01)continue;const t=Math.min(q-fc-fp,P.v[jj]*.4);P.v[jj]-=t;fp+=t;if(fp>=q-fc-1e-9)break}}if(fc+fp>0){P.hg[j]+=fc+fp;act+=.02;P.sp[j]=Math.max(0,P.sp[j]-(fc+fp)*.15)}}}
   if(P.hg[j]>0){const vd=tateV(rh,1.2);if(P.hg[j]>=vd&&P.ev[j]<.9){P.hg[j]-=vd;const rr=Math.min(2.6,Math.cbrt(3*vd/(4*Math.PI))*MM*.75),b=falls.length,q=ledgeFace231(P,j);
    dropFall(q.x,Math.min(P.y+P.h+.8,q.y+Math.max(.8,rr*.9)),rr,P.c[j]||'#808080');
    if(falls.length>b){falls[falls.length-1].hang=0;ledgeStain(q.x,q.y,Math.max(3,P.y+P.h-q.y),rr,P.c[j])}act+=1}}}
  /* beads on the same wet coat share their liquid: the smaller one has the higher Laplace pressure (2γ/r), so it drains into the bigger one
     through the film joining them, which swells past the pinning limit and falls. A speck too small to hang just draws back into the coat. */
  {const hgA=P.hg;for(let j=0;j<P.n;j++){if(!(hgA[j]>0)||(P.ev[j]||0)>=.9)continue;const rh=P.rh[j]||rhFor(pen.ink),vd0=tateV(rh,1.2);let jm=j;for(let m=-3;m<=3;m++){const q=j+m;if(q>=0&&q<P.n&&hgA[q]>hgA[jm])jm=q}
    if(jm!==j){const tau=Math.max(2.5,Math.min(16,drainMs(rh,rheoEv(rh,P.ev[j]||0),4,.3)/1000*1.2)),t=Math.min(hgA[j],vd0/tau*dt);hgA[j]-=t;hgA[jm]+=t;act+=.02}
    else if(hgA[j]<vd0*.12&&(P.coat[j]||0)<=0){hgA[j]=Math.max(0,hgA[j]-vd0*.5*dt);act+=.01}}}
  {const sp=P.sp,f=Math.min(.5,dt*1.5);let mv=0;for(let j=0;j<P.n;j++){if(!(sp[j]>0)&&!(sp[j-1]>0)&&!(sp[j+1]>0))continue;if((P.ev[j]||0)>.9)continue;const t=((sp[j-1]||0)+(sp[j+1]||0))*.5,dv=(t-sp[j])*f*.5;if(Math.abs(dv)>.002){sp[j]=Math.max(0,sp[j]+dv);mv+=Math.abs(dv)}}if(mv>.01)act+=mv}/* the wet coat on the front face levels out sideways: liquid doesn't hold a row of points */
  P.t+=dt;if(act>1e-3||P.t>.25){P.dirty=true;dirty=true;P.t=0}if(act<=1e-3&&performance.now()-P.last>1500)P.live=0}
 /* stone cill */
 if(CP.mm&&isGlassPhoto()&&CP.live){const L=LDG(),q=L.q,dx=q.w/CP.n/MM,D=L.top/MM,rh=rhFor(CP.ty||pen.ink),hc=shelfHcap(rh);
  if(!CP.spl||CP.spl.length!==CP.n)CP.spl=new Float32Array(CP.n);CP.spl.fill(0);let act=shelfStep(CP.mm,CP.ev,()=>rh,CP.n,dx,dt,D,CP.spl);
  for(let j=0;j<CP.n;j++){if(CP.in[j]>0)CP.in[j]=Math.max(0,CP.in[j]-dt*.5);if(CP.spl[j]>0){CP.hg[j]+=CP.spl[j];CP.sp[j]=Math.min(1,CP.sp[j]+CP.spl[j]*.04)}
   const rf=CP.mm[j]/(dx*hc)/D;CP.v[j]=rf>.02?1.6*Math.min(1.3,rf):0;if(CP.v[j]>.04&&!CP.c[j])CP.c[j]=CP.c[j-1]||CP.c[j+1]||null;
   if(CP.hg[j]>0){const vd=tateV(rh,1.4);if(CP.hg[j]>=vd){CP.hg[j]-=vd;const rr=Math.cbrt(3*vd/(4*Math.PI))*MM,sx=q.x+(j+.5)/CP.n*q.w,b=falls.length;dropFall(sx,L.y+L.top+4+CP.sp[j]*4+rr,rr,(CP.c[j]&&CP.c[j][0]==='#')?CP.c[j]:'#808080');if(falls.length>b)falls[falls.length-1].hang=0;act+=1}}}
  CP.tk=(CP.tk||0)+dt;if(act>1e-3&&CP.tk>.08){CP.tk=0;cillDirty=true;dirty=true}if(act<=1e-3&&performance.now()-(CP.last||0)>1500)CP.live=0}}
function shelfLive(){return !!((LPL.v&&LPL.live)||(CP.mm&&CP.live)||(LIP&&LIP.v&&performance.now()-(LIP.last||0)<15000&&LIP.v.some(v=>v>.5)))}
/* a run reaching the stone cill: its paint lands at the back edge, over its own width, and joins the puddle */
function cillArrive(CP,d,xw,col,re,L){CP.t=performance.now();CP.last=CP.t;CP.live=1;CP.ty=d.ty||CP.ty;CP.lin=1;if(!CP.v){CP.v=new Float32Array(CP.n);CP.c=new Array(CP.n).fill(null);CP.sp=new Float32Array(CP.n);CP.in=new Float32Array(CP.n)}
 if(!CP.mm||CP.mm.length!==CP.n){CP.mm=new Float32Array(CP.n);CP.ev=new Float32Array(CP.n);CP.hg=new Float32Array(CP.n)}
 const q={x:L.px,w:L.pw},ix=Math.round((xw-q.x)/q.w*CP.n);if(ix<0||ix>=CP.n)return true;const c0=col[0]==='#'?col:'#808080',dx=q.w/CP.n/MM,V=Math.max(.3,Math.max(0,d.vol)*VK);
 CP.in[ix]=Math.max(CP.in[ix],Math.min(2.5,re||d.r||1));const sg=Math.max(.6,(re||d.r||1)/MM/dx);let wS=0;const ws=[];for(let k=-Math.ceil(sg*2);k<=Math.ceil(sg*2);k++){const w=Math.exp(-k*k/(2*sg*sg));ws.push([k,w]);wS+=w}
 for(const [k,w] of ws){const j=ix+k;if(j<0||j>=CP.n)continue;const add=V*w/wS;if(CP.mm[j]>0)CP.ev[j]*=CP.mm[j]/(CP.mm[j]+add);CP.mm[j]+=add;if(w>.25)CP.c[j]=CP.c[j]?mixHex(CP.c[j],c0,Math.min(.6,add/(CP.mm[j]+.01))):c0}
 cillDirty=true;dirty=true;markInk(xw,L.y+2,(re||1)*2,d.id,col);return true}
/* Front-on view of a shallow shelf: the footprint travels along the
   rail and forward onto its top, not upwards into the wall. Convert the
   solver's volume to projected depth. Only real overflow stains the face. */
function ledgeFilm231(vol,hc,cellMM,faceHeight,grain=.5){
 const reach=Math.max(0,vol)/(Math.max(.05,hc)*cellMM),fill=clamp(reach/LEDGE_D);
 return Math.min(faceHeight*.23,3.25)*Math.pow(fill,.73)*(.89+.16*clamp(grain));
}
function ledgeFace231(P,k){
 const s=P.sp[k]||0,b=((P.sp[k-1]||0)+(P.sp[k+1]||0))*.5;
 const d=clamp((s*.83+b*.17)/Math.max(1,P.h),0,1);
 const depth=Math.min(P.h-.3,2.15+P.h*.68*Math.pow(d,.72));
 const s0=P.sp[k-1]||0,s1=P.sp[k+1]||0;
 const drift=clamp((s1-s0)*.16,-C*.24,C*.24);
 return {x:(k+.5)*C+drift,y:P.y+depth,depth,width:Math.min(C*.58,.50+1.15*Math.sqrt(d))};
}
function lplHash231(k,seed){
 const r=Math.sin(k*12.9898+seed*78.233)*43758.5453;return r-Math.floor(r)
}
function drawLplC(){
 const P=LPL;if(!lplC)lplC=document.createElement('canvas');
 const top=Math.max(0,Math.floor(P.y-1)),cw=Math.round(W*dpr),ch=Math.round(Math.max(1,Math.min(H-top,P.h+16))*dpr);
 let fresh=false;if(lplC.width!==cw||lplC.height!==ch||P.top!==top){lplC.width=cw;lplC.height=ch;P.top=top;fresh=true}
 if(!P.dirty&&!fresh)return;P.dirty=false;const x=lplC.getContext('2d');
 x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cw,ch);x.setTransform(dpr,0,0,dpr,0,-top*dpr);
 const y=P.y,dx=C/MM,end=k=>{const vv=P.v[k]||0;if(vv<.03)return 0;const rh=P.rh[k]||rhFor(pen.ink);return ledgeFilm231(vv,shelfHcap(rh),dx,P.h,lplHash231(k,P.seed||0))};
 let j=0;while(j<P.n){
  if(P.v[j]<.04){j++;continue}let e=j+1;while(e<P.n&&P.v[e]>=.04)e++;
  let best=j;for(let k=j+1;k<e;k++)if(P.v[k]>P.v[best])best=k;
  const colour=P.c[best]||'#808080',dry=clamp(P.ev[best]||0),a=j*C,b=e*C;
  if(b<=0||a>=W){j=e;continue}
  // Low contact line at the back. The irregular foreground edge is
  // projected down onto the existing face, flat even when the pool widens.
  const edge=k=>y+.20+Math.min(3.35,(end(k-1)+3*end(k)+end(k+1))*.2);
  const p=new Path2D();p.moveTo(a-.24,y+.15);p.lineTo(b+.24,y+.15);
  let px=b+.24,py=y+.15;
  for(let k=e-1;k>=j;k--){const xm=(k+.5)*C,ym=edge(k);p.quadraticCurveTo(px,py,(px+xm)*.5,(py+ym)*.5);px=xm;py=ym}
  p.quadraticCurveTo(px,py,a-.24,y+.15);p.closePath();
  const g=x.createLinearGradient(0,y+.10,0,y+3.8);
  g.addColorStop(0,rgbaOf(colour,.91));g.addColorStop(.46,rgbaOf(colour,.94));g.addColorStop(1,rgbaOf(colour,.38));
  x.fillStyle=g;x.fill(p);
  if(dry<.93){
   x.save();x.clip(p);x.globalAlpha=.17*(1-dry);x.strokeStyle='#f6f4ee';x.lineWidth=.55;
   x.beginPath();let active=false;
   for(let k=j;k<e;k++){const xm=(k+.5)*C,ym=y+Math.max(.3,(edge(k)-y)*.57);if(end(k)<.80||lplHash231(k+29,P.seed||0)<.26){active=false;continue}if(active)x.lineTo(xm,ym);else{x.moveTo(xm-C*.25,ym);x.lineTo(xm,ym)}active=true}
   x.stroke();x.restore();
  }
  j=e
 }
 // A busy sheet first leaves a faint flat coat. Only concentrated
 // outlets get an individual trail, not one trail per simulation cell.
 for(let a=0;a<P.n;){
  if(P.sp[a]<.18){a++;continue}let e=a+1,best=a;
  while(e<P.n&&P.sp[e]>=.18){if(P.sp[e]>P.sp[best])best=e;e++}
  const col=P.c[best]||'#808080',gr=x.createLinearGradient(0,y+.3,0,y+5.1);
  gr.addColorStop(0,rgbaOf(col,.63));gr.addColorStop(.6,rgbaOf(col,.34));gr.addColorStop(1,rgbaOf(col,0));
  x.fillStyle=gr;x.beginPath();x.moveTo(a*C,y+.26);x.lineTo(e*C,y+.26);
  for(let k=e-1;k>=a;k--){const s=(P.sp[k]*2+(P.sp[k-1]||0)+(P.sp[k+1]||0))*.25;
   x.lineTo((k+.5)*C,y+.45+Math.min(4.7,Math.sqrt(s)*1.55))}
  x.lineTo(a*C,y+.26);x.closePath();x.fill();a=e
 }
 const strength=k=>k>=0&&k<P.n?(P.hg[k]||0)*1.65+(P.sp[k]||0)*.72+(P.thr?.[k]||0)*.72+lplHash231(k+86,P.seed||0)*.49:0;
 for(let k=0;k<P.n;k++){
  const sp=P.sp[k]||0,head=P.hg[k]||0;if(sp<.25&&head<.16)continue;
  const z=strength(k);
  if(head<.25&&[-3,-2,-1,1,2,3].some(n=>strength(k+n)>z))continue;
  const q=ledgeFace231(P,k),col=P.c[k]||'#808080',dry=clamp(P.ev[k]||0);
  const w=q.width,d=q.y-y;
  const g=x.createLinearGradient(0,y+.25,0,q.y+.15);
  g.addColorStop(0,rgbaOf(col,.69));g.addColorStop(.80,rgbaOf(col,.59));g.addColorStop(1,rgbaOf(col,.32));
  x.fillStyle=g;x.beginPath();x.moveTo(q.x-w,y+.26);
  x.quadraticCurveTo(q.x-w*.71,y+d*.47,q.x-w*.47,q.y-.14);
  x.quadraticCurveTo(q.x,q.y+.4,q.x+w*.51,q.y-.14);
  x.quadraticCurveTo(q.x+w*.77,y+d*.42,q.x+w*.91,y+.26);x.closePath();x.fill();
  if(head<.16||dry>.9)continue;
  const rh=P.rh[k]||rhFor(pen.ink),f=clamp(head/Math.max(1e-6,tateV(rh,1.2)));
  const rb=Math.min(1.38,Math.cbrt(3*head/(4*Math.PI))*MM*.48),low=rb*(.5+1.8*f);
  if(rb<.35)continue;
  x.fillStyle=col;x.beginPath();x.moveTo(q.x-w*.42,q.y-.36);
  x.bezierCurveTo(q.x-rb*.37,q.y+.2,q.x-rb,q.y+low*.68,q.x,q.y+low);
  x.bezierCurveTo(q.x+rb,q.y+low*.71,q.x+rb*.38,q.y+.22,q.x+w*.42,q.y-.36);x.closePath();x.fill();
 }
}
/* ---------- SQUEEZE METER: green = the film it lays stays put, amber = some fingers drip, red = full drip ----------
   For the pen, brew and surface in use: what film a steady stroke at tag speed lays down at each squeeze level; whether the excess
   over the pinned film, gathered over one finger's width (λ), makes a bead heavy enough to slide; and how far that bead would get
   (its volume over the trail it leaves, ~1 mm wide: L = V/(w·h_LLD)). "Some drips" is the first squeeze where a bead can slide at all,
   "full drip" is where a run would make it 10 cm. */
let _dmK=null,_dm=null;const DM_K=8;/* film units laid per unit of nib output, measured from steady strokes */
function dripMeter(){try{if(!pen||!pen.squeeze||!cur)return null;const s=cur,key=[pen.id,pen.fill,pen.ink,pen.w,s.id,s.wet?1:0,silverFinishActive()?1:0,Math.round((pen.life??1)*10)].join('|');if(_dmK===key)return _dm;_dmK=key;
 const rh0=rhFor(pen.ink),fl=fluidOf(pen.ink),pin=FPIN*(.68+.32*fl.gamma),cap=satCap(),s0=pen.sat,p0=pressNow,k0=stroke,m0=pen.mix,d0=pen.tipDry;let s1=null,s2=null,p1=null,p2=null;const _pg=v=>{const floor=localFilmEligible(s,pen.ink)?v124Floor(v):0;if(p1==null||v<p1)return floor;const q2=p2==null?cap:p2,f=v<q2?.12+.43*clamp((v-p1)/Math.max(.02,q2-p1)):.55+.45*Math.pow(clamp((v-q2)/Math.max(.05,cap-q2)),.8);return Math.max(f*f,floor)};/* REACHLAB-FIX 4 */
 try{stroke=null;pressNow=.45;pen.mix=1;pen.tipDry=0;/* as it is once shaken and flowing */for(const _pass of [0,1]){if(_pass){p1=s1;p2=s2;s1=s2=null;if(p1==null)break}for(let sat=.3;sat<=cap+1e-6;sat+=.02){pen.sat=sat;const amt=(flowDeposit(0,0,.8,1,s,1e-6,1,stampK())||0)*(_pass?_pg(sat):1),h=DM_K*amt,e=h-pin;if(e<=0)continue;
  const hMm=h*HK,lam=fingerGap(rh0,hMm);let V=Math.min(40,e*HK*pen.w*lam),rh=rh0;if(s.wet){const hW=.08;V+=(hW-.02)*pen.w*lam*.25;rh=dilute(rh0,hW/(hMm+hW))}
  const st=freshK(rheoEv(rh,0),sat,1);/* the meter uses the same fresh-squeeze thinning as the wall */if(V<.1*VK)continue;const geo=beadGeo(rh,V,.3,s),u=slideSpeed(rh,st,V,geo,1,s);if(u<=0)continue;if(s1==null)s1=sat;
  const L=V/(1.0*Math.max(.003,trailFilm(rh,st,u,geo)));/* a run's trail is about a millimetre wide */if(L>=100){s2=sat;break}}}}finally{pen.sat=s0;pressNow=p0;stroke=k0;pen.mix=m0;pen.tipDry=d0}
 if(p1==null){p1=s1;p2=s2}_dm={s1,s2,cap,p1,p2};return _dm}catch(_){return null}}
function paintSq(dm){const el=document.querySelector('#flowI');if(!el)return;const tr=el.parentElement;if(!dm){tr.style.background='';el.style.background='';return}
 const ez=x=>fineSq()?Math.pow(clamp(x),1/1.6):x,p1=dm.s1==null?100:ez(dm.s1/dm.cap)*100,p2=dm.s2==null?100:ez(dm.s2/dm.cap)*100,G='#3fbf6f',A='#f2b233',Rr='#e5483b',
  grad=a=>`linear-gradient(90deg,${G}${a} 0%,${G}${a} ${Math.max(0,p1-5).toFixed(1)}%,${A}${a} ${p1.toFixed(1)}%,${A}${a} ${Math.max(p1,p2-5).toFixed(1)}%,${Rr}${a} ${p2.toFixed(1)}%,${Rr}${a} 100%)`;
 tr.style.background=grad('59');const w=Math.max(.02,ez((pen.sat??0)/dm.cap));el.style.background=grad('');el.style.backgroundSize=(100/w).toFixed(1)+'% 100%';el.style.backgroundRepeat='no-repeat'}
setInterval(()=>{try{if(pen&&pen.squeeze&&tool==='draw')showFlow()}catch(_){}},900);
/* liquids for runs that aren't the pen's own ink */
function dilute(rh,f){const W=RHB.water;f=clamp(f);return Object.assign({},rh,{ms:Math.exp(Math.log(rh.ms)*(1-f)+Math.log(W.ms)*f),b0:rh.b0*(1-f),phi0:rh.phi0*(1-f),tyX:rh.tyX*(1-f),gam:rh.gam*(1-f)+W.gam*f,rho:rh.rho*(1-f)+W.rho*f,tev:rh.tev*(1-f)+W.tev*f,solv:Math.min(.98,rh.solv+(1-rh.solv)*f)})}
let _solvRh=null;const solventRh=()=>_solvRh||(_solvRh=Object.assign(rheoFor('alcohol',null,{base:'alcohol',pot:5,bind:3,thin:95,pigs:[],add:[]}),{tev:2}));/* cleaning solvent flashes off about twice as fast as alcohol ink *//* cleaning solvent carrying a little dissolved ink */

/* NIB OUTFLOW: ink is pushed through the felt or valve like flow through a porous plug (Darcy): Q = K·ΔP/μ. Squeezing harder or
   flooding the valve raises ΔP; thick ink comes out slowly. Held still, it pools under the tip and the bead drips the moment its
   weight beats the pinning at its edge. K is set so a fully squeezed alcohol ink gives ~20 mm³/s. */
function nibFlow(rh,st){const drive=pen.squeeze?clamp((pen.sat??0)-.9)*(.5+pressNow):pen.valve?clamp((pen.flow??1)-.9)*1.2:clamp(flowNow(null)-.6)*.5;return Math.min(40,.08*drive/Math.max(1e-4,st.mu))}/* mm³/s */

/* paint on a SLOPING underside (an arrow point, the slant of a letter) doesn't drip where it lands: the share of gravity along the
   slope pushes the bead downhill, and once that beats the pinning at its edge it slides along the underside to the stroke's lowest
   point and drips from there. A flat underside, or a slope too gentle to overcome pinning, drips in place. */
function edgeSlide(i,gx,gy,ddx,ddy,ldx,ldy,ty,s,gEff,pin,q){
 let best=0,bk=0;
 for(const sd of [-1,1])for(let k=1;k<=4;k++){const ax=gx+ldx*sd*k,ay=gy+ldy*sd*k;if(ax<0||ay<0||ax>=GW||ay>=GH_)break;const a=ay*GW+ax;if(!inkG[a])break;
  const bx=ax+ddx,by=ay+ddy;if(bx<0||by<0||bx>=GW||by>=GH_)break;if(inkG[by*GW+bx]){if(!best||k<bk){best=sd;bk=k}break}}
 if(!best)return false;
 const sinA=1/Math.hypot(1,bk),rh=rhFor(ty),st=freshThin(rheoAt(rh,-Math.log(Math.max(.02,fw[i]))*rh.tev,s.wet),i),V=Math.max(0,fh[i]-pin)*HK*(C/MM)*(C/MM)*3,geo=beadGeo(rh,V,.3,s);
 if(slideSpeed(rh,st,V,geo,gEff*sinA,Object.assign({},s,{wet:true}))<=0)return false;/* liquid on liquid: no dry edge pinning it, only the wet-surface drag */
 const tx=gx+ldx*best*bk+ddx,ty2=gy+ldy*best*bk+ddy,t=ty2*GW+tx,qq=Math.min(fh[i]-pin,Math.max(q,(fh[i]-pin)*.5)),wasE=fh[t]<=0;
 if(qq<=0)return false;if(wasE)frt[t]=0;v124Carry(i,t,qq,fh[t]);fh[i]-=qq;fh[t]+=qq;fw[t]=Math.max(fw[t],fw[i]*.98);ft[t]=ft[i];fid[t]=wasE?fid[i]:(fid[t]||fid[i]);fcol[t]=wasE?fcol[i]:(fcol[t]||fcol[i]);fRad[t]=wasE?fRad[i]:(fRad[t]||fRad[i]);fk[t]=wasE?fk[i]:(fk[t]||fk[i]);flowOn=true;return true}

/* edge cell i of the flow model: gather the strip's excess and see if the bead can let go */
/* narrowest strip a bead can gather from, as a share of the film's fingering wavelength (measured against photos of real tags) */
const SPC_MIN=.35;
/* FRESHLY SQUEEZED PAINT IS THIN (shear thinning / thixotropy): paint-marker paint is made to thin out when sheared, so what
   has just been forced through the nib flows for a few seconds before it rebuilds its body. The harder the bottle was squeezed
   the more broken down it is. Reference tags (OSCAR, ODNO, LUBER, BTM) show enamel and thick paint dripping freely when flooded.
   Dyes have almost no yield to lose, so this mainly changes paint. */
function freshK(st,sq,fr){const k=clamp((sq-.85)/.45)*fr*fr;if(k<=.02)return st;const t=1-.8*k;return {mu:st.mu*t*t,ty:st.ty*t,L:st.L}}
function freshThin(st,i){return freshK(st,fsq?fsq[i]||0:0,fw[i]||0)}
function localFilmEligible(s,ty){const k=INK[ty];return !!(FLOWDRIPS&&s&&!s.wet&&k&&!k.solid&&!k.etch&&ty!=='fluid'&&ty!=='chrome'&&!k.chrome)}
/* Ink that feeds a run let go at (gx,gy): the film above what the wall can hold, in a strip a finger wide, up through the letter from the
   edge for as long as there is ink. A crossing counts for more, because two wet lines drain into one place. */
const SUP575=[40,900];/* measured on tags drawn with the 5 mm squeezer: a lean edge to a flooded crossing */
function runSupply575(gx,gy,ldx,ldy,pin,ease=1){
 const G=gDir(),gm=Math.hypot(G.x,G.y)||1,ux=-G.x/gm,uy=-G.y/gm,n=Math.ceil(11*MM/C);let f=0,lay=1;
 for(let k=-3;k<=3;k++){let miss=0;for(let u=0;u<n;u++){const x=Math.round(gx+ldx*k+ux*u),y=Math.round(gy+ldy*k+uy*u);if(x<0||y<0||x>=GW||y>=GH_)break;const j=y*GW+x;
  if(fh[j]<.02||!fid[j]){if(++miss>1)break;continue}
  if(fh[j]>pin)f+=(fh[j]-pin)*Math.max(.3,fw[j]);if(lyG[j]>lay)lay=lyG[j]}}
 f*=HK*(C/MM)*(C/MM)*(1+.35*Math.min(3,lay-1));
 return clamp(Math.log(Math.max(.01,f/ease)/SUP575[0])/Math.log(SUP575[1]/SUP575[0]))
}
function flowRelease(i,gx,gy,ldx,ldy,ty,s,gEff,pin){
 const rh=rhFor(ty),st=freshThin(rheoAt(rh,-Math.log(Math.max(.02,fw[i]))*rh.tev,s.wet),i),hMm=fh[i]*HK,lam=fingerGap(rh,hMm)*Math.exp(.6*Math.sqrt(-2*Math.log(Math.random()+1e-9))*Math.cos(6.2832*Math.random())),/* the film is never perfectly even, so runs bunch and leave gaps rather than hang like a comb (reference tags) */hMax=Math.max(0,Math.round(lam*MM/C/2)),sqP=fsq?fsq[i]:0,sqT=sqP>1.2?Math.pow(clamp((sqP-1.2)/.3),1.3):0,sqG=s.wet?1/(1+4*sqT):1/(1+1.8*sqT),sqF=1+3*sqT,/* a pencil squeezed past 120% hangs its runs closer: by 150% the narrowest strip is a fifth as wide */hMin=Math.min(hMax,Math.max(0,Math.round(lam*SPC_MIN*sqG*MM/C/2))),cA=(C/MM)*(C/MM);
 /* V124: a saturated strip first tries its own wet mass instead of sharing the whole wavelength. */
<<<<<<< Updated upstream
 if(localFilmEligible(s,ty)&&v124Dense(sqP)>denseAt622()){
  const stage=v124Stage(gx,gy,lyS[i]||0,padBig651()?padSplit622(runSupply575(gx,gy,ldx,ldy,pin,PADFEED622)):rollRun623()?rollSplit623(runSupply575(gx,gy,ldx,ldy,pin,2.6),gx):runSupply575(gx,gy,ldx,ldy,pin)),maxHalf=3,minHalf=stage.kind==='short'?1:2;
  for(let half=minHalf;half<=maxHalf;half++){let total=0;const cells=[];
=======
 if(localFilmEligible(s,ty)&&v124Dense(sqP)>.35){
  const stage=v124Stage(gx,gy,lyS[i]||0),maxHalf=1;
  for(let half=0;half<=maxHalf;half++){let total=0;const cells=[];
>>>>>>> Stashed changes
   for(let k=-half;k<=half;k++){const x=gx+ldx*k,y=gy+ldy*k;if(x<0||y<0||x>=GW||y>=GH_)continue;const j=y*GW+x,e=fh[j]-pin;if(e>0&&fw[j]>.08&&fid[j]===fid[i]&&(!lyS[i]||!lyS[j]||lyS[j]===lyS[i])){total+=e*HK*cA;cells.push(j)}}
   const V=v124Volume(total,stage,v=>slideSpeed(rh,st,v,beadGeo(rh,v,.3,s),gEff,s)>0);
   if(V>0){_fr={V,cells,lam:(2*half+1)*C/MM,rh,f:0,take:V/total,stage};return true}
  }return false;
 }
 /* ADAPTIVE SPACING: the bead gathers from the narrowest strip of edge that makes it heavy enough to slide. Flooded or
    runny ink gets there from a narrow strip (a dense comb of runs); thick or lean paint has to gather from further
    along the edge (sparse runs); if even the widest strip can't, nothing drips yet and the film keeps draining in */
 for(let half=hMin;half<=hMax;half++){
  let V=0;const cells=[];
  for(let k=-half;k<=half;k++){const x=gx+ldx*k,y=gy+ldy*k;if(x<0||y<0||x>=GW||y>=GH_)continue;const j=y*GW+x,e=fh[j]-pin;if(e>0&&fid[j]===fid[i]){V+=e*HK*cA*(localFilmEligible(s,ty)?1:sqF);cells.push(j)}}
  const local=localFilmEligible(s,ty);if(local&&half<hMax&&V<(.42-.12*sqT)*VK)continue;const take=V>40?40/V:1;V=Math.min(40,V);/* a bigger bead splits as it goes */if(V<(s.wet?.1:.22)*VK)continue;/* V51: dry surface needs a larger local reservoir before release */const lamU=(2*half+1)*C/MM;let rhR=rh,stR=st,f=0;if(s.wet){const hW=.08*wetF(gx*C+C/2,gy*C+C/2);/* a wet (not streaming) wall holds a thin water film, ~0.05–0.1 mm */if(hW>.02){V+=(hW-.02)*(C/MM)*lamU;f=hW/(hMm+hW);rhR=dilute(rh,f);stR=rheoEv(rhR,0)}}/* a wet wall's water film joins the bead and thins the ink */
  V=Math.min(40,V);const geo=beadGeo(rhR,V,.3,s);if(slideSpeed(rhR,stR,V,geo,gEff,s)<=0)continue;
  _fr={V,cells,lam:lamU,rh:rhR,f,take};return true}
 return false}

/* how strongly runs on a wet wall follow the wetter tracks of the water film (0 = off) */
const WET_WANDER=1;
// Share the hoarding's drip slots across letters. Keep moving heads alive.
function admit147(now,budget){
 const groups=new Map();
 let free=budget;
 for(const d of drips){
  if(d.dead)continue;
  if(!d._run&&d.t0&&now<d.t0)continue;
  const id=d.sid||0;
  let g=groups.get(id);
  if(!g){g={count:0,queue:[],pos:0};groups.set(id,g)}
  if(d._run){free--;g.count++}
  else if(!(down&&stroke&&stroke.sid===d.sid&&!d.v126Proof))g.queue.push(d)
 }
 // Admit gradually so one large letter cannot fill every slot on lift.
 for(let i=0;i<Math.min(free,down?1:3);i++){
  let pick=null;
  for(const g of groups.values())if(g.pos<g.queue.length&&(!pick||g.count<pick.count))pick=g;
  if(!pick)break;
  const d=pick.queue[pick.pos++];d._run=1;pick.count++;
 }
}
// Budget dense floods, not a few visible heads on the wall. The old
// frame and per-head skips stacked on the hoarding and made flow look jerky.
function liveRunCadence228(now){
 if(down||playOn||playTail||fastDry)return false;
 const limit=QA.work>Math.max(14,QA.period*.84)?5:11;
 let n=falls.length;if(n>limit||drips.length>32)return false;
 for(const d of drips){
  if(d.dead||!d._run||(d.t0&&d.t0>now))continue;
  if(++n>limit)return false
 }
 return n>0;
}
function runDrips(frame147){const dt=frame147;exRead=0;runFalls(dt);runLedFeed();runLip(dt);try{runShelves(dt)}catch(e){if(!window.__shErr){window.__shErr=1;console.warn('shelves',e)}LPL.live=0;CP.live=0}if(!drips.length)return;mergeRuns(dt);
/* REACHLAB CONCURRENCY BUDGET: on drippy dye at full squeeze a letter can hang hundreds of runs; letting them all travel at once
   is what dropped the frame rate. The same runs still all happen and the finished tag is identical - but only DRIP_BUDGET move at a
   time, and each waiting run starts the moment an earlier one finishes, so they cascade in instead of flooding out together. */
<<<<<<< Updated upstream
 const dense=drips.some(d=>d.v124Stage&&!d.dead),DRIP_BUDGET=fastDry&&!down?1e4/* quick dry: nothing waits its turn */:v125Budget(padRun621()?padBudget709():LOWGPU?(dense?14:10):(dense?22:16),QA.lvl,down);let _dripActive=0;const _hs11Lip=lipYs(),_v105SG=seamSegs(),_v105LS=lipSegs(),_v105Now=performance.now();const night147=cur&&cur.id==='night'&&!fastDry;
 const smooth228=night147&&liveRunCadence228(_v105Now);
 if(night147)admit147(_v105Now,down?DRIP_BUDGET:Math.ceil(DRIP_BUDGET*(QA.lvl>=2?1.15:1.55)));
 else{for(const _d of drips)if(_d._run&&!_d.dead)_dripActive++;/* V105: activate eligible queued runs oldest first, without advancing waiting heads. */for(const _d of drips){if(_dripActive>=DRIP_BUDGET)break;if(!_d.dead&&!_d._run&&!(_d.t0&&_v105Now<_d.t0)){_d._run=1;_dripActive++}}
}
  for(let i=drips.length-1;i>=0;i--){const d=drips[i];if(d.dead){try{runShift(d)}catch(_){}/* a run that stalled out still gets its finish (chrome streaks, light-dye lift) */if(!d.settled&&!d.soft&&!d.et&&!d.wash)bakeLiveBead(d);if(!d.settled&&d.pts&&d.pts.length>5&&!d.soft&&!d.et&&!d.wash){d.settled=1;try{dripSettle(d,surfAt(d.x,d.y),d.x,d.y,0,1)}catch(_){}}drips.splice(i,1);continue}if((d.t0&&_v105Now<d.t0)||!d._run)continue;
  if(d.fleck217){advanceFleck217(d,frame147);continue}
  if(d.fit180){releaseFitting180(d,frame147);continue}
  if(d.van626){try{advanceVan626(d,frame147)}catch(_){d.dead=1}continue}
  if(d.rail182){advanceCarriageRail182(d,frame147);continue}
  if(d.em&&hardware173.length&&coverHit(d.x,d.y)&&catchFitting180(d,d.lx??d.x,d.ly??d.y,true))continue;
  let dt=frame147;
  if(night147&&!smooth228&&d.em&&d.lvis&&v120DripEligible(d)){
   // Distribute updates by head speed and retain all elapsed simulation time.
   const interval=clamp(1.45/Math.max(1,d.spd||0),.022,down?.041:.039);
   const elapsed=frame147+(d.carry147||0);
   if(elapsed<interval&&d.ticked147){d.carry147=elapsed;continue}
   dt=elapsed;d.ticked147=true;d.carry147=0
  }else if(d.carry147){dt+=d.carry147;d.carry147=0}
=======
 const dense=drips.some(d=>d.v124Stage&&!d.dead),DRIP_BUDGET=v125Budget(LOWGPU?(dense?14:10):(dense?22:16),QA.lvl,down);let _dripActive=0;const _hs11Lip=lipYs(),_v105SG=seamSegs(),_v105LS=lipSegs(),_v105Now=performance.now();for(const _d of drips)if(_d._run&&!_d.dead)_dripActive++;/* V105: activate eligible queued runs oldest first, without advancing waiting heads. */for(const _d of drips){if(_dripActive>=DRIP_BUDGET)break;if(!_d.dead&&!_d._run&&!(_d.t0&&_v105Now<_d.t0)){_d._run=1;_dripActive++}}
 for(let i=drips.length-1;i>=0;i--){const d=drips[i];if(d.dead){try{runShift(d)}catch(_){}/* a run that stalled out still gets its finish (chrome streaks, light-dye lift) */if(!d.settled&&!d.soft&&!d.et&&!d.wash)bakeLiveBead(d);if(!d.settled&&d.pts&&d.pts.length>5&&!d.soft&&!d.et&&!d.wash){d.settled=1;try{dripSettle(d,surfAt(d.x,d.y),d.x,d.y,0,1)}catch(_){}}drips.splice(i,1);continue}if((d.t0&&_v105Now<d.t0)||!d._run)continue;
>>>>>>> Stashed changes
  if(!d.v126Checked&&!d.soft&&!d.wash&&!d.et&&!d.led&&!d.wet&&d.sy===undefined){
   if(down&&stroke&&stroke.sid===d.sid&&!d.v126Proof)continue;
   const pos=v126Attach(d,gDir());if(!pos){d.dead=1;continue}
   d.x=d.ox=pos[0];d.y=d.y0s=pos[1];d.v126Checked=1;d.snap=1;
   d.v126X=d.x;d.v126Y=d.y;
   if(d.v126Proof){d.sx=d.ex=d.lx=d.x;d.sy=d.ey=d.ly=d.y;d.em=1;d.out=2;d.fq=.04}
<<<<<<< Updated upstream
  }{const LY=_hs11Lip;if(LY&&vanWall604())shutterSlat175(d,LY,dt,1);else if(LY){if(d.lipY!=null)for(const ly of LY)if(d.lipY<ly&&d.y>=ly){d.x+=(Math.random()<.5?-1:1)*(1.5+Math.random()*3)}d.lipY=d.y}}{const SG=_v105SG;if(SG)for(const g of SG)if(d.y>=g.y0&&d.y<=g.y1){const dx=g.x-d.x,reach=2.5+(d.r||1);if(Math.abs(dx)<reach)d.x+=dx*.35/* drawn into the door gap */}}{/* GEOMETRY: runs keep to the face they're on (down a stile, not across into a recessed panel), build up and hang where they meet a part standing out below them (a frame, the window frame), and step off an edge onto a part set back */const g=geoAt(d.x,d.y);if(g){if(d.gpx!=null&&Math.abs(d.x-d.gpx)>.01){const h=geoAt(d.gpx,d.y);if(h&&Math.abs(h.d-g.d)>.25&&Math.abs(d.y-(d.gpy??d.y))<Math.abs(d.x-d.gpx)*3){d.x=d.gpx}}const g2=geoAt(d.x,d.y)||g;if(d.gD!=null&&Math.abs(g2.d-d.gD)>.25){if(g2.d>d.gD){if(!d.soft&&!d.et&&!d.wash){d.stl=performance.now()+55+Math.random()*55;d.rS=d.r;d.stk=.8;d.r=Math.min(d.r*1.15,(d.r||1)+2);if(Math.random()<.22){d.dead=true}}}else{d.x+=(Math.random()<.5?-1:1)*(1.5+Math.random()*2.5)}}d.gD=g2.d;d.gpx=d.x;d.gpy=d.y}}{const LS=_v105LS;if(LS){if(d.lsY!=null)for(const L of LS)if(d.lsY<L.y&&d.y>=L.y&&d.x>=L.x0&&d.x<=L.x1){/* over the edge of a frame or panel: the run steps sideways, hangs on the lip while it fills, then drops on */d.x+=(Math.random()<.5?-1:1)*(3+Math.random()*4)*L.k;d.y=L.y+.5;if(!d.stl&&!d.soft&&!d.et&&!d.wash){d.stl=performance.now()+(55+Math.random()*60)*L.k;d.rS=d.r;d.stk=.55}}d.lsY=d.y}}if(coverOn&&bands[0]&&(bands[0].s.runOver||(d.onF&&bands[0].s.runOverZone)||(bands[0].s.runOverZone&&coverHit(d.x,d.y)&&runOverHere(d)))){const _in=coverHit(d.x,d.y);if(_in!==!!d.onF){/* the run kinks where it meets the raised frame: it jogs sideways as it drops over the edge (and again where it leaves the frame) */d.onF=_in;d.x+=(Math.random()<.5?-1:1)*(1.5+Math.random()*3.5);}if(_in)d.over=1}else if(coverOn&&coverHit(d.x,d.y)&&!seamHere(d.x,d.y)){try{vanPool625(d);vanOver626(d);tunnelFoot652(d)}catch(_){}d.dead=1;continue}/* a run reaching the seats stops at their edge */if(!d.ink)d.ink=INK[d.ty]||INK[pen.ink]||INK.alcohol;if(d._run&&!d.dcol&&DYEINK[d.ty]&&!d.soft&&!d.et&&!d.wash&&typeof d.col==='string'&&d.col[0]==='#'){/* SETTLED ON A LETTER: a run that reaches another letter spreads into its film and the dye pools there - a dark patch where it lands, and it stays deeper while it runs over the letter */const lv=lmAt(d.x|0,d.y|0),onO=!!lv&&lv!==d.sid;if(onO&&!d._onL&&(d.trv0===undefined||Math.abs(d.y-(d.y0s||d.y))>4)){try{const P=dpr,r=Math.max(2.5,R()*(.55+.5*Math.random())*(.7+.6*Math.min(1.5,d.v0||.5))),cx=d.x,cy=d.y+r*.35,rgb=hex(mixHex(d.col,'#000000',.5)),cs=(a)=>`rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a})`,S=Math.ceil(r*2*1.6*P)+4,ox=Math.floor((cx-r*1.6)*P),oy=Math.floor((cy-r*1.6*1.5)*P),c=document.createElement('canvas');c.width=S;c.height=Math.ceil(S*1.5);const x=c.getContext('2d');x.translate(cx*P-ox,cy*P-oy);x.scale(1,1.5);const g=x.createRadialGradient(0,0,0,0,0,r*P);g.addColorStop(0,cs(1));g.addColorStop(.55,cs(.85));g.addColorStop(1,cs(0));x.fillStyle=g;x.beginPath();x.arc(0,0,r*P,0,6.283);x.fill();x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='destination-in';x.drawImage(idm.c,ox,oy,c.width,c.height,0,0,c.width,c.height)/* only inside the ink */;const bx=baked.x;bx.save();bx.setTransform(1,0,0,1,0,0);bx.globalAlpha=.7;bx.drawImage(c,ox,oy);bx.restore();dirty=true}catch(_){}}d._onL=onO}if(!WET[d.wk])d.wk=WET[d.ty]?d.ty:WET[pen.ink]?pen.ink:Object.keys(WET)[0]/* a run always knows its ink: one without it crashed the frame, and four crashes wiped every run (the 'frozen' quick dry) */;/* V105: activation is handled before surface interaction. */if(d.srcCell>=0&&fh&&!d.localFilm&&d.vol<d.v0*1.65){/* 3x3 coupled meniscus basin: drip pulls live fluid volume from the wet bead above its neck */
=======
  }{const LY=_hs11Lip;if(LY){if(d.lipY!=null)for(const ly of LY)if(d.lipY<ly&&d.y>=ly){d.x+=(Math.random()<.5?-1:1)*(1.5+Math.random()*3)}d.lipY=d.y}}{const SG=_v105SG;if(SG)for(const g of SG)if(d.y>=g.y0&&d.y<=g.y1){const dx=g.x-d.x,reach=2.5+(d.r||1);if(Math.abs(dx)<reach)d.x+=dx*.35/* drawn into the door gap */}}{/* GEOMETRY: runs keep to the face they're on (down a stile, not across into a recessed panel), build up and hang where they meet a part standing out below them (a frame, the window frame), and step off an edge onto a part set back */const g=geoAt(d.x,d.y);if(g){if(d.gpx!=null&&Math.abs(d.x-d.gpx)>.01){const h=geoAt(d.gpx,d.y);if(h&&Math.abs(h.d-g.d)>.25&&Math.abs(d.y-(d.gpy??d.y))<Math.abs(d.x-d.gpx)*3){d.x=d.gpx}}const g2=geoAt(d.x,d.y)||g;if(d.gD!=null&&Math.abs(g2.d-d.gD)>.25){if(g2.d>d.gD){if(!d.soft&&!d.et&&!d.wash){d.stl=performance.now()+400+Math.random()*700;d.rS=d.r;d.stk=.8;d.r=Math.min(d.r*1.15,(d.r||1)+2);if(Math.random()<.22){d.dead=true}}}else{d.x+=(Math.random()<.5?-1:1)*(1.5+Math.random()*2.5)}}d.gD=g2.d;d.gpx=d.x;d.gpy=d.y}}{const LS=_v105LS;if(LS){if(d.lsY!=null)for(const L of LS)if(d.lsY<L.y&&d.y>=L.y&&d.x>=L.x0&&d.x<=L.x1){/* over the edge of a frame or panel: the run steps sideways, hangs on the lip while it fills, then drops on */d.x+=(Math.random()<.5?-1:1)*(3+Math.random()*4)*L.k;d.y=L.y+.5;if(!d.stl&&!d.soft&&!d.et&&!d.wash){d.stl=performance.now()+(180+Math.random()*420)*L.k;d.rS=d.r;d.stk=.55}}d.lsY=d.y}}if(coverOn&&bands[0]&&(bands[0].s.runOver||(d.onF&&bands[0].s.runOverZone)||(bands[0].s.runOverZone&&coverHit(d.x,d.y)&&runOverHere(d)))){const _in=coverHit(d.x,d.y);if(_in!==!!d.onF){/* the run kinks where it meets the raised frame: it jogs sideways as it drops over the edge (and again where it leaves the frame) */d.onF=_in;d.x+=(Math.random()<.5?-1:1)*(1.5+Math.random()*3.5);}if(_in)d.over=1}else if(coverOn&&coverHit(d.x,d.y)&&!seamHere(d.x,d.y)){d.dead=1;continue}/* a run reaching the seats stops at their edge */if(!d.ink)d.ink=INK[d.ty]||INK[pen.ink]||INK.alcohol;if(d._run&&!d.dcol&&DYEINK[d.ty]&&!d.soft&&!d.et&&!d.wash&&typeof d.col==='string'&&d.col[0]==='#'){/* SETTLED ON A LETTER: a run that reaches another letter spreads into its film and the dye pools there - a dark patch where it lands, and it stays deeper while it runs over the letter */const lv=lmAt(d.x|0,d.y|0),onO=!!lv&&lv!==d.sid;if(onO&&!d._onL&&(d.trv0===undefined||Math.abs(d.y-(d.y0s||d.y))>4)){try{const P=dpr,r=Math.max(2.5,R()*(.55+.5*Math.random())*(.7+.6*Math.min(1.5,d.v0||.5))),cx=d.x,cy=d.y+r*.35,rgb=hex(mixHex(d.col,'#000000',.5)),cs=(a)=>`rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a})`,S=Math.ceil(r*2*1.6*P)+4,ox=Math.floor((cx-r*1.6)*P),oy=Math.floor((cy-r*1.6*1.5)*P),c=document.createElement('canvas');c.width=S;c.height=Math.ceil(S*1.5);const x=c.getContext('2d');x.translate(cx*P-ox,cy*P-oy);x.scale(1,1.5);const g=x.createRadialGradient(0,0,0,0,0,r*P);g.addColorStop(0,cs(1));g.addColorStop(.55,cs(.85));g.addColorStop(1,cs(0));x.fillStyle=g;x.beginPath();x.arc(0,0,r*P,0,6.283);x.fill();x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='destination-in';x.drawImage(idm.c,ox,oy,c.width,c.height,0,0,c.width,c.height)/* only inside the ink */;const bx=baked.x;bx.save();bx.setTransform(1,0,0,1,0,0);bx.globalAlpha=.7;bx.drawImage(c,ox,oy);bx.restore();dirty=true}catch(_){}}d._onL=onO}if(!WET[d.wk])d.wk=WET[d.ty]?d.ty:WET[pen.ink]?pen.ink:Object.keys(WET)[0]/* a run always knows its ink: one without it crashed the frame, and four crashes wiped every run (the 'frozen' quick dry) */;/* V105: activation is handled before surface interaction. */if(d.srcCell>=0&&fh&&!d.localFilm&&d.vol<d.v0*1.65){/* 3x3 coupled meniscus basin: drip pulls live fluid volume from the wet bead above its neck */
>>>>>>> Stashed changes
 let pulled=0;const sc0=d.srcCell,sx0=sc0%GW,sy0=(sc0/GW)|0; for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++){  const nx=sx0+ox,ny=sy0+oy;if(nx<0||nx>=GW||ny<0||ny>=GH_)continue;  const ni=ny*GW+nx,hN=fh[ni];if(hN>.07&&(!window.HSPhysicsV7||fw[ni]>.18)){const wN=(ox===0&&oy===0)?.24:.08,available=d.wet||d.soft||d.wash||d.et||d.led||d.ink.chrome?hN:Math.max(0,hN-FPIN),pN=Math.min(available*wN,dt*.36*wN*3.5);fh[ni]-=pN;pulled+=pN} } if(pulled>0){d.vol+=pulled*HK*(C/MM)*(C/MM)/VK;d.r=Math.min(d.thick?2.6:2.0,d.r+pulled*.08)}}
  /* A RUN ALWAYS HANGS OFF PAINT — the finished letters, or the one being written right now — from the paint's lower edge.
     Any tag drip (including wet-wall wash runs and etch runs; only buff/solvent runs have soft:1) that lands on bare wall is
     pulled straight back into the paint edge above it — or dropped if there's no paint there. No drips starting in mid-air. */
  if(d.sy===undefined&&!d.soft&&!d.led&&(!window.HSPhysicsV10||(!d.em&&!d.lvis))){if(!d.snap){d.snap=1;const onP=(px,py)=>lmOwn(px|0,py|0,d.sid)||smAt(px|0,py|0);
   if(!onP(d.x,d.y)){const G0=gDir(),gm=Math.hypot(G0.x,G0.y)||1,ux=G0.x/gm,uy=G0.y/gm,lim=Math.max(24,(d.w||R())*1.3);let f=-1;
    for(let k=1;k<=lim;k++)if(onP(d.x-ux*k,d.y-uy*k)){f=k;break}
    if(f<0){d.dead=1;continue}
    d.x-=ux*f;d.y-=uy*f}}}
  const s=surfAt(d.x,d.y),_smP=TS*.5/dpr,_g=s.id==='tile'?groutAt(d.x,d.y,s):null,_gAcross=_g?(Math.abs(d.gy??1)>=Math.abs(d.gx??0)?_g.dy:_g.dx):1e9,
   tileJH=!!_g&&Math.abs(_gAcross)<_g.hw+1.2,/* run is crossing a horizontal grout line right now */
   gr=(s.id==='stairs'&&(((d.y%_smP)<3.2)||((d.x%_smP)<2.2)))||(s.id==='tile'&&tileJH),G=gDir(),still=G.m<.18;
  /* Smooth, fluid motion (not a sped-up timelapse): gentle ease-in as surface tension gives way at the edge, steady natural
     flow, and smooth deceleration as the bead runs out of paint — with vol decay scaled to match so total run length stays true */
  const fl=fluidOf(d.ty),vr=clamp(d.vol/(d.v0||1)),easeIn=d.em?(.26+.74*sm(clamp((d.tr||0)/10))):.85,easeOut=.20+.80*Math.pow(vr,.48),
   wf=d.wet?wetF(d.x,d.y):1,gEff=gEffOf(G.m);
  /* Navier-Stokes creeping-bead balance: terminal speed v ~ (rho*g*r^2)/(3*mu_app), with shear-thinning & drying viscosity */
  const dryMu=1/(0.28+0.72*Math.pow(clamp(d.visc||1,.15,1),1.4)),shearThin=1/(1+(d.spd||0)*(fl.ty>.1?.0065:.0015)),muApp=fl.mu*dryMu*shearThin*(d.thick?1.35:1),
   headDrive=(18+d.vol*28)*(fl.rho/Math.max(.35,muApp))*(.65+.35*clamp(d.r/1.5,.5,2.1)),
   _phy=!!(d.rh&&!d.et&&!d.led),_rh=d.rh,_st=_phy?rheoEv(_rh,d.ev||0):null,_V=Math.max(0,d.vol)*VK*(_st?_st.L:1)/* the run shrinks as its solvent evaporates */,_geo=_phy?beadGeo(_rh,_V,Math.max(.12,d.r/MM),s):null,_u=_phy?runPin(d,slideSpeed(_rh,_st,_V,_geo,gEff,s)):0,vTerm=_phy?_u*MM*(gr?.18:1):clamp(headDrive,6,115)*.58*/* runs creep: about half a centimetre a second at this scale for a juiced dye, slower for paint */(1-s.absorb*.58)*(1-s.rough*.48)*(d.wet?(.62+wf*.2):1)/* a wet wall carries the run along, but it still creeps: slower than before so it reads as a heavy drip, not a trickle */*(gr?.18:1)*gEff*easeIn*easeOut,y0=d.y,x0=d.x;
  if(!Number.isFinite(d.spd)||(!d.gx&&!d.gy)){d.gx=G.x;d.gy=G.y;d.spd=vTerm*.35}if(ledgeLive()&&!d.led&&!d.et&&d.y<ledgeY(d.x))d.preL=1;const nowT=performance.now();
  if(_phy){if(_u<.05||_V<.2/* evaporated: no liquid left to run */){d.z0=(d.z0||0)+dt/(window.__fdSub||1);if(d.em&&d.z0>(v120DripEligible(d)?.45:.8)){d.vEnd=_V;d.vol=0;d.srcCell=-1/* stop topping it up from the bead above, or it never finishes */;if(d.z0>2.5)d.dead=1/* a run that has stalled for good is finished: it never hangs as a frozen bead, and quick dry can end */}else if(!d.em&&d.age>Math.min(30,_rh.tev*2)){d.dead=1}}else d.z0=0}if(_phy){/* evaporation removes about the same depth per second, so a thin trail sets fast and a fat bead stays liquid longer: drying time scales with thickness (0.5 mm reference) */d.ev=(d.ev||0)+(1-(d.ev||0))*dt/(window.__fdSub||1)/* quick dry: a run sets no faster than it travels, so it finishes its journey *//(_rh.tev*(d.wet?3:1)*clamp(_geo.h/.5,.25,4))}const pz=d.pz&&nowT<d.pz;if(d.pz&&!pz){d.pz=0;d.bd=0}if(d.visc<1)d.visc=Math.max(.22,d.visc-dt*.028);
  /* PINCH-OFF LURCH: once a heavy head has swollen enough it breaks away from the run and surges ahead on a thin thread *//* SKINNING: the run's surface dries as it goes — fast for alcohol dyes, slow for paint, faster on a thirsty wall, slower
     on a wet one and for a fat run. It slows as it skins and stops where it is, leaving the paint still in its head as a fat bulb */
  d.age=(d.age||0)+dt;const _skO=!!(d.props&&d.props.skinOver),dryT=(TAUS[d.ty]||1.5)*(d.tauM||1)*2.2*1.65*(_skO?.68:1)*(d.wet?3:1)*(1-s.absorb*.5)*(1+Math.min(1.5,(d.v0||.5)*.6)),skin=d.soft||d.et||d.led||d.wash||d.rh?0:clamp((d.age-dryT)/(dryT*(_skO?1.05:1.5)));
  if(skin>=1&&d.em&&!d.sk){d.sk=1;d.skv=clamp(d.vol/(d.v0||1));d.vol=0}
  const chBoost=1+.85*(d.inCh||0)/* a run on a track that is already wet has no contact-angle lag to overcome: it travels much faster than on a dry wall */,pinBurst=(d.pin&&d.pin<1)?(1.85+.75*Math.sin(d.pin*Math.PI)):1;/* STOP-START: a run that's losing ink catches on the wall, stalls while its head swells, then lets go and lurches on - leaving a bulge where it waited. Gritty walls and paints with body catch more; a run fed from above lets go sooner */
  const _tk=DYEINK[d.ty]?0:clamp((fl.mu-1.1)/.8)*.6+clamp((fl.ty-.15)/.3)*.4+(d.thick?.2:0);/* how much body the ink has: thick paint stutters all the way down, thin dye mostly near the end */
  const _jIdx=tileJH?(Math.abs(d.gy??1)>=Math.abs(d.gx??0)?'r'+_g.jr:'c'+_g.jc):null,_atNewJoint=tileJH&&d.jIdx!==_jIdx;
  if(d.em&&!d.soft&&!d.et&&!d.wash&&!d.led&&!d.sk&&!still&&!pz&&!d.stl&&(d.inCh||0)<.5&&vr<(.8+.18*_tk)&&vr>.06&&(d.tr||0)>d.r*6+8&&nowT>(d.stlN||0)&&_atNewJoint){d.stl=nowT+260+vnz((d.tr||0)/3,(d.ph*97)|0)*(500+700*Math.min(1.6,fl.mu));d.rS=d.r;d.stk=_atNewJoint?Math.max(_tk,.55):_tk;if(_atNewJoint){d.jIdx=_jIdx;
   /* the groove has to fill before the run can climb out of it: hang on longer, and leave some of the ink in the joint, soaking sideways */
   d.stl+=GROUT_DEPTH*(260+320*Math.min(1.6,fl.mu));const wv=Math.min(d.vol*.22,.6);if(wv>.02){d.vol-=wv;const hz=Math.abs(d.gy??1)>=Math.abs(d.gx??0);
    d.wq={x:hz?d.x:_g.xj,y:hz?_g.yj:d.y,hz,L:clamp(wv*VK/(GROUT_DEPTH*(2*_g.hw/MM))*MM*.5/Math.sqrt(Math.max(.4,fl.mu)),2,34),w:_g.hw*1.8}}}}
  let stalled=false;if(d.stl){if(nowT<d.stl){stalled=true;d.r=Math.min(d.rS*(1.32+.22*(d.stk||0))+.25,d.r+dt*(.5+.3*fl.gamma+.8*(d.stk||0)))}else{d.stl=0;/* lets go with a surge, and leaves the swollen bead where it waited */d.spd=Math.max(d.spd||0,vTerm*.36);d.rBk=d.rS;d.stlN=nowT+900+vnz((d.tr||0)/4,(d.ph*53)|0)*1400}}
  if(d.rBk){d.r=Math.max(d.rBk,d.r-dt*1.6);if(d.r<=d.rBk)d.rBk=0}
<<<<<<< Updated upstream
  const steady145=v120DripEligible(d)&&!d.wet;
  const target145=steady145?(.55+.45*sm(clamp(Math.abs(G.x))))*(.48+.52*sm(clamp(vr/.28))):1;
  const vGoal=(still||stalled?0:(pz?vTerm*.22:vTerm))*v120Contact(d,s)*(steady145?1+.23*(pinBurst-1):pinBurst)*(1-skin*skin*.92)*chBoost*target145;
  const resp=steady145?(vGoal<d.spd?8:5.5):2.2+3.6/Math.max(.35,muApp);
  d.spd+=(vGoal-(d.spd||0))*(1-Math.exp(-dt*resp));const sp2=d.spd*dampRunSlip210(d);/* inertia-weighted gravity steering: heavy paints curve in wider arcs on tilt, thin inks turn sharply */const steer=Math.min(1,dt*(1.9+2.6/Math.max(.4,fl.mu)));d.gx+=(G.x-d.gx)*steer;d.gy+=(G.y-d.gy)*steer;const gm2=Math.hypot(d.gx,d.gy)||1;if(gm2>.01){d.gx/=gm2;d.gy/=gm2}const _v6prevY=d.y;d.x+=d.gx*sp2*dt;d.y+=d.gy*sp2*dt;
=======
  const vGoal=(still||stalled?0:(pz?vTerm*.22:vTerm))*v120Contact(d,s)*pinBurst*(1-skin*skin*.92)*chBoost;const resp=2.2+3.6/Math.max(.35,muApp);d.spd+=(vGoal-(d.spd||0))*Math.min(1,dt*resp);const sp2=d.spd;/* inertia-weighted gravity steering: heavy paints curve in wider arcs on tilt, thin inks turn sharply */const steer=Math.min(1,dt*(1.9+2.6/Math.max(.4,fl.mu)));d.gx+=(G.x-d.gx)*steer;d.gy+=(G.y-d.gy)*steer;const gm2=Math.hypot(d.gx,d.gy)||1;if(gm2>.01){d.gx/=gm2;d.gy/=gm2}const _v6prevY=d.y;d.x+=d.gx*sp2*dt;d.y+=d.gy*sp2*dt;
>>>>>>> Stashed changes
  if(window.HSPhysicsV6&&SEAMS&&d.em&&!d.soft&&!d.et&&!d.wash&&!d.led&&!(bands&&bands[0]&&bands[0].s&&bands[0].s.noGrid)&&d.y>_v6prevY&&d.gy>.35){
   const _hh=baked.c.height/dpr,_edge=window.HSPhysicsV8?(ledgeLive()?Math.max(0,Math.min(_hh,Math.round((ledgeSpan()?.y0??_hh)*dpr)/dpr)):_hh):(ledgeLive()?ledgeY(d.x):_hh);
   for(const _f of [.36,.70]){const _sy=Math.round(baked.c.height*_f)/dpr,_bit=_f===.36?1:2;if(_sy>=_edge-2/dpr||(d._v6seam&_bit)||_v6prevY>=_sy||d.y<_sy)continue;
    d._v6seam=(d._v6seam||0)|_bit;/* V90: preserve the travelled segment across the seam, no backward snap. */d.spd*=.72;const _take=Math.min(.075,Math.max(0,d.vol)*.045);d.vol-=_take;
    if(_take>.003)d.wq={x:d.x,y:_sy,hz:true,L:clamp(_take*32,.8,3.2),w:.55};
    if(!d.stl){d.stl=nowT+clamp(65/Math.max(.45,d.vol),18,95);d.rS=d.r;d.stk=.04;}break;
   }
  }
  if(window.HSPhysicsV8&&SEAMS&&d.em&&!d.soft&&!d.et&&!d.wash&&!d.led&&!(bands[0]&&bands[0].s.noGrid)&&d.gy>.35){
   const seamX=Math.round(baked.c.width*.56)/dpr,span=ledgeLive()?ledgeSpan():null,seamEnd=span&&Number.isFinite(span.y0)?span.y0:H;
   const dx=seamX-d.x,reach=Math.min(2.8,.65+d.r);if(d.y<seamEnd&&Math.abs(dx)<reach){d.x+=clamp(dx*Math.min(.20,dt*3)*(1-Math.abs(dx)/reach),-.18,.18);}
  }
  /* WANDER: a real run never goes laser-straight — it drifts a little side to side, more on rough walls and when it's slow,
     and grit kicks it sideways in short jinks (it hesitates for a moment as it goes round) */
  if(d.em&&!d.soft&&!d.onStep&&!d.led&&s.h&&s.id!=='night'){
   const _hg=surfGrad(s,d.x,d.y),_nxH=-d.gy,_nyH=d.gx,_latH=-(_hg.gx*_nxH+_hg.gy*_nyH)*sp2*dt*(s.id==='stairs'?1.35:PHM&&PHM.key.startsWith(s.id+'|')?shutterRun651(s)?.25:.7/* a real seam or rib holds a run; toned down from 1.5 (too wiggly) */:(.35+s.rough*1.8));
   d.x+=_nxH*clamp(_latH,-1.1,1.1);d.y+=_nyH*clamp(_latH,-1.1,1.1);
  }
  if(d.em&&!d.soft&&!d.onStep&&!d.led&&s.id!=='stairs'){const stp=sp2*dt,tv=(d.tr||0),A=((d.rh?.01:.07)+s.rough*.6+s.absorb*.2)*(d.wet?.55:1)*(1+18/(sp2+12))*(d.thick?.8:1),
    lat=(vnz(tv/26,(d.ph*997)|0)-.5)*2*A*stp*.55;let kick=0;if(d.kq>0){const q=Math.min(d.kq,stp*.6);kick=q*d.kqd;d.kq-=q}else if(Math.random()<stp*((d.rh?0:.006)+s.rough*.03)){/* grit only kicks a run sideways on a wall that has grit */d.kq=.6+Math.random()*(1.2+s.rough*2);d.kqd=Math.random()<.5?-1:1;d.spd*=.55}
    const nx=-d.gy,ny=d.gx;let wDr=0;
    /* no dry edge pins a run on a wet wall: it's drawn sideways toward the wetter tracks of the water film (the gradient of the wetness field) */
    if(d.wet&&typeof wetF==='function'&&WET_WANDER>0){const h=6,gw=(wetF(d.x+nx*h,d.y+ny*h)-wetF(d.x-nx*h,d.y-ny*h))/(2*h);wDr=clamp(gw*WET_WANDER*stp*9,-.5,.5)}
    d.x+=nx*(lat+kick+wDr);d.y+=ny*(lat+kick+wDr)}
  /* BRANCHING: a fat run meeting a bump or rib on a rough wall can split around it - part of the bead goes one way, part the other. Never on glass or smooth plastic */
  if(d.em&&!d.soft&&!d.et&&!d.wash&&!d.led&&!d.onStep&&!stalled&&!d.brn&&d.r>1.35&&d.vol>.45&&vr>.3&&drips.length<220&&(s.rough>.08||s.id==='stairs')){const hg=s.h?surfGrad(s,d.x,d.y):{gx:0,gy:0},bump=Math.hypot(hg.gx,hg.gy),pB=sp2*dt*.0035*(s.rough*2.2+(s.id==='stairs'?.6:0))*(1+bump*6)*clamp((d.r-1.2)/1.4)*(fl.mu>1.4?.6:1);
   if((bump>.09||s.id==='stairs')&&Math.random()<pB){d.brn=1;const side=Math.random()<.5?-1:1,nx=-d.gy,ny=d.gx,sh=.42+Math.random()*.16,kid=Object.assign({},d,{x:d.x+nx*side*d.r*.9,y:d.y+ny*side*d.r*.9,lx:d.x,ly:d.y,vol:d.vol*sh,v0:d.v0*sh,r:Math.max(.6,d.r*.78),rT:0,rS:0,rBk:0,stl:0,pts:[],uid:0,hz:null,brn:1,kq:1.4+Math.random()*2.2,kqd:side,spd:(d.spd||0)*.8,gx:d.gx+nx*side*.35,gy:d.gy+ny*side*.35,pg:d.pg?Object.assign({},d.pg):null,settled:0});
    d.vol*=1-sh;d.v0*=1-sh;d.r=Math.max(.6,d.r*.86);d.kq=1+Math.random()*1.6;d.kqd=-side;drips.push(kid)}}
  /* PICK-UP: a run crossing paint that's still wet takes some of that colour with it, so it streaks two-tone below */
  if(d.em&&!d.et&&(!d.soft||d.pickUp)&&typeof d.col==='string'&&d.col[0]==='#'&&(d.pick=(d.pick||0)+dt)>.05){d.pick=0;const ci=inkCell(d.x,d.y+d.r),cc=colG[ci],wv=wetAt(d.x,d.y+d.r);if(cc&&typeof cc==='string'&&cc[0]==='#'&&cc!==d.col&&wv>.25&&!d.c0){d.c0=d.col}if(cc&&typeof cc==='string'&&cc[0]==='#'&&cc!==d.col&&wv>.25){d.col=mixHex(d.col,cc,Math.min(d.pickUp?.5:.35,(d.pickUp?.22:.12)*wv));if(d.pg){d.pg.lite=mixHex(d.pg.lite,cc,.1);d.pg.deep=mixHex(d.pg.deep,cc,.1)}}}
  if(d.em&&!d.soft&&!d.et&&!d.led&&!d.stp&&Math.abs(d.gy)>.6){
   if(!d.uid)d.uid=++rchId;
   const trackX=d.x-d.gy*(d.wf||0),trackY=d.y+d.gx*(d.wf||0),trackR=d.lvis?d.lre:0;
   const c=rchN&&trackR>.1?chanNear(trackX,trackY,trackR,d.uid):null;
   if(c!=null){
    const w=clamp(chW*1.25);d.inCh=w;d.kq=0;
    // Absorption and thickening only: no sideways steering on a clear wall.
    if(w>.25){const cap=Math.max(1.1,(d.w||R())*.55);if(d.r<cap)d.r=Math.min(cap,d.r+dt*.35*w);if(!window.HSPhysicsV8)d.vol+=dt*.05*w}
   }else d.inCh=0;
   if(trackR>.1)chanAdd(trackX,trackY,d.uid,(TAUS[d.ty]||1.5)*(d.tauM||1)*4200*(d.wet?2.5:1)*((typeof CARRY_WET!=='undefined'&&d.props&&CARRY_WET[d.props.base])||1),trackR)
  }
  
<<<<<<< Updated upstream
  if(tiled652(s.id))tileRun142(d,x0,y0,dt,nowT,fl.mu);else{v120Follow(d,s,x0,y0,dt,nowT);microFollow230(d,s,x0,y0);} if(still)d.vol-=dt*.042;if(d.maxT&&(d.tr||0)>d.maxT&&!d.led)d.vol-=dt*(1.4+d.vol*.8);/* this run has reached as far as its share of the water will carry it: it slows and stops with a bead */if(d.wet&&d.em&&!d.soft&&!d.et&&!d.wash&&!d.led&&!d.lipDone)wetSep(d,s,Math.hypot(d.x-x0,d.y-y0)/MM,_phy?trailFilm(_rh,_st,(d.spd||0)/MM,_geo):.02,_phy?_geo.h:1,dt);if(!stalled){if(_phy){if(d.em){const _ds=Math.hypot(d.x-x0,d.y-y0)/MM,_w=2*d.r/MM;d.vol-=(d.lk||1)*(1-.45*(d.inCh||0))*(_w*trailFilm(_rh,_st,(d.spd||0)/MM,_geo)*_ds+_w*_ds*s.absorb*.12)/VK}}else d.vol-=(d.lk||1)*dt*.58*.6*/* runs move ~0.58x as fast, so they spend ink per second slower too: same length, just slower */(1-.45*(d.inCh||0))*((.26+s.absorb*.9+s.rough*.5)*(d.wet?(1.20-wf*.70):1)+(gr?.68:0));}
  if(catchFitting180(d,x0,y0)||s.id==='tube'&&catchCarriageRail182(d,x0,y0))continue;
  if(d.em&&!d.led&&!d.soft&&!d.wash&&crossesCoverEdge(s,x0,y0,d.x,d.y)){d.x=x0;d.y=y0;d.dead=1;continue}
=======
  v120Follow(d,s,x0,y0,dt,nowT);if(still)d.vol-=dt*.042;if(d.maxT&&(d.tr||0)>d.maxT&&!d.led)d.vol-=dt*(1.4+d.vol*.8);/* this run has reached as far as its share of the water will carry it: it slows and stops with a bead */if(d.wet&&d.em&&!d.soft&&!d.et&&!d.wash&&!d.led&&!d.lipDone)wetSep(d,s,Math.hypot(d.x-x0,d.y-y0)/MM,_phy?trailFilm(_rh,_st,(d.spd||0)/MM,_geo):.02,_phy?_geo.h:1,dt);if(!stalled){if(_phy){if(d.em){const _ds=Math.hypot(d.x-x0,d.y-y0)/MM,_w=2*d.r/MM;d.vol-=(d.lk||1)*(1-.45*(d.inCh||0))*(_w*trailFilm(_rh,_st,(d.spd||0)/MM,_geo)*_ds+_w*_ds*s.absorb*.12)/VK}}else d.vol-=(d.lk||1)*dt*.58*.6*/* runs move ~0.58x as fast, so they spend ink per second slower too: same length, just slower */(1-.45*(d.inCh||0))*((.26+s.absorb*.9+s.rough*.5)*(d.wet?(1.20-wf*.70):1)+(gr?.68:0));}
>>>>>>> Stashed changes
  if(d.rT&&d.r<d.rT)d.r=Math.min(d.rT,d.r+dt*.6);if(d.wet)d.r=Math.max(.8,d.r*(1-dt*.02));if(d.et)d.r=Math.max(.45,d.r*(1-dt*.6));
  if(d.sy===undefined){d.sy=y0;d.sx=x0;d.fq=.025+Math.random()*.035}
  /* EMERGING: use ONLY actual painted pixels (lmAt / smAt — never the coarse 8px fh grid, which hid drips 8-16px below the tag!).
     When the drip crosses out of the paint edge, it anchors right at (x0, y0) with zero initial wobble so the neck always touches. */
  {const lm=d.v126Checked&&!d.em?v126Own(d.x,d.y,d.sid,false):(lmOwn(d.x|0,d.y|0,d.sid)||smAt(d.x|0,d.y|0));if(lm)d.uc=(d.uc||0)+1;else d.uc=0;
   if(!lm&&!d.em){d.em=1;d.jn=1;const far=Math.hypot(x0-d.sx,y0-d.sy)>Math.max(16,(d.w||R())*1.6);const root=d.v126Checked&&!v126Own(x0,y0,d.sid,false)&&Math.hypot(x0-d.v126X,y0-d.v126Y)<Math.max(6,d.r*3+3);
    d.ex=root?d.v126X:far?d.sx:x0;d.ey=root?d.v126Y:far?d.sy:y0;d.lx=root?d.v126X:x0;d.ly=root?d.v126Y:y0}}
  const trav=d.em?Math.hypot(d.x-d.ex,d.y-d.ey):0,travP=d.em?Math.max(0,trav-Math.hypot(d.x-x0,d.y-y0)):0;d.tr=trav;
  const cleanRun=!d.wet&&!s.wet&&!d.soft&&!d.wash&&!d.et&&!d.led&&!d.ink.chrome;const caNeck=1/(1+clamp((d.spd||0)*.0055/Math.max(.5,fl.gamma),0,.38)),headSwell=1+(d.em&&!d.soft?(1-vr)*(cleanRun?.10:.36)*(fl.gamma/Math.max(.6,fl.rho))*(d.thick?1.15:.75):0),wl=d.soft||d.ex==null?0:clamp(wetAt(d.ex,d.ey)*1.5)/* a run leaving a still-wet letter is pulled out of it: the liquid is continuous, so it flares at the join */,shp=t=>(d.soft?1:1+(cleanRun?.07:.35)*Math.min(.9+.9*wl,(3.2+1.6*wl)/Math.max(1,d.r))*Math.exp(-t/((DYEINK[d.ty]?.5:1.15)*Math.min(d.r*(2.4+2*wl)+7,22))))/* paint runs leave the letter wide and narrow over a few widths (reels) *//* only a small fillet where the run leaves the letter: a drip starts as a thin sag, it doesn't leave as a blob */*(fl.mu<.75?.5+.5*vr:fl.mu>1.4?.86+.14*vr:.76+.24*vr)*(1-.26*(1-Math.exp(-t/Math.max(140,H*.4))))*caNeck*headSwell*(window.HSPhysicsV8&&d.em&&!d.soft&&!d.et&&!d.wash&&!d.led?(.55+.45*Math.sqrt(clamp(d.vol/Math.max(.03,d.v0||1)))):1)*(1+.07*Math.sin(t*.09+d.ph)+.09*Math.sin(t*.023+d.ph*1.7)),/* V48: distance-based, continuous trail modulation; no extra liquid or change to run timing. Dry ordinary ink only. */organic=t=>{if(d.wet||s.wet||d.soft||d.wash||d.et||d.led||d.ink.chrome||!d.em)return 1;const u=t/Math.max(1,MM),ramp=sm(clamp(t/(d.r*4+8))),a=d.thick?.035:.065,grain=.62*Math.sin(u*.61+d.ph+1.5*Math.sin(u*.16+d.ph))+.38*Math.sin(u*1.37+d.ph*2.1);return (1+a*ramp*grain)*(1-(d.thick?.25:.40)*sm(clamp((1-vr)/.85))*ramp)*(1-(d.thick?.23:.36)*ramp)},rootFillet=t=>cleanRun&&d.em?1+(DYEINK[d.ty]?.025:.045)*wl*Math.pow(1-sm(clamp(t/Math.max(3,Math.min(8,d.r*2+2)))),2):1,shaped=cleanRun&&cleanRun531(d),wobble=t=>1+.035*Math.sin(t*.09+d.ph)+.05*Math.sin(t*.023+d.ph*1.7),swell=shaped?clamp((d.stl||d.rBk)&&d.rS?d.r/d.rS:1,1,1.4):1,re=shaped?runHalf531(d,trav)*wobble(trav)*swell:d.r*shp(trav)*organic(trav)*rootFillet(trav),reP=shaped?runHalf531(d,travP)*wobble(travP)*swell:d.r*shp(travP)*organic(travP)*rootFillet(travP);
  if(d.em&&!d.pin&&!d.soft&&!d.et&&!d.led&&(d.v0>=.55||d.thick)&&vr<.6&&trav>14+d.r*6){d.pin=Math.random()<.6?.001:2;if(d.pin<1){d.pinY=trav;if(!window.HSPhysicsV8)d.vol=Math.max(d.vol,d.v0*.32)}}
<<<<<<< Updated upstream
  if(d.pin&&d.pin<1){d.pin=Math.min(1,(trav-d.pinY)/(22+d.v0*20));if(d.pin>=1){d.pin=1.5;/* the thread thins right down but stays joined: a gap here read as the run missing a stretch */}}const thr=!d.pin||d.pin>=2?1:d.pin<1?1-.55*sm(clamp(d.pin/.3))+.4*sm(clamp((d.pin-.7)/.3)):.5,reD=re*thr*tileGroutNeck181(d,d.x,d.y)*(cleanRun&&d.em?width169(d,trav):1)*(v120DripEligible(d)?1-.23*v120Relief(s,d.x,d.y):1),rePD=(!d.wet&&!s.wet&&!d.soft&&!d.wash&&!d.et&&!d.led&&!d.ink.chrome&&d.em&&d.lvis&&d.lre>0)?d.lre:reP*thr;
=======
  if(d.pin&&d.pin<1){d.pin=Math.min(1,(trav-d.pinY)/(22+d.v0*20));if(d.pin>=1){d.pin=1.5;/* the thread thins right down but stays joined: a gap here read as the run missing a stretch */}}const thr=!d.pin||d.pin>=2?1:d.pin<1?1-.55*sm(clamp(d.pin/.3))+.4*sm(clamp((d.pin-.7)/.3)):.5,reD=re*thr*(v120DripEligible(d)?1-.23*v120Relief(s,d.x,d.y):1),rePD=(!d.wet&&!s.wet&&!d.soft&&!d.wash&&!d.et&&!d.led&&!d.ink.chrome&&d.em&&d.lvis&&d.lre>0)?d.lre:reP*thr;
>>>>>>> Stashed changes
  if(!d.soft&&!d.et&&!d.lipDone&&!d.led){const ly=lipY();if(ly!=null&&y0<ly&&d.y>=ly&&Math.abs(d.gy||gDir().y)>.5){/* reached the window frame: caught in the corner at the seal */const dc0=dcolNow(d,trav,true),col=typeof dc0==='string'&&dc0[0]==='#'?dc0:'#808080';if(!d.settled){d.settled=1;if(!d.et&&!d.wash&&!d.soft)bakeLiveBead(d);dripSettle(d,s,d.x,ly,0,1)}if(lipCatch(d,d.x,col)){d.vol=-1;drips.splice(i,1);continue}}}
  if(ledgeLive()&&(d.preL||(y0<ledgeY(x0)&&!d.led))&&!d.led&&d.y>=ledgeY(d.x)&&Math.abs(d.gy||gDir().y)>.5&&!LDG().sl){/* any run crossing the ledge line is caught, even one that started out of sight or arrived in a single big step */const dc0=dcolNow(d,trav,true),col=typeof dc0==='string'?dc0:'#808080';if(!d.settled){d.settled=1;if(!d.et&&!d.wash&&!d.soft)bakeLiveBead(d);dripSettle(d,s,d.x,ledgeY(d.x),0,1)}const stop=ledgeHit(d,d.x,col[0]==='#'?col:'#808080',d.r);d.preL=0;if(stop){/* the run's still-wet trail keeps draining into the pool after the head arrives */if(!LDG().sl&&!d.et&&(trav>30||d.v0>.6)&&ledFeed.length<40){const n=3+Math.round(Math.min(5,trav/60)),mu=clamp(fl.mu,.4,2.2);ledFeed.push({d:Object.assign({},d,{pts:null,vol:0}),x:d.x,col:col[0]==='#'?col:'#808080',r:d.r,n,dv:Math.min(1.4,d.v0*.45+trav/400)/n,next:performance.now()+260*mu,gap:(220+Math.random()*180)*mu})}d.vol=-1;drips.splice(i,1);continue}continue}
  /* tile: a run passing close to a joint that runs its way is drawn into the groove and follows it */if(_g&&!d.et&&!d.soft&&!d.led&&d.em){const along=Math.abs(d.gy??1)>=Math.abs(d.gx??0)?_g.dx:_g.dy;if(Math.abs(along)<_g.hw+d.r+2.5){const k=Math.min(1,dt*6);if(Math.abs(d.gy??1)>=Math.abs(d.gx??0))d.x-=along*k;else d.y-=along*k}}
  /* ribbed panels: a run is drawn into the nearest groove and follows it down */if(s.id==='stairs'&&!d.et&&!d.onStep&&Math.abs(d.gy)>.8){const P=TS/(40*dpr),g=(Math.round(d.x/P-.5)+.5)*P;d.x+=(g-d.x)*.18}
  /* subway stairs interaction: drips hit the concrete tread, pool at the wall seam, and if wet/heavy creep across the tread & cascade over the riser lip */
  if(s.id==='stairs'&&!d.et&&!d.soft&&Math.abs(d.gy)>.55){const st=stairsStepAt(d.x,d.y);if(st&&d.onStep!==st.idx+1){d.onStep=st.idx+1;const colS=typeof d.col==='string'&&d.col[0]==='#'?d.col:'#808080';if(stairHit(d,st,colS)){d.vol=-1;drips.splice(i,1);continue}continue}}
  /* ramp wobble smoothly from 0 at the exit edge so the neck stays dead-on the paint, and stitch continuously from d.lx,d.ly */
  const wScale=d.em?sm(clamp(trav/(d.r*3+5))):0,wobR=(d.rh?/* physical runs: a run on a smooth, even wall falls straight; it wanders with the wall's roughness (and on a wet wall), and only a fast, heavy run meanders on its own (rivulet meandering sets in at high flow) */((Math.sin((d.x+d.y)*d.fq+d.ph)*.7+Math.sin((d.x+d.y)*d.fq*2.3+d.ph*1.7)*.3)*(.5+d.r*.24)*(.5+s.rough*3.2+(d.wet?.6:0))+Math.sin(d.y*d.fq*.31+d.ph*.6)*(1.1+d.r*.45)*(.38+s.rough*1.6+clamp(((d.spd||0)/MM-30)/60)*.9)):((Math.sin((d.x+d.y)*d.fq+d.ph)*.7+Math.sin((d.x+d.y)*d.fq*2.3+d.ph*1.7)*.3)*(d.wet?.85:.5+d.r*.24)*(1+s.rough*2.2)+Math.sin(d.y*d.fq*.31+d.ph*.6)*(1.1+d.r*.45)))*wScale*(cleanRun?(.42+.35*clamp(s.rough||0)):1),
   /* smoothed along the distance the run has moved, so the path curves instead of stepping sideways */wob=(d.wf=(d.wf===undefined?wobR:d.wf+(wobR-d.wf)*(1-Math.exp(-(Math.hypot(d.x-x0,d.y-y0)+.4)/20)))),
   xw=d.x-d.gy*wob,yw=d.y+d.gx*wob,px0=d.lx!==undefined?d.lx:x0-d.gy*wob,py0=d.ly!==undefined?d.ly:y0+d.gx*wob,done=d.vol<=0||d.y>H+16||d.y<-16||d.x<-16||d.x>W+16;
  if(d.oy0===undefined){d.oy0=yw;d.out=0}if(!d.out&&!lmOwn(xw|0,yw|0,d.sid)&&!smAt(xw|0,yw|0)){d.out=1;d.outY=yw}if(d.out===1&&Math.abs(yw-d.outY)>d.r*2+5)d.out=2;/* it has left its own letter *//* V10: distinguish a new downstream contact from edge wobble or immediate return to the source. */const _v10gx=G.x,_v10gy=G.y,_v10gm=Math.hypot(_v10gx,_v10gy)||1,_v10ux=_v10gx/_v10gm,_v10uy=_v10gy/_v10gm,_v10step=(xw-px0)*_v10ux+(yw-py0)*_v10uy;let _v10merge=true;if(window.HSPhysicsV10&&d.em&&!d.soft&&!d.et&&!d.wash&&!d.led){const _q=Math.max(2,d.r*1.35),_clear=!lmAt(xw|0,yw|0)&&!smAt(xw|0,yw|0);if(_clear){d._v10gap=Math.max(0,(d._v10gap||0)+_v10step);if(d._v10gap>=Math.max(2.5,d.r*1.5))d._v10armed=true;}else if(!d._v10armed)d._v10gap=0;_v10merge=!!d._v10armed&&_v10step>.01&&!!lmAt((xw+_v10ux*_q)|0,(yw+_v10uy*_q)|0);}/* V21: one transfer per continuous contact; require a new clear gap before rearming. */if(window.HSPhysicsV21&&d._v21contact){if(!lmAt(xw|0,yw|0)&&!smAt(xw|0,yw|0)){d._v21clear=(d._v21clear||0)+Math.max(0,_v10step);if(d._v21clear>Math.max(3,d.r*2)){d._v21contact=false;d._v21clear=0}}else d._v21clear=0;}const hitWetSame=(!window.HSPhysicsV21||!d._v21contact)&&_v10merge&&d.em&&(d.out===2||(d.out===1&&!lmOwn(xw|0,yw|0,d.sid)&&Math.hypot(xw-px0,yw-py0)>.05))&&!d.soft&&!d.et&&!d.wash&&!!lmAt(xw|0,yw|0)&&solidLetter525(xw,yw,d)&&(wetAt(xw,yw)>.12||(fh&&(()=>{const _c=clamp(Math.floor(xw/C),0,GW-1)+clamp(Math.floor(yw/C),0,GH_-1)*GW;return fh[_c]>.05&&fw[_c]>.15})()))/* still liquid in the film model counts as wet, sheen or not */&&(()=>{const hc=colG[inkCell(xw,yw)]||colG[inkCell(xw,yw+(d.r||1)*2+3)];return true/* any still-wet paint swallows a run that reaches it, whatever its colour: it used to sit on top of a different-coloured line */})();if(hitWetSame){const _v21pass=!!(window.HSPhysicsV21&&fh&&!done&&d.vol>.03);/* wet paint never stops a run dead: slow or nearly spent, it soaks in, gives some up and comes out below */const _v21full=d.vol;if(_v21pass){d._v21contact=true;d._v21clear=0;const ci=clamp(Math.floor(xw/C),0,GW-1)+clamp(Math.floor(yw/C),0,GH_-1)*GW,wetness=clamp(Math.max(wetAt(xw,yw),fw[ci]||0)),film=clamp((fh[ci]||0)/Math.max(.1,FPIN*3));d.vol=_v21full*(.12+.14*wetness+.08*film);}/* wet run meets wet ink of the same tag: blend cleanly at the top edge & transfer volume into the lower bar's fluid grid */const jCol=dcolNow(d,trav,false),bx=baked.x;if(!_v21pass&&typeof jCol==='string'&&jCol[0]==='#'){bx.save();if(d.ink&&d.ink.comp==='multiply')bx.globalCompositeOperation='multiply';bx.globalAlpha=inkAlpha(d.ink,s);bx.fillStyle=jCol;let ey=yw,k=0;for(;k<12&&lmAt(xw|0,(ey-1)|0);k++)ey-=1;if(k<12){const hc2=colG[inkCell(xw,ey+d.r+2)];if(hc2&&hc2[0]==='#'&&!hex(hc2).every((v,q)=>Math.abs(v-hex(jCol)[q])<28)){/* meeting a different colour: the run melts into the line, its colour feathering into the line's instead of sitting on it as a blob */bx.globalCompositeOperation='source-over';const mc=typeof kmMix==='function'?kmMix([{c:hc2,ts:.55},{c:jCol,ts:.45}]):mixHex(hc2,jCol,.45),g=bx.createRadialGradient(xw,ey+d.r*.4,0,xw,ey+d.r*.4,d.r*2.6);g.addColorStop(0,mc);g.addColorStop(.55,rgbaOf(mc,.55));g.addColorStop(1,rgbaOf(mc,0));bx.globalAlpha=.85;bx.fillStyle=g;bx.beginPath();bx.ellipse(xw,ey+d.r*.4,d.r*2.6,d.r*2.2,0,0,TAU);bx.fill()}else{bx.beginPath();bx.ellipse(xw,ey+(window.HSPhysicsV4?d.r*.18:-d.r*.25),d.r*.95,d.r*.95,0,0,TAU);bx.fill()}}bx.restore()}if(fh){const gx=clamp(Math.floor(xw/C),0,GW-1),gy=clamp(Math.floor(yw/C),0,GH_-1),fi=gy*GW+gx;const v2Vol=d.rh?Math.min(14,Math.max(0,d.vol)*VK/(HK*(C/MM)*(C/MM))):Math.min(1.8,(_v21pass?0:.35)+d.vol*.95);if(window.HSPhysicsV2){let targets=[fi];for(const [ox,oy] of [[-1,0],[1,0],[0,-1],[0,1]]){const xx=gx+ox,yy=gy+oy;if(xx<0||xx>=GW||yy<0||yy>=GH_)continue;const j=yy*GW+xx;if(fw[j]>.35&&fh[j]>.05&&lmAt((xx*C+C/2)|0,(yy*C+C/2)|0))targets.push(j)}const share=v2Vol/targets.length;for(const j of targets){if(window.HSPhysicsV3){const old=fh[j],total=old+share,k=share/Math.max(.001,total);fw[j]=clamp(((fw[j]||0)*old+share)/Math.max(.001,total));ft[j]=((ft[j]||TAUS[d.ty]||1.5)*old+(TAUS[d.ty]||1.5)*share)/Math.max(.001,total);if(d.col)fcol[j]=fcol[j]&&fcol[j]!==d.col?mixHex(fcol[j],d.col,k):d.col;fid[j]=fid[j]||d.id;fRad[j]=Math.max(fRad[j]||0,d.w||R());}fh[j]+=share;}}else fh[fi]+=v2Vol;/* physical runs: all the paint it carried joins the stroke's film (volume kept) */fw[fi]=Math.max(fw[fi]||0,.95);ft[fi]=ft[fi]||(TAUS[d.ty]||1.5);fid[fi]=fid[fi]||d.id;fcol[fi]=fcol[fi]||d.col;fRad[fi]=fRad[fi]||d.w||R();fk[fi]=d.thick?1:0;flowOn=true}if(_v21pass){d.vol=_v21full-d.vol;d.z0=0;}else{if(!d.settled){d.settled=1;/* no bead left standing: it has run into the wet paint */dripSettle(d,s,xw,yw,0,1)}d.vol=-1;drips.splice(i,1);continue}}const mergeIn=false;
   const under=mergeIn||(d.em?(window.HSPhysicsV10&&d._v10armed&&!_v10merge?false:(lmOwn(xw|0,yw|0,d.sid)&&lmOwn(d.x|0,d.y|0,d.sid)&&lmOwn(px0|0,py0|0,d.sid))||!!smAt(xw|0,yw|0)):true)||(ledgeLive()&&LDG().sl>0&&yw>ledgeY(xw)-1.5&&yw<ledgeY(xw)+LDG().h+1.5);
  if(typeof d.col==='string'&&d.col[0]==='#'&&!d.et){const lc=colG[inkCell(xw,yw)];if(lc&&lc[0]==='#'&&lc!==d.col){const wv=wetAt(xw,yw);if(under||wv>.3){const k=Math.min(.5,(under?.05+.3*wv:.2*wv)*dt*20);if(k>.002){if(d.mlc!==lc){d.mlc=lc;d.c0=d.col;d.mx=0;
     /* HITTING ANOTHER WET LINE: a drip crossing someone else's still-wet paint shouldn't just tint and fall
        straight through it — gravity pulls it into that wet paint for a beat (it pools there, picking up the
        other line's fluid) before it lets go and carries on, now with a bit more momentum, the way wet meets
        wet in the reference footage rather than two colours just overlapping untouched. Reuses the same
        stall-and-surge the pen's own paint already uses when it pauses at a joint, so the release (bead
        swell, speed surge on let-go) is the same well-tested mechanic, not a new one. */
     if(!d.soft&&!d.led&&!d.wash&&wv>.4&&!d.stl)d.spd*=.94;}
    d.mx+=k;const cap=lum(hex(d.c0))<lum(hex(lc))?.4:.65;d.col=mixHex(d.c0,lc,Math.min(cap,d.mx));if(d.pg&&d.wall)d.pg={lite:d.col,deep:d.col,root:d.pg.root}}}}}
  if(!LOWGPU&&!under&&!d.et&&!d.soft&&(((d.ty==='stain'||d.ty==='bleed')&&s.absorb>.3)||d.wet||(pen&&pen.props&&((pen.props.bleedAdd||0)>=.15||(pen.props.ghostBoost||0)>=.18)))){if(!d.hz)d.hz=[px0,py0];if(Math.hypot(xw-d.hz[0],yw-d.hz[1])>28){const dCol=((d.wet||s.absorb>.3)&&pen&&pen.props&&pen.props.ghostCol)||(/* the stain's ghost colour only shows where the dye can soak in: on dry plastic the haze beside a run is the ink's own colour (the purple haze around thin black) */(typeof d.col==='string'&&d.col[0]==='#'&&lum(hex(d.col))<.22&&(d.wet||s.absorb>.3))?'#5a35a6':(typeof d.col==='string'&&d.col[0]==='#'?d.col:'#5a3aa8'));const dAl=d.wet?(d.wash?.24:.38*(d.cL===undefined?1:clamp(.55+(1-d.cL)*1.1,.55,1.5))):.18;runHaze(d.hz[0],d.hz[1],xw,yw,re,dAl,dCol);d.hz=[xw,yw]}}
  let skip=false,dot=false;if(false&&!under&&!done&&!d.soft&&!d.wash&&!d.et&&d.v0>0){const _slk=SLICK[s.id]||.4,_bkThr=clamp((.11+.11*(fl.gamma/Math.max(.55,fl.mu))+.08*_slk)*(d.thick?.42:1),.06,.32),_bkMaxR=d.thick?.95:1.15+.32*_slk;if(d.r<_bkMaxR&&d.vol/d.v0<_bkThr){d.bk=(d.bk||0)+Math.hypot(xw-px0,yw-py0);if(d.bk>=2.8+d.r*(4.4+fl.gamma*.9))d.bk=0/* a starved run thins to a hairline instead of breaking into a dotted line (read as the run missing) */}}
  /* BROKEN RUNS (HUZZ, RELOJ refs): a lean run on a dry wall stick-slips: its thread snaps, the bead slides on bare wall for a moment, catches, and lays a new dash. Dashes and gaps vary; fuller runs make longer dashes. */if(false&&d.dash&&d.em&&!d.soft&&!d.et&&!d.wash&&!done&&!under&&(!d.gapB||trav>=d.gapB)){if(d.gapN==null)d.gapN=trav+26+Math.random()*48;if(trav>=d.gapN){d.gapB=trav+4+Math.random()*11+d.r*1.4;d.gapM=0;d.gapN=d.gapB+12+Math.random()*44*(.45+vr)}}
  if(d.gapB&&trav<d.gapB&&!done&&!under){skip=true;dot=false;if(!d.gapM&&d.pts){d.gapM=1;d.pts.push(xw,yw,-1)}}/* no ink is laid across the break */
  const edgeSafeRun=!d.et&&!d.wash&&!d.soft&&!d.led&&!d.wet&&!s.wet;const jbC=d.jn&&!under?colG[inkCell(px0,py0-reP)]:null,jb=!edgeSafeRun&&d.jn&&!under&&!(jbC&&jbC[0]==='#'&&typeof d.col==='string'&&jbC!==d.col&&!(lum(hex(jbC))>0&&mixHex(jbC,d.col,.5)&&Math.abs(lum(hex(jbC))-lum(hex(d.col)))<.03&&hex(jbC).every((v,k)=>Math.abs(v-hex(d.col)[k])<28)))?Math.max(3,reP*1.5):0;/* the join reaches back into its own letter to hide the seam; leaving someone else's line it just starts at the edge, round, so no square of the run's colour is laid over that line */if(!under)d.jn=0;
  /* batch auxiliary mask writes every ~3px of travel (and on done) so 60fps stays silky smooth even with dozens of live drips */
  const stepD=Math.hypot(xw-px0,yw-py0);d.auxA=(d.auxA||0)+stepD;const doAux=done||d.auxA>=3||jb>0||!!d.fun521?.grow;if(doAux)d.auxA=0;
  const ax0=d.alx!==undefined?d.alx:px0,ay0=d.aly!==undefined?d.aly:py0;if(doAux&&!under){d.alx=xw;d.aly=yw}
<<<<<<< Updated upstream
  const jointGloss=tileGroutGloss181(d,xw,yw,px0,py0);
=======
>>>>>>> Stashed changes
  let skipOther129=false;if(!under&&!skip){
   if(d.et){if(!d.ewr){d.ewr=1;ewRuns.push(d)}if(!etS)etchAdd(d.ek||1,d.wet)}const targets=[[d.et?need(EMASK).x:baked.x,d.et?'#fff':runCol(d,trav,done),d.et?'source-over':d.comp||d.ink.comp,d.et?1:(d.wet?Math.max(d.wash||d.soft?0:.9,Math.min(.97,(d.ink===INK.water||d.ink===INK.alcohol||d.ink===INK.flow?inkAlpha(d.ink,s):Math.min(.97,d.ink.opacity))*(d.trK===undefined?1:clamp(d.trK,.14,1.7))))/* pale where the run left the letter, dense where its heavy load ends up (wetSep) */:(isOpaqueInk(d.ink)&&(d.mf||1)>.82?Math.max(inkAlpha(d.ink,s),Math.min(.97,d.ink.opacity)):inkAlpha(d.ink,s))/* a thin, under-mixed film is see-through in the letter, so its runs are too (they were laid solid white next to grey letters) */),px0,py0]];/* opaque paint runs are as solid as the letter they hang from (reference photos), not a see-through grey film */
   if(d.over&&!d.et){need(overL);overOn=true;targets.push([overL.x,targets[0][1],'source-over',1,px0,py0])/* laid solid on its own layer: overlapping see-through stamps showed as a beaded, dotted run on the frame */}
   if(doAux){targets.push([idm.x,`rgb(${d.id*20},0,0)`,'source-over',1,ax0,ay0]);if(!(d.soft||d.et)){const gW=d.ink&&d.ink.chrome?0:(d.wash?.76:1)*jointGloss;/* chrome: a hairline can't carry the letter's mirror glare, it reads white - the run keeps the letter's body shade */if(!d.wash){targets.push([need(RUNL).x,'#fff','source-over',1,ax0,ay0]);runlV++;runCovMark(xw,yw)}if(lightOn){const BW=baked.c.width,BH=baked.c.height;if(!GLW||GLW.width!==BW||GLW.height!==BH){GLW=document.createElement('canvas');GLW.width=BW;GLW.height=BH}const gx=GLW.getContext('2d');gx.save();gx.setTransform(dpr,0,0,dpr,0,0);targets.push([gx,'#fff','source-over',gW*(window.HSPhysicsV18?wetShineK(d.ty)*(.62+.38*clamp(d.vol/(d.v0||1))):1),ax0,ay0,1]);wgT2=performance.now();GLW.age=0;GLW.fade=1;wgOn2=true/* the sheen layers catch up at the light's own refresh rate (a few times a second while ink is wet): forcing a full light rebuild on every step of every run made busy walls crawl */}const shK=SHEEN[d.ty]||0;if(shK>0){const sx=satC().getContext('2d');sx.save();sx.setTransform(dpr,0,0,dpr,0,0);targets.push([sx,'#fff','source-over',shK*(d.ink&&d.ink.gloss?1:.85)*gW,ax0,ay0,1]);satOn=true}if(d.ink&&(d.ink.gloss||pen.gloss)){targets.push([needGl().x,'#fff','source-over',gW,ax0,ay0]);glossOn=true;glDirty=true}}targets.push([wetC(d.wk).x,'#fff','source-over',.9*jointGloss,ax0,ay0]);if(d.ink.future)targets.push([need(fjL).x,'#fff','source-over',1,ax0,ay0]);const _prlD=!!(d.props&&d.props.pearl),_mtD=(d.ink&&(d.ink.chrome||d.ink.future||metalRun675(d)))||_prlD;if(_mtD&&!(d.soft||d.et)){const mr675=metalRun675(d)&&!d.ink.chrome&&!d.ink.future&&!_prlD;if(mr675)targets.push([need(metal).x,'#000','destination-out',1,ax0,ay0]);/* each step clears its own spot first: laid over each other they piled up and the run outshone its letter */targets.push([need(metal).x,mr675?d.col:'#fff','source-over',mr675?.8:d.ink&&d.ink.chrome?1/* chrome runs catch the tilt shine like their letters (they were left out) */:_prlD?.62:d.ink&&d.ink.future?.2:.66,ax0,ay0]);metalOn=true;shineDirty=true}}
   if(d.xx===undefined){d.xx=xw;d.xy=yw;/* MENISCUS: a run leaving a letter isn't a bar stuck under it — the paint pulls down from the letter's edge
     in a little flared neck. Lay that neck over the edge (in the run's own colour) so the run grows out of the letter, no flat top */
    try{if(!edgeSafeRun&&!d.et&&!d.wash&&!d.soft&&!under){const T0=targets[0],g=T0[0],rr=Math.max(1.2,(d.r||2)*(d.rw||1));g.save();g.globalCompositeOperation=T0[2]||'source-over';g.globalAlpha=Math.min(1,T0[3]||1);g.fillStyle=T0[1];
     g.beginPath();if(cleanRun){/* V53: a concave, gravity-aligned root, only where the run actually touches its own stroke. */const gm0=Math.hypot(d.gx||0,d.gy||0)||1,ux=(d.gx||0)/gm0,uy=(d.gy||0)/gm0,rootX=px0,rootY=py0,neck=Math.max(.45,reD),len=Math.min(14,Math.max(.5,Math.hypot(xw-rootX,yw-rootY)),Math.max(3,neck*3.4)),back=Math.min(4,Math.max(1.5,neck*1.2)),touch=lmOwn((rootX-ux*back)|0,(rootY-uy*back)|0,d.sid)||smAt((rootX-ux*back)|0,(rootY-uy*back)|0);if(touch){let flare=Math.min(neck*(DYEINK[d.ty]?1.15:1.35),Math.max(neck,(d.w||neck*4)*.30));const inside=(side)=>{const xx=(rootX-ux*back+uy*side)|0,yy=(rootY-uy*back-ux*side)|0;return lmOwn(xx,yy,d.sid)||smAt(xx,yy)};while(flare>neck&&(!inside(-flare)||!inside(flare)))flare=Math.max(neck,flare*.8);if(inside(-flare)&&inside(flare)){g.translate(rootX,rootY);g.rotate(Math.atan2(uy,ux)-Math.PI/2);/* V64: rounded shoulders, narrower flare and no exposed transverse cap. */flare=Math.min(flare,neck*1.18);g.moveTo(0,-back-neck*.45);g.bezierCurveTo(-flare*.75,-back-neck*.35,-flare,-back*.45,-neck*.92,len*.22);g.bezierCurveTo(-neck*.82,len*.55,-neck,len*.78,-neck,len);g.quadraticCurveTo(0,len+neck*.45,neck,len);g.bezierCurveTo(neck,len*.78,neck*.82,len*.55,neck*.92,len*.22);g.bezierCurveTo(flare,-back*.45,flare*.75,-back-neck*.35,0,-back-neck*.45);g.closePath()}} }else if(window.HSPhysicsV6){g.ellipse(xw,yw,rr*.72,rr*1.05,0,0,Math.PI*2)}else{g.ellipse(xw,yw,rr*.72,rr*1.05,0,0,Math.PI*2)}g.closePath();g.fill();g.restore()}}catch(_){}}/* where the run first shows outside its letter */
<<<<<<< Updated upstream
   if(s.id!=='night'&&d.exC===undefined&&!(DYEINK[d.ty]&&v129Source(d))){d.exC=null;try{if(d.em&&d.ex!=null&&!d.wash&&!d.soft&&!d.et){const now2=performance.now();let hit=null;for(const e of exCache)if(e.sid===d.sid&&e.ty===d.ty&&Math.abs(e.x-d.ex)<14&&Math.abs(e.y-d.ey)<14&&now2-e.t<1500){hit=e;break}
    if(hit)d.exC=hit.c;else if(exRead<3){exRead++;/* the letter as it LOOKS on screen (its glare and grain average included), so the run is laid in that same colour and reads as the same ink */const wm0=s.mean||[128,128,128],wsum=wm0[0]+wm0[1]+wm0[2],cand=[];/* all sample points are read back in ONE getImageData (each read-back stalls the GPU on a phone) */const _pts=[];for(const kk of [3,7,11,15,21,28])for(const jx of [0,-4,4]){const cx=d.ex-d.gx*kk-d.gy*jx,cy=d.ey-d.gy*kk+d.gx*jx;/* baked.x is wall+ink flattened to one opaque layer, so its alpha can't tell ink from bare wall — only sample where the letter mask says there's actually paint, or this picks up the wall's own colour */if(!d.sid||lmAt(cx|0,cy|0)!==d.sid)continue;const px=Math.round(cx*dpr)-1,py=Math.round(cy*dpr)-1;if(px<0||py<0||px+3>baked.c.width||py+3>baked.c.height)continue;_pts.push([px,py])}
=======
   if(d.exC===undefined&&!(DYEINK[d.ty]&&v129Source(d))){d.exC=null;try{if(d.em&&d.ex!=null&&!d.wash&&!d.soft&&!d.et){const now2=performance.now();let hit=null;for(const e of exCache)if(Math.abs(e.x-d.ex)<14&&Math.abs(e.y-d.ey)<14&&now2-e.t<1500){hit=e;break}
    if(hit)d.exC=hit.c;else if(exRead<3){exRead++;/* the letter as it LOOKS on screen (its glare and grain average included), so the run is laid in that same colour and reads as the same ink */const wm0=s.mean||[128,128,128],wsum=wm0[0]+wm0[1]+wm0[2],cand=[];/* all sample points are read back in ONE getImageData (each read-back stalls the GPU on a phone) */const _pts=[];for(const kk of [3,7,11,15,21,28])for(const jx of [0,-4,4]){const cx=d.ex-d.gx*kk-d.gy*jx,cy=d.ey-d.gy*kk+d.gx*jx;/* baked.x is wall+ink flattened to one opaque layer, so its alpha can't tell ink from bare wall — only sample where the letter mask says there's actually paint, or this picks up the wall's own colour */if(!lmOwn(cx|0,cy|0,d.sid))continue;const px=Math.round(cx*dpr)-1,py=Math.round(cy*dpr)-1;if(px<0||py<0||px+3>baked.c.width||py+3>baked.c.height)continue;_pts.push([px,py])}
>>>>>>> Stashed changes
     let _bx0=1e9,_by0=1e9,_bx1=-1,_by1=-1;for(const [px,py] of _pts){_bx0=Math.min(_bx0,px);_by0=Math.min(_by0,py);_bx1=Math.max(_bx1,px+3);_by1=Math.max(_by1,py+3)}
     const _bw=_bx1-_bx0,_bd=_pts.length?baked.x.getImageData(_bx0,_by0,_bw,_by1-_by0).data:null;
     for(const [px,py] of _pts){const q=new Uint8ClampedArray(36);for(let yy=0;yy<3;yy++)for(let xx=0;xx<3;xx++){const si=((py-_by0+yy)*_bw+(px-_bx0+xx))*4,di=(yy*3+xx)*4;q[di]=_bd[si];q[di+1]=_bd[si+1];q[di+2]=_bd[si+2];q[di+3]=_bd[si+3]}let r=0,g=0,b=0,n=0;/* the letter's own paint as laid on the wall (over the wall where it is see-through), whatever the ink: the run is that same paint, so it takes that exact shade */for(let m=0;m<9;m++){const al=q[m*4+3]/255;if(al>.5){r+=q[m*4]*al+wm0[0]*(1-al);g+=q[m*4+1]*al+wm0[1]*(1-al);b+=q[m*4+2]*al+wm0[2]*(1-al);n++}}if(n>=5){r/=n;g/=n;b/=n;cand.push([r+g+b,r,g,b])}}
     if(cand.length){cand.sort((a,b)=>a[0]-b[0]);const m=cand[Math.min(cand.length-1,(cand.length*.5)|0)];d.exC='#'+[m[1],m[2],m[3]].map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');exCache.push({sid:d.sid,ty:d.ty,x:d.ex,y:d.ey,c:d.exC,t:now2});if(exCache.length>24)exCache.shift()}}}}catch(_){}if(d.exC===null&&exRead>=3)d.exC=undefined}/* the colour of the letter where the run leaves it: the run is that same paint, so it keeps that colour all the way down */
   if(!d.wallHex){const wm=s.mean||[128,128,128];d.wallHex='#'+wm.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');d.wallLum=lum(wm)}
   /* never lay a run's own colour on top of SOMEONE ELSE'S line: where it meets or leaves a different-coloured line it
      melts into it (see the join above) instead of stamping a dark cap or block over it */
   const onOther=(xx,yy)=>{if(!smAt(xx|0,yy|0)||lmOwn(xx|0,yy|0,d.sid)&&false)return false;const hc=colG[inkCell(xx,yy)];return !!(hc&&hc[0]==='#'&&typeof d.col==='string'&&d.col[0]==='#'&&!hex(hc).every((v,q)=>Math.abs(v-hex(d.col)[q])<28))};
   /* PICK-UP: a run sliding over another colour dissolves a little of it (a lot if that ink is still wet) and carries it on down, fading as it goes */
   if(!d.et&&!d.soft&&!d.wash&&colG&&typeof d.col==='string'&&d.col[0]==='#'){if(d.pkK)d.pkK*=.985;const ci=Math.floor(yw/C)*GW+Math.floor(xw/C),oc=colG[ci];if(typeof oc==='string'&&oc[0]==='#'&&oc!==d.col&&oc!==d.pk){const A=hex(oc),B=hex(d.col);if(Math.abs(A[0]-B[0])+Math.abs(A[1]-B[1])+Math.abs(A[2]-B[2])>70){const w=(wg&&wg[ci])||0,g=w>.25?.05+.12*w:DYEINK[d.ty]?.025:0;if(g>0){d.pk=d.pk&&d.pkK>.04?mixHex(d.pk,oc,.35):oc;d.pkK=Math.min(.5,(d.pkK||0)+g)}}}}
   const skipOther=!d.et&&!d.soft&&trav<reD*5+4/* only where the run leaves its own letter (no dark cap on a neighbouring line); further down it is paint running over paint and stays visible, instead of a trail that vanishes and reappears across every other letter */&&(onOther(xw,yw+reD*.7)||onOther(xw,yw-reD*.7));
<<<<<<< Updated upstream
   const funnel=crossFunnel521(d,xw,yw,px0,py0,reD);skipOther129=skipOther;
   /* a run coming out of a line starts at that line's edge: its first piece used to begin inside it and showed as a stub on a thin line */
   if(d.fun521&&!d.fun521.g.own&&!d.fun521.cut587){d.fun521.cut587=1;const top=Math.min(yw,d.fun521.g.y0+Math.max(.4,reD*.5));for(const T of targets)if(T[5]<top)T[5]=top}
   const wetCx=!d.wk?null:wetC(d.wk).x;for(const [ctx,st,comp,al,sx0,sy0,rst] of targets){const wide=rst===1||ctx===wetCx;/* the light layers are read at half size: a thin run needs a little extra width there or its sheen vanishes and it looks like different ink from its letter */if(ctx===fjL.x)fjOn=true;if(skipOther&&ctx===baked.x)continue;
    let ea=al*(ctx===baked.x&&d.al?d.al:1)*((d.ink&&isOpaqueInk(d.ink)&&!d.wet&&(d.mf||1)>.82)?1:(d.mf||1)),fs=st;/* same rule the letter's own ink follows (applyInk): an opaque paint that is mixed and primed well enough lays solid, so its runs match the letter instead of reading grey */if(d.ink.chrome&&ctx===baked.x&&typeof fs==='string'&&fs[0]==='#')fs=mixHex(fs,'#7f8fa3',.42);/* a chrome run is finished the same cool, slightly dark way as the letter it hangs from */let tint=false;
    const mat129=ctx===baked.x&&v129Source(d);
    const pat129=mat129&&DYEINK[d.ty]&&!d._onL&&!(d.pkK>.02)&&v129Pattern(mat129,xw,yw,sx0,sy0,Math.max(reD,rePD)*5);
    if(ctx===baked.x&&s.id==='night'&&v120DripEligible(d)&&!d.wet&&nightCoverage157.get(d.sid)?.ty===d.ty&&comp==='source-over')ea=1;
=======
   skipOther129=skipOther;const wetCx=!d.wk?null:wetC(d.wk).x;for(const [ctx,st,comp,al,sx0,sy0,rst] of targets){const wide=rst===1||ctx===wetCx;/* the light layers are read at half size: a thin run needs a little extra width there or its sheen vanishes and it looks like different ink from its letter */if(ctx===fjL.x)fjOn=true;if(skipOther&&ctx===baked.x)continue;
    let ea=al*(ctx===baked.x&&d.al?d.al:1)*((d.ink&&isOpaqueInk(d.ink)&&!d.wet&&(d.mf||1)>.82)?1:(d.mf||1)),fs=st;/* same rule the letter's own ink follows (applyInk): an opaque paint that is mixed and primed well enough lays solid, so its runs match the letter instead of reading grey */if(d.ink.chrome&&ctx===baked.x&&typeof fs==='string'&&fs[0]==='#')fs=mixHex(fs,'#7f8fa3',.42);/* a chrome run is finished the same cool, slightly dark way as the letter it hangs from */let tint=false;
    const mat129=ctx===baked.x&&v129Source(d);
    const pat129=mat129&&DYEINK[d.ty]&&!d._onL&&!(d.pkK>.02)&&v129Pattern(mat129,xw,yw,sx0,sy0,Math.max(reD,rePD)*5);
>>>>>>> Stashed changes
    if(!pat129&&ctx===baked.x&&ea<.97&&typeof st==='string'&&st[0]==='#'&&comp==='source-over'){
     const darkDye=d.ink.comp==='multiply'||(d.wash&&!isOpaqueInk(d.ink));/* an opaque paint's wet run is still paint: tinting it by multiply turned it black on a dark wall */
     if(darkDye){fs=mixHex(st,'#ffffff',1-ea);ea=1;tint=true}
     else{fs=mixHex(st,d.wallHex,1-ea);ea=1}
    }
    /* A run is stamped every frame as it creeps, so a slow run lays dozens of overlapping stamps on the same pixels. With a
       see-through (multiply/tint) ink that piled up into a darker, browner run than the letter it came from. Work out the
       colour ONE layer of this ink makes over the wall and lay it with 'darken': re-stamping it changes nothing, and where
       the run crosses its own letter the letter is already that dark, so no join shows */
    let compX=null;if(pat129){fs=pat129;ea=1;tint=false;compX='source-over'}else if(ctx===baked.x&&!d.et&&typeof fs==='string'&&fs[0]==='#'&&(tint||comp==='multiply')&&d.wallHex){const Wc=hex(d.wallHex),Cc=hex(fs),a1=tint?1:ea;fs='#'+Wc.map((w,k)=>Math.round(clamp(w*(1-a1+a1*Cc[k]/255),0,255)).toString(16).padStart(2,'0')).join('');ea=1;tint=false;compX='darken';if(d.exC&&!d.wash&&!d.soft)fs=mixHex(fs,d.exC,.95)}
    if(d.et&&ctx===EMASK.x){etGrow(Math.min(xw,sx0)-re-14,Math.min(yw,sy0)-re-14,Math.max(xw,sx0)+re+14,Math.max(yw,sy0)+re+14);const m=re+3,b=d.eb||(d.eb=[1e9,1e9,-1e9,-1e9]);b[0]=Math.min(b[0],xw-m,sx0-m);b[1]=Math.min(b[1],yw-m,sy0-m);b[2]=Math.max(b[2],xw+m,sx0+m);b[3]=Math.max(b[3],yw+m*1.6,sy0+m)}
<<<<<<< Updated upstream
    if(!compX&&DYEINK[d.ty]&&lmAt(xw|0,yw|0)&&!lmOwn(xw|0,yw|0,d.sid)){/* a dye run crossing older ink darkens it by one layer of dye. Laid with 'darken' as the finished colour: a slow run is stamped every frame, and multiplying each time built it up to solid black */const lc=ctx===baked.x?colG[inkCell(xw,yw)]:null;if(lc&&lc[0]==='#'&&typeof fs==='string'&&fs[0]==='#'){const A=hex(lc),B=hex(fs);fs='#'+A.map((v,q)=>Math.round(clamp(v*(.30+.70*B[q]/255),0,255)).toString(16).padStart(2,'0')).join('');ea=1;compX='darken'}else compX='multiply'}
    if(d.mk640&&ctx===baked.x&&typeof fs==='string'&&fs[0]==='#')fs=mixHex(fs,'#f6f5f0',.9);/* the letter's own warm white */if(ctx===baked.x&&!compX&&d.exC&&!d.mk640/* or it would copy the grey of the wet film */&&!DYEINK[d.ty]/* a dye run keeps its own drying colour: copying a pale patch or a not-yet-dried letter left pale or odd-coloured runs */&&!d.wash&&!d.soft&&!d.et&&typeof fs==='string'&&fs[0]==='#')fs=mixHex(fs,d.exC,.9);/* paints that lay solid (not dye) take the letter's look as well */
         if(ctx===baked.x&&v120DripEligible(d)&&typeof fs==='string'&&fs[0]==='#'){const k=v120Relief(s,xw,yw);if(Math.abs(k)>.08)fs=mixHex(fs,k>0?'#f4eee0':'#242321',Math.min(.18,Math.abs(k)*.2))}
     ctx.save();ctx.globalCompositeOperation=compX||(tint?'multiply':comp);ctx.globalAlpha=ea;ctx.fillStyle=s.id==='night'&&ctx===baked.x&&v120DripEligible(d)?nightFilm157(d,fs,xw,yw):fs;if(funnel&&ctx!==overL.x){const web=ctx===baked.x&&!compX&&dragWeb587(ctx,d,s,fs);if(web){const was=ctx.fillStyle;ctx.fillStyle=web;ctx.fill(funnel);ctx.fillStyle=was}else ctx.fill(funnel)}
    if(ctx===baked.x&&edgeSafeRun&&!dot&&!d.mk640/* their thin dark edges showed as grey lines beside a white run */){
     curtain161(d,xw,yw,reD,ctx,wetCx);
     if(hardware173.length&&d.em&&!d.over&&!d.ink.chrome&&!(d.pkK>.02)){
      edge173(ctx,xw,yw,reD,clamp(.45*d.vol+.22*reD),true,wetCx,d.id);
      if(hard173(xw,yw)&&!hard173(sx0,sy0)){
       let lo=0,hi=1;
       for(let i=0;i<6;i++){const t=(lo+hi)*.5;if(hard173(sx0+(xw-sx0)*t,sy0+(yw-sy0)*t))hi=t;else lo=t}
       edge173(ctx,sx0+(xw-sx0)*lo,sy0+(yw-sy0)*lo,reD,clamp(.45*d.vol+.22*reD),true,wetCx,d.id)
      }
     }
     if(s.id==='night'||s.id==='reddoor'||s.id==='shop'||s.id==='glass')retain172(d,s,ctx,wetCx,xw,yw,reD,sx0,sy0)
    }
=======
    if(!compX&&DYEINK[d.ty]&&lmAt(xw|0,yw|0)&&!lmOwn(xw|0,yw|0,d.sid))compX='multiply';/* a dye run crossing older paint darkens it (two layers of dye), it doesn't lay a pale stripe over it */
    if(ctx===baked.x&&!compX&&d.exC&&!DYEINK[d.ty]/* a dye run keeps its own drying colour: copying a pale patch or a not-yet-dried letter left pale or odd-coloured runs */&&!d.wash&&!d.soft&&!d.et&&typeof fs==='string'&&fs[0]==='#')fs=mixHex(fs,d.exC,.9);/* paints that lay solid (not dye) take the letter's look as well */
         if(ctx===baked.x&&v120DripEligible(d)&&typeof fs==='string'&&fs[0]==='#'){const k=v120Relief(s,xw,yw);if(Math.abs(k)>.08)fs=mixHex(fs,k>0?'#f4eee0':'#242321',Math.min(.18,Math.abs(k)*.2))}
     ctx.save();ctx.globalCompositeOperation=compX||(tint?'multiply':comp);ctx.globalAlpha=ea;ctx.fillStyle=fs;
>>>>>>> Stashed changes
    if(dot){ctx.beginPath();ctx.ellipse(xw,yw,reD*1.05,reD*1.35,0,0,TAU);ctx.fill()}
    else if(!tint&&jb===0&&Math.abs(reD-rePD)<.18){ctx.strokeStyle=s.id==="night"&&ctx===baked.x?ctx.fillStyle:fs;ctx.lineWidth=((ctx===baked.x||ctx===EWET.x||ctx===EMASK.x)?reD:reD+(wide?1.8:.3))*2;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(sx0,sy0);ctx.lineTo(xw,yw);ctx.stroke()}
    else{const _seg=Math.hypot(xw-sx0,yw-sy0),_ux=edgeSafeRun&&_seg>.001?(xw-sx0)/_seg:d.gx,_uy=edgeSafeRun&&_seg>.001?(yw-sy0)/_seg:d.gy,nx=-_uy,ny=_ux,w0=(ctx===baked.x||ctx===EWET.x||ctx===EMASK.x)?rePD:rePD+(wide?1.8:.3),w1=(ctx===baked.x||ctx===EWET.x||ctx===EMASK.x)?reD:reD+(wide?1.8:.3);ctx.beginPath();ctx.moveTo(sx0-d.gx*jb+nx*w0,sy0-d.gy*jb+ny*w0);ctx.lineTo(xw+nx*w1,yw+ny*w1);ctx.lineTo(xw-nx*w1,yw-ny*w1);ctx.lineTo(sx0-d.gx*jb-nx*w0,sy0-d.gy*jb-ny*w0);if(edgeSafeRun){/* V84: rounded upstream cap, no flat transverse shoulder. */ctx.quadraticCurveTo(sx0-_ux*w0*.65,sy0-_uy*w0*.65,sx0+nx*w0,sy0+ny*w0)}ctx.closePath();ctx.fill();if(!tint){ctx.beginPath();ctx.arc(xw,yw,w1,0,TAU);ctx.fill()}}
    if(pz&&!d.bd&&ctx===baked.x&&!cleanRun){d.bd=1;ctx.beginPath();ctx.ellipse(xw,yw+re*.15,re*1.06,re*1.18,0,0,TAU);ctx.fill()}
    if(d.groutWick181&&ctx===baked.x){paintGrout181(ctx,d.groutWick181,fs);d.groutWick181=null}
    if(d.wq&&ctx===baked.x&&!d.wash&&!d.et){const q=d.wq;d.wq=null;groutWick(ctx,q.x,q.y,q.hz,q.L+reD,q.w,typeof d.col==='string'?d.col:null,.78)}
    if(d.bdq&&ctx===baked.x&&!d.wash&&!d.et){const q=d.bdq;d.bdq=null;if(!lmOwn(q.x|0,q.y|0,d.sid)){const br=cleanRun?reD*1.05:Math.max(reD*1.15,q.r*.95);ctx.beginPath();ctx.ellipse(q.x,q.y,br,br*1.22,Math.atan2(d.gy,d.gx)-Math.PI/2,0,TAU);ctx.fill();beadLight(ctx,q.x,q.y,br,fs,d,Math.atan2(d.gy,d.gx))}}
<<<<<<< Updated upstream
    if(!skip&&!d.mk640/* chalky white: no shiny tube */&&(ctx===baked.x||(d.ink&&d.ink.chrome&&ctx===EWET.x))&&(re>1.05||(d.ink&&d.ink.chrome))&&!d.et&&!d.wash&&!d.soft&&typeof fs==='string'&&fs[0]==='#'){/* a run is a little glossy tube of the same paint as its letter: a soft light stripe down the lit side and a shade on the far side, the way the letters carry their sheen (drawn each step so it stays continuous) */const sh=Math.min(1,(re-1)/2.4)*jointGloss;if(d.ink&&d.ink.chrome){/* a chrome run is a mirror tube: near-white streak on the lit side, a dark band past the crown, a thin bright rim on the far edge */ctx.save();ctx.lineCap='round';ctx.globalAlpha=.85;ctx.strokeStyle=mixHex(fs,'#ffffff',.85);ctx.lineWidth=Math.max(.5,re*.4);ctx.beginPath();ctx.moveTo(sx0-reP*.3,sy0);ctx.lineTo(xw-re*.3,yw);ctx.stroke();ctx.globalAlpha=.6;ctx.strokeStyle=mixHex(fs,'#14181d',.8);ctx.lineWidth=Math.max(.4,re*.35);ctx.beginPath();ctx.moveTo(sx0+reP*.3,sy0);ctx.lineTo(xw+re*.3,yw);ctx.stroke();ctx.globalAlpha=.45;ctx.strokeStyle='#ffffff';ctx.lineWidth=Math.max(.35,re*.16);ctx.beginPath();ctx.moveTo(sx0+reP*.8,sy0);ctx.lineTo(xw+re*.8,yw);ctx.stroke();ctx.restore()}else{ctx.save();ctx.lineCap='round';ctx.globalCompositeOperation='source-over';ctx.globalAlpha=.16*sh;ctx.strokeStyle=mixHex(fs,'#ffffff',.55);ctx.lineWidth=Math.max(.6,re*.55);ctx.beginPath();ctx.moveTo(sx0-reP*.34,sy0);ctx.lineTo(xw-re*.34,yw);ctx.stroke();ctx.globalAlpha=.08*sh;ctx.strokeStyle='#000';ctx.lineWidth=Math.max(.5,re*.4);ctx.beginPath();ctx.moveTo(sx0+reP*.64,sy0);ctx.lineTo(xw+re*.64,yw);ctx.stroke();ctx.restore()}}
    if(!skip&&!d.mk640&&ctx===baked.x&&re>1.1&&!d.et&&!d.wash&&typeof fs==='string'&&fs[0]==='#'){const lv=lum(hex(fs));/* subtle 3D side-bevel shading along thick/light paint trails */if(d.thick&&lv>.55&&jointGloss>.33&&(d.sn=(d.sn||0)+1)%2===0){/* drawn every other step and the steps overlap, so it builds up: kept faint, or a light run turns grey all over */ctx.globalAlpha=.03;ctx.strokeStyle='#262e3d';ctx.lineWidth=Math.max(.5,re*.26);ctx.lineCap='round';ctx.beginPath();ctx.moveTo(sx0+reP*.62,sy0);ctx.lineTo(xw+re*.62,yw);ctx.stroke()}if(d.thick&&re>1.4){ctx.globalAlpha=Math.min(.07,ea*.07);ctx.strokeStyle='#ffffff';ctx.lineWidth=Math.max(.45,re*.26);ctx.lineCap='round';ctx.beginPath();ctx.moveTo(sx0-reP*.34,sy0);ctx.lineTo(xw-re*.34,yw);ctx.stroke()}/* Rayleigh-Plateau capillary pearl micro-swell along stretching runs */if(!cleanRun&&trav>18&&vr>.18&&vr<.82&&Math.sin(trav*.22+d.ph+2.6*Math.sin(trav*.037+d.ph*2.3))>.992){/* rare and irregular: a regular pearl every ~28 px drew bamboo-like notches down every run */ctx.globalAlpha=ea;ctx.fillStyle=fs;ctx.beginPath();ctx.ellipse(xw,yw,reD*1.08,reD*1.2,Math.atan2(d.gy,d.gx)-Math.PI/2,0,TAU);ctx.fill()}ctx.globalAlpha=ea}
=======
    if(!skip&&(ctx===baked.x||(d.ink&&d.ink.chrome&&ctx===EWET.x))&&(re>1.05||(d.ink&&d.ink.chrome))&&!d.et&&!d.wash&&!d.soft&&typeof fs==='string'&&fs[0]==='#'){/* a run is a little glossy tube of the same paint as its letter: a soft light stripe down the lit side and a shade on the far side, the way the letters carry their sheen (drawn each step so it stays continuous) */const sh=Math.min(1,(re-1)/2.4);if(d.ink&&d.ink.chrome){/* a chrome run is a mirror tube: near-white streak on the lit side, a dark band past the crown, a thin bright rim on the far edge */ctx.save();ctx.lineCap='round';ctx.globalAlpha=.85;ctx.strokeStyle=mixHex(fs,'#ffffff',.85);ctx.lineWidth=Math.max(.5,re*.4);ctx.beginPath();ctx.moveTo(sx0-reP*.3,sy0);ctx.lineTo(xw-re*.3,yw);ctx.stroke();ctx.globalAlpha=.6;ctx.strokeStyle=mixHex(fs,'#14181d',.8);ctx.lineWidth=Math.max(.4,re*.35);ctx.beginPath();ctx.moveTo(sx0+reP*.3,sy0);ctx.lineTo(xw+re*.3,yw);ctx.stroke();ctx.globalAlpha=.45;ctx.strokeStyle='#ffffff';ctx.lineWidth=Math.max(.35,re*.16);ctx.beginPath();ctx.moveTo(sx0+reP*.8,sy0);ctx.lineTo(xw+re*.8,yw);ctx.stroke();ctx.restore()}else{ctx.save();ctx.lineCap='round';ctx.globalCompositeOperation='source-over';ctx.globalAlpha=.16*sh;ctx.strokeStyle=mixHex(fs,'#ffffff',.55);ctx.lineWidth=Math.max(.6,re*.55);ctx.beginPath();ctx.moveTo(sx0-reP*.34,sy0);ctx.lineTo(xw-re*.34,yw);ctx.stroke();ctx.globalAlpha=.08*sh;ctx.strokeStyle='#000';ctx.lineWidth=Math.max(.5,re*.4);ctx.beginPath();ctx.moveTo(sx0+reP*.64,sy0);ctx.lineTo(xw+re*.64,yw);ctx.stroke();ctx.restore()}}
    if(!skip&&ctx===baked.x&&re>1.1&&!d.et&&!d.wash&&typeof fs==='string'&&fs[0]==='#'){const lv=lum(hex(fs));/* subtle 3D side-bevel shading along thick/light paint trails */if(d.thick&&lv>.55&&(d.sn=(d.sn||0)+1)%2===0){/* drawn every other step and the steps overlap, so it builds up: kept faint, or a light run turns grey all over */ctx.globalAlpha=.03;ctx.strokeStyle='#262e3d';ctx.lineWidth=Math.max(.5,re*.26);ctx.lineCap='round';ctx.beginPath();ctx.moveTo(sx0+reP*.62,sy0);ctx.lineTo(xw+re*.62,yw);ctx.stroke()}if(d.thick&&re>1.4){ctx.globalAlpha=Math.min(.07,ea*.07);ctx.strokeStyle='#ffffff';ctx.lineWidth=Math.max(.45,re*.26);ctx.lineCap='round';ctx.beginPath();ctx.moveTo(sx0-reP*.34,sy0);ctx.lineTo(xw-re*.34,yw);ctx.stroke()}/* Rayleigh-Plateau capillary pearl micro-swell along stretching runs */if(!cleanRun&&trav>18&&vr>.18&&vr<.82&&Math.sin(trav*.22+d.ph+2.6*Math.sin(trav*.037+d.ph*2.3))>.992){/* rare and irregular: a regular pearl every ~28 px drew bamboo-like notches down every run */ctx.globalAlpha=ea;ctx.fillStyle=fs;ctx.beginPath();ctx.ellipse(xw,yw,reD*1.08,reD*1.2,Math.atan2(d.gy,d.gx)-Math.PI/2,0,TAU);ctx.fill()}ctx.globalAlpha=ea}
>>>>>>> Stashed changes
    if(done&&!d.soft){if(d.wash&&ctx===baked.x&&typeof st==='string'&&st[0]==='#'&&lum(hex(st))<.6)ctx.fillStyle=mixHex(fs,'#000000',.25);const hd=d.thick?1.2:d.et?1.04:d.wet&&!d.al&&d.ink.opacity>.9?1.16:1.12,rbE=d.rh?Math.max(reD,d.r*.62,Math.min(d.r*(1.05+.35*((DYEINK[d.ty]?.05:.7))),MM*Math.sqrt(Math.max(0,d.vEnd!=null?d.vEnd:(d.sk?(d.skv||0)*(d.v0||0)*VK:0))/(2*Math.PI*beadGeo(d.rh,1,d.r/MM,s).hmax))))/* a stopped run's paint sits in a stretched teardrop (about 4x as long as wide) and the wet run above it, not a ball: footage shows end bulbs 1.2–1.5x the run */:Math.max(reD,d.r*(d.pin?.8:.62))*(d.sk?1.05+.18*(d.skv||0):1)*endSize(d)*(.5+.5*sm(clamp((d.tr||0)/(d.r*8+10)))),/* physical runs: the end bead holds the paint left when it stopped *//* the dried end is only a little wider than the run and a bit longer than wide (reference photos) *//* the end bead follows the run it sits on: about 1.3–1.65x its width, so a thick run gets a big bead and a hairline run a small one */_bd=(DYEINK[d.ty]?.05:.7),rb=Math.min(Math.max(1,(d.r||1)*1.5),Math.max((d.lrb||0)/hd*.95,Math.min(rbE*(1+.15*_bd),Math.max(reD*(1.12+.04*_bd),reD*(d.bk||(d.bk=1.1+.25*_bd+Math.random()*(.25+.1*_bd)))))))/* paint runs (Krink, K-60, silver reels) end in a fat glossy teardrop about 1.2–1.55x the run; dye runs end thin *//* never smaller than the live bead it replaces: when the run stops, the bead flattens where it is — it must not shrink back up the run */,an=Math.atan2(d.gy,d.gx),nxB=-d.gy,nyB=d.gx,
     /* every paused drip used the exact same ratio, dead-centred and perfectly mirrored, so several in a row read
        as one icon stamped repeatedly rather than real paint. Seed small, position-based (so never flickering)
        random offsets to size, elongation, neck length/lopsidedness, tilt, and an occasional small side lobe */
     _sd=xw*12.9898+yw*78.233+(d.id||0)*53.71,_rh=k=>{const v=Math.sin(_sd+k*17.23)*43758.5453;return v-Math.floor(v)},
     rb0=Math.min(cleanRun?Math.max(.38,reD*1.05):Infinity,window.HSPhysicsV6?Math.max(.65,reD*1.25):Infinity,rb*(.85+.3*_rh(1))),hdV=Math.max(hd*(.82+.4*_rh(2)),(d.lrb||0)*1.02/Math.max(.5,rb0)),neckL=rb0*(2.0+1.1*_rh(3)),nkA=.78+.4*_rh(4),nkB=.78+.4*_rh(5),
     anJ=an+(_rh(6)-.5)*.5,bxC=xw+d.gx*rb0*.28+nxB*rb0*(_rh(7)-.5)*.5,byC=yw+d.gy*rb0*.28+nyB*rb0*(_rh(7)-.5)*.5;
    if(ctx===baked.x&&!d.et&&!d.wash&&rb0>1.0){/* soft contact shadow under the resting liquid bulb */ctx.save();ctx.globalAlpha=Math.min(.26,ea*.28);ctx.fillStyle='#0a0c10';ctx.beginPath();ctx.ellipse(bxC+1.1,byC+1.5,rb0*hdV*1.04,rb0*hdV*1.42,anJ-Math.PI/2,0,TAU);ctx.fill();ctx.restore()}if(d.sk&&ctx===baked.x&&typeof ctx.fillStyle==='string'&&ctx.fillStyle[0]==='#')ctx.fillStyle=mixHex(ctx.fillStyle,'#000000',.08);/* lopsided neck tapering into the resting bulb — asymmetric so it reads as settled paint, not a drawn icon */ctx.beginPath();ctx.moveTo(xw-d.gx*neckL,yw-d.gy*neckL);ctx.quadraticCurveTo(xw-d.gx*rb0*.4+nxB*rb0*hdV*nkA,yw-d.gy*rb0*.4+nyB*rb0*hdV*nkA,bxC,byC);ctx.quadraticCurveTo(xw-d.gx*rb0*.4-nxB*rb0*hdV*nkB,yw-d.gy*rb0*.4-nyB*rb0*hdV*nkB,xw-d.gx*neckL,yw-d.gy*neckL);ctx.fill();ctx.beginPath();ctx.ellipse(bxC,byC,rb0*hdV,rb0*hdV*(1.22+.28*_rh(8)),anJ-Math.PI/2,0,TAU);ctx.fill();if(!cleanRun&&_rh(9)>.5){/* a small lopsided lobe so the silhouette isn't a clean ellipse */const lr=rb0*(.32+.22*_rh(10)),lA=anJ+(_rh(11)-.5)*2.2,ld=rb0*hdV*(.55+.3*_rh(12));ctx.beginPath();ctx.ellipse(bxC+Math.cos(lA)*ld,byC+Math.sin(lA)*ld,lr,lr*1.15,lA,0,TAU);ctx.fill()}if(ctx===baked.x&&!d.et&&!d.wash&&rb0>1.05&&typeof fs==='string'&&fs[0]==='#')beadLight(ctx,bxC,byC,rb0*hdV,fs,d,anJ);}ctx.restore();if(rst)ctx.restore()}}
  if(d.pts&&v129Source(d)){
   const pts=d.pts,n=pts.length;
   if(under||skip||skipOther129){if(n&&pts[n-1]>0)pts.push(xw,yw,-1)}
   else if(!n||pts[n-1]<0)pts.push(px0,py0,rePD);
   if(!under&&!skip&&!skipOther129&&done)pts.push(xw,yw,reD)
  }
  if(!under){d.lx=xw;d.ly=yw;d.lre=reD;d.lcol=dcolNow(d,trav,false);d.lvis=1;if(d.pts&&!d.soft&&!d.et&&!d.wash&&(!(skip||skipOther129)||!v129Source(d))){const pl=d.pts.length;if(!pl||Math.hypot(xw-d.pts[pl-3],yw-d.pts[pl-2])>=3.5)d.pts.push(xw,yw,reD)}}else if(d.em&&!d.et&&!d.soft&&!lmOwn(xw|0,yw|0,d.sid)&&smAt(xw|0,yw|0)&&typeof d.col==='string'&&d.col[0]==='#'){
   /* CROSSING ANOTHER LINE: the run flows over it rather than vanishing and reappearing below with a hard square join.
      Its ink thins into a film that takes on the line's colour (re-laying the same mixed colour can't build up), and the
      trail stays anchored to the head so it leaves the far edge as a continuous round-ended run */
   const lc=colG[inkCell(xw,yw)],mixC=(lc&&lc[0]==='#'&&lc!==d.col)?(typeof kmMix==='function'?kmMix([{c:lc,ts:.6},{c:d.col,ts:.4}]):mixHex(lc,d.col,.4)):d.col,bx=baked.x;
   if(typeof d.lx==='number'){bx.save();bx.globalCompositeOperation='source-over';bx.globalAlpha=.55;bx.strokeStyle=mixC;bx.lineCap='round';bx.lineWidth=Math.max(.8,reD*1.7);bx.beginPath();bx.moveTo(d.lx,d.ly);bx.lineTo(xw,yw);bx.stroke();bx.restore();dirty=true}
   d.lx=xw;d.ly=yw;d.lre=reD;d.lvis=1;d.xo=1}else{d.lx=undefined;d.ly=undefined;d.alx=undefined;d.aly=undefined;d.lvis=0}
  if(!under&&!skip&&d.ink.chrome&&(CHQ[s.id]??.3)>.7){const bx=baked.x;bx.save();bx.fillStyle='rgba(255,255,255,.8)';if(Math.abs(d.gy)>.97){bx.fillRect(xw-d.r*.55,y0,Math.max(.6,d.r*.45),d.y-y0+.3);bx.fillStyle='rgba(40,44,50,.45)';bx.fillRect(xw+d.r*.35,y0,Math.max(.5,d.r*.4),d.y-y0+.3)}bx.restore()}
  if(!under&&doAux){/* a run dries from the top down: each stretch goes wet as the head passes, and a fat, full stretch holds its liquid longer than the thin tail of a spent run */const _cw=(typeof CARRY_WET!=='undefined'&&d.props&&CARRY_WET[d.props.base])||1;markWet(xw,yw,d.r+2,.9,TAUS[d.wk]*(d.wet?2.5:1)*1.3*_cw*(.6+.7*clamp(vr*1.2)+.15*Math.min(2,d.r)));if(d.col&&d.col[0]==='#')markInk(xw,yw,d.r+1,d.id,d.col);if(!skip&&!skipOther129)stampDripBuff(d,ax0,ay0,xw,yw,re,s);/* Wet surface: dye blooms organically at random spots along the drip as it crosses wet beads */
if((s.wet||d.wet)&&d.em&&!d.soft&&!d.et&&!d.pigRun&&(DYEINK[d.ty]||(d.bp&&d.bp.ghost>=.42))&&blooms.length<850){ const wfB=typeof wetF==='function'?wetF(xw,yw):.55; d.blmD=(d.blmD||0)+Math.hypot(xw-px0,yw-py0); if(d.blmD>(14+Math.random()*28)&&Math.random()<(.16+wfB*.34)){  d.blmD=0;  const dTint=(d.bp&&d.bp.tint)||((d.ty==='stain'||d.ty==='bleed')&&typeof d.col==='string'&&d.col[0]==='#'&&lum(hex(d.col))<.24?'#5e24c4':d.col);  if(typeof dTint==='string'&&dTint[0]==='#'){   const bCol=washTint(dTint),bRad=Math.max(2.6,re*(2.2+Math.random()*4.2)*(0.7+wfB*.7));   blooms.push({x:xw+(Math.random()-.5)*re*1.8,y:yw,r:bRad,t0:performance.now(),life:1100+Math.random()*1300,col:bCol,ty:d.ty||'stain',next:0,dripped:1,drip:1,al:.036+Math.random()*.028,sx:.65+Math.random()*.55});  } }}}
  const w=WET[d.wk];if(!w.active||!w.t0)w.t0=performance.now();w.active=true;w.until=Math.max(w.until,performance.now()+TAUS[d.wk]*4500*(d.tauM||1)*(d.wet?2.5:1));/* a run stays wet-looking on its brew's drying clock */if(done){if(d.et)etchRunDry(d);if(d.led&&!d.stp&&!d.et&&d.v0>.35&&d.vol<=0&&Math.random()<.45)dropFall(xw,yw+d.r,d.r*(1.1+Math.min(1,d.v0*.4)),typeof d.col==='string'?d.col:null);if(!d.settled){d.settled=1;if(!d.et&&!d.wash&&!d.soft)bakeLiveBead(d);dripSettle(d,s,xw,yw,Math.max(reD,d.r*(d.pin?.8:.62))*endSize(d),d.thick?1.2:1.12)}if(!d.et&&!d.wash){/* the bulb at the end is the last of the liquid: it stays wet well after the run above has skinned over */const _cw=(typeof CARRY_WET!=='undefined'&&d.props&&CARRY_WET[d.props.base])||1;markWet(xw,yw+d.r*.4,Math.max(3,d.r*2.2),1,TAUS[d.wk]*(d.wet?2.5:1)*3.2*_cw)}try{runShift(d)}catch(_){}drips.splice(i,1)}}
 dirty=true}
// V127. Match damp sticker nib rendering without changing water or absorbency.
const SMOOTH=s=>s.id==='sticker'||(s.absorb<.05&&s.rough<.05);
/* HAND MIXED: colours lie side by side across the stick face at a fixed angle (how you hold it), drifting a little as the stick twists */
function multiFill(x,y){const M=pen.multi,n=M.length,r=R()*1.02,st=stroke||{};
 /* motion direction (smoothed) */let dx=x-(st.mX??x),dy=y-(st.mY??y);const L=Math.hypot(dx,dy);
 if(L>.3){st.mDx=(st.mDx??dx/L)*.86+dx/L*.14;st.mDy=(st.mDy??dy/L)*.86+dy/L*.14}st.mX=x;st.mY=y;
 let mx=st.mDx??1,my=st.mDy??0;const ml=Math.hypot(mx,my)||1;mx/=ml;my/=ml;const nx=-my,ny=mx;
 /* pie-slice core (how Hand Mixed cores are assembled), twisting slowly with distance */
 const a=(pen.mAng??.7)+(st.mDist||0)*.0012,ux=Math.cos(a),uy=Math.sin(a);
 /* each lateral offset takes the colour of the face's trailing edge there */
 const g=stk.x.createLinearGradient(x-nx*r,y-ny*r,x+nx*r,y+ny*r),K=24;let prev=-1;
 for(let k=0;k<=K;k++){const l=(k/K*2-1)*r,b=Math.sqrt(Math.max(0,r*r-l*l)),px=-mx*b+nx*l,py=-my*b+ny*l,t=(((Math.atan2(py,px)-a)/6.2832)%1+1)%1,ci=Math.min(n-1,Math.floor(t*n));
  if(ci!==prev&&k>0)g.addColorStop(Math.max(0,(k-.5)/K-.001),M[prev]);g.addColorStop(k===0?0:(k-.5)/K,M[ci]);prev=ci}
 g.addColorStop(1,M[prev]);return g}
/* PAINT-STICK DRAG: a solid stick only marks the high points of the wall's tooth. Grain is anchored to the wall
   (the same pits skip every pass), denser when pressing lightly, moving fast or on rough walls, and heaviest at the rim
   so edges break up into ragged crumbs like oil-stick/crayon tags */
let GRN=null;function grainPat(lv){if(!GRN){const N=256,v=new Float32Array(N*N),rnd=()=>Math.random();
  const oct=(cell,amp)=>{const g=N/cell,G=[];for(let i=0;i<g*g;i++)G.push(rnd());for(let y=0;y<N;y++)for(let x=0;x<N;x++){const fx=x/cell,fy=y/cell,x0=fx|0,y0=fy|0,tx=fx-x0,ty=fy-y0,sx=tx*tx*(3-2*tx),sy=ty*ty*(3-2*ty),a=G[(y0%g)*g+x0%g],b=G[(y0%g)*g+(x0+1)%g],c=G[((y0+1)%g)*g+x0%g],d=G[((y0+1)%g)*g+(x0+1)%g];v[y*N+x]+=amp*((a*(1-sx)+b*sx)*(1-sy)+(c*(1-sx)+d*sx)*sy)}};
  oct(32,.35);oct(8,.35);oct(2,.2);for(let i=0;i<N*N;i++)v[i]+=rnd()*.1;
  GRN=[];for(let L=0;L<10;L++){const c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),im=x.createImageData(N,N),th=.22+L*.045;
   for(let i=0;i<N*N;i++)im.data[i*4+3]=v[i]<th?255:v[i]<th+.02?120:0;x.putImageData(im,0,0);const p=stk.x.createPattern(c,'repeat');try{p.setTransform(new DOMMatrix().scale(.5))}catch(e){}GRN.push(p)}}
 return GRN[Math.max(0,Math.min(9,Math.round(lv*9)))]}
function stickDrag(x,y,s,fast){const r=pen.w*MM/2*curScale,X=stk.x,op=pen.multi?.45:1,
  d=clamp((.04+(1-pressNow)*.34+fast*.14+s.rough*.6+(s.absorb||0)*.15)*op);
 X.save();X.globalCompositeOperation='destination-out';
 if(d>.05){X.fillStyle=grainPat(d);X.beginPath();X.arc(x,y,r*1.01,0,TAU);X.fill()}
 /* bitten edge: small nicks out of the rim */for(let i=0,k=1+Math.round(d*4);i<k;i++){const a=Math.random()*TAU,q=r*(.97+Math.random()*.08);X.beginPath();X.arc(x+Math.cos(a)*q,y+Math.sin(a)*q,.6+Math.random()*(1+d*2.2),0,TAU);X.fill()}
 X.restore();
 /* stray crumbs knocked off the stick */if(!demo&&Math.random()<.04+d*.1){const a=Math.random()*TAU,q=r*(1.08+Math.random()*.55);X.save();X.fillStyle=pen.multi?pen.multi[(Math.random()*pen.multi.length)|0]:curCol();X.beginPath();X.arc(x+Math.cos(a)*q,y+Math.sin(a)*q,.5+Math.random()*1.2,0,TAU);X.fill();X.restore()}}
/* RE-WETTING: alcohol is the solvent of alcohol dyes (and of the resin in alcohol paint), so fresh alcohol-borne ink
   re-dissolves dry dye where it crosses it — the line drags the old colour along and the nib picks it up and carries
   a fading tint of it out the other side. Oil and water-based paints don't dissolve it; they sit on top (stain inks
   still bleed up through light covers, handled elsewhere). */
/* LAYER: what an ink does when it goes over another, DRY (see the project doc "ink-behaviour-reference").
   The rule: can the top ink's solvent dissolve the binder underneath?  d = dissolves (drags/muddies/picks up the
   old colour), b = the old dye bleeds up into the new film, r = the new ink is repelled (beads and skips).
   Wet underneath is handled separately (WMIX): wet films always mix a bit. */
const FAM=t=>({alcohol:'dye',future:'dye',flow:'dye',stain:'stain',bleed:'stain',alcpaint:'apaint',oil:'oil',fluid:'oil',water:'water',chrome:'chrome',solid:'solid'})[t]||null;
const LAYER={
 dye:   {dye:{d:1},stain:{d:1},apaint:{d:.45},oil:{d:.3},water:{},chrome:{d:.9},solid:{r:.55}},
 stain: {dye:{d:1},stain:{d:1},apaint:{d:.45},oil:{d:.3},water:{},chrome:{d:.9},solid:{r:.55}},
 apaint:{dye:{d:.6,b:.35},stain:{d:.5,b:.75},apaint:{},oil:{d:.45},water:{},chrome:{d:.7},solid:{r:.45}},
 oil:   {dye:{d:.35,b:.3},stain:{d:.35,b:.6},apaint:{d:.32},oil:{d:.58},water:{},chrome:{d:.25},solid:{r:.2}},
 water: {dye:{b:.8},stain:{b:.95},apaint:{},oil:{r:.35},water:{},chrome:{},solid:{r:.6}},
 chrome:{dye:{d:.4},stain:{d:.4},apaint:{d:.2},oil:{d:.15},water:{},chrome:{},solid:{r:.4}},
 solid: {dye:{},stain:{b:.15},apaint:{},oil:{},water:{},chrome:{},solid:{}}};
const layerRule=(top,under)=>{const a=FAM(top),b=FAM(under);return a&&b?(LAYER[a][b]||{}):{}};
/* the bleed-thru ink is made to come up through oil paint */const bleedK=(top,under)=>{let b=layerRule(top,under).b||0;if(under==='bleed'&&FAM(top)==='oil')b=Math.max(b,.95);return b};
/* LIFT HALO: where fresh solvent ink crosses dry dye, the old dye re-dissolves and is carried outward with the solvent
   front, so the old line blurs and feathers into a soft halo just outside the new stroke's edges */
/* REVIVED FILM SPREADS: where a strong solvent has brought an old tag back to life, the re-wetted film relaxes outward —
   its edge softens and creeps a little into the wall, then sets again. Built once at pen lift, eased in over a couple
   of seconds like the other soak-ins (no per-frame cost). Porous walls drink it so it spreads less on top. */
function reviveSpread(L,s){if(!L||!L.length)return;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const q of L){const r=q.r*(1.9+.6*q.k);x0=Math.min(x0,q.x-r);y0=Math.min(y0,q.y-r);x1=Math.max(x1,q.x+r);y1=Math.max(y1,q.y+r*1.3)}
 const P=dpr,X=Math.max(0,Math.floor(x0*P)),Y=Math.max(0,Math.floor(y0*P)),w=Math.min(baked.c.width-X,Math.ceil((x1-x0)*P)+2),h=Math.min(baked.c.height-Y,Math.ceil((y1-y0)*P)+2);if(w<4||h<4)return;
 const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
 /* each spot fades out to nothing by itself. They used to be flat discs softened by canvas blur, which Safari has not got: on the iPad they showed as grey circles round the letters */
 for(const q of L){const [cr,cg,cb]=/^#[0-9a-f]{6}$/i.test(q.col)?hex(q.col):[90,90,90],rx=q.r*(1.6+.6*q.k)*P,ry=q.r*(1.7+.7*q.k)*P;x.setTransform(rx,0,0,ry,q.x*P-X,(q.y+q.r*.15)*P-Y);const g=x.createRadialGradient(0,0,.35,0,0,1),A=.1+.12*q.k;g.addColorStop(0,`rgba(${cr},${cg},${cb},${A})`);g.addColorStop(.5,`rgba(${cr},${cg},${cb},${A*.42})`);g.addColorStop(1,`rgba(${cr},${cg},${cb},0)`);x.globalAlpha=1;x.fillStyle=g;x.fillRect(-1,-1,2,2)}
 x.setTransform(1,0,0,1,0,0);x.filter='none';bleedL.push({c,x:X,y:Y,t0:performance.now()+250,dur:2400,a:1-s.absorb*.6,comp:'multiply'})}
function liftHalo(L,s){if(s.absorb>.7)return;const bx=baked.x;bx.save();for(const q of L){const r0=q.r*1.05,r1=q.r*(1.4+s.absorb*.5),g=bx.createRadialGradient(q.x,q.y,r0,q.x,q.y,r1);const c=hex(q.col),a=(.055*q.a*(1-s.absorb*.4)).toFixed(3);g.addColorStop(0,`rgba(${c[0]},${c[1]},${c[2]},${a})`);g.addColorStop(1,`rgba(${c[0]},${c[1]},${c[2]},0)`);bx.fillStyle=g;bx.beginPath();bx.arc(q.x,q.y,r1,0,TAU);bx.arc(q.x,q.y,r0,0,TAU,true);bx.fill()}bx.restore();dirty=true}
const pickQ=[];/* the dye the nib picked up, laid into the fresh line once it's baked onto the wall */
function layPick(){const L=pickQ.splice(0,600);if(!L.length)return;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const q of L){x0=Math.min(x0,q.x-q.r);y0=Math.min(y0,q.y-q.r);x1=Math.max(x1,q.x+q.r);y1=Math.max(y1,q.y+q.r)}
 const X=Math.max(0,Math.floor(x0*dpr)),Y=Math.max(0,Math.floor(y0*dpr)),w=Math.min(baked.c.width-X,Math.ceil((x1-x0)*dpr)+2),h=Math.min(baked.c.height-Y,Math.ceil((y1-y0)*dpr)+2);if(w<2||h<2)return;
 const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.setTransform(dpr,0,0,dpr,-X,-Y);
 for(const q of L){x.globalAlpha=q.a;const g=x.createRadialGradient(q.x,q.y,0,q.x,q.y,q.r);g.addColorStop(0,q.col);g.addColorStop(.5,q.col+'99');g.addColorStop(1,q.col+'00');x.fillStyle=g;x.beginPath();x.arc(q.x,q.y,q.r,0,TAU);x.fill()}
 /* only where there's ink: the tint lives in the fresh line, never on bare wall */x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;{const m=document.createElement('canvas');m.width=w;m.height=h;const mx=m.getContext('2d');for(let k=0;k<5;k++)mx.drawImage(idm.c,X,Y,w,h,0,0,w,h);x.globalCompositeOperation='destination-in';x.drawImage(m,0,0);freeC(m)}
 const bx=baked.x;bx.save();bx.setTransform(1,0,0,1,0,0);bx.globalCompositeOperation=L[0].mul?'multiply':'source-over';bx.globalAlpha=L[0].mul?.9:.7;bx.drawImage(c,X,Y);bx.restore();freeC(c);dirty=true}

/* WET ON WET: lay a colour over ink that's still wet and they mix a bit where they meet — the nib drags some of the
   wet colour along and carries a fading tint of it. How much depends on the ink going on: thin dyes and water paint
   mix most, alcohol paint and oil less, chrome and solid sticks hardly at all. */
/* DIRTY NIB: wet colour the nib soaked up doesn't vanish when you lift the pen. It sits in the fibres and comes out at the
   start of your next line, fading over a few centimetres (slower than in-stroke pick-up, since it has soaked in). It dries
   off the nib if you wait, as fast as the pen's own carrier dries: alcohol in a few seconds, water a bit longer, oil stays
   wet on the nib for half a minute and carries further. A new nib or a wiped wall clears it. */
function nibCarryOut(){try{const pk=stroke&&stroke.pick;const cw=CARRY_WET[carrier()]||1;pen.wetPick=pk&&pk.col&&pk.a>.04&&!pen.metal?{col:pk.col,a:Math.min(.45,pk.a),t:performance.now(),tau:5000*cw,L:pk.L||30+16*cw}:null}catch(_){}}
function nibCarryIn(){const w=pen&&pen.wetPick;if(!w||!w.col)return undefined;pen.wetPick=null;const a=w.a*Math.exp(-(performance.now()-w.t)/(w.tau||8000));return a>.03?{col:w.col,a,L:w.L||46}:undefined}
const WMIX={alcohol:.9,stain:.9,bleed:.9,future:.8,water:.85,flow:.7,alcpaint:.55,oil:.68,fluid:.6,chrome:.15,solid:.1,etch:0};
function rewet(x,y){if(demo||!stroke)return;const km=WMIX[pen.ink]??.5;if(!km||pen.metal||INK[pen.ink].solid||INK[pen.ink].etch||INK[pen.ink].chrome)return;const pv=stroke.rw;stroke.rw={x,y};if(!pv)return;const dd=Math.hypot(x-pv.x,y-pv.y);if(dd<.5)return;stroke.rwA=(stroke.rwA||0)+dd;
 const pk=stroke.pick;if(pk&&pk.a>.015){const q=stroke.pq||(stroke.pq=[]),feed=clamp(flowNow(null),.1,1.5),length=pk.L||(16+R()*1.5),a0=pk.a;pk.a*=Math.exp(-dd*(.55+.65*feed)/length);if(q.length<600)q.push({x,y,r:R()*curScale*.92,col:pk.col,a:(a0+pk.a)*.5*clamp(dd/Math.max(1,R()*.45)),mul:INK[pen.ink].comp==='multiply'});}
 if(stroke.rwA<3.5)return;stroke.rwA=0;const cell128=inkCell(x,y),cc=colG[cell128];if(!cc||cc[0]!=='#'||cc===curCol())return;// The current stamp has already put fresh film here. Query the completed layer.
 const wv=lyS&&lyS[cell128]===stroke.sid?(wg[cell128]||0):wetAt(x,y),ty=inkAt(x,y);/* a buffed wall that has dried: the old colour is only a stain now, nothing to pick up */if(wv<=.05&&buffPass[inkCell(x,y)]>.5)return;
 if(wv>.05){/* still wet/tacky: true wet-on-wet Kubelka-Munk colour mixing across both tags */
  const wEff=clamp((wv-.05)/.55,.22,1),cr=carrier(),mar=cr==='alcohol'?1:cr==='water'?.5:0,m=Math.max(.35,km)*wEff*(1-.45*mar)*v128Pickup(stroke.s,wv,!!DYEINK[pen.ink],silverFinishActive());
  /* SOLVENT PUSH (Marangoni): an alcohol or water brew has lower surface tension than the wet ink it crosses, so it shoves
     that ink outward instead of only stirring into it — the old colour gathers in a ring just outside the new line */
  if(mar&&!stroke.s.wet){const hq=stroke.hq||(stroke.hq=[]);if(hq.length<500)hq.push({x,y,r:R()*curScale,col:cc,a:3.2*mar*wEff})}
  smearDir(baked,pv,{x,y},.28*m,R()*.92,true);
  const prevA=(pk&&pk.col)?pk.a:0,feed=clamp(flowNow(null),.1,1.5),gain=.20*m*clamp(dd/3.5,.3,1.5)*(pen.squeeze?.75:1)*(1-.35*clamp(feed-0.5));
  const nextCol=(pk&&pk.col)?mixHex(pk.col,cc,gain/Math.max(.001,prevA+gain)):cc;
  stroke.pick={col:nextCol,a:Math.min(.62,prevA+gain),L:(12+R()*1.5)*(pen.squeeze?1.4:1)*(CARRY_WET[cr]||1)};
  return}
 /* dry: the table decides */const L=layerRule(pen.ink,ty);
 if(L.r&&!stroke.s.wet){/* repelled: the new ink pulls back off the old film into beads, leaving skips (punched when the stroke is finished, so later stamps don't fill them) */const q=stroke.rp||(stroke.rp=[]);if(q.length<900)q.push({x,y,r:L.r,rr:R()*curScale})}
 const sol=L.d||0;if(!sol)return;
 smearDir(baked,pv,{x,y},.2*sol,R()*.9,true);
 /* SOLVENT FIGHT: a strong solvent doesn't just smudge a dried tag, it brings it back to life. The old film goes wet again
    (so it mixes into the new line like wet ink) and, where it's re-liquefied enough, it starts to run again in its own colour. */
 if(sol>.55&&!stroke.s.wet&&ty&&INK[ty]&&!INK[ty].etch&&ty!=='solid'){const k=clamp((sol-.55)/.45+((pen.props&&pen.props.corrosive)||0)*.5);{const q=stroke.rvQ||(stroke.rvQ=[]);if(q.length<400)q.push({x,y,r:R()*curScale,col:cc,k})}markWet(x,y,R()*curScale*.85,.35+.4*k,2.5+3*k);
  if(upright&&!stroke.s.flatLay&&(stroke.rvN||0)<6&&Math.random()<(.05+.1*k)*(1-stroke.s.absorb*.8)){stroke.rvN=(stroke.rvN||0)+1;drip(x+(Math.random()-.5)*R(),y+R()*.6,(.35+.6*k+Math.random()*.4),{ty,col:cc,r:.55,w:R()*(.5+.3*k),lenK:.45+.5*k,force:1,sid:stroke.sid})}}
 if(sol>.55&&!stroke.s.wet){const hq=stroke.hq||(stroke.hq=[]);if(hq.length<500)hq.push({x,y,r:R()*curScale,col:cc,a:sol})}const cap=DYEINK[pen.ink]?.2:pen.ink==='oil'?.26:.1;stroke.pick={col:cc,a:Math.min(cap,(pk&&pk.col===cc?pk.a:0)+(pen.ink==='oil'?.075:.045)*sol)}}

/* RUNNING LOW: as the barrel empties there's less ink in the nib — the film gets thinner, so the wall shows through
   and the line goes lighter (below ~30% left), and there's no surplus to run, so drips die away first (gone by ~12%)
   while the line keeps going, streakier and paler, until it's dry */
/* how much spare ink the nib has to run — anything that makes the line streak (running low, valve not primed, a drying
   tip, an unshaken pen, a wrecked nib) means it's starved, and a starved nib hardly drips at all */
/* BREAK-IN: a brand-new nib is stiff and holds its ink back. Once it beds in (a few tags) the fibres open up and it
   lets go more freely — fuller line, more and longer runs — until real fraying starts to starve it. 0 new … 1 bedded in. */
const bedIn=()=>{if(!pen||pen.metal)return 0;const f=pen.fray||0;return f<.02?0:f<.12?(f-.02)/.1:f<.4?1:clamp(1-(f-.4)/.2)};
const dripLife=()=>clamp((pen.life-.12)/.33)*(pen.valve?clamp((pen.flow-.45)/.35):1)*clamp(1-((pen.tipDry||0)-.2)*2.2)*(pen.shake?clamp((mixE()-.35)/.35):1)*clamp(1-((pen.fray||0)-.5)*1.5);
function lowCol(s){const c=curCol();if(pen.life>=.3||typeof c!=='string'||c[0]!=='#')return c;/* an opaque paint running low goes dry and streaky (the carve does that), it does not turn pale pink */if(pen.ink==='oil'||pen.ink==='alcpaint'||INK[pen.ink].chrome)return c;const k=Math.round(clamp((.3-pen.life)/.3)*.5*20)/20;if(k<=0)return c;
 const tgt=INK[pen.ink].comp==='multiply'?'#ffffff':'#'+s.mean.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');return mixHex(c,tgt,k)}
