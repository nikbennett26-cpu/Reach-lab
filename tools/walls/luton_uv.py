"""A UV light on behind the blinds of the window over the shutter, on the van's street (7.99.830, made again in 834). The owner: "animate a dark light (UV) glowing from inside the room with the blinds"; of the first one: "Doesn't look right the black light". That one was a flat purple curtain: the shaded tops of the slats counted as gaps, the frame was painted lavender and nothing was brighter than the rest.
usage: python3 tools/walls/luton_uv.py [preview.png]   writes luton-uv.webp: the light alone, see-through where there is none. The page lays it over the wall and lets it breathe (UVW).
Now there is ONE tube, hung across the room high up. You see it itself only through the gaps between the slats; the slats are cloth and glow where it is close behind them; the rest of the room falls away into the dark. Frame, sill and bricks only catch what really reaches them, as much as they are light themselves."""
import os,sys,cv2,numpy as np
P=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../docs/pieces/');f4=np.float32;X0,Y0,X1,Y1=2330,0,2896,760
a=cv2.imread(P+'luton.webp');assert a.shape[:2]==(2172,2896);a=a[Y0:Y1,X0:X1].astype(f4);h,w=a.shape[:2];yy,xx=np.mgrid[0:h,0:w].astype(f4);G=lambda i,s,t=None:cv2.GaussianBlur(i.astype(f4),(0,0),s,sigmaY=t or s)
def poly(p):m=np.zeros((h*2,w*2),np.uint8);cv2.fillPoly(m,[np.int32((f4(p)-[X0,Y0])*32)],255,cv2.LINE_AA,4);return cv2.resize(m,(w,h),interpolation=cv2.INTER_AREA).astype(f4)/255
up=poly([[2571,75],[2853,75],[2855,263],[2571,264]]);lo=poly([[2569,281],[2857,279],[2858,482],[2569,483]]);glass=np.maximum(up,lo)
# the gaps: darker than the slats beside them IN THE SAME ROW (how dark a whole row is says nothing: the tops lie in the frame's shadow)
g=a.mean(2);g=np.where(glass>.5,g,np.nan);row=np.zeros((h,w),f4)
for y in range(h):
    r=g[y]
    if np.isfinite(r).sum()>50:row[y]=np.nanpercentile(r,70)
row=G(row,1,5);gap=np.where(np.isfinite(g),1-np.clip((np.nan_to_num(g)/np.maximum(row,8)-.42)/.26,0,1),0).astype(f4)
for m,y0,y1 in((up,75,264),(lo,280,483)):   # straight clean edges: each gap smoothed along its own length, and the washed-out ends taken from further in
    t=gap[y0:y1].copy();top,bot=(50 if y0<100 else 16),(6 if y0<100 else 12)
    for k in range(top):t[k]=t[top]
    for k in range(1,bot+1):t[-k]=t[-bot-1]
    gap[y0:y1]=np.clip((G(cv2.copyMakeBorder(t,40,40,0,0,cv2.BORDER_REPLICATE),.7,7)[40:-40]-.30)/.42,0,1)
gap*=glass;slat=np.clip(np.nan_to_num(g)/np.maximum(row,8),.55,1.15)
x,y=xx+X0,yy+Y0;cx,cy=2726,150;ty=cy+(x-cx)*.035;ends=1/(1+np.exp((abs(x-cx)-92)/5));line=lambda s:np.exp(-((y-ty)/s)**2)
d2=(np.maximum(abs(x-cx)-80,0))**2+(y-ty)**2;near=1/(1+d2/62**2);C=lambda *c:np.array(c[::-1],f4)
# through a gap: the tube, its glow, and the back wall of the room going dark downwards
see=C(196,176,255)*(line(5.5)*ends)[...,None]+C(120,62,255)*(line(15)*ends*.55)[...,None]+C(92,44,255)*(near*.86)[...,None]+C(84,40,226)*(np.clip(1.02-(y-150)/560,.3,1)*.66)[...,None]
# a slat: cloth lit from behind, soft and wide, never the tube itself; whiter cloth goes a little bluer
wide=G(line(17)*ends,14,9);lit=C(84,46,236)*((near**1.25*.46+wide*.40+G(line(6.5)*ends,7,2.5)*.62)*slat)[...,None]+C(17,8,52)*(slat*np.clip(1.05-(y-150)/520,.4,1))[...,None]
rim=G(gap*near,2.6)*(1-gap);lit+=C(120,66,255)*(rim*.75)[...,None]   # light creeping round a slat's edge
inn=np.minimum(np.clip(see*gap[...,None]+lit*(1-gap[...,None]),0,255),C(206,176,255))   # never past a pale violet, or the core turns yellow
edge=np.clip(1-G(1-glass,5)*1.15,0,1);inn*=(.55+.45*edge)[...,None]   # the frame stands in front
# outside: only added light, by how light each thing is there
alb=np.clip(a.mean(2)/205,.05,1);src=(inn.max(2)/255)*glass
spill=.95*G(src,7)+1.5*G(src,24,30)+1.7*G(np.roll(src,46,0),62,50);bloom=.34*G(src,9)+.20*G(src,34)
out=C(112,62,255)*np.clip(spill*alb*.76+bloom*.55,0,.7)[...,None]*(np.clip((h-yy)/110,0,1)*np.clip(xx/70,0,1))[...,None]
A2=np.clip(out.max(2)/255,1e-4,1);c2=out/A2[...,None]
A=glass*.95+(1-glass)*A2;col=(inn*(glass*.95)[...,None]+c2*((1-glass)*A2)[...,None])/np.maximum(A,1e-4)[...,None]
A=np.where(A<.006,0,A);cv2.imwrite(P+'luton-uv.webp',np.dstack([np.clip(col,0,255),np.clip(A*255,0,255)]).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,101]);print(X0/2896,Y0/2172,X1/2896,Y1/2172,os.path.getsize(P+'luton-uv.webp'))
