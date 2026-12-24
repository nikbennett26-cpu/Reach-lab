
// A FAST HAND OUTRUNS THE INK (owner's photo: black on white). Above a certain speed the feed can't keep up, and one to three long
// clean gaps open along the line. They follow the nib, sit where it moves furthest (the outside of a curve) and close as the hand
// slows. Speed, pressure, squeeze, ink, nib width, curve and wall decide how much and where. Whether a fast line streaks at all is
// down to luck (the owner's wish): about one tag in four never does, and in the others roughly two fast lines in three.
// 0 = this line stays solid, otherwise how strongly it streaks. Drawn once per line, before it starts, and kept in its recording.
let gapLuck577=null,gapTag577=null,gapEnd577=0;
function luck577(){
 if(playOn)return pen&&pen._gapLuck577!=null?pen._gapLuck577:1;
 if(gapLuck577===null){if(gapTag577===null||performance.now()-gapEnd577>7000)gapTag577=Math.random()<(calm612()?.5:.75);gapLuck577=gapTag577&&Math.random()<(calm612()?.4:.65)?+(.65+.5*Math.random()).toFixed(2):0}
 return gapLuck577
}
// White and yellow paint thinning to long fibres under its thick top edge. The owner loves it but not on every line: on the iPad about half
// the lines show it, some faintly, some clearly (0 = solid). Kept in the recording.
let filmLuck614=null;
function film614(){
 if(playOn)return pen&&pen._lightFilm614||0;
 if(filmLuck614===null)filmLuck614=Math.random()<.55?+(.4+.45*Math.random()).toFixed(2):0;
 return filmLuck614
}
function lineDone577(){if(!playOn){gapLuck577=filmLuck614=waxKind642=null;gapEnd577=performance.now()}}
function gapPen577(p){
 if(p&&p.id==='white56'&&!demo)return false;/* this paint is too wet to split: a quick line is only thinner */
 if(!dryPen524(p)||playOn&&p._speedGap577!==1||p.metal||p.tip==='needle'||p.tip==='roller'||fluidPen531(p))return false;
 const k=INK[p.ink];return !(k.chrome||k.future)
}
// How starved the nib is, 0 to 1, at this speed in screen points a millisecond.
function starve577(v,p,press,rough,dye){
 const fed=.80+.42*clamp(press)+(p.squeeze?.25*clamp((p.sat??0)-.7,0,.8):p.valve?.35*clamp((p.flow??1)-.4):.12),
  from=.80*fed*(dye?1.08:.92)*Math.pow(10/Math.max(4,Math.min(26,p.w||10)),.22)*(1-.35*clamp(rough));
 return Math.pow(clamp((v-from)/(1.25*fed)),1.15)
}
// The same hand covers more of an iPad's bigger screen in the same time. Judged like a phone, ordinary writing there counted as fast and
// nearly every line split into dry strips. (Older recordings keep the pace they were made with.)
function screenPace610(){return playOn&&pen._evenPencil607!==1?1:Math.max(1,Math.sqrt(Math.min(W,H)/390))}
// THE IPAD DRAWS CALMER (the owner, on white paint: "scratchy and too often"). A line there is wide enough to see every mark, and Safari has
// no canvas blur to soften them. So on a big screen: splits are rare, wide-edged and never at the rim, a worn nib barely frays,
// light paint gets no comb marks, and a quick line keeps nearly all its paint for drips.
function calm612(){return screenPace610()>1.2}
// Run after each bit of line: the starving builds and fades over a few nib widths, like ink in a foam does.
function trackGap577(a,b){
 if(!stroke)return 0;const d=Math.hypot(b.x-a.x,b.y-a.y);if(d<.05)return stroke.gap577||0;
 if(!gapPen577(pen)||stroke.s&&stroke.s.wet)return stroke.gap577=0;
 const rw=Math.max(2,R()),ux=(b.x-a.x)/d,uy=(b.y-a.y)/d;stroke.gapRun577=(stroke.gapRun577||0)+d;
 if(stroke.gapU577){const [qx,qy]=stroke.gapU577,turn=Math.atan2(qx*uy-qy*ux,qx*ux+qy*uy),e=1-Math.exp(-d/(rw*2.2));stroke.gapBend577=(stroke.gapBend577||0)+(clamp(turn/d*rw,-1,1)-(stroke.gapBend577||0))*e}
 stroke.gapU577=[ux,uy];
 // The first few nib widths are laid by a full foam.
 const full=sm(clamp((stroke.gapRun577-rw)/(rw*3))),want=starve577((stroke.v||0)*4/MM/(calm612()?screenPace610()*1.3:screenPace610()),pen,pressNow,(stroke.s&&stroke.s.rough)||0,!!DYEINK[pen.ink])*full*luck577(),
  was=stroke.gap577||0,now=was+(want-was)*(1-Math.exp(-d/(rw*(want>was?2.6:1.8))));
 return stroke.gap577=now<.004?0:now
}
// The weak threads of this nib: broad lanes that wander slowly, with a little tooth on their edges.
// u runs across the nib from -1 to 1, r along the line in nib widths.
function lane577(u,r,seed){if(calm612())return .84*noise522(u*1.7+9,r*.06,seed)+.16*noise522(u*4+31,r*.11,seed+5);return .70*noise522(u*2.1+9,r*.085,seed)+.22*noise522(u*5.2+31,r*.20,seed+5)+.08*noise522(u*15+7,r*1.3,seed+11)}
// Where the nib runs dry first: its weakest lanes, the rim, and above all the outside of a turn.
function weak577(u,r,bend,seed){return lane577(u,r,seed)+(calm612()?.12*clamp(bend*7,-1,1)*u+.9*Math.max(0,Math.abs(u)-.55):.30*clamp(bend*7,-1,1)*u-.05*u*u)}
// The level that leaves a set share of the nib bare right here, so gaps open and close but a line never vanishes.
const GAPU577=33;
function gapLevel577(g,r,bend,seed){
 const a=[];for(let i=0;i<GAPU577;i++)a.push(weak577(i/16-1,r,bend,seed));a.sort((x,y)=>x-y);
 const t=.44*clamp(g)*GAPU577;if(t<1)return a[0]-.05*(1-t);const k=Math.min(GAPU577-2,t-1|0),m=t-1-k;return a[k]+(a[k+1]-a[k])*m
}
