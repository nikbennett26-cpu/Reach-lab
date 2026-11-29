/* ---------- Fluid paint (beta): one height-field fluid for letters AND drips ----------
   An optional mode. All the paint lives in a single thin-film height map (lubrication-theory solver: cubic Poiseuille flux,
   contact-line pinning with hysteresis, hydrostatic + capillary pressure, solvent evaporation and curing) and is drawn by one
   normal-mapped shader, so a drip is literally the same paint as its letter: same colour, gloss and edge. Off by default; the
   normal ink engine is untouched when it is off. */
let fluidOn=false;
const FL={gw:0,gh:0,n:0,hW:null,hD:null,sol:null,pr:null,pg:null,pb:null,mt:null,rough:null,pres:null,qx:null,qy:null,osc:null,
 hWn:null,solN:null,prN:null,pgN:null,pbN:null,mtN:null,rowOn:null,tH:null,tP:null,cv:null,gl:null,prog:null,texH:null,texP:null,uGrid:null,uLight:null,
 wet:0,dirty:false,hold:0,stroke:null,lx:0,ly:0,lt:0,visc:.55,flow:.7};
const FL_HMAX=3.2;
function flHash(x,y,s){let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,1442695041);h=(h^(h>>>13))*1274126177;return((h^(h>>>16))>>>0)/4294967295}
function flNoise(x,y,s){const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,ux=fx*fx*(3-2*fx),uy=fy*fy*(3-2*fy),a=flHash(ix,iy,s),b=flHash(ix+1,iy,s),c=flHash(ix,iy+1,s),d=flHash(ix+1,iy+1,s);return a+(b-a)*ux+(c-a)*uy+(a-b-c+d)*ux*uy}
function flAlloc(gw,gh){const n=gw*gh;FL.gw=gw;FL.gh=gh;FL.n=n;for(const k of ['hW','hD','sol','pr','pg','pb','mt','rough','pres','qx','qy','osc','hWn','solN','prN','pgN','pbN','mtN'])FL[k]=new Float32Array(n);FL.rowOn=new Uint8Array(gh);FL.tH=new Uint8Array(n*4);FL.tP=new Uint8Array(n*4);
 for(let y=0;y<gh;y++)for(let x=0;x<gw;x++)FL.rough[y*gw+x]=clamp(flNoise(x*.14,y*.08,4217)*.5+flNoise(x*.38,y*.24,4234)*.34+flHash(x,y,4270)*.16,0,1)}
function flDims(){const a=W/Math.max(1,H),L=LOWGPU?260:380;return a>=1?[L,Math.max(120,Math.round(L/a))]:[Math.max(120,Math.round(L*a)),L]}
const FL_VS='attribute vec2 aPos;varying vec2 vUv;void main(){vUv=vec2(aPos.x*.5+.5,.5-aPos.y*.5);gl_Position=vec4(aPos,0.,1.);}';
const FL_FS=`precision highp float;varying vec2 vUv;uniform sampler2D uH;uniform sampler2D uP;uniform vec2 uGrid;uniform vec3 uLight;const float HM=3.2;
float dec(vec2 uv){float r=texture2D(uH,uv).r;return r*r*HM;}
void main(){vec4 hs=texture2D(uH,vUv);float hT=hs.r*hs.r*HM;vec2 tx=1./uGrid;float hSh=dec(vUv-tx*vec2(1.15,1.45));float shM=smoothstep(.05,.32,hSh)*(1.-smoothstep(.015,.055,hT));float al=smoothstep(.014,.048,hT);if(al<.002&&shM<.002)discard;
vec2 st=tx*1.9;float hL=dec(vUv-vec2(st.x,0.)),hR=dec(vUv+vec2(st.x,0.)),hU=dec(vUv-vec2(0.,st.y)),hD=dec(vUv+vec2(0.,st.y));
float ng=2.4*smoothstep(.03,.22,hT);vec3 N=normalize(vec3((hL-hR)*ng,(hU-hD)*ng,1.));vec3 L=normalize(uLight);vec3 V=vec3(0.,0.,1.);vec3 H=normalize(L+V);
vec3 base=texture2D(uP,vUv).rgb;float hW=hs.g*hs.g*HM;float sv=hs.b;float met=hs.a;float wet=clamp(sv*smoothstep(0.,.08,hW),0.,1.);float gloss=mix(.28,1.,wet);
float ndl=max(dot(N,L),0.);float diff=mix(.76,1.12,ndl);float ndv=max(dot(N,V),0.);float fre=pow(1.-ndv,3.2);float shin=mix(18.,96.,gloss);
float spec=pow(max(dot(N,H),0.),shin)*mix(.18,.92,gloss);float bsp=pow(max(dot(N,H),0.),14.)*mix(.05,.24,gloss);
vec3 col=base*diff;col*=mix(1.,.92,smoothstep(.4,1.6,hT));col+=vec3(1.)*(spec+bsp+fre*mix(.08,.34,gloss));
if(met>.02){vec3 R=reflect(-V,N);float eg=clamp(R.y*.55+R.x*.35+.52,0.,1.);vec3 eL=vec3(.24,.27,.32),eM=vec3(.76,.8,.86),eH=vec3(.99,1.,1.);vec3 ec=eg<.48?mix(eL,eM,eg/.48):mix(eM,eH,(eg-.48)/.52);vec3 cc=ec*base*1.18+vec3(1.)*(spec*1.15+fre*.25);col=mix(col,cc,met);}
float sA=shM*.22;float oA=al+sA*(1.-al);vec3 oC=(col*al)/max(oA,1e-4);gl_FragColor=vec4(clamp(oC,0.,1.),clamp(oA,0.,1.));}`;
function flInitGL(){if(FL.cv)return true;const c=document.createElement('canvas');c.id='fluidCv';c.setAttribute('aria-hidden','true');const app=document.querySelector('.app'),cvEl=document.getElementById('cv');if(!app||!cvEl)return false;cvEl.insertAdjacentElement('afterend',c);FL.cv=c;
 let gl=null;try{gl=c.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:false,preserveDrawingBuffer:true})}catch(_){}
 if(!gl){FL.ctx2=c.getContext('2d');return true}
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)){console.warn('fluid shader',gl.getShaderInfoLog(o));return null}return o};
 const vs=sh(gl.VERTEX_SHADER,FL_VS),fs=sh(gl.FRAGMENT_SHADER,FL_FS);if(!vs||!fs){FL.ctx2=null;return false}
 const p=gl.createProgram();gl.attachShader(p,vs);gl.attachShader(p,fs);gl.linkProgram(p);gl.useProgram(p);FL.gl=gl;FL.prog=p;
 const qb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,qb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);const ap=gl.getAttribLocation(p,'aPos');gl.enableVertexAttribArray(ap);gl.vertexAttribPointer(ap,2,gl.FLOAT,false,0,0);
 const mk=u=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t};
 FL.texH=mk(0);FL.texP=mk(1);gl.uniform1i(gl.getUniformLocation(p,'uH'),0);gl.uniform1i(gl.getUniformLocation(p,'uP'),1);FL.uGrid=gl.getUniformLocation(p,'uGrid');gl.uniform3f(gl.getUniformLocation(p,'uLight'),-.52,-.62,.72);gl.clearColor(0,0,0,0);return true}
function flEnsure(){if(!flInitGL())return false;const pw=Math.round(W*dpr),ph=Math.round(H*dpr);if(FL.cv.width!==pw||FL.cv.height!==ph){FL.cv.width=pw;FL.cv.height=ph;FL.dirty=true}
 const [gw,gh]=flDims();if(!FL.hW||gw!==FL.gw||gh!==FL.gh){const old=FL.hW?{w:FL.gw,h:FL.gh,hW:FL.hW,hD:FL.hD,sol:FL.sol,pr:FL.pr,pg:FL.pg,pb:FL.pb,mt:FL.mt}:null;flAlloc(gw,gh);if(old){for(const k of ['hW','hD','sol','pr','pg','pb','mt']){const a=old[k],b=FL[k];for(let y=0;y<gh;y++){const sy=Math.min(old.h-1,Math.floor(y/gh*old.h));for(let x=0;x<gw;x++){b[y*gw+x]=a[sy*old.w+Math.min(old.w-1,Math.floor(x/gw*old.w))]}}}}FL.dirty=true}return true}
/* surface character: porous, rough walls pin the paint harder and dry it faster */
function flSurf(){const s=cur||{};return{pin:.2+.32*clamp(s.rough??.3),evap:.0005+.0011*clamp(s.absorb??.1),ra:.18+.4*clamp(s.rough??.3),drag:.84+.5*clamp(s.rough??.3)}}
function flStep(){const n=FL.n,gw=FL.gw,gh=FL.gh,S=flSurf(),G=gDir(),gm=Math.hypot(G.x,G.y)||1,gx=G.x/gm*.62,gy=G.y/gm*.62,pinB=S.pin*(1.58-1.12*FL.flow)*1.32,muB=(.16+FL.visc*FL.visc*2.15)*S.drag,rho=.16,gam=.088,hW=FL.hW,hD=FL.hD,sol=FL.sol,pr=FL.pr,pg=FL.pg,pb=FL.pb,mt=FL.mt,rg=FL.rough,pres=FL.pres,qx=FL.qx,qy=FL.qy,osc=FL.osc;
 let any=false;FL.rowOn.fill(0);for(let y=0;y<gh;y++){const o=y*gw;for(let x=0;x<gw;x++)if(hW[o+x]>1e-4){FL.rowOn[y]=1;if(y>0)FL.rowOn[y-1]=1;if(y<gh-1)FL.rowOn[y+1]=1;any=true;break}}
 if(!any){FL.wet=0;return false}const ro=FL.rowOn;
 for(let y=0;y<gh;y++){if(!ro[y])continue;const o=y*gw,u=(y>0?y-1:0)*gw,d=(y<gh-1?y+1:gh-1)*gw;for(let x=0;x<gw;x++){const i=o+x,hw=hW[i],hc=hw+hD[i];if(hc<1e-5){pres[i]=0;continue}const xl=x>0?x-1:0,xr=x<gw-1?x+1:gw-1;const lap=hW[o+xl]+hD[o+xl]+hW[o+xr]+hD[o+xr]+hW[u+x]+hD[u+x]+hW[d+x]+hD[d+x]-4*hc;pres[i]=rho*hw-gam*lap}}
 for(let y=0;y<gh;y++){const o=y*gw;if(!ro[y]){qx.fill(0,o,o+gw);qy.fill(0,o,o+gw);continue}const bot=y===gh-1;for(let x=0;x<gw;x++){const i=o+x;
  if(x<gw-1){const j=i+1;qx[i]=0;if(hW[i]>1e-4||hW[j]>1e-4){const f=gx-(pres[j]-pres[i]),dn=f>=0?i:j,rc=f>=0?j:i,hd=hW[dn];if(hd>1e-4){const pin=pinB*(hW[rc]>.06?.42:1.08)*(1+S.ra*(rg[dn]-.5)*.9),he=hd-pin;if(he>0){const mu=muB*Math.exp(3.6*(1-sol[dn]));qx[i]=(he*he*hd)/(3*mu)*f}}}}else qx[i]=0;
  if(!bot){const j=i+gw;qy[i]=0;if(hW[i]>1e-4||hW[j]>1e-4){const f=gy-(pres[j]-pres[i]),dn=f>=0?i:j,rc=f>=0?j:i,hd=hW[dn];if(hd>1e-4){const pin=pinB*(hW[rc]>.06?.38:1.05)*(1+S.ra*(rg[dn]-.5)*.9),he=hd-pin;if(he>0){const mu=muB*Math.exp(3.6*(1-sol[dn]));qy[i]=(he*he*hd)/(3*mu)*f}}}}else qy[i]=0}}
 for(let y=0;y<gh;y++){if(!ro[y])continue;const o=y*gw;for(let x=0;x<gw;x++){const i=o+x,hw=hW[i];if(hw<=1e-5){osc[i]=0;continue}let s=0;if(qx[i]>0)s+=qx[i];if(x>0&&qx[i-1]<0)s-=qx[i-1];if(qy[i]>0)s+=qy[i];if(y>0&&qy[i-gw]<0)s-=qy[i-gw];const mx=.44*hw;osc[i]=s>mx?mx/s:1}}
 let ws=0;const evB=S.evap;
 for(let y=0;y<gh;y++){if(!ro[y])continue;const o=y*gw;for(let x=0;x<gw;x++){const i=o+x,h0=hW[i];let inM=0,outM=0,iS=0,iR=0,iG=0,iB=0,iM=0;
  if(x<gw-1){const r=qx[i];if(r>0)outM+=r*osc[i];else if(r<0){const f=-r*osc[i+1];inM+=f;iS+=f*sol[i+1];iR+=f*pr[i+1];iG+=f*pg[i+1];iB+=f*pb[i+1];iM+=f*mt[i+1]}}
  if(x>0){const r=qx[i-1];if(r>0){const f=r*osc[i-1];inM+=f;iS+=f*sol[i-1];iR+=f*pr[i-1];iG+=f*pg[i-1];iB+=f*pb[i-1];iM+=f*mt[i-1]}else if(r<0)outM+=-r*osc[i]}
  if(y<gh-1){const r=qy[i];if(r>0)outM+=r*osc[i];else if(r<0){const f=-r*osc[i+gw];inM+=f;iS+=f*sol[i+gw];iR+=f*pr[i+gw];iG+=f*pg[i+gw];iB+=f*pb[i+gw];iM+=f*mt[i+gw]}}
  if(y>0){const r=qy[i-gw];if(r>0){const f=r*osc[i-gw];inM+=f;iS+=f*sol[i-gw];iR+=f*pr[i-gw];iG+=f*pg[i-gw];iB+=f*pb[i-gw];iM+=f*mt[i-gw]}else if(r<0)outM+=-r*osc[i]}
  const rem=Math.max(0,h0-outM),nh=rem+inM;
  if(nh>1e-5){const iv=1/nh;let ns=(rem*sol[i]+iS)*iv;const nr=(rem*pr[i]+iR)*iv,ng=(rem*pg[i]+iG)*iv,nb=(rem*pb[i]+iB)*iv,nm=(rem*mt[i]+iM)*iv,hd=hD[i];
   if(hd>1e-4&&inM>1e-5){const t=hd+nh,wN=nh/t,wO=hd/t;FL.prN[i]=pr[i]*wO+nr*wN;FL.pgN[i]=pg[i]*wO+ng*wN;FL.pbN[i]=pb[i]*wO+nb*wN;FL.mtN[i]=mt[i]*wO+nm*wN}else{FL.prN[i]=nr;FL.pgN[i]=ng;FL.pbN[i]=nb;FL.mtN[i]=nm}
   ns-=evB*(1+.9/(.22+nh));if(ns<0)ns=0;let fw=nh;if(ns<.28){const cf=ns<=.015?1:.045*((.28-ns)/.28),cu=fw*cf;hD[i]+=cu;fw-=cu}FL.hWn[i]=fw;FL.solN[i]=ns;ws+=fw}
  else{FL.hWn[i]=0;FL.solN[i]=0;FL.prN[i]=pr[i];FL.pgN[i]=pg[i];FL.pbN[i]=pb[i];FL.mtN[i]=mt[i]}}}
 for(let y=0;y<gh;y++){if(!ro[y])continue;const s=y*gw,e=s+gw;hW.set(FL.hWn.subarray(s,e),s);sol.set(FL.solN.subarray(s,e),s);pr.set(FL.prN.subarray(s,e),s);pg.set(FL.pgN.subarray(s,e),s);pb.set(FL.pbN.subarray(s,e),s);mt.set(FL.mtN.subarray(s,e),s)}
 FL.wet=ws;return true}
function flDeposit(sx,sy,ang,spdN,squeeze){if(!flEnsure())return;const gw=FL.gw,gh=FL.gh,hex3=(()=>{const c=curCol();return(typeof c==='string'&&c[0]==='#')?hex(c):[20,20,20]})(),ink={r:hex3[0]/255,g:hex3[1]/255,b:hex3[2]/255,m:(pen.metal||(INK[pen.ink]&&INK[pen.ink].chrome))?1:0},gcx=sx/W*gw,gcy=sy/H*gh,s2g=gw/W,speedThin=squeeze?1.06:1.08-spdN*.28,rg=Math.max(1.6,R()*speedThin*s2g),fl=FL.flow,
  tT=squeeze?(.4+fl*.8):((.1+fl*.38)*(1.15-spdN*.65)),dA=squeeze?(.05+fl*.12):((.06+fl*.14)*(1.15-spdN*.58)),x0=Math.max(1,Math.floor(gcx-rg-1)),x1=Math.min(gw-2,Math.ceil(gcx+rg+1)),y0=Math.max(1,Math.floor(gcy-rg-1)),y1=Math.min(gh-2,Math.ceil(gcy+rg+1)),cA=Math.cos(ang),sA=Math.sin(ang),iR=1/rg;
 for(let y=y0;y<=y1;y++){const dy=y-gcy,o=y*gw;for(let x=x0;x<=x1;x++){const dx=x-gcx,dn=Math.hypot(dx,dy)*iR;if(dn>=1)continue;let pf=Math.pow(1-dn*dn,.55);
   if(!squeeze&&spdN>.35){const perp=-dx*sA+dy*cA,sw=.5+.5*Math.sin(perp*2.7),ss=clamp((spdN-.35)*.85,0,.55);pf*=1-ss*(1-sw)}
   const i=o+x,pw=FL.hW[i],pt=pw+FL.hD[i];let add=Math.min(dA*pf,Math.max(0,tT*pf-pw)*.6);const nw=Math.min(3.1,pw+add),ac=nw-pw;if(ac<=1e-5)continue;const ta=pt+ac,wN=ac/ta,wO=pt/ta;
   FL.pr[i]=FL.pr[i]*wO+ink.r*wN;FL.pg[i]=FL.pg[i]*wO+ink.g*wN;FL.pb[i]=FL.pb[i]*wO+ink.b*wN;FL.mt[i]=FL.mt[i]*wO+ink.m*wN;FL.sol[i]=clamp((pw*FL.sol[i]+ac)/nw,0,1);FL.hW[i]=nw}}
 FL.dirty=true}
/* called from stamp(): lay paint into the fluid instead of stamping ink, spaced like Gemini's reference (0.16 of the nib) */
function fluidStamp(x,y,spd,e){if(!fluidOn)return false;if(!flEnsure())return false;const now=performance.now(),sn=clamp((spd||0)/3);
 if(FL.stroke!==stroke||!stroke){FL.stroke=stroke;FL.lx=x;FL.ly=y;flDeposit(x,y,0,0,false);FL.lt=now;return true}
 const dx=x-FL.lx,dy=y-FL.ly,d=Math.hypot(dx,dy);if(d<1)return true;const step=Math.max(2,R()*2*.16),k=Math.max(1,Math.ceil(d/step)),ang=Math.atan2(dy,dx);for(let i=1;i<=k;i++)flDeposit(FL.lx+dx*i/k,FL.ly+dy*i/k,ang,sn,false);FL.lx=x;FL.ly=y;FL.lt=now;return true}
function fluidBusy(){return fluidOn&&(FL.wet>1e-3||FL.dirty)}
function flPack(){const n=FL.n,im=1/FL_HMAX;for(let i=0;i<n;i++){const k=i<<2,hw=FL.hW[i],ht=hw+FL.hD[i];if(ht>1e-5){FL.tH[k]=(Math.sqrt(Math.min(1,ht*im))*255+.5)|0;FL.tH[k+1]=(Math.sqrt(Math.min(1,hw*im))*255+.5)|0;FL.tH[k+2]=(clamp(FL.sol[i],0,1)*255+.5)|0;FL.tH[k+3]=(clamp(FL.mt[i],0,1)*255+.5)|0;FL.tP[k]=(clamp(FL.pr[i],0,1)*255+.5)|0;FL.tP[k+1]=(clamp(FL.pg[i],0,1)*255+.5)|0;FL.tP[k+2]=(clamp(FL.pb[i],0,1)*255+.5)|0;FL.tP[k+3]=255}else{FL.tH[k]=FL.tH[k+1]=FL.tH[k+2]=FL.tH[k+3]=0}}}
function flRender(){const gl=FL.gl;flPack();if(gl&&FL.prog){gl.viewport(0,0,FL.cv.width,FL.cv.height);gl.uniform2f(FL.uGrid,FL.gw,FL.gh);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,FL.texH);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,FL.gw,FL.gh,0,gl.RGBA,gl.UNSIGNED_BYTE,FL.tH);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,FL.texP);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,FL.gw,FL.gh,0,gl.RGBA,gl.UNSIGNED_BYTE,FL.tP);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,6)}
 else if(FL.ctx2){const t=document.createElement('canvas');t.width=FL.gw;t.height=FL.gh;const tc=t.getContext('2d'),im=tc.createImageData(FL.gw,FL.gh),d=im.data;for(let i=0;i<FL.n;i++){const k=i<<2,a=clamp((FL.hW[i]+FL.hD[i]-.015)/.035,0,1);d[k]=FL.pr[i]*255;d[k+1]=FL.pg[i]*255;d[k+2]=FL.pb[i]*255;d[k+3]=a*255}tc.putImageData(im,0,0);FL.ctx2.clearRect(0,0,FL.cv.width,FL.cv.height);FL.ctx2.imageSmoothingEnabled=true;FL.ctx2.drawImage(t,0,0,FL.cv.width,FL.cv.height)}}
/* every frame: hold-still squeezes pump extra paint, then two solver substeps and a redraw */
function fluidFrame(dt){if(!fluidOn||!FL.hW)return;const now=performance.now();if(down&&stroke&&FL.stroke===stroke&&now-lastMove>260&&now-(FL.sq||0)>90){FL.sq=now;flDeposit(FL.lx,FL.ly,0,0,true)}
 const a=flStep(),b=a?flStep():false;if(a||b||FL.dirty){flRender();FL.dirty=false}}
function fluidClear(){if(!FL.hW)return;for(const k of ['hW','hD','sol','pr','pg','pb','mt'])FL[k].fill(0);FL.wet=0;FL.dirty=true;if(fluidOn)flRender()}
function fluidSet(on){fluidOn=!!on;const b=document.getElementById('fluidBtn');if(b){b.setAttribute('aria-pressed',fluidOn?'true':'false');b.textContent='Fluid paint (beta): '+(fluidOn?'on':'off')}if(fluidOn){if(!flEnsure()){fluidOn=false;if(b){b.setAttribute('aria-pressed','false');b.textContent='Fluid paint (beta): off'}toast('Fluid paint needs WebGL');return}FL.cv.style.display='block';FL.dirty=true;toast('Fluid paint: letters and drips are one paint')}else if(FL.cv){FL.cv.style.display='none'}dirty=true}
{const b=document.getElementById('fluidBtn');if(b)b.addEventListener('click',()=>fluidSet(!fluidOn))}
