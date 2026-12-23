// A wet mark can put a little colour on the steel ball, but its pickup is
// carried INSIDE the new stroke. Don't blend the two paths into one puddle.
function rollerCrossStep186(state,old,sid,oldColor,top,wet,dist,r){
 const K=clamp;
 if(state.load>0)state.load*=Math.exp(-dist/Math.max(4.6,r*1.72));
 let changed=false;
 if(old>0&&old<sid&&/^#[0-9a-f]{6}$/i.test(oldColor||'')){
  const grey=hex(top);changed=hex(oldColor).reduce((a,v,i)=>a+Math.abs(v-grey[i]),0)>44
 }
 if(!changed){state.wasCross=false;return {cross:false,pigment:state.pigment,mix:Math.min(.23,state.load||0)}}
 if(wet>.26){
  if(state.old!==old||!state.wasCross)state.load=Math.max(state.load,.065+K((wet-.26)/.64)*.135);
  state.load=Math.min(.25,state.load+dist*Math.max(.005,.02/r)*K((wet-.20)/.72));
  state.pigment=oldColor;state.old=old
 }
 state.wasCross=true;
 // The top colour still owns the intersection. Most pickup shows after exit.
 return {cross:true,pigment:state.pigment,mix:Math.min(.095,(state.load||0)*.44)}
}
function rollerCrossInk186(ink,x,y,base){
 if(!stroke||demo||pen.id!=='eptroller3'||pen._cross186===0||ink.chrome||ink.comp!=='source-over'||
    !isOpaqueInk(ink)||!/^#[0-9a-f]{6}$/i.test(base))return base;
 const a=stroke.cross186||(stroke.cross186={load:0,spots:[]}),len=a.x==null?0:Math.hypot(x-a.x,y-a.y);
 a.x=x;a.y=y;
 const old=v126InkAt(x,y),i=inkCell(x,y),radius=Math.max(.8,R()*curScale);
 // Only completed paint feeds the pickup. wetAt also includes the current
 // stroke's flowing reservoir, so use the committed wall wetness instead.
 const rgb=strokeTints151.get(old)||colG[i],s=rollerCrossStep186(a,old,stroke.sid,rgb,base,wg[i]||0,len,radius);
 if(s.cross&&a.spots.length<100&&primeF()*mixF()>.66){
  const last=a.spots.at(-1);
  if(!last||Math.hypot(last.x-x,last.y-y)>Math.max(1.25,radius*.64))a.spots.push({x,y,r:radius*1.22})
 }
 if(wetBlendModern208()&&wetBlendAllowed208(stroke.s,ink,base))return base;
 return s.mix>.007&&s.pigment?mixHex(base,s.pigment,s.mix):base;
}
function finishRollerCross186(ctx){
 const q=stroke?.cross186?.spots;
 if(!q?.length)return;
 const dp=dpr;
 ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=.62;
 ctx.beginPath();
 for(const {x,y,r} of q)ctx.rect((x-r)*dp,(y-r)*dp,2*r*dp,2*r*dp);
 // The actual stroke mask supplies the edge: no bright keyline, filled
 // rectangle, or erasing on either side of the newer mark.
 ctx.clip();ctx.drawImage(stk.c,0,0);ctx.restore();
}

// Loaded round squeezers re-lay the wet film in the direction of the latest
// pass. Leave some of the older wet film at the joint, without drawing
// an outline or restoring the old stroke all the way through. Find contact using committed paint before markLetters.
function roundWetCover187(ink){
 return pen?.squeeze&&pen.tip==='round'&&!pen.metal&&!pen.dauber&&!pen.multi&&
  pen._wetCover187!==0&&(ink===INK.oil||ink===INK.alcpaint||ink===INK.water);
}
// All actual liquid films share paint order. A scratch, etch or dry
// solid is not a liquid. The blade/tip family does not opt a brew out.
function wetOrderInk194(ink){
 return !!(ink&&!ink.solid&&!ink.etch&&pen._wetOrder194!==0&&
   (ink.comp==='source-over'||ink.comp==='multiply'))
}
function wetTransfer194(ink,s){
 if(isDyeInk(ink))return alcoholGlassActive192(s,ink,curCol())?.18:.29;
 if(ink.chrome||ink.future)return .50;
 if(silverDense192(s,ink))return .52;
 if(brightNibPaint191(ink))return .92;
 return .81;
}
function findWetCover187(){
 if(demo||!stroke)return;
 const modern=wetOrderInk194(stroke.ink);
 if(!modern&&(!roundWetCover187(stroke.ink)||stroke.s.wet||primeF()*mixF()<.66))return;
 const r=R(),reach=r*(modern?1.58:1.42)+2;
 if(playOn&&Array.isArray(pen._wetSites187)){
  if(pen._wetSites187.length)stroke.cover187=pen._wetSites187.map(([u,v])=>[u*W,v*H,reach]);
  if(stroke.cover187)stroke.wetOrder194=modern;
  return;
 }
 const p=stroke.pts||[],spacing=Math.max(2,r*.53),hits=[],threshold=modern?.12:.29;
 const isWet=(x,y)=>{
  const old=v126InkAt(x,y);return old>0&&old<stroke.sid&&(wg[inkCell(x,y)]||0)>=threshold
 };
 let lastX=-1e6,lastY=-1e6,prevX=-1e6,prevY=-1e6;
 for(let k=0;k+1<p.length&&hits.length<120;k+=2){
  const x=p[k],y=p[k+1];
  if((x-prevX)**2+(y-prevY)**2<spacing**2*.36)continue;
  prevX=x;prevY=y;
  if((x-lastX)**2+(y-lastY)**2<spacing**2)continue;
  let hit=isWet(x,y);
  if(!hit&&modern&&r>=3){
   const a=Math.max(0,k-2),b=Math.min(p.length-2,k+2),dx=p[b]-p[a],dy=p[b+1]-p[a+1],len=Math.hypot(dx,dy);
   if(len>.25){const f=r*.56/len;hit=isWet(x-dy*f,y+dx*f)||isWet(x+dy*f,y-dx*f)}
  }
  if(!hit)continue;
  lastX=x;lastY=y;hits.push([x,y,reach]);
 }
 if(hits.length){stroke.cover187=hits;stroke.wetOrder194=modern}
}
// The crossing as soft round patches along the line. It used to be square boxes, whose corners showed as a staircase on a wide iPad line.
function coverMask615(X,Y,w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),d=dpr;
 for(const [px,py,r] of stroke.cover187){
  const a=px*d-X,b=py*d-Y,q=r*1.12*d,g=x.createRadialGradient(a,b,q*.62,a,b,q);
  g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.5,'rgba(0,0,0,.45)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(a-q,b-q,q*2,q*2)
 }
 return c
}
function prepareWetCover187(ctx){
 const hits=stroke.cover187;
 if(!hits?.length)return;
 const d=dpr,boxes=hits.map(([x,y,r])=>[
  Math.max(0,Math.floor((x-r)*d)),Math.max(0,Math.floor((y-r)*d)),
  Math.min(stk.c.width,Math.ceil((x+r)*d)),Math.min(stk.c.height,Math.ceil((y+r)*d))
 ]);
 const X=Math.min(...boxes.map(a=>a[0])),Y=Math.min(...boxes.map(a=>a[1]));
 const w=Math.max(...boxes.map(a=>a[2]))-X,h=Math.max(...boxes.map(a=>a[3]))-Y;
 if(w<3||h<3||w*h>2200000)return;
 const tile=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
 const film=tile(),feather=tile(),f=film.getContext('2d'),e=feather.getContext('2d');
 const pull=(c,src)=>c.drawImage(src,X,Y,w,h,0,0,w,h);
 f.save();pull(f,stk.c);{const m=coverMask615(X,Y,w,h);f.globalCompositeOperation='destination-in';f.drawImage(m,0,0);freeC(m);f.globalCompositeOperation='source-over'}
 // The feather supplies a gradual transfer at the nib edge rather than a
 // pencil-like outline. Multiplying by the true stroke and old mask keeps
 // it on the shared wet paint, not on the panel or in starved nib gaps.
 softDraw615(e,stk.c,Math.max(.8,Math.min(2.6,R()*.072))*d,X,Y,w,h,0,0,w,h);
 f.globalCompositeOperation='destination-in';f.drawImage(feather,0,0);pull(f,idm.c);f.restore();freeC(feather);
 const modern=stroke.wetOrder194;
 if(modern&&!playOn){
  const m=wetMaskC(X,Y,w,h,1);
  if(m){f.globalCompositeOperation='destination-in';f.drawImage(m,0,0);freeC(m)}
 }
 ctx.save();
 if(modern){
  // Move some of the earlier wet layer out of the path of the fresh nib.
  // Put the substrate back UNDER that mask, so a multiply dye still has a
  // real backdrop. No white/pale underlay is painted around the actual nib.
  f.globalCompositeOperation='source-in';pull(f,bg.c);
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=wetTransfer194(stroke.ink,stroke.s);
 }else{
  ctx.globalCompositeOperation='destination-out';ctx.globalAlpha=silverDense192(stroke.s,stroke.ink)?.40:.79;
 }
 ctx.drawImage(film,X,Y);ctx.restore();freeC(film);
 if(recCur&&!playOn&&(recCur.wetCover187||recCur.wetOrder194)){
  recCur.wetSites187=hits.map(([x,y])=>[+(x/W).toFixed(6),+(y/H).toFixed(6)]);
 }
 return true;
}
function excludeWetCover187(x,X,Y){
 const hits=stroke.cover187;
 if(!hits?.length)return;
 const m=coverMask615(X,Y,x.canvas.width,x.canvas.height);
 x.save();x.globalCompositeOperation='destination-out';x.globalAlpha=1;x.drawImage(m,0,0);x.restore();freeC(m);
}
