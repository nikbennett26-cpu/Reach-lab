// Hardware holds a small wet bead, then a fuller one can make a fresh run from
// the underside. The swept contact and paint clip use the same mapped photo fitting.
function fittingContains180(h,x,y){
 if(x<h.a||x>h.z||y<h.y||y>h.v)return false;
 const dx=Math.max(h.a+h.k-x,x-h.z+h.k,0),dy=Math.max(h.y+h.k-y,y-h.v+h.k,0);
 return dx*dx+dy*dy<=h.k*h.k
}
function fittingContact180(list,x0,y0,x1,y1,skip){
 const dx=x1-x0,dy=y1-y0;
 if(dy<=.01)return null;
 let first=null;
 for(const h of list){
  if(!h.catchRun||h===skip||y1<h.y||y0>h.v||Math.max(x0,x1)<h.a||Math.min(x0,x1)>h.z)continue;
  let lo=Math.max(0,(h.y-y0)/dy),hi=Math.min(1,(h.v-y0)/dy);
  if(Math.abs(dx)>.0001){
   const a=(h.a-x0)/dx,b=(h.z-x0)/dx;lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b))
  }else if(x0<h.a||x0>h.z)continue;
  if(hi<lo||first&&lo>=first.t)continue;
  let prev=lo;
  for(let n=0;n<=8;n++){
   let t=lo+(hi-lo)*n/8;
   if(!fittingContains180(h,x0+t*dx,y0+t*dy)){prev=t;continue}
   for(let k=0;k<6;k++){const m=(prev+t)*.5;if(fittingContains180(h,x0+m*dx,y0+m*dy))t=m;else prev=m}
   if(!first||t<first.t)first={h,t,x:x0+t*dx,y:y0+t*dy};
   break
  }
 }
 return first
}
function fittingRoute180(hit,r,vol,thick,gx=0,gy=1){
 const {h,x,y}=hit,w=h.z-h.a;
 const remain=Math.max(0,vol-Math.min(vol,(thick?.19:.13)+r*.074+Math.min(w,30)*.0035));
 const slope=Math.max(-.18,Math.min(.18,gx/Math.max(.55,gy)));
 const drift=Math.max(-2.2,Math.min(2.2,(h.v-y)*slope));
 const end=Math.max(h.a+.2,Math.min(h.z-.2,x+drift));
 return {h,x,y,r:Math.max(.55,Math.min(2.5,r*.9,w*.22)),end,
  delay:.10+Math.min(.23,r*.035+(thick?.10:0)),remain,drain:remain>(thick?.31:.22)}
}
// Only the Red Door's photographed bolt/plate/pull get a front-facing run.
 // Draw a thin tapered rivulet on the metal, aligned with the landing point.
function fittingFront207(g,q,progress){
 const {h,x,y,r,col}=q;
 const yy=Math.min(h.v-.2,Math.max(h.y+.55,y+.28)),endY=h.v-.35;
 const dy=(endY-yy)*Math.max(0,Math.min(1,progress));
 if(dy<.28)return;
 const endX=x+Math.max(-.65,Math.min(.65,(q.end-x)*.35))*progress;
 const w=Math.max(.44,Math.min(1.35,r*.50)),tip=w*.64;
 g.globalAlpha=.88;g.fillStyle=col;g.beginPath();
 g.moveTo(x-w,yy);
 g.quadraticCurveTo(x-w*.92,yy+dy*.53,endX-tip,yy+dy);
 g.quadraticCurveTo(endX,yy+dy+tip,endX+tip,yy+dy);
 g.quadraticCurveTo(x+w*.84,yy+dy*.43,x+w,yy);
 g.closePath();g.fill();
 // Small irregular troughs in the plate show through the thin reflective film.
 if(dy>4){
  g.globalAlpha=.24;g.strokeStyle=mixHex(col,'#fff',.52);g.lineWidth=Math.max(.25,w*.40);g.lineCap='round';
  g.beginPath();g.moveTo(x-w*.38,yy+1);g.lineTo(endX-w*.30,yy+dy*.76);g.stroke()
 }
}
function drawFittingFront207(g){
 for(const d of drips){const q=d.fit180;if(!q?.h.front207||!q.drain||!q.frontTime)continue;
  const {h}=q;g.save();g.setTransform(dpr,0,0,dpr,0,0);g.beginPath();
  if(g.roundRect)g.roundRect(h.a,h.y,h.z-h.a,h.v-h.y,h.k);
  else g.rect(h.a,h.y,h.z-h.a,h.v-h.y);
  g.clip();fittingFront207(g,q,1-Math.max(0,q.delay)/q.frontTime);g.restore()
 }
}
function fittingPaint180(q,drain,frontProgress=1){
 const {h,x,y,r,col,end}=q,g=need(overL).x,w=h.z-h.a,v=h.v-h.y;
 if(w<1||v<1)return;
 overOn=true;g.save();g.globalCompositeOperation='source-over';g.beginPath();
 if(g.roundRect)g.roundRect(h.a,h.y,w,v,h.k);else g.rect(h.a,h.y,w,v);
 g.clip();
 const yy=Math.min(h.v-.15,Math.max(h.y+r*.63,y+r*.35));
 if(drain&&h.front207){
  fittingFront207(g,q,frontProgress);
 }else if(drain){
  // The sheen on the metal is local. The released run isn't a curved
  // painted connector between the landing point and a plate corner.
  const run=Math.max(0,Math.min(4.5,r*2.2,h.v-.25-yy));
  const side=Math.max(-.85,Math.min(.85,(end-x)*.42));
  g.globalAlpha=.68;g.strokeStyle=col;g.lineWidth=Math.max(.60,r*.86);g.lineCap='round';
  if(run>.15){g.beginPath();g.moveTo(x,yy);g.quadraticCurveTo(x,yy+run*.66,x+side,yy+run);g.stroke()}
  if(q.exit){g.fillStyle=col;g.beginPath();g.ellipse(q.exit.x,h.v-.57,r*.42,r*.58,0,0,TAU);g.fill()}
 }else{
  g.globalAlpha=.22;g.fillStyle='#14191b';g.beginPath();g.ellipse(x+.36,yy+.58,r*1.56,r*1.03,0,0,TAU);g.fill();
  g.globalAlpha=.92;g.fillStyle=col;g.beginPath();g.ellipse(x,yy,r*1.23,r*.81,0,0,TAU);g.fill();
  g.globalAlpha=.48;g.fillStyle=mixHex(col,'#fff',.63);g.beginPath();g.ellipse(x-r*.24,yy-r*.26,r*.60,Math.max(.18,r*.23),0,0,TAU);g.fill();
 }
 g.restore();dirty=true
}
function catchFitting180(d,x0,y0,coarse=false){
 const red=hardware173.some(h=>h.front207);
 // A verified trail can leave its source mask in the same step that it hits
 // the latch, before the normal emission flag is set later in the tick.
 const leaving=red&&!d.em&&d.v126Checked&&d.sy!==undefined&&
  v126Visible(x0,y0)&&!lmOwn(x0|0,y0|0,d.sid)&&!smAt(x0|0,y0|0);
 if(!hardware173.length||!coverOn||(!d.em&&!leaving)||d.soft||d.et||d.wash||d.led||d.wet||
    d.ink?.chrome||d.over||d.gy<.55||d.vol<=0||typeof d.col!=='string'||d.col[0]!=='#')return false;
 // A coarse photo-mask cell can begin just above the true metal contour.
 const nose=coarse?(red?8.5:5.5):Math.min(3.2,1.1+d.r*.8);
 const hit=fittingContact180(hardware173,x0,y0,d.x+(d.gx||0)*nose,d.y+d.gy*nose,d.fitLast180);
 if(!hit||(leaving&&!hit.h.front207))return false;
 if(leaving)d.em=1;
 const q=fittingRoute180(hit,d.r,d.vol,d.thick,d.gx,d.gy);
 if(q.h.front207&&q.drain)q.frontTime=q.delay=Math.min(.55,q.delay+(q.h.v-q.y)*.008);
 q.col=d.lcol&&d.lcol[0]==='#'?d.lcol:d.col;
 const g=baked.x;
 // Bring the existing wall trail right to the fitting, behind the photo mask.
 g.save();g.globalCompositeOperation='source-over';g.strokeStyle=q.col;g.globalAlpha=.88;g.lineCap='round';g.lineWidth=Math.max(.55,q.r*1.25);
 g.beginPath();g.moveTo(d.lx??x0,d.ly??y0);g.lineTo(q.x,q.y);g.stroke();g.restore();
 fittingPaint180(q,false);
 d.x=q.x;d.y=q.y;d.fit180=q;
 return true
}
function fittingReleaseSpot180(q,w,h,blocked){
 const scan=base=>{
  let out=null,cost=Infinity;
  for(let dy=1;dy<=9;dy++)for(const dx of [0,-.75,.75,-1.5,1.5,-2.25,2.25,-3,3]){
   const x=q.end+dx,y=base.v+dy,side=Math.abs(x-q.x),k=dy+side*1.55;
   if(k>=cost||side>3||x<.5||x>=w-.5||y>=h||blocked(x,y))continue;
   out={x,y,base};cost=k
  }
  return out
 };
 let base=q.h,spot=scan(base);
 // A latch can sit directly on top of a mapped plate (or another
 // small fitting). Follow that connected metal locally, not a photo
 // mask of unknown geometry, and release under its next lower edge.
 for(let i=0;!spot&&i<3;i++){
  let next=null;
  for(const f of hardware173)if(f.catchRun&&f.v>base.v+.5&&f.y<=base.v+10&&
   q.end>=f.a+.4&&q.end<=f.z-.4&&(!next||f.v<next.v))next=f;
  if(!next)break;
  base=next;spot=scan(base)
 }
 return spot
}
function releaseFitting180(d,dt){
 const q=d.fit180;
 if(!hardware173.includes(q.h)){d.fit180=null;d.dead=d.settled=1;return}
 q.delay-=dt;
 if(q.delay>0)return;
 d.fit180=null;
 const spot=q.drain?fittingReleaseSpot180(q,W,H,coverHit):null;
 if(!spot){if(q.drain&&q.h.front207)fittingPaint180(q,true);d.dead=d.settled=1;return}
 if(spot.base===q.h){q.exit=spot;fittingPaint180(q,true)}
 else{
  fittingPaint180(q,true);
  fittingPaint180({h:spot.base,x:spot.x,y:spot.base.front207?spot.base.y+.4:spot.base.v-1.4,r:q.r*.85,col:q.col,end:spot.x,exit:spot},true)
 }
 d.fitLast180=spot.base;
 d.x=d.lx=d.alx=spot.x;d.y=d.ly=d.aly=spot.y;
 d.vol=q.remain;d.srcCell=-1;d.spd=Math.max(4,(d.spd||0)*.48);d.r=Math.max(.45,d.r*.68);
 // Let go under gravity, discarding the incoming sideways deflection.
 const G=gDir();d.gx=G.x;d.gy=G.y;d.kq=0;
 d.stl=d.rBk=d.z0=0;d.lvis=0;d.bdq=null;d.auxA=0;
 // Continue under the fitting. The separately clipped front film remains on the metal.
 if(d.pts&&d.pts.length)d.pts.push(d.x,d.y,-1);
}
