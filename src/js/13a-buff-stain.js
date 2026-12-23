// WHAT A WIPE LEAVES (after the owner's photos of dye inks being scrubbed off station walls). The first scrub makes a lighter tag
// inside an even, see-through stain with a brushed edge. Every scrub after that takes the stain down and leaves it patchy, and the
// letters thin but stay readable. The rag moves ink about, it never makes more: the stain heads for a strength set by how many times
// the spot has been wiped, how much ink the rag is carrying and how hard the ink bites, instead of piling up with every touch.
function stains600(){return !playOn||pad.stain600===1}
// how far one frame of rubbing counts towards a whole wipe across the spot
function wipeShare600(sl,RW,left){return 1-Math.pow(left,Math.min(1,(sl+.6)/RW))}
// One frame covers a long or a short bit of the wipe, depending on the hand and the phone. Fading each piece in and out along the
// rub makes the pieces add up to one even pull, with no rings or steps where they meet.
function wipeEven600(mk,ax,ay,bx,by,ux,uy,RW,sl,P,D){
 const h=RW*P/2,L=sl*P,top=Math.min(1,(sl+.6)/RW),val=p=>(1-Math.pow(.25,p))/(1-Math.pow(.25,top)),len=L+2*h+4,g=mk.createLinearGradient(ax-ux*(h+2),ay-uy*(h+2),bx+ux*(h+2),by+uy*(h+2));
 if(!(len>4))return;for(let i=0;i<=10;i++){const t=i/10*len-h-2,p=Math.max(0,Math.min(t+h,L)-Math.max(t-h,0))/(2*h);g.addColorStop(i/10,`rgba(0,0,0,${clamp(val(Math.min(top,p+(L<2?top:0))),0,1).toFixed(3)})`)}
 mk.save();mk.globalCompositeOperation='destination-in';mk.globalAlpha=1;mk.fillStyle=g;mk.fillRect(0,0,D,D);mk.restore()
}
// Under the rag a dye line does not fade to grey: what is left of it is thin, bright dye in the shape of the letters.
function thinDye600(tx,mask,X0,Y0,D,col,amt){
 const t=tcan(D,'ragThin600'),x=t.x;x.globalCompositeOperation='copy';x.drawImage(idm.c,X0,Y0,D,D,0,0,D,D);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,D,D);
 x.globalCompositeOperation='source-over';tx.globalCompositeOperation='source-atop';tx.globalAlpha=amt;tx.drawImage(t.c,0,0);tx.globalAlpha=1;tx.globalCompositeOperation='source-over'
}
function stainTarget600(pass,bm,dye,load){
 const n=Math.max(0,pass-1),g=bm?bm.ghost:.5,h=bm?bm.hold:.4,bite=clamp((h-.95)/.03),carry=1-Math.exp(-3.4*Math.max(0,load));
 return carry*(dye?.15+.13*clamp(g+h*.4)+.16*bite+(.59-.10*bite)*Math.exp(-n*.44):.10+(.25+.16*(bm?bm.smear:.6))*Math.exp(-n*.38)/* paint smudges across the wall too: at under half this the owner saw it just disappear */)
}
// share of the letters one wipe takes: the loose top comes away with the first, then each one gets a little less
function wipeLift600(pass,bm,s){
 const h=bm?bm.hold:.4,first=clamp(2-pass);return (.38*first+(.31-.17*h)*(1-first))*(1-.75*clamp((h-.95)/.03))*(1-.5*clamp(s.absorb||0))
}
// Cloth pulls some places cleaner than others, more so the longer it goes on.
function stainPatch600(x,y,pass){return 1-(.10+.34*(1-Math.exp(-Math.max(0,pass-1)*.5)))*sm(clamp((noise522(x/74,y/52,911)-.30)/.40))}
// Thinned dye is brighter than the line it came from. A black dye is mostly violet once it is thin.
const rich600=v=>{const m=(v[0]+v[1]+v[2])/3,k=Math.max(...v)-Math.min(...v)<110?1.7:1.15;return '#'+v.map(q=>Math.round(clamp(m+(q-m)*k,0,255)).toString(16).padStart(2,'0')).join('')};
function stainColour600(c){
 if(typeof c!=='string'||c[0]!=='#')return c;const v=hex(c),hi=Math.max(...v),lo=Math.min(...v);
 /* a strong dye is nearly black on the wall, but still wipes out in its own colour */if(hi<75&&hi-lo>=22)return rich600(v.map(q=>q*186/hi));
 return hi<75?mixHex(c,'#4b329c',.42):mixHex(rich600(v),smearLift(rich600(v)),.45)
}
// The violet looks black on the wall, but it is a violet dye and wipes out as one.
function wetDye600(bm,pad){if(bm){pad.vio600=bm.hold>.965&&bm.tint?bm.tint:null}return pad.vio600||stainColour600(pad.col)}
