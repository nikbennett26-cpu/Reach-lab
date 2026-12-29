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
// A sliding bolt sits proud of the backplate. Follow its face down, then
// collect on the lower lip and travel along it to one of the rounded ends.
function fittingLip213(hit,gx=0){
 const {h,x}=hit,{left,right}=h.lip213;
 const reach=Math.min(2.4,(h.v-h.y)*.15);
 const lipY=h.v-Math.max(.55,h.k*.75,reach);
 // Only a slight tilt biases the near corner; the thread does not split.
 const corner=x+gx*Math.min(9,(right-left)*.20)<(left+right)*.5?left:right;
 const face=Math.max(h.a+1,Math.min(h.z-1,x));
 const turn=Math.min(.91,.32+Math.abs(face-corner)/(right-left)*.61);
 const sat=.23+Math.min(.16,Math.abs(face-corner)*.005);
 return {corner,face,lipY,turn,sat}
}
function fittingGreenLip214(hit,gx=0){
 const {h,x}=hit,{left,right,eye,inner,rise}=h.green214;
 const at=x+gx*Math.min(6,(right-left)*.13);
 // The long left strap can shed at the cap or at the raised eye. The
 // right-hand section sheds from the outer cap, not through the padlock.
 const corner=eye==null?(at<(left+right)*.5?left:right):
  at>=eye?right:at<(left+inner)*.5?left:inner;
 const face=Math.max(h.a+1,Math.min(h.z-1,x));
 const lipY=h.v-Math.max(.75,rise);
 const walk=Math.abs(corner-face);
 return {corner,face,lipY,turn:Math.min(.88,.29+walk/(right-left)*.77),
  sat:.16+Math.min(.15,walk*.009),green:true}
}
function fittingLipSpot213(q,w,h,blocked){
 const {h:bolt,lip}=q;
 const side=lip.green&&bolt.green214.inner===lip.corner?-1:
  lip.corner<lip.face?-1:lip.corner>lip.face?1:lip.corner<(bolt.a+bolt.z)*.5?-1:1;
 // Try the same end, slightly outboard of the silhouette if its coarse
 // photo mask catches the rounded edge. Never jump to the opposite end.
 let out=null,best=Infinity;
 // The Green Box strap ends close to a concave padlock mask. A wider
 // corridor keeps the restarted drop from immediately striking that mask.
 const steps=lip.green&&bolt.green214.inner===lip.corner?[1.4,2.8,4.2,5.6]:[0,.9,1.8,2.7,3.8,4.7,5.6];
 const lane=lip.green?[0,1,2,3,4,5,6,7,8,10,12,14,16,19]:[0,2,5,8,11], reach=lip.green?1.9:.34;
 for(const dx of steps){
  const x=lip.corner+side*dx;
  if(x<=.6||x>=w-.6)continue;
  for(let dy=1;dy<=10;dy++){
   const y=bolt.v+dy,cost=dy+dx*.6;
   // A narrow hole in the photo mask isn't a usable lane. Leave room
   // for the stream's natural subpixel sway on the way down.
   if(y>=h||cost>=best||lane.some(d=>y+d<h&&(blocked(x-reach,y+d)||blocked(x+reach,y+d)||lip.green&&blocked(x,y+d))))continue;
   out={x,y,base:bolt};best=cost
  }
 }
 if(out)return out;
 return null
}
function fittingLipFront213(g,q,progress){
 const {h,x,y,r,col,lip}=q;
 const p=Math.max(0,Math.min(1,progress));if(!p)return;
 const startY=Math.min(lip.lipY,Math.max(h.y+.34,y+.28));
 const fall=Math.min(1,p/.42),slide=Math.max(0,Math.min(1,(p-.42)/(.40+lip.turn*.12)));
 const fy=startY+(lip.lipY-startY)*fall, fx=x+(lip.face-x)*fall;
 const ex=lip.face+(lip.corner-lip.face)*slide;
 g.lineCap='round';g.lineJoin='round';g.strokeStyle=col;g.fillStyle=col;
 g.globalAlpha=.91;g.lineWidth=Math.max(.76,Math.min(2.9,r*(lip.green?.90:1.04)));
 g.beginPath();g.moveTo(x,startY);
 g.quadraticCurveTo(x,startY+(fy-startY)*.63,fx,fy);g.stroke();
 if(slide>0){
  // The distinct pool follows the hardware, not the incoming stroke angle.
  g.beginPath();g.moveTo(lip.face,lip.lipY);
  g.quadraticCurveTo(lip.face+(ex-lip.face)*.30,lip.lipY+.3,ex,lip.lipY);g.stroke()
 }
 if(p>.42){
  const pool=Math.max(.48,Math.min(1.7,r*(.58+.30*slide)));
  g.globalAlpha=.94;g.beginPath();g.ellipse(ex,lip.lipY+.20,pool*1.14,pool*.83,0,0,TAU);g.fill();
  g.globalAlpha=.30;g.fillStyle=mixHex(col,'#fff',.45);g.beginPath();
  g.ellipse(ex-pool*.21,lip.lipY-pool*.18,pool*.53,Math.max(.15,pool*.19),0,0,TAU);g.fill()
 }
 if(p>.87&&slide>.81){
  // Tiny neck at the lower corner. The continuation starts below masked metal.
  g.globalAlpha=.86;g.lineWidth=Math.max(.52,r*.64);g.beginPath();
  g.moveTo(ex,lip.lipY);g.quadraticCurveTo(ex,h.v-.35,ex+(q.exit?q.exit.x-ex:0)*.35,h.v+.18);g.stroke()
 }
}
// Only the Red Door's photographed bolt/plate/pull get a front-facing run.
 // Draw a thin tapered rivulet on the metal, aligned with the landing point.
function fittingFront207(g,q,progress){
 if(q.lip){fittingLipFront213(g,q,progress);return}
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
 for(const d of drips){const q=d.fit180;if(!q||!(q.h.front207||q.h.cabinet515||q.lip?.green)||!q.drain||!q.frontTime)continue;
  const {h}=q;g.save();g.setTransform(dpr,0,0,dpr,0,0);g.beginPath();
  if(g.roundRect)g.roundRect(h.a,h.y,h.z-h.a,h.v-h.y,h.k);
  else g.rect(h.a,h.y,h.z-h.a,h.v-h.y);
  if(h.cabinet515&&cabinetSocket515){const a=cabinetSocket515;g.moveTo(a.x+a.rx,a.y);g.ellipse(a.x,a.y,a.rx,a.ry,0,0,TAU);g.clip('evenodd');g.beginPath();if(g.roundRect)g.roundRect(h.a,h.y,h.z-h.a,h.v-h.y,h.k);else g.rect(h.a,h.y,h.z-h.a,h.v-h.y);g.clip()}else g.clip();fittingFront207(g,q,1-Math.max(0,q.delay)/q.frontTime);g.restore()
 }
}
function fittingPaint180(q,drain,frontProgress=1){
 const {h,x,y,r,col,end}=q,g=h.cabinet515?baked.x:need(overL).x,w=h.z-h.a,v=h.v-h.y;
 if(w<1||v<1)return;
 if(!h.cabinet515)overOn=true;g.save();g.globalCompositeOperation='source-over';g.beginPath();
 if(g.roundRect)g.roundRect(h.a,h.y,w,v,h.k);else g.rect(h.a,h.y,w,v);
 g.clip();
 const yy=Math.min(h.v-.15,Math.max(h.y+r*.63,y+r*.35));
 if(drain&&(h.front207||h.cabinet515||q.lip?.green)){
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
// Thin sheet gaps and solid frames can fall between two samples on slow frames.
function crossesCoverEdge(s,ax,ay,bx,by){
 if(!coverOn||!coverArr||s.runOver||s.runOverZone||!['sticker','tmap','unit','rbox'].includes(s.id))return false;
 const dx=bx-ax,dy=by-ay,n=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/2);
 for(let j=1;j<n;j++){
  const x=ax+dx*(j/n),y=ay+dy*(j/n);
  if(coverHit(x,y)&&!seamHere(x,y))return true;
 }
 return false
}
function catchFitting180(d,x0,y0,coarse=false){
 const red=hardware173.some(h=>h.front207||h.cabinet515),green=d.green214===true&&cur.id==='gbox';
 // A verified trail can leave its source mask in the same step that it hits
 // the latch, before the normal emission flag is set later in the tick.
 const leaving=(red||green)&&!d.em&&d.v126Checked&&d.sy!==undefined&&
  v126Visible(x0,y0)&&!lmOwn(x0|0,y0|0,d.sid)&&!smAt(x0|0,y0|0);
 if(!hardware173.length||!coverOn||(!d.em&&!leaving)||d.soft||d.et||d.wash||d.led||d.wet||
    d.ink?.chrome||d.over||d.gy<.55||d.vol<=0||typeof d.col!=='string'||d.col[0]!=='#')return false;
 // A coarse photo-mask cell can begin just above the true metal contour.
 const nose=coarse?(red?8.5:5.5):Math.min(3.2,1.1+d.r*.8);
 const hit=fittingContact180(hardware173,x0,y0,d.x+(d.gx||0)*nose,d.y+d.gy*nose,d.fitLast180);
 if(!hit||(leaving&&!hit.h.front207&&!hit.h.cabinet515&&!(green&&hit.h.green214)))return false;
 if(leaving)d.em=1;
 const q=fittingRoute180(hit,d.r,d.vol,d.thick,d.gx,d.gy);
 if(green&&q.h.green214&&q.drain){
  q.lip=fittingGreenLip214(hit,d.gx);
  q.frontTime=q.delay=Math.min(.74,q.delay+q.lip.sat+(q.h.v-q.y)*.009);
 }else if(q.h.cabinet515&&q.drain){
  q.frontTime=q.delay=Math.min(.72,q.delay+(q.h.v-q.y)*.014);
 }else if(q.h.front207&&q.drain){
  if(q.h.lip213&&d.latch213!==false){
   q.lip=fittingLip213(hit,d.gx);
   q.frontTime=q.delay=Math.min(.82,q.delay+q.lip.sat+(q.h.v-q.y)*.008)
  }else q.frontTime=q.delay=Math.min(.55,q.delay+(q.h.v-q.y)*.008)
 }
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
 let spot=null;
 if(q.drain&&q.lip){
  spot=fittingLipSpot213(q,W,H,coverHit);
  if(!spot){
   // If a cropped lip ends behind another fitting, try the same local column
   // below that fitting. This cannot snap back across the bolt to the hit.
   const corner={...q,x:q.lip.corner,end:q.lip.corner};
   spot=fittingReleaseSpot180(corner,W,H,coverHit)
  }
 }else if(q.drain)spot=fittingReleaseSpot180(q,W,H,q.h.cabinet515?(x,y)=>coverHit(x,y)||seamHere(x,y)||hard173(x,y):coverHit);
 if(!spot){if(q.drain&&(q.h.front207||q.h.cabinet515||q.lip?.green))fittingPaint180(q,true);d.dead=d.settled=1;return}
 if(spot.base===q.h){q.exit=spot;fittingPaint180(q,true)}
 else{
  fittingPaint180(q,true);
  fittingPaint180({h:spot.base,x:spot.x,y:spot.base.front207?spot.base.y+.4:spot.base.v-1.4,r:q.r*.85,col:q.col,end:spot.x,exit:spot},true)
 }
 if(q.lip&&spot.base===q.h&&spot.y-q.h.v<6){
  const g=baked.x;g.save();g.globalCompositeOperation='source-over';g.strokeStyle=q.col;g.globalAlpha=.78;
  g.lineCap='round';g.lineWidth=Math.max(.56,q.r*.74);g.beginPath();g.moveTo(q.lip.corner,q.h.v-.65);
  g.quadraticCurveTo(spot.x,q.h.v+.35,spot.x,spot.y+.3);g.stroke();g.restore()
 }
 d.fitLast180=spot.base;
 d.x=d.lx=d.alx=spot.x;d.y=d.ly=d.aly=spot.y;
 if(q.lip){
  // The drop is no longer riding the incoming face. The depth-following
  // solver must not snap it back to the original landing column.
  d.gpx=d.gpy=d.gD=undefined;d.lsY=d.lipY=spot.y;d.onF=0;d.over=0;
 }
 d.vol=q.remain;d.srcCell=-1;d.spd=Math.max(4,(d.spd||0)*.48);d.r=Math.max(.45,d.r*.68);
 // Let go under gravity, discarding the incoming sideways deflection.
 const G=gDir();d.gx=G.x;d.gy=G.y;d.kq=0;
 d.stl=d.rBk=d.z0=0;d.lvis=0;d.bdq=null;d.auxA=0;
 // Continue under the fitting. The separately clipped front film remains on the metal.
 if(d.pts&&d.pts.length)d.pts.push(d.x,d.y,-1);
}
