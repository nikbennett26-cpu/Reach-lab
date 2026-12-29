"""A UV light on behind the blinds of the window over the shutter, on the van's street (7.99.830). The owner: "animate a dark light (UV) glowing from inside the room with the blinds".
usage: python3 tools/walls/luton_uv.py   writes luton-uv.webp: the light alone, see-through where there is none. The page lays it over the wall and lets it breathe (UVW).
The slats let a little through, the gaps between them a lot, brightest at the height of the tube; the frame, the sill and the bricks round it catch some."""
import os,cv2,numpy as np
P=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../docs/pieces/');f4=np.float32;X0,Y0,X1,Y1=2330,0,2896,760
a=cv2.imread(P+'luton.webp');assert a.shape[:2]==(2172,2896);a=a[Y0:Y1,X0:X1].astype(f4);h,w=a.shape[:2];yy,xx=np.mgrid[0:h,0:w].astype(f4);G=lambda i,s,t=None:cv2.GaussianBlur(i.astype(f4),(0,0),s,sigmaY=t or s)
def poly(p):m=np.zeros((h*2,w*2),np.uint8);cv2.fillPoly(m,[np.int32((f4(p)-[X0,Y0])*32)],255,cv2.LINE_AA,4);return cv2.resize(m,(w,h),interpolation=cv2.INTER_AREA).astype(f4)/255
glass=np.maximum(poly([[2572,76],[2852,76],[2854,262],[2572,264]]),poly([[2572,281],[2855,279],[2857,481],[2569,483]]))
g=G(a.mean(2),.7);gap=1-np.clip((g-38)/42,0,1);slat=np.clip(g/128,.35,1.15)
y=yy+Y0;x=xx+X0;tube=np.exp(-((y-128)/26)**2)*np.exp(-((x-2712)/96)**4);room=.62+.38*np.exp(-((y-150)/170)**2);side=.72+.28*np.exp(-((x-2712)/120)**2)
C=lambda *c:np.array(c[::-1],f4)
behind=(C(134,72,255)*(room*side)[...,None]+C(90,130,0)*tube[...,None])  # what is seen through a gap
through=C(50,15,128)*(slat*room*side*(.80+.9*G(tube,16)+.55*G(gap*glass,7)))[...,None]
em=np.clip(through*(1-gap[...,None])+behind*gap[...,None],0,255)
halo=.34*G(glass,11)+.30*G(glass,34,40)+.17*G(np.roll(glass,60,0),70,55);halo*=np.clip(.55+a.mean(2)/190,.5,1.25)*np.clip((h-yy)/90,0,1)*np.clip(xx/60,0,1);halo=np.clip(halo*1.25,0,.7)*.72
A=glass*.94+(1-glass)*halo;col=em*glass[...,None]+C(120,56,250)*(1-glass)[...,None]
cv2.imwrite(P+'luton-uv.webp',np.dstack([np.clip(col,0,255),np.clip(A*255,0,255)]).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,90]);print(X0/2896,Y0/2172,X1/2896,Y1/2172,os.path.getsize(P+'luton-uv.webp'))
