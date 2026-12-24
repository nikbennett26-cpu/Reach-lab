// Micro contact is independent of the photograph's printed colour. Height,
// pores, seams and oil are material inputs; all consumers use the same field.
const microClamp230=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
function microResponse230(h,dx,dy,curv,ao,por,oil,gap,steel,load,set=0){
 const C=microClamp230,slope=C(Math.hypot(dx,dy)),ridge=C(h*.52-curv*.34+slope*.48);
 const pocket=C(-h*.42+curv*.46+ao*.64),seal=1-por,film=C(load,0,1.4);
 const lip=C(gap),bridge=lip*(1.03-.12*film);
 const transfer=C(1-.45*ridge-.66*oil-bridge+.12*pocket,.08,1.13);
 const uptake=C(por*(.59+.30*pocket)*(1-oil));
 const mobility=C(1+.28*oil+.14*steel-.60*uptake-.49*lip,.20,1.40);
 const rough=C(.18+.67*por+.22*ridge+.13*lip-.10*steel+set*.09*por);
 const nx=dx*(1-.32*film*seal),ny=dy*(1-.32*film*seal);
 const direct=C(-nx*.48-ny*.63,-.55,.55);
 const spec=C((1-rough)*(1-rough)*seal*(.34+.27*steel)*(.58+.42*set)*(.45+.55*C(.52+direct)));
 const shade=direct*(12+14*seal)-pocket*(10+13*film)+spec*20;
 return {transfer,uptake,mobility,pocket,ridge,rough,spec,shade,lip};
}
function microWick230(por,grain,mu=1){
 const w=microClamp230(por)*microClamp230(1/Math.sqrt(Math.max(.22,mu)),.40,1.3);
 return {along:w*(1.65+4.25*grain),across:w*(1.4-1.06*grain)};
}
function microHex230(x,y,r,phase=0){
 const a=Math.atan2(y,x)-phase,side=Math.PI/3;
 const theta=a-side*Math.round(a/side);
 return Math.hypot(x,y)*Math.cos(theta)/Math.max(.01,r*.866);
}
// Explicit shape of seating crease, top bevel, and oil outside the washer.
// Nothing optical (e.g. bolt colour) creates an obstacle in the solver.
function microBolt230(x,y,r,phase,hex=true){
 const n=hex?microHex230(x,y,r,phase):Math.hypot(x,y)/r,rr=Math.hypot(x,y)/r;
 const bevel=microClamp230(1-Math.abs(n-.88)/.20),edge=microClamp230(1-Math.abs(n-1.035)/.15);
 const seat=microClamp230(1-Math.abs(rr-1.19)/.25)*(1-microClamp230((1-n)*12));
 const oil=microClamp230(1-Math.abs(rr-1.53)/.46)*(.42+.15*Math.sin(x*12+y*7));
 return {h:.74*microClamp230((1.02-n)*4)+bevel*.25-seat*.49,gap:edge*.88,ao:seat*.83,oil,steel:n<1.15?.94:rr<1.4?.43:0};
}
const microWall230=id=>id==='night'||id==='reddoor'||id==='unit'||id==='gbox';
function microPhotoClass230(id,u,v,r,g,b,rel,edge,wood=0){
 const C=microClamp230;
 // Restrict orange corrosion to metal photos and to rough edges, not broad
 // tungsten light. Wood must also land in photographed chipped regions.
 const redCoat=id==='reddoor'?C(((g-b+5)*2.6-(r-g))/28):1;
 const rust=id==='night'?0:redCoat*C((r-g-7)/31)*C((g-b-2)/19)*C((edge-2)/13);
 const raw=wood*C((r-b-13)/44)*C((r-g+3)/31);
 const weatheredBlue=id==='unit'&&b>r&&g>r?C((edge-7)/24)*C((-rel-.13)*1.25)*.17:0;
 const por=C(.07+rust*.76+raw*.77+weatheredBlue);
 const flake=C((edge-16)/29)*C((Math.abs(rel)-.29)/.48)*(raw>.18||rust>.11?.92:.33);
 return {por,grain:raw>.16?C(raw*1.6):0,flake,rust,raw};
}
function microWood230(u,v){
 const ellipse=(x,y,rx,ry)=>microClamp230((1.16-Math.hypot((u-x)/rx,(v-y)/ry))*2.8);
 return Math.max(ellipse(.036,.279,.050,.035),ellipse(.095,.503,.030,.047),ellipse(.898,.349,.018,.021),ellipse(.905,.711,.013,.026));
}
function microReplay230(){return (playOn||playTail)&&pen._micro230!==1}
function microSample230(s,x,y){
 const f=v120Field,m=f?.micro230;
 if(!m||!s||s.id!==f.id||s.wet||s.glassZone||microReplay230())return -1;
 const u=Math.round(x*f.sx),v=Math.round(y*f.sy);
 return u>1&&v>1&&u<f.w-2&&v<f.h-2?v*f.w+u:-1
}
function microBuild230(s,f,rgba,lum){
 if(!microWall230(s.id)||s.wet)return;
 const {w,h}=f,N=w*h, height=new Float32Array(N),por=new Uint8Array(N),gap=new Uint8Array(N),steel=new Uint8Array(N),ao=new Uint8Array(N),oil=new Uint8Array(N),grain=new Uint8Array(N);
 const map={height,por,gap,steel,ao,oil,grain,dep:new Uint8Array(N),mob:new Uint8Array(N),pool:new Uint8Array(N),dry:new Int8Array(N),matte:new Uint8Array(N),spec:new Uint8Array(N)};
 const im=phFor(s.id),b=bands[0];if(!im||!b)return;
 const rect=photoRect(s.id,im,b.w,b.h),ix=b.x+rect.x,iy=b.y+rect.y;
 const panes=s.id==='reddoor'?(glassZones()||[]):[],paper=doorPrintMap230(s),C=microClamp230;
 const protectedAt=(x,y)=>doorPrint230(paper,x,y)>.52||panes.some(z=>x>=z[0]&&x<=z[2]&&y>=z[1]&&y<=z[3])||
    (s.id==='night'&&(y<iy+.082*rect.h||y>iy+.908*rect.h||x>ix+.764*rect.w&&y<iy+.150*rect.h));
 // Photos of hoarding screws already have authored positions for both layouts.
 if(s.id==='night')screw172(-1e6,-1e6,0);
 const heads=[...((s.id==='night'?fasteners172?.heads:[])||[])];
 // Authored washer centres on the blue steel panel. The photo may crop,
 // so map in source image coordinates, not viewport percentages.
 const oldSteel=s.id==='unit'?(im.width>im.height?
  [[.217,.214],[.278,.222],[.311,.224],[.477,.229],[.686,.222],[.720,.231],[.885,.233],[.974,.230],[.438,.306],[.902,.356],[.903,.396],[.348,.475],[.448,.477],[.754,.469],[.855,.474],[.483,.549],[.741,.553],[.355,.882],[.440,.881],[.762,.884],[.849,.880]]:
  [[.307,.172],[.664,.178],[.691,.179],[.308,.288],[.307,.340],[.660,.289],[.692,.289],[.660,.395],[.690,.396],[.305,.496],[.332,.496],[.658,.501],[.691,.501],[.308,.711],[.664,.716],[.692,.716]]):[];
 for(const [u,v] of oldSteel)heads.push({x:ix+u*rect.w,y:iy+v*rect.h,r:C(rect.h*.0035,1.6,4),hex:true});
 for(let y=2;y<h-2;y++)for(let x=2;x<w-2;x++){
  const px=x/f.sx,py=y/f.sy,i=y*w+x,k=i*4,u=(px-ix)/rect.w,v=(py-iy)/rect.h;
  if(protectedAt(px,py)||u<0||u>1||v<0||v>1){map.dep[i]=128;map.mob[i]=128;continue}
  const e=Math.max(Math.abs(lum[i+1]-lum[i-1]),Math.abs(lum[i+w]-lum[i-w]));
  const cc=microPhotoClass230(s.id,u,v,rgba[k],rgba[k+1],rgba[k+2],f.m[i],e,s.id==='night'?microWood230(u,v):0);
  height[i]=f.m[i]*(.20+.48*cc.por+.26*cc.flake);
  por[i]=Math.round(cc.por*255);grain[i]=Math.round(cc.grain*255);
  // A flake shadow gets a slot only when it sits below a lifted shoulder.
  const lip=C((-f.m[i]-.10)*1.9)*C((Math.max(f.m[i-w],f.m[i-1],f.m[i+1])-.13)*2.35);
  gap[i]=Math.round(255*lip*cc.flake*.90);
  ao[i]=Math.round(255*C(-f.m[i])*(.16+.66*cc.por));
  steel[i]=Math.round(255*C((1-cc.por)*.20));
 }
 for(const head of heads){
  const r=head.r,far=r*2.2,cx=head.x*f.sx,cy=head.y*f.sy;
  for(let y=Math.max(2,Math.floor(cy-far*f.sy));y<=Math.min(h-3,Math.ceil(cy+far*f.sy));y++)for(let x=Math.max(2,Math.floor(cx-far*f.sx));x<=Math.min(w-3,Math.ceil(cx+far*f.sx));x++){
   const px=x/f.sx,py=y/f.sy;
   if(map.dep[y*w+x]===128||Math.hypot(px-head.x,py-head.y)>far)continue;
   const i=y*w+x,z=microBolt230(px-head.x,py-head.y,r,0,!!head.hex);
   height[i]+=z.h;gap[i]=Math.max(gap[i],Math.round(255*z.gap));ao[i]=Math.max(ao[i],Math.round(255*z.ao));oil[i]=Math.round(255*z.oil);steel[i]=Math.max(steel[i],Math.round(255*z.steel));
  }
 }
 const cut=new Uint8Array(N),fiber=new Uint8Array(N),pits=new Uint8Array(N);
 for(let y=2;y<h-2;y++)for(let x=2;x<w-2;x++){
  const i=y*w+x;if(map.dep[i])continue;
  const z=height[i],dx=(height[i+1]-height[i-1])*.72,dy=(height[i+w]-height[i-w])*.72,k=(height[i-1]+height[i+1]+height[i-w]+height[i+w]-4*z)*.63;
  const p=por[i]/255,g=grain[i]/255,response=microResponse230(z,dx,dy,k,ao[i]/255,p,oil[i]/255,gap[i]/255,steel[i]/255,.7,1);
  map.dep[i]=Math.round(128*C(response.transfer*(1-.46*response.uptake)*(1+.15*response.pocket),.1,1.35));
  map.mob[i]=Math.round(128*response.mobility);map.pool[i]=Math.round(255*response.pocket);map.matte[i]=Math.round(255*response.uptake);
  map.dry[i]=Math.round(C(response.shade,-55,55));map.spec[i]=Math.round(response.spec*255);
  cut[i]=Math.round(255*C((1-response.transfer)*(.38+.46*response.lip+.29*steel[i]/255),0,.86));
  // Only open fibers accept the elongated halo; corrosion has shorter,
  // irregular pockets, and sealed areas never enter either bleed mask.
  fiber[i]=Math.round(255*C((p-.18)*.95)*g*(.40+.60*C(-z*1.9+.38)));
  pits[i]=Math.round(255*C((p-.17)*.86)*(1-g)*(.24+.76*response.pocket));
 }
 const mask=(arr,invert=false)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;const ctx=cv.getContext('2d'),a=ctx.createImageData(w,h);for(let i=0;i<N;i++)a.data[4*i+3]=invert?255-arr[i]:arr[i];ctx.putImageData(a,0,0);return cv};
 map.cut=mask(cut);map.fiber=mask(fiber);map.pits=mask(pits);map.gloss=mask(map.matte,true);
 f.micro230=map
}
const shutterRun651=s=>s.id==='unit'&&W>H&&padRun621()&&!padBig651();
function microFollow230(d,s,x0,y0){
 const i=microSample230(s,d.x,d.y);if(i<0||!d.em||d.over||d.fit180||d.rail182||d.soft||d.wash||d.et||d.led)return;
 const f=v120Field,m=f.micro230,dx=d.x-x0,dy=d.y-y0,ds=Math.hypot(dx,dy);if(ds<.015)return;
 const h=m.height,gx=(h[i+1]-h[i-1])*.5,gy=(h[i+f.w]-h[i-f.w])*.5,nx=-dy/ds,ny=dx/ds;
 // Descend across the flow toward a seating crease. A bounded sideways
 // correction prevents a bolt from throwing a run at an exaggerated angle.
 const side=microClamp230(-(gx*nx+gy*ny)*ds*(.33+.70*m.steel[i]/255),-.58,.58);
 /* the iPad's shutter is smooth painted steel: following every fleck of the photo crinkled the runs and used them up (651) */const calm=shutterRun651(s)?.3:1;
 d.x+=nx*side*calm;d.y+=ny*side*calm;
 const p=m.matte[i]/255*calm;
 if(p>.10)d.vol=Math.max(0,d.vol-Math.min(d.vol*.022,p*ds*.011));
}
function microStroke230(s,ink){
 const f=v120Field,m=f?.micro230;if(!m||f.id!==s.id||s.wet||demo||microReplay230()||ink.etch||ink.solid||ink.chrome||ink.future)return;
 const P=dpr,b=sBox(),X=b[0],Y=b[1],w=Math.min(stk.c.width-X,b[2]),h=Math.min(stk.c.height-Y,b[3]);
 if(w<2||h<2)return;
 const g=stk.x,cut=pen.squeeze?.82:.94,dye=!!DYEINK[pen.ink];
 g.save();g.setTransform(1,0,0,1,0,0);sClip(g);
 g.globalCompositeOperation='destination-out';g.globalAlpha=cut;
 g.drawImage(m.cut,X*f.sx/P,Y*f.sy/P,w*f.sx/P,h*f.sy/P,X,Y,w,h);
 g.restore();
 if(!dye)return; // binder-rich paint films do not wick like solvent inks
 const sc=Math.min(1,Math.sqrt(120000/(w*h))),u=Math.max(2,Math.ceil(w*sc)),v=Math.max(2,Math.ceil(h*sc));
 const c=document.createElement('canvas');c.width=u;c.height=v;const z=c.getContext('2d'),wick=microWick230(.85,1,fluidOf(pen.ink).mu);
 g.save();g.setTransform(1,0,0,1,0,0);sClip(g);g.globalCompositeOperation='destination-over';
 for(const [mask,dx,dy,a] of [[m.fiber,.24,wick.along,.70],[m.pits,.9,1.6,.55]]){
  z.clearRect(0,0,u,v);z.globalCompositeOperation='source-over';
  for(const f0 of [-1,-.45,.48,1]){z.globalAlpha=Math.abs(f0)>.8?.33:.52;z.drawImage(stk.c,X,Y,w,h,dx*f0*P*sc,dy*f0*P*sc,u,v)}
  z.globalAlpha=1;z.globalCompositeOperation='destination-in';z.drawImage(mask,X*f.sx/P,Y*f.sy/P,w*f.sx/P,h*f.sy/P,0,0,u,v);
  g.globalAlpha=a;g.drawImage(c,X,Y,w,h)
 }
 g.restore();freeC(c)
}
function microGloss230(g,s){
 const f=v120Field,m=f?.micro230;if(!m||f.id!==s.id||s.wet||microReplay230())return;
 const P=dpr,[x,y,w,h]=sBox(),W0=Math.min(g.canvas.width-x,w),H0=Math.min(g.canvas.height-y,h);if(W0<1||H0<1)return;
 g.save();g.globalCompositeOperation='destination-in';
 g.drawImage(m.gloss,x*f.sx/P,y*f.sy/P,W0*f.sx/P,H0*f.sy/P,x,y,W0,H0);g.restore()
}
function microNib230(s,ink,x,y){
 if(ink.solid||ink.etch||ink.future||ink.chrome)return 1;
 const i=microSample230(s,x,y);if(i<0)return 1;
 const m=v120Field.micro230,coverage=(m.dep[i]||128)/128;
 return Math.max(.79,Math.min(1.015,.86+.14*coverage-.095*m.gap[i]/255))
}

// Light layers take the dry/wet film normal from the existing paint shader.
// Fold the bare relief into that height mask without any new pixel read-back;
 // rough pores scatter the specular lobe and glossy shoulders keep it.
function microLight230(g,w,h,wet){
 const f=v120Field,m=f?.micro230;
 if(!m||f.id!==cur.id||cur.wet||microReplay230())return;
 g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='destination-in';g.globalAlpha=wet?.89:1;
 g.drawImage(m.gloss,0,0,w,h);g.restore()
}
