// RZ30 PAINT (reference: nine real RZ30 / PX-30 silver tags). This is a dense xylene
// paint through a broad hard felt, not a thin fill for a squeezer. A fresh nib lays
// one solid, satin coat: the wall never shows through, crossings do not build up and
// all you see are faint brush lines. A nib that has done a lot of work still covers,
// but its fibres have parted: fine lines run the length of the stroke, the edges
// split, and it lands and lifts like a small brush.
function solid530(p){return !!p&&p.id==='bpm85'&&!demo&&(!playOn||p._rzPaint530===1)}
function rzWear530(p){return clamp(Math.max((p.fray||0)*1.4,((p.round||0)-.22)/.62,(p.mush||0)*1.1))}
// How well the paint covers. Only a pen that needs shaking or pumping goes thin.
function rzCover530(feed){return .90+.095*clamp((feed-.45)/.35)}
// u: distance across the nib and r: along the stroke, both in screen points.
function rzFibre530(u,r,w,seed){
 const fine=.62*noise522(u/1.05,r/90,seed)+.38*noise522(u/.62,r/34,seed+3),wide=noise522(u/3.1,r/150,seed+9),k=1-.55*(1-w);
 const line=clamp((.40-fine+.10*(wide-.5))/.16);
 return {shade:line*(.07+.27*w),gap:clamp((.235-fine+.20*(.42-wide))/.10)*w*.50*k}
}
function rzFinish530(s){
 if(!solid530(pen)||!stroke||!s||s.wet)return false;
 _rzLast530=stroke.sid||1;const Q=stroke.pts||[],m=Q.length;if(m<6)return false;
 const W=rzWear530(pen),width=2*R()*curScale,q=Math.min(1,1.6/dpr),D=dpr*q,X=Math.max(0,Math.floor(stroke.x0*dpr)-3),Y=Math.max(0,Math.floor(stroke.y0*dpr)-3),
  fw=Math.min(stk.c.width,Math.ceil(stroke.x1*dpr)+3)-X,fh=Math.min(stk.c.height,Math.ceil(stroke.y1*dpr)+3)-Y,w=Math.ceil(fw*q),h=Math.ceil(fh*q);
 if(w<4||h<4||w*h>1900000||width<3)return false;
 const mk=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},c=mk(),x=c.getContext('2d',{willReadFrequently:true});
 x.drawImage(stk.c,X,Y,fw,fh,0,0,w,h);
 const im=x.getImageData(0,0,w,h),p=im.data,n=w*h,E=new Float32Array(n),run=new Float32Array(n).fill(-1),off=new Float32Array(n),seed=Math.imul(stroke.sid||1,2654435761)&0x7fffffff;
 for(let i=0;i<n;i++)E[i]=p[i*4+3]<80?0:99;
 for(let y=0,i=0;y<h;y++)for(let a=0;a<w;a++,i++)if(E[i])E[i]=Math.min(E[i],(a?E[i-1]:0)+1,(y?E[i-w]:0)+1,(y&&a?E[i-w-1]:0)+1.41,(y&&a<w-1?E[i-w+1]:0)+1.41);
 for(let y=h-1,i=n-1;y>=0;y--)for(let a=w-1;a>=0;a--,i--)if(E[i])E[i]=Math.min(E[i],(a<w-1?E[i+1]:0)+1,(y<h-1?E[i+w]:0)+1,(y<h-1&&a<w-1?E[i+w+1]:0)+1.41,(y<h-1&&a?E[i+w-1]:0)+1.41);
 const P=[[Q[0],Q[1]]],far=Math.max(1.2,width*.09);
 for(let i=2;i<m;i+=2){const l=P[P.length-1];if(Math.hypot(Q[i]-l[0],Q[i+1]-l[1])>=far)P.push([Q[i],Q[i+1]])}
 if(P.length<2)return false;
 // Carry the line on past both ends, so the corners of the nib are inside it too.
 const ext=width*1.0,on=(a,b)=>{const d=Math.hypot(a[0]-b[0],a[1]-b[1])||1;return [a[0]+(a[0]-b[0])/d*ext,a[1]+(a[1]-b[1])/d*ext]};
 const z=P.length-1;P.unshift(on(P[0],P[Math.min(2,z)]));P.push(on(P[P.length-1],P[Math.max(1,P.length-3)]));
 const reach=width*.80,lanes=Math.max(6,Math.ceil(reach*2*D/.85));let at=0,ang=null;
 for(let i=0;i+1<P.length;i++){
  const [x0,y0]=P[i],dx=P[i+1][0]-x0,dy=P[i+1][1]-y0,L=Math.hypot(dx,dy)||.01,to0=Math.atan2(dy,dx),from=ang===null?to0:ang,to=from+Math.atan2(Math.sin(to0-from),Math.cos(to0-from))*.6;ang=to;
  // Paint that already belongs to another part of the line is never taken over by the
  // outer edge of this one, or by its end.
  const tip=i===0?P[1]:i+2===P.length?P[i]:null,foot=width*1.05;
  const steps=Math.max(1,Math.ceil((L+reach*Math.abs(to-from))*D/.85));
  for(let k=0;k<steps;k++){
   const f=k/steps,a=from+(to-from)*f,nx=-Math.sin(a),ny=Math.cos(a),r=at+L*f;
   for(let j=0;j<lanes;j++){
    const u=(j/(lanes-1)*2-1)*reach;if(tip&&Math.hypot(x0+dx*f+nx*u-tip[0],y0+dy*f+ny*u-tip[1])>foot)continue;const ix=Math.floor((x0+dx*f+nx*u)*D-X*q),iy=Math.floor((y0+dy*f+ny*u)*D-Y*q);
    if(ix<0||iy<0||ix>=w||iy>=h)continue;const o=iy*w+ix;if(!E[o]||run[o]>=0&&Math.abs(off[o])<=width*.52&&(tip||Math.abs(u)>width*.5))continue;run[o]=r;off[o]=u
   }
  }
  at+=L
 }
 // Where each fibre first touched the wall, and where it last did.
 const bin=1/D+.35,half=Math.ceil(reach/bin)+1,first=new Float32Array(half*2+1).fill(1e9),last=new Float32Array(half*2+1).fill(-1e9),zone=ext*1.75;
 for(let i=0;i<n;i++)if(E[i]&&run[i]>=0){const b=half+Math.round(off[i]/bin);if(run[i]<zone&&run[i]<first[b])first[b]=run[i];if(run[i]>at-zone&&run[i]>last[b])last[b]=run[i]}
 const dark=mk(),dx2=dark.getContext('2d'),dm=dx2.createImageData(w,h),t=dm.data,rag=width*(.05+.13*W),edge=Math.max(1.2,width*D*(.035+.04*W));
 const tuft=new Float32Array((half*2+1)*2);
 for(let e=0,b=0;e<2;e++)for(let j=-half;j<=half;j++,b++){const u=j*bin;tuft[b]=Math.max(0,(.6*noise522(u/1.5,1+e*39,seed+23)+.4*noise522(u/.7,5+e*39,seed+29))*1.5-.35)}
 // Along a fibre things change slowly, so each lane is worked out once every few points.
 const cell=3,rows=Math.ceil((at+2)/cell)+2,cols=half*2+1,known=new Uint8Array(rows*cols),lane=new Float32Array(rows*cols*2);
 for(let i=0,k=0;i<n;i++,k+=4){
  if(!E[i]||run[i]<0){p[k+3]=0;continue}
  const u=off[i],r=run[i],b=half+Math.round(u/bin),row=Math.min(rows-1,Math.max(0,Math.round(r/cell))),z0=row*cols+b;
  if(!known[z0]){known[z0]=1;const f=rzFibre530(u,row*cell,W,seed);lane[z0*2]=f.shade;lane[z0*2+1]=f.gap}
  let cut=lane[z0*2+1];
  // Split fibres part from the edge of the line in long slivers.
  if(W>.05&&E[i]<edge*2)cut=Math.max(cut,.85*W*clamp((.40-noise522(u/.9,r/26,seed+17))/.10)*clamp((edge*2-E[i])/edge)*clamp((E[i]-.6)/1.2));
  // Bristles of different lengths make the two ends.
  if(first[b]<ext*.5+width*.62&&r-first[b]<rag*1.2)cut=Math.max(cut,clamp((rag*tuft[b]-(r-first[b]))/1.1));
  if(last[b]>at-ext*.5-width*.62&&last[b]-r<rag*1.2)cut=Math.max(cut,clamp((rag*tuft[b+half*2+1]-(last[b]-r))/1.1));
  p[k+3]=255*cut;t[k+3]=255*lane[z0*2]
 }
 // The soft outermost pixels go with the fibres they belong to.
 for(let y=1;y<h-1;y++)for(let a=1;a<w-1;a++){const i=y*w+a;if(E[i])continue;let m=0;for(const j of [i-1,i+1,i-w,i+w,i-w-1,i-w+1,i+w-1,i+w+1])if(E[j]&&p[j*4+3]>m)m=p[j*4+3];if(m)p[i*4+3]=Math.min(255,m*1.25)}
 // One soft step, so fibres are drawn by a lens and not by a grid.
 for(const d of [p,t])for(let y=1;y<h-1;y++){let was=d[y*w*4+3];for(let a=1;a<w-1;a++){const k=(y*w+a)*4+3,v=d[k];d[k]=(was+2*v+d[k+4]+(d[k-w*4]+d[k+w*4])*.75)/5.5;was=v}}
 x.putImageData(im,0,0);dx2.putImageData(dm,0,0);
 const o=stk.x,col=hex(curCol()),L0=lum(col);o.save();o.setTransform(1,0,0,1,0,0);o.globalAlpha=1;o.imageSmoothingEnabled=true;
 // Dense pigment closes over the tooth of the wall.
 o.beginPath();o.rect(X,Y,fw,fh);o.clip();o.globalCompositeOperation='source-over';o.drawImage(stk.c,0,0);
 dx2.globalCompositeOperation='source-in';dx2.fillStyle=L0<.12?'rgb(70,70,72)':'rgb('+col.map(v=>Math.round(v*.52))+')';dx2.fillRect(0,0,w,h);
 o.globalCompositeOperation='source-atop';o.drawImage(dark,0,0,w,h,X,Y,fw,fh);
 o.globalCompositeOperation='destination-out';o.drawImage(c,0,0,w,h,X,Y,fw,fh);o.restore();freeC(c);freeC(dark);
 return true
}
// The felt holds this paint back: it runs when you pump it up or let it sit, and only
// now and then on its own.
function rzHolds530(){
 if(pen&&pen.id==='white56'&&!demo)return (pen.flow??1)<=1.08&&!(stroke&&down&&performance.now()-(lastMove||0)>650);/* the white marker's felt holds on: pump it or hold it still and it runs */
 if(!solid530(pen)||(pen.flow??1)>1.03||stroke&&down&&performance.now()-(lastMove||0)>320)return false;
 return noise522(((stroke?stroke.sid:_rzLast530)||1)*7.31,3,4177)<.66
}
let _rzLast530=1;
