// Smooth painted trim is a shallow lip, not a gap. Catch only a falling bead
// that actually crosses a mapped horizontal rail and only once per rail.
function carriageRailHit182(strips,x0,y0,x1,y1,seen){
 if(y1<=y0)return null;
 let hit=null;
 for(let i=0;i<strips.length;i++){
  const g=strips[i];if(g.a!=='h'||(seen&(1<<i))||y0>=g.y0||y1<g.y0)continue;
  const f=(g.y0-y0)/(y1-y0),x=x0+(x1-x0)*f;
  if(x<g.x0+.45||x>g.x1-.45||hit&&f>=hit.f)continue;
  hit={g,i,f,x}
 }
 return hit
}
function carriageRailPlan182(d,hit){
 const {g,x}=hit,r=Math.max(.48,Math.min(2.2,d.r));
 const room=Math.min(Math.max(0,x-g.x0),Math.max(0,g.x1-x));
 const shift=Math.min(room*.7,3.25,1.1+r*.72)*Math.sign(d.gx||Math.sin((d.ph||1)*4.79)||1);
 const spent=Math.min(d.vol*.26,.055+r*.055);
 return {g,x,r,shift,spent,age:0,hold:.09+Math.min(.12,r*.04+spent*.13)}
}
function carriageRailPaint182(q,ink,drip,carry){
 const g=baked.x,x=q.x,y=q.g.y0,r=q.r;
 const L=Math.min(8,2.1+2.3*r);
 const lo=Math.max(q.g.x0,x-L),hi=Math.min(q.g.x1,x+L);
 g.save();g.globalCompositeOperation='source-over';g.lineCap='round';
 if(drip){
  // A narrow continuation crosses the face of the trim, not a sideways jump.
  g.globalAlpha=.83;g.lineWidth=Math.max(.55,r*.91);g.strokeStyle=ink;
  g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x,y+1,x+q.shift*.8,carry-1.1,x+q.shift,carry);g.stroke();
 }else if(hi-lo>1){
  const sh=g.createLinearGradient(lo,0,hi,0);
  for(const [t,k] of [[0,0],[.27,.24],[.54,.84],[.81,.28],[1,0]])sh.addColorStop(t,rgbaOf(ink,k));
  g.fillStyle=sh;g.beginPath();g.moveTo(lo,y+.15);
  g.bezierCurveTo(lo+L*.6,y-r*.52,hi-L*.5,y-r*.31,hi,y+.12);
  g.bezierCurveTo(hi-L*.6,y+r*.72,lo+L*.64,y+r*.44,lo,y+.15);g.fill()
 }
 g.restore();dirty=true
}
function catchCarriageRail182(d,x0,y0){
 if(!d.em||d.soft||d.wash||d.et||d.led||d.wet||d.ink?.chrome||d.over||d.gy<.68||d.vol<.12||typeof d.col!=='string'||d.col[0]!=='#')return false;
 const strips=tubeStrips();if(!strips)return false;
 const hit=carriageRailHit182(strips,x0,y0,d.x,d.y,d.carriageRails182||0);
 if(!hit||coverHit(hit.x,hit.g.y0+1.25))return false;
 const q=carriageRailPlan182(d,hit);
 q.col=d.lcol&&d.lcol[0]==='#'?d.lcol:d.col;
 d.carriageRails182=(d.carriageRails182||0)|(1<<hit.i);d.rail182=q;
 const g=baked.x;g.save();g.globalCompositeOperation='source-over';g.globalAlpha=.86;g.lineCap='round';g.lineWidth=Math.max(.62,q.r*1.27);g.strokeStyle=q.col;
 g.beginPath();g.moveTo(d.lx??x0,d.ly??y0);g.lineTo(q.x,q.g.y0);g.stroke();g.restore();
 carriageRailPaint182(q,q.col,false);
 d.x=q.x;d.y=q.g.y0;return true
}
function advanceCarriageRail182(d,dt){
 const q=d.rail182;
 if(!tubeStrips()?.includes(q.g)){d.rail182=null;d.dead=d.settled=1;return}
 q.age+=dt;
 const f=sm(clamp(q.age/q.hold));
 if(f<1){d.x=q.x+q.shift*f;return}
 d.rail182=null;d.vol=Math.max(0,d.vol-q.spent);
 const x=q.x+q.shift,y=q.g.y1+1.05;
 if(y>=H||d.vol<.08||coverHit(x,y)){d.dead=d.settled=1;return}
 carriageRailPaint182(q,q.col,true,y);
 d.x=d.lx=d.alx=x;d.y=d.ly=d.aly=y;d.srcCell=-1;d.spd=Math.max(3,(d.spd||0)*.67);
 d.r=Math.max(.48,d.r*.74);d.stl=d.rBk=d.z0=0;d.lvis=0;
 if(d.pts?.length)d.pts.push(x,y,-1);
}

// Roller shutter: called by the iPad variant only. A slat retains a little
// paint on its upper edge and sends the rest on without a sideways jump.
function shutterSlat175(d,slats,dt,all=0/* every slat runs the full width */){
 const y=d.y,x=d.x,py=d.lipY,px=d.slatX175??x;d.lipY=y;d.slatX175=x;
 if(d.dead||d.soft||d.wash||d.et||d.led||d.wet)return;
 const q=d.slatHold175;
 if(q){q.left-=dt;if(q.left>0){d.spd=(d.spd||0)*Math.exp(-24*dt);return}d.r=Math.min(d.r,q.radius);if(d.rBk>d.r)d.rBk=0;d.slatHold175=null}
 if(!d.em||d.gy<.45||py==null||y<=py||d.vol<=.035)return;
 for(let i=0;i<slats.length;i++){
  const ly=slats[i],bit=i<31?1<<i:0/* the van's shutter has more slats than bits */;if(py>=ly||y<ly||((d.slatSeen175||0)&bit))continue;
  const sx=px+(x-px)*(ly-py)/(y-py);if(!all&&!runOverHere({x:sx,y:ly},'gapZone'))continue;
  d.slatSeen175=(d.slatSeen175||0)|bit;
  const r=d.r,first=d.slatR175??(d.slatR175=r),soft=!all&&padRun621()&&!padBig651()/* 651, the owner's picture of the blue shutter: over twenty slats each took paint, width and speed, so runs crinkled and died after two or three. Now a slat is a small catch */,held=Math.min(.075,d.vol*.085,.018+r*.012)*(soft?.22:1);d.vol-=held;
  if(!d.wq)d.wq={x:sx,y:ly-2.4,hz:true,L:Math.min(2.8,1+held*26),w:Math.min(.62,.28+held*5)};
  d.spd=(d.spd||0)*(soft?.72:.46);d.slatHold175={left:Math.min(.09,.037+held*.8)*(soft?.6:1),radius:soft?Math.min(r,Math.max(.24,first*.84,r*.96)):Math.min(r,Math.max(.24,first*.56,r*.78))};break
 }
}
