/* WEATHER (7.99.682): what months and years outside do to a wall and whatever is painted on it. Both apps use it: the tagging app for the wall slider and Fast forward, the painting app's photo studio through tools/build-studio.mjs.
   It reads the wall's own picture first, so everything starts from something real: dirt settles in the grooves and joints, rain runs down from ledges, bolts and seams, rust grows out of chips that are already there, damp climbs from the foot.
   d the picture (changed in place), G the bare wall, M the paint alone, all RGBA w x h. P is picture pixels to one screen point.
   o: a 0 to 1 (1 is five years), mat, seed, paint (1 fades and flakes the paint here; the tagging app fades its own inks, so it gives a function saying which pixels are paint that can flake), keep (0 to 255 for each pixel, 0 where nothing should change: plants, sky, glass lamps) */
const WEATHER682={/* rain, dirt, rust, damp, how fast paint flakes, sun */
 night:[.8,.8,.1,.25,.9,.65],unit:[1,.9,1,.1,1,1],reddoor:[.85,.8,.8,.05,.9,.85],gbox:[.9,.8,.75,.12,.9,.85],rbox:[.8,.75,.8,.05,.9,.9],van:[1,1,.45,.12,.75,.8],plastic:[.75,.7,.35,.05,.8,.7],wplastic:[.9,.8,0,.05,.8,.9],
 glass:[.6,.55,0,.05,.6,.4],shop:[.75,.6,0,.05,.6,.5],tmap:[.25,.35,0,0,.4,.25],tube:[.18,.55,.06,0,.4,.15],tunnel:[.5,.95,.12,.10,.35,.1],alley:[1,.95,.2,.5,1,.4],sticker:[0,.25,0,0,.5,.6],
 concrete:[.9,.9,.15,.45,.8,.7],/* rows of slats: each one is a ledge, so little rain, or it is a curtain of streaks */shutter:[.45,.85,.7,.08,.9,.9],shops:[.6,.85,.7,.14,.95,.95],lorry:[1,1,.45,.12,.75,.8],train:[.8,.9,.35,.06,.65,.6],panel:[.95,.85,.1,.45,.7,.9],tracks:[1,.95,.2,.7,1,.8],carpark:[.55,.9,.2,.18,.6,.05],parking:[.6,.95,.15,.3,.6,.05],gate:[.9,.85,.7,.18,1,.9],carriage:[.7,.85,.3,.05,.6,.4],longtrain:[.8,.9,.35,.06,.65,.6],longcarriage:[.7,.85,.3,.05,.6,.4],sprinter:[.7,.85,.3,.05,.6,.4],longsprinter:[.7,.85,.3,.05,.6,.4],warehouse:[.55,.8,.3,.55,.95,.35],hopper:[1,1,.75,.1,.85,.8],beck:[.95,1,.15,.6,.9,.7],water:[.45,.6,.15,.7,.9,.15],culvert:[.25,.8,.1,.75,.9,.03],under:[.55,.95,.2,.4,.9,.25],motorway:[.7,.75,.2,.03,.7,.35],metro:[.75,.85,.25,.06,.55,.5],brick:[.75,.9,.5,.22,.95,.9]};
const weatherAge682=days=>days>0?Math.pow(Math.min(1825,days)/1825,.43):0;
function hash682(x,y){let h=Math.imul(x|0,374761393)^Math.imul(y|0,668265263);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296}
function noise682(x,y,k){const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const a=hash682(i+k,j-k),b=hash682(i+1+k,j-k),c=hash682(i+k,j+1-k),d=hash682(i+1+k,j+1-k);return(a+(b-a)*u)*(1-v)+(c+(d-c)*u)*v}
const step682=(a,b,v)=>{v=(v-a)/(b-a);v=v<0?0:v>1?1:v;return v*v*(3-2*v)};
function blur682(a,w,h,rx,ry){const t=new Float32Array(Math.max(w,h));
 if(rx>0){const n=2*rx+1;for(let y=0;y<h;y++){const o=y*w;let s=0;for(let i=-rx;i<=rx;i++)s+=a[o+Math.min(w-1,Math.max(0,i))];for(let x=0;x<w;x++){t[x]=s/n;s+=a[o+Math.min(w-1,x+rx+1)]-a[o+Math.max(0,x-rx)]}for(let x=0;x<w;x++)a[o+x]=t[x]}}
 if(ry>0){const n=2*ry+1;for(let x=0;x<w;x++){let s=0;for(let i=-ry;i<=ry;i++)s+=a[Math.min(h-1,Math.max(0,i))*w+x];for(let y=0;y<h;y++){t[y]=s/n;s+=a[Math.min(h-1,y+ry+1)*w+x]-a[Math.max(0,y-ry)*w+x]}for(let y=0;y<h;y++)a[y*w+x]=t[y]}}return a}
/* the slow part, worked out small: where dirt lies, where rain runs, where rust and damp grow. Kept while the time is changed, so the same marks get stronger as the years go by */
function weatherMap682(G,w,h,P,seed,keep){
 const k=Math.min(1,1/(P*.62),1300/Math.max(w,h)),W=Math.max(8,Math.round(w*k)),H=Math.max(8,Math.round(h*k)),u=k*P/* one screen point here */,n=W*H,sx=w/W,sy=h/H,sd=seed&4095;
 const Y=new Float32Array(n),R=new Float32Array(n),K=new Float32Array(n);
 for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){const x0=Math.floor(x*sx),y0=Math.floor(y*sy),x1=Math.min(w-1,Math.floor((x+.5)*sx)),y1=Math.min(h-1,Math.floor((y+.5)*sy));let r=0,g=0,b=0,c=0;
  for(const q of [y0*w+x0,y0*w+x1,y1*w+x0,y1*w+x1]){r+=G[q*4];g+=G[q*4+1];b+=G[q*4+2];c+=keep?keep[q]:255}
  Y[i]=(.3*r+.59*g+.11*b)/1020;K[i]=c/1020;/* already rusty: brown, and darker than what is round it */const mx=Math.max(r,g,b);R[i]=mx>90?step682(.30,.62,(r-b)/mx)*step682(1.18,1.42,r/(g+1))*(1-step682(2.1,2.7,r/(g+1)))*(1-step682(.42,.62,Y[i])):0}
 const near=blur682(Y.slice(),W,H,Math.max(2,Math.round(4*u)),Math.max(2,Math.round(4*u))),cav=new Float32Array(n),led=new Float32Array(n),e=Math.max(1,Math.round(1.2*u));
 for(let i=0;i<n;i++)cav[i]=Math.min(1,Math.max(0,near[i]-Y[i])*7);
 /* a ledge or joint: a dark line lying across. Averaged sideways, so a speck of texture is not a ledge */
 for(let y=e;y<H-e;y++)for(let x=0;x<W;x++){const i=y*W+x;led[i]=Math.max(0,.5*(Y[i-e*W]+Y[i+e*W])-Y[i],(Y[i-e*W]-Y[i+e*W])*.55)}
 blur682(led,W,H,Math.max(3,Math.round(7*u)),0);
 const dirt=new Float32Array(n),run=new Float32Array(n),rust=new Float32Array(n),damp=new Float32Array(n),wash=new Float32Array(n);
 /* rain: every column carries what it picks up, drops it slowly, and leans a little as it goes */
 let C=new Float32Array(W),Q=new Float32Array(W),V=new Float32Array(W);const lane=new Float32Array(W),lane2=new Float32Array(W),gone=new Float32Array(W);
 for(let y=0;y<H;y++){const v=y/u;
  if(y%3===0){for(let x=0;x<W;x++){const q=x/u,s=.55*noise682(q/1.7,v/90,sd+3)+.45*noise682(q/6.5,v/130,sd+41);lane[x]=step682(.54,.84,s);lane2[x]=step682(.55,.85,.5*noise682(q/2.6,v/110,sd+77)+.5*noise682(q/11,v/170,sd+91));gone[x]=Math.exp(-3/(u*(12+120*noise682(q/2.2,v/200,sd+7)**3))) }
   /* the lean */const c=new Float32Array(W),r=new Float32Array(W);for(let x=0;x<W;x++){const o=x-(noise682(x/u/14,v/22,sd+11)-.5)*1.1,i=Math.max(0,Math.min(W-2,Math.floor(o))),f=Math.max(0,Math.min(1,o-i));c[x]=(C[i]*(1-f)+C[i+1]*f)*gone[x];r[x]=(Q[i]*(1-f)+Q[i+1]*f)*Math.sqrt(gone[x])*gone[x]}C=c;Q=r}
  for(let x=0;x<W;x++){const i=y*W+x,q=x/u;if(K[i]<.45){C[x]*=.8;Q[x]*=.8;V[x]=0}
   const L=step682(.018,.11,led[i]);C[x]=Math.min(1.25,C[x]+L*lane[x]*(.35+.65*noise682(q/23,v/37,sd+29))*.26/Math.max(1,u*.8)+.0010*lane[x]*lane[x]);Q[x]=Math.min(1.3,Q[x]+(R[i]*(.10+.5*lane[x])+cav[i]*cav[i]*lane[x]*.05*(hash682(x>>2,y>>2)>.80?1:0))/Math.max(1,u));
   V[x]=V[x]*.995+lane2[x]*.01;
   run[i]=C[x];rust[i]=Math.min(1,Q[x]*.62+R[i]*.8);wash[i]=Math.min(1,V[x]*1.25);
   const big=noise682(q/46,v/60,sd+19),mid=noise682(q/13,v/19,sd+53),fine=noise682(q/3.1,v/4.4,sd+87),foot=step682(.66,1.02,y/H+(mid-.5)*.20);
   dirt[i]=Math.min(1,(.27+.26*big*mid+.24*fine*(.35+.65*mid))+.55*cav[i]+.55*foot*(.45+.75*fine));
   damp[i]=Math.min(1,step682(.50,.78,.55*big+.30*mid+.25*fine+.34*step682(.5,1,y/H)+.35*Math.min(1,C[x])-.12)*(.45+.55*cav[i]+.45*fine))}}
 return {W,H,k,u,sd,dirt,run,rust,damp,wash,cav,Y,near}}
function weather682(d,G,M,w,h,P,o){
 const a=o.a;if(!(a>0))return o.map||null;const [RAIN,DIRT,RUST,DAMP,FLAKE,SUN]=o.mat,m=o.map&&o.map.w===w&&o.map.h===h?o.map:Object.assign(weatherMap682(G,w,h,P,o.seed|0,o.keep),{w,h}),{W,H,k,sd}=m;
 const soft=Math.pow(a,.85),late=a*a,px=1/P,rowA=new Float32Array(5*W);
 const flakeAt=1.02-.385*Math.pow(a,1.35)*FLAKE,E2=Math.max(2,Math.round(5*P));
 for(let y=0;y<h;y++){
  const fy=Math.min(H-1.001,Math.max(0,(y+.5)*k-.5)),j=Math.floor(fy),v=fy-j,j0=j*W,j1=j0+W,vy=y*px;
  for(let x=0;x<W;x++){const p=j0+x,q=j1+x;rowA[x]=m.dirt[p]+(m.dirt[q]-m.dirt[p])*v;rowA[W+x]=m.run[p]+(m.run[q]-m.run[p])*v;rowA[2*W+x]=m.rust[p]+(m.rust[q]-m.rust[p])*v;rowA[3*W+x]=m.damp[p]+(m.damp[q]-m.damp[p])*v;rowA[4*W+x]=m.wash[p]+(m.wash[q]-m.wash[p])*v}
  for(let x=0;x<w;x++){const i=y*w+x,q=i*4,kp=o.keep?o.keep[i]/255:1;if(kp<=.01||!d[q+3])continue;
   const fx=Math.min(W-1.001,Math.max(0,(x+.5)*k-.5)),t=Math.floor(fx),f=fx-t,at=n=>rowA[n*W+t]+(rowA[n*W+t+1]-rowA[n*W+t])*f,vx=x*px;
   let r=d[q],g=d[q+1],b=d[q+2],gr=G[q],gg=G[q+1],gb=G[q+2];const pa=M[q+3]/255;
   /* the bare wall bleaches in the sun, most near the top */
   const sun=SUN*soft*(.75+.35*(1-y/h)),wf=.26*sun,GY=.3*gr+.59*gg+.11*gb;gr+=(GY*1.02+3-gr)*wf;gg+=(GY*1.01+3-gg)*wf;gb+=(GY+2-gb)*wf;
   const gritty=hash682(Math.floor(vx*1.3),Math.floor(vy*1.3)),cloud=noise682(vx/7,vy/9,sd+131);
   let film=0;
   const flakes=pa>.02&&(typeof o.paint==='function'?o.paint(x,y):o.paint);
   if(flakes){
    /* paint: reds, pinks and purples go first, then yellow; blue, black and white last longest. It fades pale and chalky, and flakes off high spots and thin edges with a crisp broken edge */
    const mx=Math.max(r,g,b),mn=Math.min(r,g,b),sat=mx?(mx-mn)/mx:0;let hue=0;if(mx!==mn){hue=mx===r?((g-b)/(mx-mn))%6:mx===g?(b-r)/(mx-mn)+2:(r-g)/(mx-mn)+4;hue=(hue*60+360)%360}
    const rate=typeof o.paint==='function'?0:sat<.14?(mx<95?.14:.36):(hue<20||hue>285)?1+.25*(mx/255)*(1-sat)/* a pink has the least red in it to lose */:hue<65?.66:hue<170?.46:.40,E3=Math.max(3,Math.round(3*P)),thick=Math.min(M[(y*w+Math.max(0,x-E3))*4+3],M[(y*w+Math.min(w-1,x+E3))*4+3],M[(Math.max(0,y-E3)*w+x)*4+3],M[(Math.min(h-1,y+E3)*w+x)*4+3])/255,/* the middle of a full coat keeps its colour longer than a thin edge */fade=Math.min(.93,soft*rate*(.40+.88*SUN)*(.80+.40*cloud)*(1.12-.27*thick)),L=.3*r+.59*g+.11*b;
    r+=(L-r)*fade*.70;g+=(L-g)*fade*.70;b+=(L-b)*fade*.70;/* chalk: the binder goes and the pigment lies loose, so it turns pale and dusty */const ch=fade*(.27+.10*(gritty-.5));r+=(222-r)*ch;g+=(218-g)*ch;b+=(210-b)*ch;
    /* turned and bent, or the chips line up in square steps */const bx=(noise682(vx/4.3,vy/4.7,sd+301)-.5)*3.4,by=(noise682(vx/4.9,vy/4.1,sd+331)-.5)*3.4,tx=vx*.81+vy*.59+bx,ty=vy*.81-vx*.59+by,n1=noise682(tx/14,ty/18,sd+201),n2=noise682(ty/5.6+vx*.05,tx/5.1,sd+233),n3=noise682(tx/1.9,ty/2.1,sd+263);
    const xa=Math.max(0,x-E2),xb=Math.min(w-1,x+E2),ya=Math.max(0,y-E2),yb=Math.min(h-1,y+E2),core=(M[(y*w+xa)*4+3]+M[(y*w+xb)*4+3]+M[(ya*w+x)*4+3]+M[(yb*w+x)*4+3])/1020;
    const cv=m.cav[Math.min(W*H-1,Math.floor(fy)*W+t)],risk=.50*n1+.34*n2+.22*n3+.16*(1-core)+.10*(1-pa)+.19*cv/* old paint lifts first along joints and edges, as on the owner's black doors (784) */;
    const e1=.036/Math.max(.5,P);film=step682(flakeAt-e1,flakeAt+e1,risk);const thin=fade*.16*(.4+.6*n2)+late*.10*n3;film=1-(1-film*.94)*(1-thin);film*=Math.min(1,pa*1.4)
   }else if(pa<=.02){const L=.3*r+.59*g+.11*b;r+=(L*1.02+3-r)*wf;g+=(L*1.01+3-g)*wf;b+=(L+2-b)*wf}
   if(film>0){r+=(gr-r)*film;g+=(gg-g)*film;b+=(gb-b)*film}
   const lum=(.3*r+.59*g+.11*b)/255;
   /* dirt: a film with clean lanes washed through it, darker lines where rain has run off something. Dark walls get dust instead, which is paler than they are */
   const dl=at(0),rn=at(1),ws=at(4)*RAIN;let D=soft*DIRT*(.03+.34*dl)*(1-.50*ws)*(.84+.32*gritty)+soft*RAIN*DIRT*.40*Math.min(1,rn)*(.72+.42*cloud);D=Math.min(.70,D);
   const dk=step682(.30,.04,lum),cr=54+82*dk,cg=48+80*dk,cb=39+76*dk,md=D*(1-.55*dk);
   r=r*(1-md)+(cr*.55+r*cr/255*.45)*md;g=g*(1-md)+(cg*.55+g*cg/255*.45)*md;b=b*(1-md)+(cb*.55+b*cb/255*.45)*md;
   if(DAMP>0){const z=at(3)*DAMP*step682(.18,1,a)*.62*(.75+.5*gritty*cloud);if(z>.01){r=r*(1-z)+(r*.26+42)*z;g=g*(1-z)+(g*.36+50)*z;b=b*(1-z)+(b*.20+24)*z}}
   if(RUST>0){const z=Math.min(.82,at(2)*RUST*(.25*a+.75*late)*(.55+.75*cloud)*(.8+.35*gritty));if(z>.01){r=r*(1-z)+(r*.40+82)*z;g=g*(1-z)+(g*.27+36)*z;b=b*(1-z)+(b*.16+12)*z}}
   if(kp<1){r=d[q]+(r-d[q])*kp;g=d[q+1]+(g-d[q+1])*kp;b=d[q+2]+(b-d[q+2])*kp}
   d[q]=r;d[q+1]=g;d[q+2]=b}}
 return m}
