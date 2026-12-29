"""The owner's motorway sign (190704.jpg), cleaned before it is enlarged (7.99.829): the curly marks in the wet road become grit, the maker's badge and the number plate come off the car.
usage: python3 tools/walls/motorway_clean.py <190704.jpg> <clean.png>
then: python3 tools/walls/upscale.py <clean.png> <big.png> .5 <x4v3.pth> <wdn.pth> 4096x3072, then tools/walls/motorway.py"""
import sys,cv2,numpy as np
im=cv2.imread(sys.argv[1]);k=2304/2212;f=im.astype(np.float32);H,W=im.shape[:2];yy,xx=np.mgrid[0:H,0:W]
def poly(p,b=0):
    q=np.zeros((H,W),np.uint8);cv2.fillPoly(q,[np.int32(np.float32(p)*k)],255,cv2.LINE_AA);q=q.astype(np.float32)/255;return cv2.GaussianBlur(q,(0,0),b) if b else q
road=poly([[430,1659],[720,1400],[900,1345],[1180,1318],[1400,1335],[1560,1420],[2010,1659]],2)
car=poly([[700,1330],[960,1330],[1030,1440],[1010,1545],[960,1575],[690,1560]],16);R=road*(1-car)
L2=poly([[300,1659],[330,1590],[600,1430],[700,1405],[430,1659]],2)*.9;R=np.maximum(R,L2)
R=np.maximum(R,poly([[1700,1360],[2212,1380],[2212,1470],[1900,1420]],4)*.8);R=np.maximum(R,poly([[1560,1440],[1960,1659],[2060,1659],[1640,1440]],3)*.4)
med=cv2.medianBlur(im,9);med=cv2.medianBlur(med,9).astype(np.float32);low=cv2.GaussianBlur(med,(0,0),1.2)
g=low.mean(2);mark=((cv2.morphologyEx(med.mean(2),cv2.MORPH_TOPHAT,np.ones((61,61)))>38)).astype(np.uint8);n,lab,st,_=cv2.connectedComponentsWithStats(mark);keep=np.zeros((H,W),np.float32)
for i in range(1,n):
    if st[i,4]>(60 if st[i,1]>1500*k else 9):keep[lab==i]=1
keep=cv2.GaussianBlur(cv2.dilate(keep,np.ones((9,9))),(0,0),1.6)
rng=np.random.default_rng(3);z=cv2.GaussianBlur(rng.standard_normal((H,W)).astype(np.float32),(0,0),.8);z/=z.std();z2=cv2.GaussianBlur(rng.standard_normal((H,W)).astype(np.float32),(0,0),2.2,sigmaY=1.1);z2/=z2.std();near=np.clip((yy/k-1400)/260,0,1)
grit=(1+(.10*z+.07*z2)*near)[...,None];spark=(np.clip(z*z2-1.5,0,3)*near*.22)[...,None]
new=low*grit+low*spark;a=(R*np.clip((yy/k-1385)/60,0,1)*(1-np.clip(keep,0,1)))[...,None];o=f*(1-a)+new*a
# the badge and the plate
def fill(x0,y0,x1,y1,pad=3):
    m=np.zeros((H,W),np.uint8);cv2.ellipse(m,(int((x0+x1)/2*k),int((y0+y1)/2*k)),(int((x1-x0)/2*k)+pad,int((y1-y0)/2*k)+pad),0,0,360,255,-1);return m
u=np.clip(o,0,255).astype(np.uint8);u=cv2.inpaint(u,fill(800,1404,814,1417),5,cv2.INPAINT_TELEA)
x0,y0,x1,y1=[int(v*k) for v in(784,1422,832,1434)];p=u[y0:y1,x0:x1].astype(np.float32);c=np.percentile(p,72,axis=(0,1));u[y0:y1,x0:x1]=np.clip(c*np.linspace(1.04,.9,y1-y0)[:,None,None]+rng.normal(0,2,p.shape),0,255);u[y0-3:y1+3,x0-3:x1+3]=cv2.GaussianBlur(u,(0,0),1.1)[y0-3:y1+3,x0-3:x1+3]
cv2.imwrite(sys.argv[2],u)
