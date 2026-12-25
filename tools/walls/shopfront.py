# The shop behind the Shutter wall (painting app), from the owner's own picture of the same wall with the shutter up. It lines up with shutter.webp to the pixel.
#   python shopfront.py <his picture> <folder with shutter.webp and shutter-map.webp from before 7.99.683> docs/pieces
import sys,cv2,numpy as np
src,old,out=sys.argv[1:4];Q=cv2.IMWRITE_WEBP_QUALITY;f=np.float32
a=cv2.imread(src)[:,:,:3].astype(f);P=cv2.imread(old+'/shutter.webp').astype(f);M=cv2.imread(old+'/shutter-map.webp').astype(f);PH=P.shape[0]
# his button box is on the black frame, where the shutter would cover it: it goes on the pillar beside, same size
x0,x1,y0,y1=1109,1127,597,632;box=a[y0:y1,x0:x1].copy();n=y1-y0+8
a[y0-4:y1+4,x0-4:x1+4]=a[y0-4-n:y1+4-n,x0-4:x1+4]
bx,by=1143,640;h,w=box.shape[:2];s=np.zeros(P.shape[:2],f);s[by+2:by+h+3,bx+1:bx+w+2]=1;P*=(1-.5*cv2.GaussianBlur(s,(0,0),1.8))[...,None];P[by:by+h,bx:bx+w]=box
m=np.zeros(P.shape[:2],f);m[by-1:by+h+1,bx-1:bx+w+1]=1;m=cv2.GaussianBlur(m,(0,0),.6)[...,None]
for c,v in((0,0),(1,128),(2,255),(3,128)):q=M[c*PH:(c+1)*PH];q[:]=q*(1-m)+v*m
W=lambda n,i,q:cv2.imwrite(f'{out}/{n}.webp',i.clip(0,255).astype(np.uint8),[Q,q])
W('shutter-doors',a[353:810,80:1132],92);W('shutter',P,92);W('shutter-map',M,90)
