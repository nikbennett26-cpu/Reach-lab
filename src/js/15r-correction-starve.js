// CORRECTION PEN RUNNING OUT (reference: four of Nik's own photos). The metal end is a
// ball in a socket. Fed well, fluid wraps right round it and lays one solid white
// line. As the feed drops the ball wipes its own middle clean, so the fluid is dragged
// along in two rails with a bare channel between them. Starve it further and the rails
// neck in and out like twisted rope, then snap into a string of small pointed beads,
// each still hollow in the middle. A slow hand gives the fluid time to close up again,
// so bends and stops stay solid. What does come out is always full strength white.
// The 2 mm metal tip squeezer has the same ball, so it runs out the same way whatever it is filled with.
function fluidPen531(p){return !!p&&!demo&&tool==='draw'&&!!p.metal&&p.tip==='needle'&&(p.ink==='fluid'?!playOn||p._fluid531===1:!p.multi&&!!INK[p.ink]&&!INK[p.ink].solid&&!INK[p.ink].etch&&(!playOn||p._ballTip532===1))}
// 0 with plenty in the barrel, 1 on its last drops. Letting go of the squeeze starves it too.
function fluidLow531(p){
 const life=p.life??1,empty=Math.pow(clamp((.46-life)/.40),.8),slack=.42*clamp((.24-(p.sat??0))/.24),dry=.5*clamp((p.tipDry||0)-.2);
 return clamp(1-(1-empty)*(1-slack)*(1-dry))
}
// The gap comes in well before the line breaks up: from about four fifths full on quick
// lines, a little wider and more often as it drops. Only the gap uses this, not the beads.
function fluidGap531(p){
 if(playOn&&p._gapEarly533!==1)return 0;
 return Math.pow(clamp((.84-(p.life??1))/.50),.6)
}
// How starved the ball is right here. film: what is still riding on the ball, 0..1.
function fluidStarve531(low,fast,film,wander){return Math.max(0,low*(.11+.92*fast)*(1.12-.30*film)+.46*low*(.25+.75*fast)*(wander-.5))}
// Shape of the line at one point. half and channel are shares of the half width.
function fluidShape531(S,t,wide,G=S){
 const ease=k=>{const v=clamp(k);return v*v*(3-2*v)},c=ease((G-.17)/.20),b=clamp((S-.46)/.34);
 // A bead is a blunt little pad, fullest just behind its leading end, then bare wall.
 const P=q=>{q-=Math.floor(q);if(q>.74)return 0;const u=Math.pow(q/.74,.86)*2-1;return Math.pow(1-Math.pow(Math.abs(u),2.4),.72)};
 const neck=b*1.12,side=q=>Math.max(0,1+.22*b-neck*(1-P(q))-.10*b),l=side(t),r=side(t+.20*(1-b)*Math.min(1,b*4));
 // A thin line in a wet stroke, wider as the ball dries; in a bead only a small eye.
 const open=c*(.09+.12*wide+.08*clamp((G-.30)/.30))*(b>0?1-b*(1-.62*clamp((P(t)-.72)/.28)):1);
 return {l,r,open}
}
function fluidLay531(x,y,spd){
 if(!fluidPen531(pen)||!stroke)return false;
 const X=stk.x,hw=R()*curScale,F=stroke.fluid531||(stroke.fluid531={x,y,run:0,t:0,k:1,film:1,v:0,o:0,seed:Math.imul(_drySeed524+77,2654435761)&0xfffff});
 const dx=x-F.x,dy=y-F.y,d=Math.hypot(dx,dy);
 if(d<.05){if(!F.run){X.beginPath();X.arc(x,y,hw,0,TAU);X.fill()}return true}
 const low=F.low=fluidLow531(fluidReal531||pen);
 F.v+=((stroke.v||0)-F.v)*(1-Math.exp(-d/(hw*5)));
 const fast=clamp((F.v-.14)/1.15);
 // The ball carries a little fluid with it. A long quick pull uses that up.
 F.film=clamp(F.film-d*.0042*fast+(1-F.film)*(1-Math.exp(-d*(1-fast)*.03)));
 F.run+=d;
 const wander=noise522(F.run/(hw*17),1,F.seed),early=fluidGap531({life:(fluidReal531||pen).life,_gapEarly533:pen._gapEarly533}),S=fluidStarve531(low,fast,F.film,wander),wide=noise522(F.run/(hw*9),5,F.seed);
 F.t+=d/(hw*2*(1.9+1.1*fast)*F.k);if(F.t>=1){F.t-=Math.floor(F.t);F.k=.72+.75*noise522(F.run*.37,9,F.seed)}
 const m=fluidShape531(S,F.t,wide,Math.max(S,Math.min(.44,fluidStarve531(early,fast,F.film,wander))));
 // As the ball lifts off, the two rails run back together into one rounded point.
 if(tipScale<.98)m.open*=clamp((tipScale-.72)/.26);
 const ux=dx/d,uy=dy/d;
 // Settle the direction, so the two rails never jitter against each other.
 F.ux=F.ux===undefined?ux:F.ux+(ux-F.ux)*.35;F.uy=F.uy===undefined?uy:F.uy+(uy-F.uy)*.35;
 const q=Math.hypot(F.ux,F.uy)||1,nx=-F.uy/q,ny=F.ux/q,mid=(noise522(F.run/(hw*14),13,F.seed)-.5)*.30*Math.min(1,m.open/.2),
  A=-hw*m.l,B=hw*m.r,c0=hw*(mid-m.open),c1=hw*(mid+m.open),old=F.rails;
 // Each rail runs from the outside of the line in to the edge of the channel.
 const rails=m.open*hw>.22&&B-A>hw*.55?[[A,Math.max(A+.12*hw,c0)],[Math.min(B-.12*hw,c1),B]]:B-A>hw*.16?[[A,B]]:[];
 X.save();X.lineCap='round';X.strokeStyle=X.fillStyle;
 for(let i=0;i<rails.length;i++){
  const [a,b]=rails[i],w=Math.max(.3,b-a),o=(a+b)/2,back=old&&old.length===rails.length?(old[i][0]+old[i][1])/2:o;
  X.lineWidth=w;X.beginPath();X.moveTo(F.x+(F.nx??nx)*back,F.y+(F.ny??ny)*back);X.lineTo(x+nx*o,y+ny*o);X.stroke()
 }
 X.restore();
 F.rails=rails;F.nx=nx;F.ny=ny;F.x=x;F.y=y;return true
}
// Where the ball leaves the wall the rails meet round it, never two open prongs.
function closeRails531(){
 const F=stroke?.fluid531;if(!F||!F.run||F.rails?.length!==2)return;
 const a=F.rails[0][0],b=F.rails[1][1],o=(a+b)/2,X=stk.x;
 X.beginPath();X.arc(F.x+F.nx*o,F.y+F.ny*o,(b-a)/2,0,TAU);X.fill()
}
// The older squeezer effects see a pen that feeds properly: no grey film, no splats.
function fedFluid531(run){
 const p=pen,l=p.life,s=p.sat,t=p.tipDry||0;
 const outer=fluidReal531;fluidReal531={life:l,sat:s,tipDry:t};
 const L=Math.max(l??1,.6),S=Math.max(s??0,.45);p.life=L;p.sat=S;p.tipDry=0;
 try{return run()}finally{
  fluidReal531=outer;
  const used=L-p.life;p.life=used>0?Math.max(0,(l??1)-used):l;p.sat=Math.max(0,Math.min(Math.max(s??0,satCap()),(s??0)+(p.sat-S)));p.tipDry=Math.max(0,t-.002);
  if((l??1)>.15&&p.life<=.15)toast('Running low — the ball is starting to drag');if(l>0&&p.life===0)toast('Empty. Time for a new pen')
 }
}
let fluidReal531=null;
