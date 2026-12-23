
// OIL-BASED PAINT levels out. The binder stays open long enough for the fibre lanes to close, the film draws
// up into a slightly fuller rim, and it sets as a smooth, glossy skin. (Paint sets fast, so it keeps its lanes.)
// Worked out once per stroke, on the stroke itself, before it is laid on the wall.
function enamelLoad531(p,s,ink){
 if(demo||!p||ink!==INK.oil||solid530(p)||p.multi||p.metal||!s||s.wet)return 0;
 const feed=p.squeeze?((p.sat??0)-.25)/.4:p.valve?((p.flow??1)-.35)/.3:1;
 return clamp(feed)*clamp(((p.life??1)-.12)/.25)*(1-.7*clamp(s.absorb||0))*(1-clamp(DRY524*4))*clamp(mixF()*1.3-.3)
}
function oilEnamel531(s,ink){
 const k=stroke?enamelLoad531(pen,s,ink):0,c0=curCol();
 if(k<.1||typeof c0!=='string'||!/^#[\da-f]{6}$/i.test(c0)||METAL[c0.toLowerCase()]||/silver/.test(pen.fill||''))return false;
 const D=dpr,wd=Math.max(3,2*R()*curScale*D),pad=Math.ceil(wd*.3)+2,X=Math.max(0,Math.floor(stroke.x0*D)-pad),Y=Math.max(0,Math.floor(stroke.y0*D)-pad),
  w=Math.min(stk.c.width,Math.ceil(stroke.x1*D)+pad)-X,h=Math.min(stk.c.height,Math.ceil(stroke.y1*D)+pad)-Y;
 if(w<4||h<4||w*h>1800000)return false;
 const im=stk.x.getImageData(X,Y,w,h),p=im.data,old=idm.c.width?idm.x.getImageData(X,Y,w,h).data:null,n=w*h,own=new Float32Array(n),all=new Float32Array(n);
 for(let i=0,z=3;i<n;i++,z+=4){const a=p[z]/255;own[i]=a;all[i]=old&&old[z]>120?1:a}
 // near: has a lane closed over here. rim: how close the outside of the whole wet shape is (older ink is not an edge)
 const near=texCov(own,w,h,wd*.075),rim=texCov(all,w,h,wd*.17),q=Math.max(1,Math.round(wd*.07)),B=hex(c0),light=lum(B)>.62,
  edgeC=light?[B[0]*.80,B[1]*.74,B[2]*.60]:B.map(v=>v*.52),S=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){
  const z=i*4,a=p[z+3];if(a<24&&near[i]<.7)continue;
  const lev=k*S(.70,.93,near[i]);
  if(lev>0){p[z+3]=a+(255-a)*lev;for(let j=0;j<3;j++)p[z+j]+=(B[j]-p[z+j])*lev*.72}
  const r=rim[i],e=1-S(.56,.93,r);
  if(e<=0)continue;
  const up=y>=q&&y<h-q?rim[i+q*w]-rim[i-q*w]:0,side=x>=q&&x<w-q?rim[i+q]-rim[i-q]:0,lit=clamp((up*.9+side*.4)*2.6,-1,1),
   dark=k*e*(.15+.15*Math.max(0,-lit)),shine=k*Math.max(0,lit)*S(.60,.74,r)*(1-S(.80,.95,r))*(light?.30:.17);
  for(let j=0;j<3;j++){let v=p[z+j]+(edgeC[j]-p[z+j])*dark;p[z+j]=v+(255-v)*shine}
 }
 stk.x.putImageData(im,X,Y);return true
}
