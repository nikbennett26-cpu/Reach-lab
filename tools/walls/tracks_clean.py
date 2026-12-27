"""Tracks without the wormy marks (7.99.790). The owner's picture of the wall has thousands of small curls stamped in the concrete, as made pictures often do ("The track image has ai artifacts").
usage: python3 tools/walls/tracks_clean.py <his clean night picture> [preview.png]   then dusk.py tracks <the same picture>
Always starts from the picture as it was (BEFORE). Only the concrete that takes paint is changed: stains, grey patches, board joints, the crack and the real holes stay, the curls go, and the grain of the measured plaster (scan-plaster.webp, the wall's own close-up surface) takes their place. The light map is worked out again the same way as in photo3.py, or paint would still show the curls."""
import sys,os,subprocess,cv2,numpy as np
BEFORE='b3a1195';R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..');P=R+'/docs/pieces/'
old=lambda f:cv2.imdecode(np.frombuffer(subprocess.check_output(['git','-C',R,'show',f'{BEFORE}:docs/pieces/{f}']),np.uint8),1)
G=lambda a,s:cv2.GaussianBlur(a,(0,0),s) if np.isscalar(s) else cv2.GaussianBlur(a,(0,0),sigmaX=s[0],sigmaY=s[1])
im=old('tracks.webp');mp=old('tracks-map.webp');H,W=im.shape[:2];Q=[mp[i*H:(i+1)*H].astype(np.float32).mean(2)/255 for i in range(4)];mask=Q[0]
f=im.astype(np.float32)
# without what is not concrete, or the green of the weeds and the cable run into it
inn=(mask>.6).astype(np.uint8);inn=cv2.erode(inn,np.ones((3,3),np.uint8),borderValue=1);w=inn.astype(np.float32)
def run(a,s):return G(a*(w if a.ndim==2 else w[...,None]),s)/np.maximum(G(w,s),1e-3)[...,None][...,:1 if a.ndim==3 else None].reshape((H,W,1) if a.ndim==3 else (H,W))
fill=np.where(inn[...,None]>0,f,run(f,6))
# his clean night picture (190285.png) has the same wall without the curls: sharp edges of stains and patches, joints and holes come from it, the light and colour of day from ours
n=cv2.imread(sys.argv[1])[:,:,:3].astype(np.float32)
def g(i):
    i=G(cv2.cvtColor(np.clip(i,0,255).astype(np.uint8),cv2.COLOR_BGR2GRAY).astype(np.float32),1.2);return cv2.normalize(np.hypot(cv2.Sobel(i,5,1,0),cv2.Sobel(i,5,0,1))**.5,None,0,1,cv2.NORM_MINMAX,cv2.CV_32F)
M=np.eye(2,3,dtype=np.float32);cc,M=cv2.findTransformECC(g(f),g(n),M,cv2.MOTION_AFFINE,(3,200,1e-6),None,5);n=cv2.warpAffine(n,M,(W,H),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
nf=np.where(inn[...,None]>0,n,run(n,6))
# what is left of the curls in it (faint, right hand side): fine detail that is not a joint or a hole goes
sm=cv2.bilateralFilter(cv2.medianBlur(np.clip(nf,0,255).astype(np.uint8),5),7,14,3).astype(np.float32);dl=nf.mean(2)-sm.mean(2);dk=dl/np.maximum(sm.mean(2),20)
long=G(dk,(22,.5));long=np.clip(-(long-G(long,(22,4)))-.012,0,1)*1.5   # joints
hl=(G(dk,.6)<-.22).astype(np.uint8);k_,lab,st,_=cv2.connectedComponentsWithStats(hl);keep=np.zeros(k_,np.float32)
for i in range(1,k_):
    x,y,ww,hh,a=st[i];keep[i]=a>=5 and max(ww,hh)<=9 and .5<=ww/hh<=2
hole=G(cv2.dilate(keep[lab],np.ones((3,3))),.7)
q=9;day=sm*run(fill,q)/np.maximum(run(sm,q),1)
s=cv2.imread(P+'scan-plaster.webp',-1)[...,0].astype(np.float32);s=s[:s.shape[1]];t=int(round(H/2));s=cv2.resize(s,(t,t),interpolation=cv2.INTER_AREA);s=np.tile(s,(3,4))[:H,:W];s-=G(s,7);s/=s.std()+1e-6
r=np.random.default_rng(790);fine=G(r.standard_normal((H,W)).astype(np.float32),.6);fine/=fine.std();mid=G(r.standard_normal((H,W)).astype(np.float32),1.5);mid/=mid.std()
tone=1+.016*np.clip(s,-2.5,2.5)+.020*fine+.010*mid-np.clip(long,0,.5)
c=day*tone[...,None];h=hole[...,None];c=c*(1-h)+nf*run(fill,q)/np.maximum(run(sm,q),1)*h
k=G(w,.8)*w;new=np.clip(c*k[...,None]+f*(1-k[...,None]),0,255).astype(np.uint8)
# the light map, as save() in photo3.py does it
def parts(im):
    l=im.astype(np.float32).mean(2);loc=G(l,7);hp=(l-loc)/np.maximum(loc,24);hl=np.clip(-G(hp,.7)*2.6-.10,0,1);tip=np.clip(G(hp,.8)*2.6*.8-.08,0,.5)
    fi=np.clip(1+(G(l,.6)-G(l,5))/np.maximum(G(l,5),24)*.85,.45,1.45);return fi,1-hl*.85,.5-G(hl,1)*.38+tip*.6
yy=np.mgrid[0:H,0:W][0].astype(np.float32);lo=f.mean(2);row=G(np.median(lo,1).reshape(-1,1).astype(np.float32),26);light=np.repeat(np.clip(row/row[620],.72,1.08),W,1)*(1-.35*np.exp(-np.clip(yy-341,0,999)/9))
near=np.clip(G(cv2.dilate((mask>.02).astype(np.float32),np.ones((9,9),np.uint8)),1.5),0,1)
def maps(im):
    fi,re,hi=parts(im);return 1+(light*fi-1)*near,1+(re-1)*near,.5+(hi-.5)*near
a=maps(im);print('same sums as before, off by',[round(float(np.abs(x*q-y).mean()*255),2) for x,q,y in zip(a,(.5,1,1),Q[1:])],'of 255')
sh,re,hi=maps(new);u=lambda a:cv2.merge([np.clip(a*255+.5,0,255).astype(np.uint8)]*3)
cv2.imwrite(P+'tracks.webp',new,[cv2.IMWRITE_WEBP_QUALITY,88]);cv2.imwrite(P+'tracks-map.webp',np.vstack([mp[:H],u(sh*.5),u(np.clip(re,.05,1)),u(hi)]),[cv2.IMWRITE_WEBP_QUALITY,80])
if len(sys.argv)>2:
    o=np.hstack([im[430:730,1000:1400],new[430:730,1000:1400]]);q=np.hstack([im[400:700,200:600],new[400:700,200:600]]);m=np.hstack([u(a[0]*.5)[430:730,1000:1400],u(sh*.5)[430:730,1000:1400]])
    cv2.imwrite(sys.argv[2],cv2.resize(np.vstack([o,q,m]),None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC));cv2.imwrite(sys.argv[2].replace('.png','-all.png'),new)
