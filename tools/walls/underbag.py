"""The plastic bag of the underpass, lifted out of the owner's clip (190406.mp4) (7.99.802).
usage: python3 tools/walls/underbag.py <steady.npy> docs/pieces/bag-a.webp    prints where it is in each picture
steady.npy: rows 560 to 1024 of every frame, each laid on the day picture at 1536x1024 (SIFT and a homography, because the camera is held in the hand). Pictures 131 to 172: from behind the kerb to the heap by the wall. No colour is kept, day and night give it theirs."""
import json
import sys,cv2,numpy as np
S=np.load(sys.argv[1],mmap_mode='r');n=len(S);G=lambda a,s:cv2.GaussianBlur(a.astype(np.float32),(0,0),s)
A=np.array([(126,866,236),(130,850,240),(136,810,220),(142,770,224),(148,742,212),(154,725,207),(160,697,221),(166,668,235),(172,632,213),(178,593,213),(184,553,215),(190,525,212)],float)
def pic(i,P,hw,hh):
    px,py=np.interp(i,P[:,0],P[:,1]),np.interp(i,P[:,0],P[:,2]);x,y=int(round(px)),int(round(py));q=slice(y-hh,y+hh),slice(max(0,x-hw),x+hw);f=np.array(S[i][q]).astype(np.float32)
    J=[j for d in(16,20,24,28,32,36) for j in(i-d,i+d) if 0<=j<n];bs=np.stack([np.array(S[j][q]) for j in J]).astype(np.float32);b=np.median(bs,0)
    # the still wobbles a little: nearest of the median moved by up to two dots
    best=np.full(f.shape[:2],1e9,np.float32);bb=b.copy()
    for dx in range(-2,3):
        for dy in range(-2,3):
            m=np.roll(b,(dy,dx),(0,1));e=np.abs(f-m).mean(2);k=e<best;best[k]=e[k];bb[k]=m[k]
    lift=np.minimum(f.min(2)-bb.min(2),f.mean(2)-bb.mean(2));w=np.clip((lift-9)/34,0,1);w=G(w,.8)
    c=cv2.morphologyEx((w>.42).astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3)));k,l,s,cn=cv2.connectedComponentsWithStats(c);h,W=w.shape;keep=np.zeros((h,W),np.uint8)
    big=[(s[a,4]*np.exp(-(((cn[a][0]-W/2)/(hw*.7))**2+((cn[a][1]-hh)/(hh*.7))**2)),a) for a in range(1,k) if s[a,4]>60]
    if big:
        a0=max(big);keep=(l==a0[1]).astype(np.uint8);near=cv2.dilate(keep,np.ones((9,9)))
        for v,a in big:
            if s[a,4]>90 and near[l==a].any():keep|=(l==a).astype(np.uint8)
        keep=cv2.morphologyEx(keep,cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(9,9)))
    m=G(cv2.dilate(keep,np.ones((5,5))),1.3);al=np.clip(np.maximum(w*1.2,G(cv2.erode(keep,np.ones((5,5))),1)*.93),0,1)*m
    yy,xx=np.mgrid[0:h,0:W];al*=np.clip(1.25-np.maximum(((xx-W/2)/(W/2)),-((xx-W/2)/(W/2)))**4,0,1)*np.clip(1.25-np.abs((yy-hh)/hh)**6,0,1)
    col=np.clip((f-(1-al[...,None])*bb)/np.maximum(al,.3)[...,None],0,255);return x,y,al*np.where((bb.min(2)>62)&((np.arange(y-hh,y+hh)[:,None])>232)&((np.arange(col.shape[1])[None]+max(0,x-hw))>742),0,1).astype(np.float32),col,f
P=A;hw,hh=46,42;fr=list(range(131,173));out=[];pos=[]
def one(i):
    x,y,al,col,f=pic(i,P,hw,hh);h,w=al.shape;yy,xx=np.mgrid[0:h,0:w]
    c=(al>.35).astype(np.uint8);k,l,s,cn=cv2.connectedComponentsWithStats(c);a=1+int(np.argmax(s[1:,4]));cx,cy=cn[a]
    main=cv2.dilate((l==a).astype(np.uint8),np.ones((5,5)))
    # the white papers on the black box lie still under it: thin things far below its middle are not the bag
    body=cv2.morphologyEx((l==a).astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(2,(11,11)));k2,l2,s2,c2=cv2.connectedComponentsWithStats(body)
    if k2>1:
        a2=1+int(np.argmax(s2[1:,4]));body=cv2.dilate((l2==a2).astype(np.uint8),cv2.getStructuringElement(2,(17,17)));main=main*body
    return x,y,al*cv2.GaussianBlur(main.astype(np.float32),(0,0),1.),col
cell=(96,84);prev=None
for i in fr:
    x,y,al,col=one(i);g=col.mean(2);t=np.zeros((84,96,2),np.float32);t[:al.shape[0],2:2+al.shape[1],0]=al;t[:al.shape[0],2:2+al.shape[1],1]=g;out.append(t);pos.append([x,y+560])
O=np.stack(out);
el=lambda n:cv2.getStructuringElement(2,(n,n))
for t in O:
    a=np.clip((t[...,0]-.22)/.62,0,1);c=cv2.morphologyEx((a>.45).astype(np.uint8),cv2.MORPH_OPEN,el(7));k,l,s,cn=cv2.connectedComponentsWithStats(c)
    q=s[1:,4]*np.exp(-((cn[1:,1]-38)/26)**2);c=(l==1+int(np.argmax(q))).astype(np.uint8);f=cv2.morphologyEx(cv2.copyMakeBorder(c,20,20,20,20,0),cv2.MORPH_CLOSE,el(19))[20:-20,20:-20]
    hole=((f>0)&(a<.6)).astype(np.uint8);g=np.clip(t[...,1],0,255).astype(np.uint8);bad=cv2.dilate(((a<.6)).astype(np.uint8),np.ones((3,3)));g=cv2.inpaint(g,bad*(cv2.dilate(f,np.ones((7,7)))),4,cv2.INPAINT_TELEA);t[...,1]=g
    t[...,0]=cv2.GaussianBlur(f.astype(np.float32),(0,0),1.0)
v=O[...,1][O[...,0]>.8];hi=np.percentile(v,92);print('white',hi,'n',len(fr));
O[13]=O[12];O[16]=O[17];sheet=[]
for t in O:
    a=t[...,0];L=np.clip(235*(t[...,1]/hi)**.8,0,255);a=np.clip(a,0,1);a[a<.04]=0;sheet.append(np.dstack([L,L,L,a*255]).astype(np.uint8))
C=7
while len(sheet)%C:sheet.append(sheet[0]*0)
S=np.vstack([np.hstack(sheet[j:j+C]) for j in range(0,len(sheet),C)]);cv2.imwrite(sys.argv[2],S,[cv2.IMWRITE_WEBP_QUALITY,86]);print(S.shape,json.dumps(pos))
