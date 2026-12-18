// A nib crosses the surfaces in the photo without moving the pointer or slowing
// the event path. Only stamp contact changes, never ink chemistry or drip flow.
let mat206Layout=null;
function material206Geometry(s){
 if(s.id!=='shop'&&s.id!=='reddoor')return null;
 const b=bands[0],im=phFor(s.id);
 if(!b||b.s.id!==s.id||!im)return null;
 if(mat206Layout?.b===b&&mat206Layout.im===im&&mat206Layout.w===W&&mat206Layout.h===H)
  return mat206Layout;
 const q=photoRect(s.id,im,b.w,b.h),wide=im.width>im.height;
 // Edges of the actual pane, not the reflected panels and masonry in the photo.
 const z=s.id==='shop'?
  (wide?[[487,37,2015,1271]]:[[133,0,739,1380]]).map(v=>v.map((p,i)=>i&1?b.y+q.y+p/im.height*q.h:b.x+q.x+p/im.width*q.w)):
  (glassZones()||[]);
 return mat206Layout={b,im,w:W,h:H,z,wide};
}
function material206Dist(z,x,y,side){
 const [l,t,r,b]=z,ds=[x-l,y-t,r-x,b-y];
 // There is no visible top or right frame in the portrait Shop crop.
 if(side===1)ds[1]=ds[2]=Infinity;
 if(ds.every(v=>v>=0))return Math.min(...ds);
 const dx=Math.max(0,l-x,x-r),dy=Math.max(0,t-y,y-b);
 return -Math.hypot(dx,dy);
}
function material206Patch(d,metal,w,rel,x,y){
 if(!Number.isFinite(d)||d<-w||d>7)return null;
 const seal=sm(clamp(1-Math.abs(d+.1)/5.7));
 const face=metal?sm(clamp((-d-1.7)/5))*sm(clamp((d+w)/5)):0;
 if(seal<.004&&face<.004)return null;
 // Subtle visual grip in the rubber band; then the frame's photographed
 // tooth shows through the film. The nib is free again inside the pane.
 const grain=clamp(.5+rel*.84+.18*Math.sin(x*.81+y*.69)*Math.sin(x*.23-y*.36));
 return {scale:1+.055*seal-.024*face,
  coat:1-.068*seal-face*(.028+.082*grain),rough:face}
}
function material206Contact(s,x,y){
 if(!stroke||demo||pen._material206===0||s.wet||pen.metal||pen.multi||
    (pen.tip!=='round'&&pen.tip!=='chisel'))return null;
 if(s.id!=='shop'&&s.id!=='reddoor')return null;
 const m=material206Geometry(s);if(!m?.z.length)return null;
 let d=Infinity;
 for(const z of m.z){
  if(x<z[0]-22||x>z[2]+22||y<z[1]-22||y>z[3]+22)continue;
  const v=material206Dist(z,x,y,s.id==='shop'&&!m.wide?1:0);
  if(Math.abs(v)<Math.abs(d))d=v;
 }
 if(d<-17||d>7)return null;
 // Shop keeps its protective frame occlusion. The visible painted contact
 // is on the Red Door's existing paintable trim, not on Shop pipes or props.
 const frame=s.id==='reddoor'&&!s.glassZone;
 return material206Patch(d,frame,17,frame?v120Relief(s,x,y):0,x,y);
}
