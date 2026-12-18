#!/usr/bin/env python3
"""Photography: camera realism (7.99.468). Adds a Realism slider (default 60%) to the Photography camera tab and a realism pass to the photo:
  - paint has depth: soft contact shadow on the wall beside it, wet-paint shine and edge highlights (solid paints only; dye inks stay flat stains)
  - real lens: slight softness, colour fringing toward the corners, bloom round bright spots, natural vignette, ceiling-light falloff
  - sensor noise that is stronger in the shadows, with a little colour noise
Usage: python3 tools/photo-realism.py index.html ipad.html [...]   (edits in place, safe to run twice)"""
import sys

JS = r'''/* CAMERA REALISM (7.99.468): paint depth + real-lens look. Runs before/after the camera pass, so every look and the PNG export get it. */
function box188(a,w,h,r){const t=new Float32Array(Math.max(w,h)),n=2*r+1;
 for(let y=0;y<h;y++){const o=y*w;let s=0;for(let i=-r;i<=r;i++)s+=a[o+Math.min(w-1,Math.max(0,i))];for(let x=0;x<w;x++){t[x]=s/n;s+=a[o+Math.min(w-1,x+r+1)]-a[o+Math.max(0,x-r)]}for(let x=0;x<w;x++)a[o+x]=t[x]}
 for(let x=0;x<w;x++){let s=0;for(let i=-r;i<=r;i++)s+=a[Math.min(h-1,Math.max(0,i))*w+x];for(let y=0;y<h;y++){t[y]=s/n;s+=a[Math.min(h-1,y+r+1)*w+x]-a[Math.max(0,y-r)*w+x]}for(let y=0;y<h;y++)a[y*w+x]=t[y]}}
function depth188(src,sc,amt){
 const c0=sc.d188;if(c0&&c0.src===src&&c0.amt===amt)return c0.c;
 if(c0&&c0.c)freeC(c0.c);sc.d188=null;
 const w=src.width,h=src.height,P=sc.p||1,M=sc.mask;if(!M||!sc.inks)return src;
 const out=document.createElement('canvas');out.width=w;out.height=h;const g=out.getContext('2d',{willReadFrequently:true});g.drawImage(src,0,0);
 const im=g.getImageData(0,0,w,h),d=im.data,n=w*h,A=new Float32Array(n),IK=Object.keys(INK);let any=0;
 for(let i=0,j=3;i<n;i++,j+=4){const m=M[j];if(m<12)continue;const x=i%w,y=(i/w)|0,ty=IK[(sc.inks[inkCell(x/P,y/P)]||0)-1];if(ty&&(DYEINK[ty]||(INK[ty]&&INK[ty].chrome)))continue;A[i]=m/255;any=1}
 if(!any){sc.d188={src,amt,c:out};return out}
 const r=Math.max(1,Math.round(1.1*P)),Hh=A.slice();box188(Hh,w,h,r);box188(Hh,w,h,r);
 const K=2.6*r,L=Math.hypot(-.42,-.58,.70),lx=-.42/L,ly=-.58/L,lz=.70/L,hz0=lz+1,hl=Math.hypot(lx,ly,hz0),HX=lx/hl,HY=ly/hl,HZ=hz0/hl,sx=Math.max(1,Math.round(.9*P)),sy=Math.max(1,Math.round(1.5*P));
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x,a=A[i],q=i*4;
  if(a<.04){const s=Hh[Math.max(0,y-sy)*w+Math.max(0,x-sx)];if(s>.03){const k=1-.17*amt*s*(1-a/.04);d[q]*=k;d[q+1]*=k;d[q+2]*=k}continue}
  const gx=(Hh[i+1]-Hh[i-1])*.5*K,gy=(Hh[i+w]-Hh[i-w])*.5*K,nl=Math.hypot(gx,gy,1),nx=-gx/nl,ny=-gy/nl,nz=1/nl;
  const dif=Math.max(0,nx*lx+ny*ly+nz*lz)/lz,sp=Math.pow(Math.max(0,nx*HX+ny*HY+nz*HZ),44),f=1+.28*amt*(dif-1),th=Hh[i];
  const add=255*amt*(.62*sp+.045*th*th*th)*a;
  d[q]=Math.min(255,d[q]*f+add);d[q+1]=Math.min(255,d[q+1]*f+add*.97);d[q+2]=Math.min(255,d[q+2]*f+add*.90)}
 g.putImageData(im,0,0);sc.d188={src,amt,c:out};return out}
function post188(t,w,h,amt){
 const g=t.getContext('2d',{willReadFrequently:true}),im=g.getImageData(0,0,w,h),p=im.data,k=Math.max(1,Math.min(w,h)/700),cx=(w-1)/2,cy=(h-1)/2,rm=Math.hypot(cx,cy),ca=.9*amt*k/rm,sf=.42*amt;
 const s0=p.slice(),s1=new Uint8ClampedArray(s0.length);
 /* lens softness: blend toward a 3x3 blur */
 for(let y=0;y<h;y++){const ym=Math.max(0,y-1)*w,y0=y*w,yp=Math.min(h-1,y+1)*w;for(let x=0;x<w;x++){const xm=Math.max(0,x-1),xp=Math.min(w-1,x+1),i=(y0+x)*4;
  for(let c=0;c<3;c++){const b=(s0[(ym+xm)*4+c]+2*s0[(ym+x)*4+c]+s0[(ym+xp)*4+c]+2*s0[(y0+xm)*4+c]+4*s0[i+c]+2*s0[(y0+xp)*4+c]+s0[(yp+xm)*4+c]+2*s0[(yp+x)*4+c]+s0[(yp+xp)*4+c])/16;s1[i+c]=s0[i+c]+(b-s0[i+c])*sf}s1[i+3]=255}}
 const bil=(xf,yf,c)=>{xf=xf<0?0:xf>w-1.001?w-1.001:xf;yf=yf<0?0:yf>h-1.001?h-1.001:yf;const x0=xf|0,y0=yf|0,fx=xf-x0,fy=yf-y0,i=(y0*w+x0)*4+c;return(s1[i]*(1-fx)+s1[i+4]*fx)*(1-fy)+(s1[i+w*4]*(1-fx)+s1[i+w*4+4]*fx)*fy};
 let seed=918273;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 for(let y=0;y<h;y++){const vy=(y-cy)/rm,fall=1+.04*amt*(1-2*y/h);for(let x=0;x<w;x++){const vx=(x-cx)/rm,r2=vx*vx+vy*vy,i=(y*w+x)*4;
  /* colour fringing: red pushed out, blue pulled in, growing toward the corners */
  let R=bil(x+vx*ca*rm,y+vy*ca*rm,0),G=s1[i+1],B=bil(x-vx*ca*rm,y-vy*ca*rm,2);
  const vg=(1-.15*amt*r2*(1+r2*.4))*fall;R*=vg;G*=vg;B*=vg;
  /* gentle S-curve, then sensor noise: more in the shadows, a little colour noise */
  const l=(R*.3+G*.59+B*.11)/255,sg=(1.2+4.6*(1-l)*(1-l))*amt,nn=(rnd()+rnd()+rnd()-1.5)*sg*1.4,s=.04*amt*4*l*(1-l)*(l-.5)*255;
  p[i]=R+s+nn+(rnd()-.5)*sg*.55;p[i+1]=G+s+nn+(rnd()-.5)*sg*.55;p[i+2]=B+s+nn+(rnd()-.5)*sg*.55}}
 g.putImageData(im,0,0);
 /* bloom: a faint glow round the brightest spots (paint shine, the white plate) */
 const sc2=Math.min(1,320/Math.min(w,h)),sm=document.createElement('canvas');sm.width=Math.max(2,Math.round(w*sc2));sm.height=Math.max(2,Math.round(h*sc2));
 const m=sm.getContext('2d',{willReadFrequently:true});m.drawImage(t,0,0,sm.width,sm.height);const bd=m.getImageData(0,0,sm.width,sm.height),a=bd.data;
 for(let i=0;i<a.length;i+=4){const v=Math.max(0,(Math.max(a[i],a[i+1],a[i+2])-190)/65);a[i]=255*v*v;a[i+1]=246*v*v;a[i+2]=228*v*v}
 m.putImageData(bd,0,0);const bl=document.createElement('canvas');bl.width=Math.max(1,sm.width>>2);bl.height=Math.max(1,sm.height>>2);const z=bl.getContext('2d');z.imageSmoothingQuality='high';z.drawImage(sm,0,0,bl.width,bl.height);
 g.save();g.globalCompositeOperation='screen';g.globalAlpha=.26*amt;g.imageSmoothingQuality='high';g.drawImage(bl,0,0,w,h);g.restore();sm.width=bl.width=1}
function camera159(source,target,w,h,angle,flash,grain,scene){
 const amt=scene&&scene.real188||0;let src=source;
 if(amt>0&&scene){try{src=depth188(source,scene,amt)}catch(_){src=source}}
 camera159b(src,target,w,h,angle,flash,grain,scene);
 if(amt>0){try{post188(target,w,h,amt)}catch(_){}}}
function camera159b(source,target,w,h,angle,flash,grain,scene){'''

def rep(s, old, new):
    assert s.count(old) == 1, ('expected one match', old[:80], s.count(old))
    return s.replace(old, new)

def patch(s):
    if 'real159' in s: return s
    s = rep(s, '<label>Sharpness<input id="sharp159" type="range" min="0" max="100" value="62"><output id="detail159"></output></label>',
               '<label>Sharpness<input id="sharp159" type="range" min="0" max="100" value="62"><output id="detail159"></output></label>\n <label>Realism<input id="real159" type="range" min="0" max="100" value="60"><output id="realn159">60%</output></label>')
    s = rep(s, 'function camera159(source,target,w,h,angle,flash,grain,scene){', JS)
    s = rep(s, 's.sharp174=+inputs[3].value/100;', "s.sharp174=+inputs[3].value/100;s.real188=$s('camera').hidden?0:+$s('real').value/100;")
    s = rep(s, "inputs.forEach(i=>i.value='0');inputs[3].value='62';", "inputs.forEach(i=>i.value='0');inputs[3].value='62';$s('real').value='60';")
    s = rep(s, "['degree','power','noise','detail'].forEach((id,i)=>$s(id).textContent=inputs[i].value+(i?'%':'°'))", "['degree','power','noise','detail'].forEach((id,i)=>$s(id).textContent=inputs[i].value+(i?'%':'°'));$s('realn').textContent=$s('real').value+'%'")
    s = rep(s, "inputs.forEach(i=>i.addEventListener('input',queue));", "inputs.forEach(i=>i.addEventListener('input',queue));$s('real').addEventListener('input',queue);")
    s = rep(s, "if(session){freeC(session.base);if(session.aged)freeC(session.aged)}", "if(session){freeC(session.base);if(session.aged)freeC(session.aged);if(session.d188&&session.d188.c&&session.d188.c!==session.base)freeC(session.d188.c)}")
    return s

for fn in sys.argv[1:]:
    t = open(fn, encoding='utf8').read(); r = patch(t)
    if r == t: print(fn, 'already patched, skipped')
    else: open(fn, 'w', encoding='utf8').write(r); print(fn, 'patched')
