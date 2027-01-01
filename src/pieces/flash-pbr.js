/* Pieces Photo Studio only. The wall height is centimetres, not a colour-derived
   pseudo normal. The CPU and GPU use the same finite light, GGX and height ray.
   A packed RGBA8 light buffer is shared with the existing film/camera pipeline. */
const FlashPBR917=(()=>{
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
 const decode=new Float32Array(256);for(let i=0;i<256;i++)decode[i]=i/Math.max(1,255-i);
 const pack=x=>Math.min(254,Math.round(255*Math.max(0,x)/(1+Math.max(0,x))));
 const glsl=`#version 300 es
 precision highp float;
 uniform sampler2D Map,Paint;
 uniform vec2 MapSize,Size,World,Spot;uniform float Power,MaxH,Far,Floor;uniform int Steps;
 out vec4 outP;
 float H(vec2 p){vec2 v=texture(Map,clamp(p,0.,1.)).rg;return (v.r*65280.+v.g*255.)/65535.*64.-32.;}
 float rnd(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 float visibility(vec2 uv,float z,vec3 light){if(uv.y>=Floor)return 1.;float dz=light.z-z;if(dz<=.001)return 1.;
  vec2 delta=light.xy/World-uv;float dist=length(delta*World);
  if(dist<.01)return 1.;
  float maxT=clamp((MaxH-z+.12)/dz,0.,1.);if(maxT<.00001)return 1.;
  float texel=min(World.x/MapSize.x,World.y/MapSize.y);
  float first=min(maxT,texel*.40/dist),bias=.045+texel*.035,peak=-100.;
  float jitter=(rnd(floor(gl_FragCoord.xy))-.5)*.12;float edgeWidth=.12;
  for(int i=0;i<16;i++){if(i>=Steps)break;float f=(float(i)+.55+jitter)/float(Steps);
   float t=mix(first,maxT,f*f);vec2 q=uv+delta*t;if(any(lessThan(q,vec2(0.)))||any(greaterThan(q,vec2(1.))))continue;
   float clear=H(q)-z-dz*t-bias;if(clear>peak){peak=clear;edgeWidth=.12+.055*t*dz;}}
  return 1.-smoothstep(.025,edgeWidth,peak);
 }
 float G1(float n,float a2){return 2.*n/max(.00001,n+sqrt(a2+(1.-a2)*n*n));}
 float enc(float v){return min(254./255.,max(0.,v)/(1.+max(0.,v)));}
 void main(){vec2 uv=gl_FragCoord.xy/Size,e=1./MapSize;float z=H(uv);vec4 m=texture(Map,uv),p=texture(Paint,uv);
  float c=p.r,metal=mix(m.a,p.g*.84,c),rough=clamp(mix(m.b,mix(.43-.23*p.b,.38-.08*p.b,p.g),c),.16,.96);
  // Macro wall normal stays present under a full coat. Paint never raises a letter into a board.
  float dx=World.x*e.x,dy=World.y*e.y;
  float xp=H(uv+vec2(e.x,0.))-z,xm=z-H(uv-vec2(e.x,0.)),yp=H(uv+vec2(0.,e.y))-z,ym=z-H(uv-vec2(0.,e.y));
  float tx=max(.22,dx*1.5),ty=max(.22,dy*1.5);
  xp=mix(xp,0.,smoothstep(tx,tx*2.5,abs(xp)));xm=mix(xm,0.,smoothstep(tx,tx*2.5,abs(xm)));yp=mix(yp,0.,smoothstep(ty,ty*2.5,abs(yp)));ym=mix(ym,0.,smoothstep(ty,ty*2.5,abs(ym)));
  float gx=uv.y>=Floor?0.:(xp+xm)/(2.*dx),gy=uv.y>=Floor?0.:(yp+ym)/(2.*dy);
  vec3 N=normalize(vec3(-clamp(gx,-2.4,2.4),-clamp(gy,-2.4,2.4),1.));
  float D=.42*World.y;vec3 eye=vec3(Spot*World+vec2(-.045,.036)*World.y,D),light=eye+vec3(.105,-.085,-.021)*World.y;
  vec3 pos=vec3(uv*World,z),LV=light-pos,VV=eye-pos,L=normalize(LV),V=normalize(VV),h=normalize(L+V);
  float nl=max(0.,dot(N,L)),nv=max(.001,dot(N,V)),nh=max(0.,dot(N,h)),vh=max(0.,dot(V,h));
  float a2=pow(rough,4.),den=nh*nh*(a2-1.)+1.;
  float ggx=a2/(3.14159265*den*den),smith=G1(nl,a2)*G1(nv,a2),fc=pow(1.-vh,5.);
  float q=length(pos.xy-eye.xy)/(.64*World.y);
  float I=3.65*pow(Power,1.5)*D*D/max(dot(LV,LV),.01)/(1.+q*q*q*q);
  if(uv.y<Far&&c<.10)I*=.035;
  float vis=nl>0.?visibility(uv,z,light):0.;
  // Light units calibrated to the existing 35mm exposure. RGB radiance is reconstructed
  // in linear space from Lambert and Schlick factors; energy removed from diffuse by Fresnel.
  float diff=I*nl*vis,spec=diff*3.14159265*ggx*smith/(4.*max(.001,nl)*nv);
  outP=vec4(enc(diff),enc(spec),fc,metal);
 }`;
 const vs=`#version 300 es
 void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}`;
 function newGPU(){let c=document.createElement('canvas');c.width=c.height=1;let gl=c.getContext('webgl2',{alpha:true,premultipliedAlpha:false,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:true,powerPreference:'low-power'});if(!gl)return null;
  function shader(k,s){let h=gl.createShader(k);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));return h;}
  try{let v=shader(gl.VERTEX_SHADER,vs),f=shader(gl.FRAGMENT_SHADER,glsl),pr=gl.createProgram();gl.attachShader(pr,v);gl.attachShader(pr,f);gl.linkProgram(pr);gl.deleteShader(v);gl.deleteShader(f);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));
   let vao=gl.createVertexArray(),map=gl.createTexture(),paint=gl.createTexture();gl.bindVertexArray(vao);gl.useProgram(pr);gl.disable(gl.BLEND);gl.disable(gl.DITHER);return {c,gl,pr,vao,map,paint,max:gl.getParameter(gl.MAX_TEXTURE_SIZE),source:null,paintKey:null};
  }catch(e){gl.getExtension('WEBGL_lose_context')?.loseContext();return null}
 }
 function drop(g){if(!g)return;const{gl,c,pr,vao,map,paint}=g;gl.deleteTexture(map);gl.deleteTexture(paint);gl.deleteProgram(pr);gl.deleteVertexArray(vao);gl.getExtension('WEBGL_lose_context')?.loseContext();c.width=c.height=1;}
 function tex(gl,n,t,w,h,data){gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,data);}
 function paintMap(G,w,h,wet){const out=new Uint8Array(w*h*4);for(let y=0,i=0;y<h;y++){let Y=Math.min(G.h-1,Math.floor((y+.5)/h*G.h))*G.w;for(let x=0;x<w;x++,i+=4){let k=Y+Math.min(G.w-1,Math.floor((x+.5)/w*G.w));out[i]=Math.round(clamp(G.cov[k]*1.15)*255);out[i+1]=G.metal[k];if(wet){const u=Math.min(wet.w-1,Math.floor((x+.5)/w*wet.w)),v=Math.min(wet.h-1,Math.floor((y+.5)/h*wet.h));out[i+2]=wet.data[v*wet.w+u]}out[i+3]=255}}return out}
 function gpu(g,map,paint,w,h,o,steps,far,paintKey){const{gl,c,pr}=g;if(gl.isContextLost()||Math.max(w,h)>g.max)return null;
  if(c.width!==w||c.height!==h){c.width=w;c.height=h}gl.bindVertexArray(g.vao);gl.useProgram(pr);gl.viewport(0,0,w,h);gl.disable(gl.BLEND);gl.disable(gl.DITHER);
  if(g.source!==map){tex(gl,0,g.map,map.w,map.h,map.data);g.source=map}else{gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,g.map)}
  if(g.paintKey!==paintKey){tex(gl,1,g.paint,w,h,paint);g.paintKey=paintKey}else{gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,g.paint)}
  const u=k=>gl.getUniformLocation(pr,k);gl.uniform1i(u('Map'),0);gl.uniform1i(u('Paint'),1);gl.uniform2f(u('MapSize'),map.w,map.h);gl.uniform2f(u('Size'),w,h);gl.uniform2f(u('World'),map.world[0],map.world[1]);gl.uniform2f(u('Spot'),...o.spot);gl.uniform1f(u('Power'),o.power);gl.uniform1f(u('MaxH'),map.max);gl.uniform1f(u('Far'),far);gl.uniform1f(u('Floor'),map.floorY??2);gl.uniform1i(u('Steps'),steps);
  gl.drawArrays(gl.TRIANGLES,0,3);const d=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,d);if(gl.getError()!==gl.NO_ERROR)return null;
  // Some older iPad builds return an all-black hidden framebuffer. Try CPU instead.
  if(o.power>.05&&!d.some((v,i)=>(i&3)<2&&v>0))return null;return d;
 }
 // Same coefficients on CPU; restricted resolution and eight steps on devices where
 // offscreen WebGL is not available. No change to the normal painting renderer.
 function cpu(map,paint,w,h,o,steps,far){let d=new Uint8Array(w*h*4),[W,H]=map.world,mw=map.w,mh=map.h,m=map.data,dx=W/mw,dy=H/mh,D=.42*H,ex=(o.spot[0]-.045*H/W)*W,ey=(o.spot[1]+.036)*H,lx=ex+.105*H,ly=ey-.085*H,lz=D-.021*H,base=3.65*Math.pow(o.power,1.5)*D*D;
  const index=(x,y)=>(clamp(y,0,mh-1)*mw+clamp(x,0,mw-1))*4,ht=i=>(m[i]*256+m[i+1])*64/65535-32;
  const Ht=(u,v)=>{const x=clamp(u*mw-.5,0,mw-1),y=clamp(v*mh-.5,0,mh-1),a=x|0,b=y|0,p=x-a,q=y-b;return mix(mix(ht(index(a,b)),ht(index(a+1,b)),p),mix(ht(index(a,b+1)),ht(index(a+1,b+1)),p),q)};
  const gentle=(d,tex)=>{const t=clamp((Math.abs(d)-Math.max(.22,tex*1.5))/(Math.max(.22,tex*1.5)*1.5));return d*(1-t*t*(3-2*t))};
  const G1=(n,a)=>2*n/Math.max(.00001,n+Math.sqrt(a+(1-a)*n*n));
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){let u=(x+.5)/w,v=(y+.5)/h,X=u*W,Y=v*H,z=Ht(u,v),q=index(Math.min(mw-1,u*mw|0),Math.min(mh-1,v*mh|0)),c=paint[i]/255,pm=paint[i+1]/255,metal=mix(m[q+3]/255,pm*.84,c),rough=clamp(mix(m[q+2]/255,mix(.43-.23*paint[i+2]/255,.38-.08*paint[i+2]/255,pm),c),.16,.96);
   let floor=v>=(map.floorY??2);let nx=floor?0:-clamp((gentle(Ht(u+1/mw,v)-z,dx)+gentle(z-Ht(u-1/mw,v),dx))/(2*dx),-2.4,2.4),ny=floor?0:-clamp((gentle(Ht(u,v+1/mh)-z,dy)+gentle(z-Ht(u,v-1/mh),dy))/(2*dy),-2.4,2.4),nz=1/Math.hypot(nx,ny,1);nx*=nz;ny*=nz;
   let ax=lx-X,ay=ly-Y,az=lz-z,dist=Math.hypot(ax,ay,az),vx=ex-X,vy=ey-Y,vz=D-z,vl=Math.hypot(vx,vy,vz);let Lx=ax/dist,Ly=ay/dist,Lz=az/dist;vx/=vl;vy/=vl;vz/=vl;
   let hx=Lx+vx,hy=Ly+vy,hz=Lz+vz,k=Math.hypot(hx,hy,hz);hx/=k;hy/=k;hz/=k;
   const nl=Math.max(0,nx*Lx+ny*Ly+nz*Lz),nv=Math.max(.001,nx*vx+ny*vy+nz*vz),nh=Math.max(0,nx*hx+ny*hy+nz*hz),vh=Math.max(0,vx*hx+vy*hy+vz*hz),a2=rough**4,den=nh*nh*(a2-1)+1,ggx=a2/(Math.PI*den*den),smith=G1(nl,a2)*G1(nv,a2);
   let vis=nl>0?1:0,xy=Math.hypot(ax,ay);if(vis&&!floor&&az>.001&&xy>.01){const maxT=clamp((map.max-z+.12)/az,0,1),first=Math.min(maxT,.40*Math.min(dx,dy)/xy),bias=.045+.035*Math.min(dx,dy);if(maxT>.00001){let peak=-100,width=.12,jitter=(((Math.imul(x+1,73856093)^Math.imul(y+1,19349663))>>>0)%1024/1024-.5)*.12;for(let j=0;j<steps;j++){let f=(j+.55+jitter)/steps,t=mix(first,maxT,f*f),U=u+ax/W*t,V=v+ay/H*t;if(U<0||U>1||V<0||V>1)continue;const clear=Ht(U,V)-z-az*t-bias;if(clear>peak){peak=clear;width=.12+.055*t*az}}let a=clamp((peak-.025)/Math.max(.01,width-.025));vis=1-a*a*(3-2*a)}}
   let b=Math.hypot(X-ex,Y-ey)/(.64*H),I=base/Math.max(dist*dist,.01)/(1+b**4);if(v<far&&c<.1)I*=.035;let df=I*nl*vis,sp=df*Math.PI*ggx*smith/(4*Math.max(.001,nl)*nv);
   d[i]=pack(df);d[i+1]=pack(sp);d[i+2]=Math.round((1-vh)**5*255);d[i+3]=Math.round(metal*255);
  }return d;
 }
 function frame(s,G,w,h,o){if(!s.pbrSource917)return null;let state=s.pbr917||(s.pbr917={gpu:undefined,slow:false,pbr:null,source:null,paint:null});if(!state.source)state.source=s.pbrSource917();const map=state.source;if(!map)return null;
  const choice=s.pbrQuality917||'auto',draft=Math.max(w,h)<=600,steps=draft?8:choice==='medium'?8:choice==='high'?16:state.slow?8:12;
  if(state.gpu===undefined)state.gpu=newGPU();
  let limit=state.gpu? (draft?650:choice==='medium'||state.slow?1350:2200):720,k=Math.min(1,limit/Math.max(w,h)),tw=Math.max(1,Math.round(w*k)),th=Math.max(1,Math.round(h*k)),tag=[G.w,G.h,s.index||0,tw,th].join(),key=[tag,steps,o.power,...o.spot,s.far819||0].join();
  if(state.pbr?.key===key)return state.pbr;
  if(state.paintTag!==tag){state.paint=paintMap(G,tw,th,s.index?null:map.wet);state.paintTag=tag;}
  let t=performance.now(),pixels=state.gpu?gpu(state.gpu,map,state.paint,tw,th,o,steps,s.far819||0,tag):null,mode='GPU',used=steps;
  if(!pixels){if(state.gpu){drop(state.gpu);state.gpu=null;}mode='CPU';used=8;k=Math.min(1,720/Math.max(w,h));tw=Math.max(1,Math.round(w*k));th=Math.max(1,Math.round(h*k));tag=[G.w,G.h,s.index||0,tw,th].join();if(state.paintTag!==tag){state.paint=paintMap(G,tw,th,s.index?null:map.wet);state.paintTag=tag;}pixels=cpu(map,state.paint,tw,th,o,used,s.far819||0);}
  const ms=performance.now()-t;if(mode==='GPU'&&!draft&&choice==='auto'){state.slowCount=ms>25?(state.slowCount||0)+1:Math.max(0,(state.slowCount||0)-1);if(state.slowCount>=2)state.slow=true;}
  return state.pbr={key,data:pixels,w:tw,h:th,mode,steps:used,ms,decode};
 }
 function release(s){if(s?.pbr917){drop(s.pbr917.gpu);s.pbr917=null}}
 return {frame,release,cpu,gpu,newGPU,drop,decode,pack};
})();

/* The shared Tagging camera is not changed. Replace only the Pieces closure binding. */
const legacyNightFlick917=nightFlick915;
function nightFlickPhysical917(target,w,h,o,scene){
 const G=flickGround915(scene,w,h),{pic,cov,E,lw,lh,night,sun,sign}=G,lin=light230().lin,asp=w/h,grit=filmGrain617(),far=scene.far819||0,px=1/h;
 const S=o.street,out=new Float32Array(3),FL=[1,.965,.895],street=[1,.56,.235];
 let pbr=null;try{pbr=scene.pbrPass917?.(scene,G,w,h,o)||null}catch(e){console.warn('Night Flick depth lighting fallback',e)}
 if(!pbr)return legacyNightFlick917(target,w,h,o,scene);
 const reflect=(a,m,fc,df,sp)=>{const F0=.04*(1-m)+clamp(a,0,1)*m,F=F0+(1-F0)*fc;return a*(1-m)*(1-F)*df+F*sp};
 /* how much light comes back to the camera from one dot, before the film sees it */
 const lit=(x,y)=>{const i=y*w+x,j=i*4,X=(x+.5)*px,Y=(y+.5)*px,u=(x+.5)/w,v=(y+.5)/h,c=Math.min(1,cov[i]*1.15),ex=u*(lw-1),ey=v*(lh-1),e0=Math.min(lw-2,ex|0),e1=Math.min(lh-2,ey|0),ea=ex-e0,eb=ey-e1,ek=e1*lw+e0,even=(sun?sun[j]/255:1)*((E[ek]*(1-ea)+E[ek+1]*ea)*(1-eb)+(E[ek+lw]*(1-ea)+E[ek+lw+1]*ea)*eb);
  let r=lin[pic[j]]*even,g=lin[pic[j+1]]*even,b=lin[pic[j+2]]*even;const away=v<far&&c<.1;
  const u0=Math.min(pbr.w-1,Math.floor(u*pbr.w)),v0=Math.min(pbr.h-1,Math.floor(v*pbr.h)),j0=(v0*pbr.w+u0)*4,d=pbr.data,df=pbr.decode[d[j0]],sp=pbr.decode[d[j0+1]],fc=d[j0+2]/255,m=d[j0+3]/255;
  let fr0=reflect(r,m,fc,df,sp),fg=reflect(g,m,fc,df,sp),fb=reflect(b,m,fc,df,sp);
  /* the night without the flash: his own night picture where the piece is at night, a sodium lamp up on the left everywhere else. Its light is nearly one colour */
  let ar,ag,ab;if(night){const m=S*.65;ar=lin[night[j]]*m;ag=lin[night[j+1]]*m;ab=lin[night[j+2]]*m}else{const sx=X-asp*.16,sy=Y+.42,f=Math.min(1.5,.42/(.16+sx*sx*.55+sy*sy*.62)),N=.56*r+.42*g+.02*b,m=.40*S*f*(away?.55:1)*1;ar=(N*.70+r*.30)*street[0]*m;ag=(N*.70+g*.30)*street[1]*m;ab=(N*.70+b*.30)*street[2]*m}
  const cold=.006+.006*S;/* the white of a road sign sends the flash straight back to where it came from, wherever the burst is; paint over it stops that (the owner: "we need to keep that") */if(sign&&sign[j]>11){const q=1.9*retro830(sign[j],Math.min(1,cov[i]*1.15),o.power,u,v,o.spot[0],o.spot[1],w,h);fr0+=q;fg+=q;fb+=q*.97}
  out[0]=fr0*FL[0]+ar+r*cold*.72;out[1]=fg*FL[1]+ag+g*cold*.92;out[2]=fb*FL[2]+ab+b*cold*1.25};
 /* light that spills: a soft glow round what burns out, and the red ring film leaves round it, because the light goes through, hits the back of the camera and comes again. Worked out small */
 const gw=Math.max(8,Math.round(150*asp)),gh=150,glow=[0,1,2].map(()=>new Float32Array(gw*gh)),hal=new Float32Array(gw*gh);for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){let m=0;const i=y*gw+x;for(let k=0;k<4;k++){lit(Math.min(w-1,(x+.25+.5*(k&1))/gw*w|0),Math.min(h-1,(y+.25+.5*(k>>1))/gh*h|0));const t=Math.max(out[0],out[1],out[2]),e=Math.min(2.6,Math.max(0,t-.80))/4;if(t>0)for(let c=0;c<3;c++)glow[c][i]+=out[c]/t*e;m+=e}hal[i]=m}
 for(const c of glow){box188(c,gw,gh,2);box188(c,gw,gh,3)}const wide=hal.slice();box188(hal,gw,gh,2);box188(hal,gw,gh,3);box188(wide,gw,gh,7);box188(wide,gw,gh,7);
 const g=(target.width=w,target.height=h,target.getContext('2d',{willReadFrequently:true})),im=g.createImageData(w,h),d=im.data,mono=!!scene.mono166,back=new Float32Array(4097);for(let i=0;i<4097;i++)back[i]=toPic230(i/4096);const gs=Math.max(1,h/1500),amt=o.grain,fine=flickGrain915(grit),at=(m,x,y)=>{const a=x/w*gw-.5,b=y/h*gh-.5,i=Math.max(0,Math.min(gw-2,a|0)),j=Math.max(0,Math.min(gh-2,b|0)),p=Math.max(0,Math.min(1,a-i)),q=Math.max(0,Math.min(1,b-j)),k=j*gw+i;return(m[k]*(1-p)+m[k+1]*p)*(1-q)+(m[k+gw]*(1-p)+m[k+gw+1]*p)*q};
 for(let y=0,n=0;y<h;y++)for(let x=0;x<w;x++,n+=4){lit(x,y);const cu=(x/w-.5)*2,cv=(y/h-.5)*2,c2=(cu*cu+cv*cv)/2,lens=1-.62*c2*c2,hz=at(hal,x,y),hw=at(wide,x,y);let Yv=0;
  for(let c=0;c<3;c++){let v=out[c]*lens+ .13*at(glow[c],x,y)+(c?c>1?.007:.024:.082)*(hz*.45+hw);v=1-Math.exp(-1.34*v);/* film rolls off: it never clips */v=v*(v+.012)/(v+.030);out[c]=v;Yv+=v*(c?c>1?.11:.59:.30)}
  if(mono)out[0]=out[1]=out[2]=Yv;const k=back[Yv*4096|0],gi=((y/gs|0)+37&255)*256+((x/gs|0)+91&255),gr=fine[gi]*amt*(.040+.21*Math.pow(1-k,2.2)*Math.min(1,.22+k*3.2)),cr=mono?0:fine[gi*7&65535]*amt* .013*(1-k);
  for(let c=0;c<3;c++){const t=back[Math.min(4096,Math.max(0,out[c]*4096|0))];d[n+c]=255*(t*(1-(c?c>1?.038:.032:.030))+(c?c>1?.006:.008:.010)+gr+(c===0?cr:c===2?-cr:0))}d[n+3]=255}
 g.putImageData(im,0,0)}
nightFlick915=(target,w,h,o,scene)=>scene.pbrPass917?nightFlickPhysical917(target,w,h,o,scene):legacyNightFlick917(target,w,h,o,scene);
