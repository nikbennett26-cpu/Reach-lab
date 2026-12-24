// RUNS THAT CARRY ON OVER THE VAN'S TRIM (the owner: "ink can kink and run down the frame on the side view and run off the yellow bar etc").
// The pen never marks the trim, only a run does. Each face stands a little proud of the one above, so a run collects along the lip, slips sideways,
// goes down the face and hangs at its foot. Every step costs ink: most stop on the way and only the heavy ones drop off the end.
// Faces are [top, foot, 1 if only a shallow ridge] in photo pixels; land is where a falling drop ends up.
const VANFACE626={
 van:{face:[[1309,1335],[1340,1361],[1381,1435]],bracket:[[171,200],[618,646]],bracketFoot:1352,land:()=>1546},
 vanL:{face:[[796,813],[813,833,1]],land:(x,k)=>{const a=Math.abs(x-980);return a<136?960-Math.sqrt(140*140-a*a):938+62*k}}
};
function vanMap626(){const b=bands&&bands[0];if(!b||b.s.id!=='van')return null;const im=phFor('van');if(!im)return null;const q=photoRect('van',im,b.w,b.h),k=q.w/im.width;return{V:VANFACE626[PHI.vanL&&W>H?'vanL':'van'],k,x:x=>(x-b.x-q.x)/k,y:y=>(y-b.y-q.y)/k,Y:y=>b.y+q.y+y*k}}
function vanFaces626(V,px,py){
 const br=V.bracket&&V.bracket.some(([a,b])=>px>=a-1&&px<=b+1);let F=V.face.map(f=>f.slice());
 if(br){F[0]=[1297,V.bracketFoot];F[1]=[V.bracketFoot,F[1][1]]}
 return F.filter(f=>f[1]>py+1)
}
// Called when a run reaches the edge of the white. Its last part becomes a run of its own, drawn in front of the trim.
function vanOver626(d){
 if(d.van626||d.soft||d.wash||d.et||d.led||!d.em||!(d.gy>.6)||!(d.vol>.05)||typeof d.col!=='string'||d.col[0]!=='#')return;
 const m=vanMap626();if(!m)return;const px=m.x(d.x),py=m.y(d.y),F=vanFaces626(m.V,px,py),top=m.V.face[0][0];if(!F.length||py<top-16)return;/* only at the foot of the white, not at a side rail */
 const e=noise522(d.x*.61,d.y*.07,91),r=Math.max(.75,Math.min(2.6,(d.r||1)*.95));
 drips.push(Object.assign({},d,{settled:1,dead:0,pts:[],em:0,lvis:0,srcCell:-1,sid:0,stl:0,_run:1,t0:0,wq:null,
  van626:{F,i:0,st:'lip',t:0,x:d.x,y:m.Y(Math.max(py,F[0][0])),r,vol:Math.min(1.5,d.vol)*(.75+.5*e),v:Math.max(9,Math.min(34,d.spd||12)),dry:.5+4.2*Math.pow(noise522(d.x*1.7,d.y*.3,113),2.4)/* some dry up part-way */,col:d.lcol&&d.lcol[0]==='#'?d.lcol:d.col,e,met:metalRun675(d)}}))
}
function vanInk626(q,fn){need(overL);overOn=true;const x=overL.x;x.save();x.setTransform(dpr,0,0,dpr,0,0);x.globalCompositeOperation='source-over';x.globalAlpha=1;x.fillStyle=x.strokeStyle=q.col;x.lineCap=x.lineJoin='round';fn(x);x.restore();dirty=true;
 if(q.met){const g=need(metal).x;for(const [op,a] of [['destination-out',1],['source-over',.8]]){g.save();g.setTransform(dpr,0,0,dpr,0,0);g.globalCompositeOperation=op;g.globalAlpha=a;g.fillStyle=g.strokeStyle=q.col;g.lineCap=g.lineJoin='round';fn(g);g.restore()}metalOn=true;shineDirty=true;vanMet675=true}}
// silver runs shine on the trim too: they are drawn in front of everything, so their share of the light goes on after them
let vanMet675=false;
function vanShine675(x){if(!vanMet675||!metalOn)return;const m=vanMap626();if(!m)return;x.save();x.beginPath();x.rect(0,Math.round(m.Y(m.V.face[0][0])*dpr),x.canvas.width,x.canvas.height);x.clip();drawShine(x);x.restore()}
// a run bending over a lip: it gathers, leans to one side and goes on, always round, never a corner
function vanBend626(x,q,x0,y0,x1,y1,w0,w1,soft){
 const n=14,L=y1-y0;x.beginPath();for(let i=0;i<=n;i++){const t=i/n,u=1-t,px=u*u*u*x0+3*u*u*t*(x0+(x1-x0)*.12)+3*u*t*t*(x0+(x1-x0)*.96)+t*t*t*x1,py=y0+L*(t*.75+.25*t*t),g=Math.exp(-Math.pow((t-.36)/.26,2)),w=(w0+(w1-w0)*t)*(1+g*(soft?.22:.62));x.moveTo(px+w,py);x.arc(px,py,w,0,TAU)}x.fill();
 if(!soft){const c=x0+(x1-x0)*.42,a=q.r*(.95+.5*q.e)+Math.abs(x1-x0)*.42;x.beginPath();x.ellipse(c,y0+L*.24,a,q.r*.46,0,0,TAU);x.fill()}
}
function advanceVan626(d,dt){
 const q=d.van626,m=vanMap626();if(!m){d.dead=1;return}q.t+=dt;const f=q.F[q.i],soft=f[2],h=n=>noise522(q.x*.43+n*5.1,q.i*3.7+n,97),w=()=>Math.max(.5,q.r*(.44+.24*Math.min(1,q.vol)));
 if(q.st==='lip'){
  if(!q.on){q.on=1;const a=h(1)*2-1;q.slip=Math.sign(a||1)*q.r*(soft?.25+.5*Math.abs(a):.7+2.1*Math.abs(a));q.hold=soft?.04:.12+.24*h(3)+.08*q.r;q.x0=q.x;q.y=m.Y(f[0]);
   if(!soft)vanInk626(q,x=>{x.beginPath();x.ellipse(q.x,q.y+q.r*.35,q.r*(1.0+.5*q.e),q.r*.6,0,0,TAU);x.fill()})}
  if(q.t<q.hold)return;const y1=Math.min(m.Y(f[1]),q.y+q.r*(soft?1.8:3.4)),w1=w();q.x=q.x0+q.slip;vanInk626(q,x=>vanBend626(x,q,q.x0,q.y-.5,q.x,y1,w1*1.15,w1,soft));
  q.vol-=soft?.015:.04+.02*q.r;q.on=0;q.st='run';q.t=0;q.w0=w1;q.y=y1;return}
 if(q.st==='run'){
  const Y1=m.Y(f[1]),y0=q.y,x0=q.x;q.y=Math.min(Y1,q.y+q.v*(.45+.55*Math.min(1,q.vol*1.6))*dt);q.x+=(noise522(q.y*.13,q.e*50,103)-.5)*.3*(q.y-y0);const len=q.y-y0;q.vol-=len*(.0052+.0012*q.r)*q.dry;
  q.w0+=(w()-q.w0)*Math.min(1,len/(3+q.r*2));vanInk626(q,x=>{x.lineWidth=2*q.w0;x.beginPath();x.moveTo(x0,y0-.4);x.lineTo(q.x,q.y);x.stroke()});
  if(q.vol<.035){/* dried up on the way: a small round tip */vanInk626(q,x=>{x.beginPath();x.ellipse(q.x,q.y,q.w0*1.22,q.w0*1.6,0,0,TAU);x.fill()});d.dead=1;return}
  if(q.y>=Y1-.01){q.st='foot';q.t=0;q.hold=soft||q.F[q.i+1]?.[2]?0:.16+.40*h(6)}return}
 if(q.st==='foot'){
  const next=q.F[q.i+1],flat=next&&next[2];if(!q.on){q.on=1;if(!flat){const s=q.w0*(1.25+.45*h(7));vanInk626(q,x=>{x.beginPath();x.ellipse(q.x,q.y-s*.55,s,s*1.15,0,0,TAU);x.fill()})}}/* it swells where the face ends */
  if(q.t<q.hold)return;q.on=0;q.t=0;
  if(next&&q.vol>(flat?.05:.10+.10*h(8))){q.vol-=flat?0:.04;q.i++;q.st='lip';return}
  /* the end of the road: what is left hangs there, and drops if there is enough of it */
  const b=q.w0*(1.25+.6*Math.min(1,q.vol*2));vanInk626(q,x=>{x.beginPath();x.moveTo(q.x-b*.8,q.y-b*.7);x.bezierCurveTo(q.x-b*.7,q.y+b*.3,q.x-b*.85,q.y+b*1.2,q.x,q.y+b*1.3);x.bezierCurveTo(q.x+b*.85,q.y+b*1.2,q.x+b*.7,q.y+b*.3,q.x+b*.8,q.y-b*.7);x.fill()});
  if(!next)for(let n=Math.min(3,Math.floor(q.vol/.13+h(9)*.6)),i=0;i<n;i++){const c=falls.length;dropFall(q.x,q.y+b*1.2,Math.max(.9,Math.min(2.3,b*(1.2-.16*i))),q.col);if(falls.length>c){const g=falls[falls.length-1];g.hang=.25+i*(.7+.8*h(10+i));g.land626=m.Y(m.V.land(m.x(q.x),h(12+i)))}}
  d.dead=1}
}
// A drop that has reached the bumper or the road leaves a small flat mark.
function vanLand626(f){
 const r=f.r,e=noise522(f.x*.9,f.land626*.3,107);vanInk626({col:f.col},x=>{x.globalAlpha=.86;x.beginPath();x.ellipse(f.x,f.land626,r*(1.25+.9*e),r*(.42+.2*e),0,0,TAU);x.fill();for(let i=0;i<3;i++){const k=noise522(f.x+i*9,e*31,109);if(k<.45)continue;x.beginPath();x.ellipse(f.x+(i-1)*r*(2+2.4*k),f.land626+(k-.6)*r*1.6,r*.28*k+.25,r*.16*k+.18,0,0,TAU);x.fill()}})
}
