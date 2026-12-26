"""Real slats for the Shutter wall, from a measured scan (Poly Haven Painted Metal Shutter, CC0).
python3 -I tools/walls/shutter_slats.py <folder>/painted_metal_shutter <shutter.webp> <shutter-map.webp> <out folder>
Only the slats change: the picture keeps its own light, colour, bottom bar, frame and street. The map gets the same slats, spread like the old map, so paint covers as before."""
import sys
import cv2, numpy as np, OpenEXR
src,pic,mp,out=sys.argv[1:];cp=np.clip
P=cv2.imread(pic);M=cv2.imread(mp,0);H,W=P.shape[:2];X0,X1,Y0,Y1=80,1134,353,781;w,h=X1-X0,Y1-Y0;K=4;N=33
D=cv2.imread(src+'_diff_4k.jpg').astype(np.float32);Z=cv2.imread(src+'_disp_4k.png',-1).astype(np.float32);Z=(Z if Z.ndim==2 else Z[...,0])/65535
c=OpenEXR.File(src+'_nor_gl_4k.exr').channels();n=c['RGB'].pixels if 'RGB' in c else np.dstack([c[k].pixels for k in 'RGB']);n=n.astype(np.float32)*2-1
S=n[...,1]*.92-n[...,0]*.3
pit=h*K/N;TH=int(round(pit*31));TW=int(w*K*.56)          # 31 slats in the scan; two lengths of it side by side, the second from another part
def lay(a):
    a=cv2.resize(a,(TW,TH),interpolation=cv2.INTER_AREA);off=int(round(4*pit))%TH
    b=np.roll(a,-int(round(13*pit)),0);a=np.roll(a,-off*0,0)
    rep=lambda q:np.concatenate([q,q],0)[:h*K]
    a,b=rep(a),rep(b);o=np.zeros((h*K,w*K)+a.shape[2:],np.float32);F=w*K;s=F-TW;t=cp((np.arange(F)-s)/(TW-s),0,1).astype(np.float32);t=t*t*(3-2*t)
    A=np.zeros_like(o);B=np.zeros_like(o);A[:,:TW]=a;A[:,TW:]=a[:,-1:];B[:,s:]=b;B[:,:s]=b[:,:1]
    t=t.reshape((1,F)+(1,)*(o.ndim-2));return A*(1-t)+B*t
d,s,z=lay(D),lay(S),lay(Z);down=lambda a:cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA)
g=lambda a,q:cv2.GaussianBlur(a,(0,0),q)
det=d/np.maximum(g(d,60),1);L=cp(1+s*.62,.30,1.6);dk=cp((z-np.quantile(z,.02))/(np.quantile(z,.5)-np.quantile(z,.02)),0,1);L*=.45+.55*dk
o=down(det**1.25*(L/g(L,60))[...,None])
R=P[Y0:Y1,X0:X1].astype(np.float32);base=cv2.GaussianBlur(R,(0,0),sigmaX=34,sigmaY=20)
o=cp(base*o/o.mean(),0,255);top=cp((np.arange(h)-0)/14,0,1)[:,None,None];o*=.45+.55*top
Q=P.copy();Q[Y0:Y1,X0:X1]=o+.5;cv2.imwrite(out+'/shutter.webp',Q,[cv2.IMWRITE_WEBP_QUALITY,88])
def like(a,b):      # a's pattern with b's spread
    i=np.argsort(a.ravel(),kind='stable');r=np.empty(a.size,np.float32);r[i]=np.sort(b.ravel().astype(np.float32));return r.reshape(a.shape)
m=M.copy()
for k,a in((1,down(L*(.8+.2*det.mean(2)))),(2,down(dk*cp(1.1+s*.25,0,2))+down(z)*.01),(3,down(z)+down(s)*.02)):
    q=m[k*H+Y0:k*H+Y1,X0:X1];q[:]=like(a,q)
cv2.imwrite(out+'/shutter-map.webp',m,[cv2.IMWRITE_WEBP_QUALITY,84])
