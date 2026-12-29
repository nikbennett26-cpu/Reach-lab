"""The empty warehouse for the painting app, from the owner's picture (189731.jpg).
python3 tools/walls/warehouse.py <picture> docs/pieces
Writes warehouse.webp, warehouse-map.webp (paintable, light and shade, reach, height), warehouse-glow.webp (where the puddle mirrors, and how strongly) and the button picture on the end of walls-27.webp."""
import sys
import cv2, numpy as np
src,out=sys.argv[1:]
W,H=1448,1086;AXIS=845.5                       # the line the puddle mirrors the wall about (measured from the picture)
# --- the camera looked up a little, so the wall leaned back: 2% narrower at the top, and its rows of blocks closer together up there. Put square: same width all the way up, same row height. The floor is turned the opposite way, as a mirror would
O=cv2.imread(src).astype(np.float32);k=O.shape[1]/W;ax=AXIS*k;u=O.shape[1]/2212.
quad=np.float32([[190.3,412],[1972.4,412],[1990.1,1291.6],[170.8,1291.6]])*u;rect=np.float32([[170.8,403],[1990.1,403],[1990.1,1291.6],[170.8,1291.6]])*u
Hi=cv2.getPerspectiveTransform(rect,quad)
yo,xo=np.mgrid[0:H,0:W].astype(np.float32);X,Y=(xo+.5)*k-.5,(yo+.5)*k-.5;up=np.where(Y>ax,2*ax-Y,Y);q=Hi[2,0]*X+Hi[2,1]*up+Hi[2,2];sx=(Hi[0,0]*X+Hi[0,1]*up+Hi[0,2])/q;sy=(Hi[1,0]*X+Hi[1,1]*up+Hi[1,2])/q;sy=np.where(Y>ax,2*ax-sy,sy)
square=lambda a:cv2.remap(cv2.GaussianBlur(a,(0,0),.42*k),sx.astype(np.float32),sy.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
im=np.clip(square(O),0,255).astype(np.uint8);f=im.astype(np.float32);b,g,r=f[...,0],f[...,1],f[...,2];l=f.mean(2)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);G=lambda a,s:cv2.GaussianBlur(a.astype(np.float32),(0,0),s);cp=np.clip;K=lambda n:np.ones((n,n),np.uint8)
u8=lambda a:cp(a*255+.5,0,255).astype(np.uint8);g3=lambda a:cv2.merge([u8(a)]*3)
# --- the back wall only: from the pipe down to the floor, corner to corner. The loose cable hangs in front of it
m=np.zeros((H,W),np.float32);S=8;big=np.zeros((H*2,W*2),np.uint8)
cv2.fillPoly(big,[np.int32(np.float32([[113.5,266],[1301,266],[1301,839.5],[113.5,839.5]])*2*S)],255,cv2.LINE_AA,3);m=cv2.resize(big,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255
cable=((yy>262)&(yy<297)&(xx>880)&(xx<960)&(l<G(l,9)*.90)).astype(np.uint8);cable=cv2.morphologyEx(cable,cv2.MORPH_CLOSE,K(3));n,lab,st,_=cv2.connectedComponentsWithStats(cable);cable=(lab==1+st[1:,4].argmax()).astype(np.uint8);m*=1-cp(G(cv2.dilate(cable,K(3)),.8)*1.5,0,1)
# --- light: daylight from the right and above stays on the paint. Rust runs and dirt are only colour
inw=(m>.9).astype(np.float32);lit=G(l*inw,46)/np.maximum(G(inw,46),1e-3);light=cp(lit/np.percentile(lit[inw>0],72),.82,1.07);light*=1-.30*np.exp(-cp(yy-270,0,999)/7)-.22*np.exp(-cp(840-yy,0,999)/5)
rust=cp((r-b-34)/26,0,1)*(yy<440)
bump=2.7;loc=G(l,6);hp=(l-loc)/np.maximum(loc,30);hp*=1-.85*G(rust,1.2);hole=cp(-G(hp,.6)*bump-.09,0,1);tip=cp(G(hp,.8)*bump*.8-.08,0,.5)
fine=cp(1+(G(l,.6)-G(l,5))/np.maximum(G(l,5),30)*.9*(1-.85*G(rust,1.2)),.45,1.4);shade=light*fine;reach=1-hole*.85
bare=cp((G(l*0+yy,1)-770)/20,0,1)*cp((G(lit,1)*.90-G(l,2.2))/16,0,1);high=.5-G(hole,1)*.40+tip*.55-.13*G(bare,1.2)       # where the render has fallen off the wall is lower
near=cp(G(cv2.dilate((m>.02).astype(np.float32),K(9)),1.5),0,1);shade=1+(shade-1)*near;reach=1+(reach-1)*near;high=.5+(high-.5)*near
cv2.imwrite(out+'/warehouse.webp',im,[cv2.IMWRITE_WEBP_QUALITY,88])
cv2.imwrite(out+'/warehouse-map.webp',np.vstack([g3(m),g3(shade*.5),g3(cp(reach,.05,1)),g3(cp(high,0,1))]),[cv2.IMWRITE_WEBP_QUALITY,82])
# --- the puddle, traced by hand on the picture as it came. Out of it come the islands of floor and the bits lying in the water
def poly(P):b=np.zeros((H*2,W*2),np.uint8);cv2.fillPoly(b,[np.int32(np.float32(P)*2*S)],255,cv2.LINE_AA,3);return cv2.resize(b,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255
w=poly([[100,918],[160,914],[230,911],[290,906],[340,898],[362,889],[420,885],[432,874],[560,873.5],[700,873.5],[800,875],[940,876.5],[1060,877],[1130,883],[1180,889],[1220,892],[1312,901],[1312,1055],[1290,1053],[1200,1050],[1112,1043],[1106,1031],[1128,1020],[1095,1011],[1060,1012],[990,1016],[905,1014],[760,1019],[700,1025],[620,1032],[575,1040],[500,1043],[440,1045],[370,1044],[318,1032],[330,1020],[300,1014],[230,1012],[170,1014],[100,1021]])
for P in([[884,956],[900,948],[960,944],[1040,949],[1090,957],[1312,959],[1312,970],[1180,965],[1090,969],[1060,974],[985,968],[930,962]],[[472,973],[520,970],[588,972],[560,979],[500,978]],[[1010,995],[1040,991],[1090,990],[1180,988],[1240,997],[1280,1005],[1262,1012],[1210,1013],[1160,1010],[1070,1010],[1035,1003]]):w*=1-poly(P)
O1=cv2.resize(O,(W,H),interpolation=cv2.INTER_AREA).mean(2);w*=1-cp(G(cv2.dilate((O1<G(O1,8)*.74).astype(np.uint8),K(2)),.7)*1.3,0,1)
p=cp(square(cv2.resize(G(w,1.3),(O.shape[1],O.shape[0]),interpolation=cv2.INTER_LINEAR)),0,1)
a=np.full((H,W),255,np.uint8);cv2.imwrite(out+'/warehouse-glow.webp',cv2.resize(np.vstack([g3(p),cv2.merge([a]*3)]),(W//2,H),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,84])
q=im.copy().astype(np.float32);q[...,2]=q[...,2]*(1-.5*p)+255*.5*p;q[...,1]=q[...,1]*(1-.4*m)+255*.4*m;cv2.imwrite('/tmp/tr/hq.png',np.hstack([q.astype(np.uint8),cv2.cvtColor(u8(cp(shade*.5,0,1)),cv2.COLOR_GRAY2BGR)]))
t=cv2.imread(out+'/walls-27.webp')
if t.shape[1] in(3600,3840):t=t[:,:3600];cv2.imwrite(out+'/walls-27.webp',np.hstack([t,cv2.resize(im[215:1055,150:1270],(240,180),interpolation=cv2.INTER_AREA)]),[cv2.IMWRITE_WEBP_QUALITY,86])
