// A soft nib can momentarily bridge the hard peaks of a rough face during
// a fast flick. Keep the centreline and feed unchanged: this is only lost
// transfer into a few very short, irregular patches of the current film.
function roughNibSurface215(s){
 return !s.wet&&!s.glassZone&&(s.id==='night'||s.id==='unit'||s.id==='stairs');
}
function roughNibDrive215(spd,flow,pressure,sat,squeeze){
 const clamp01=v=>Math.max(0,Math.min(1,v));
 if(spd<.82||flow<.29||flow>=1.12||pressure>.85||squeeze&&sat>=.98)return 0;
 return clamp01((spd-.70)/1.44)*(1-.68*clamp01((pressure-.56)/.29))*
  (1-.76*clamp01((flow-.77)/.35))*(squeeze?1-.84*clamp01((sat-.78)/.20):1);
}
function roughNibSample215(st,s,ink,x,y,spd,f,r,rel){
 if(!roughNibSurface215(s)||demo||playOn&&pen._roughSkip215!==1||
    pen.dauber||pen.metal||pen.multi||pen.smooth||pen.brand==='REF'||
    ink.chrome||ink.solid||ink.etch||ink.future||ink.fluid||
    (pen.tip!=='round'&&pen.tip!=='bullet'&&pen.tip!=='chisel'))return;
 const k=roughNibDrive215(spd,f,pressNow,pen.sat??0,pen.squeeze), field=v120Field;
 let o=st.roughNib215;
 if(k<.10||r<1.6||!field||field.id!==s.id){
  if(o){o.x=x;o.y=y;o.travel=0}return;
 }
 if(!o){st.roughNib215={x,y,travel:0,gap:0,marks:[]};return}
 const dx=x-o.x,dy=y-o.y,dd=Math.abs(dx)+Math.abs(dy);
 // Compare a few fixed, spaced positions rather than altering every dab.
 if(dd<2.1)return;
 o.x=x;o.y=y;o.travel+=dd;o.gap=Math.max(0,o.gap-dd);
 if(o.travel<Math.max(16,r*1.55)||o.gap>0||o.marks.length>=17)return;
 const d=Math.hypot(dx,dy),ux=dx/d,uy=dy/d,nx=-uy,ny=ux,b=Math.min(9,r*.67);
 const left=v120Relief(s,x-nx*b,y-ny*b),right=v120Relief(s,x+nx*b,y+ny*b);
 const peak=Math.max(left,right,rel),wind=Math.abs(left-right)*.18;
 if(peak+wind<.069/k)return;
 const side=left>right?-1:1,depth=Math.min(1,(peak+wind)*1.6+k*.32);
 const half=Math.max(1.6,Math.min(22,r));
 const length=Math.max(1.6,Math.min(5.1,1.35+depth*2.15+half*.065));
 o.marks.push([x,y,ux,uy,side,half,length,depth]);
 o.gap=Math.max(27,r*(2.5+depth*.7))+12*depth;
}
function roughNibPolish215(st){
 const a=st.roughNib215?.marks;
 if(!a?.length)return;
 const X=stk.x;
 X.save();X.setTransform(dpr,0,0,dpr,0,0);
 X.globalCompositeOperation='destination-out';X.fillStyle='#000';
 for(const [x,y,ux,uy,side,r,L,k] of a){
  // The skipped edge breaks into a tapered notch, not a strip across the
  // whole line. A second tiny broken point follows the same grain.
  const nx=-uy*side,ny=ux*side;
  const p=(u,v)=>[x+ux*u+nx*r*v,y+uy*u+ny*r*v];
  X.globalAlpha=Math.min(.91,.52+.51*k);
  X.beginPath();
  X.moveTo(...p(-L*.76,1.30));X.lineTo(...p(-L*.49,.78));
  X.lineTo(...p(-L*.23,.49));X.lineTo(...p(-L*.08,.54));
  X.lineTo(...p(L*.24,.16-.29*k));X.lineTo(...p(L*.48,.54));
  X.lineTo(...p(L*.30,.82));X.lineTo(...p(L*.66,1.33));X.closePath();X.fill();
  if(k>.39){
   X.globalAlpha=.34+.22*k;X.beginPath();
   X.ellipse(...p(-L*.72,.45),Math.max(.5,L*.19),Math.max(.37,r*.09),Math.atan2(uy,ux)+side*.32,0,Math.PI*2);X.fill();
  }
 }
 X.restore()
}
