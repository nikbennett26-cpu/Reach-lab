
// A FAST HAND OUTRUNS THE INK (owner's photo: black on white). Above a certain speed the feed can't keep up, and one to three long
// clean gaps open along the line. They follow the nib, sit where it moves furthest (the outside of a curve) and close as the hand
// slows. Speed, pressure, squeeze, ink, nib width, curve and wall decide it, never chance: the same move gives the same line.
function gapPen577(p){
 if(!dryPen524(p)||playOn&&p._speedGap577!==1||p.metal||p.tip==='needle'||p.tip==='roller'||fluidPen531(p))return false;
 const k=INK[p.ink];return !(k.chrome||k.future)
}
// How starved the nib is, 0 to 1, at this speed in screen points a millisecond.
function starve577(v,p,press,rough,dye){
 const fed=.80+.42*clamp(press)+(p.squeeze?.55*clamp((p.sat??0)-.7,0,.8):p.valve?.35*clamp((p.flow??1)-.4):.12),
  from=1.55*fed*(dye?1.08:.92)*Math.pow(10/Math.max(4,Math.min(26,p.w||10)),.22)*(1-.35*clamp(rough));
 return Math.pow(clamp((v-from)/(1.75*fed)),1.15)
}
// Run after each bit of line: the starving builds and fades over a few nib widths, like ink in a foam does.
function trackGap577(a,b){
 if(!stroke)return 0;const d=Math.hypot(b.x-a.x,b.y-a.y);if(d<.05)return stroke.gap577||0;
 if(!gapPen577(pen)||stroke.s&&stroke.s.wet)return stroke.gap577=0;
 const rw=Math.max(2,R()),ux=(b.x-a.x)/d,uy=(b.y-a.y)/d;stroke.gapRun577=(stroke.gapRun577||0)+d;
 if(stroke.gapU577){const [qx,qy]=stroke.gapU577,turn=Math.atan2(qx*uy-qy*ux,qx*ux+qy*uy),e=1-Math.exp(-d/(rw*2.2));stroke.gapBend577=(stroke.gapBend577||0)+(clamp(turn/d*rw,-1,1)-(stroke.gapBend577||0))*e}
 stroke.gapU577=[ux,uy];
 // The first few nib widths are laid by a full foam.
 const full=sm(clamp((stroke.gapRun577-rw*1.5)/(rw*5))),want=starve577((stroke.v||0)*4/MM,pen,pressNow,(stroke.s&&stroke.s.rough)||0,!!DYEINK[pen.ink])*full,
  was=stroke.gap577||0,now=was+(want-was)*(1-Math.exp(-d/(rw*(want>was?2.6:1.8))));
 return stroke.gap577=now<.004?0:now
}
// The weak threads of this nib: broad lanes that wander slowly, with a little tooth on their edges.
// u runs across the nib from -1 to 1, r along the line in nib widths.
function lane577(u,r,seed){return .70*noise522(u*2.1+9,r*.085,seed)+.22*noise522(u*5.2+31,r*.20,seed+5)+.08*noise522(u*15+7,r*1.3,seed+11)}
// Where the nib runs dry first: its weakest lanes, the rim, and above all the outside of a turn.
function weak577(u,r,bend,seed){return lane577(u,r,seed)+.30*clamp(bend*7,-1,1)*u-.05*u*u}
// The level that leaves a set share of the nib bare right here, so gaps open and close but a line never vanishes.
const GAPU577=33;
function gapLevel577(g,r,bend,seed){
 const a=[];for(let i=0;i<GAPU577;i++)a.push(weak577(i/16-1,r,bend,seed));a.sort((x,y)=>x-y);
 const t=.44*clamp(g)*GAPU577;if(t<1)return a[0]-.05*(1-t);const k=Math.min(GAPU577-2,t-1|0),m=t-1-k;return a[k]+(a[k+1]-a[k])*m
}
