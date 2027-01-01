import numpy as np,sys
from PIL import Image,ImageOps
from skimage.morphology import skeletonize,remove_small_objects
from scipy import ndimage as nd
R=[l.strip() for l in open("/tmp/ref.txt")]  # names of the photos to measure, one a line (kept out of git)
def prep(im,crop=None,scale=1,pale=True):
    m=ImageOps.exif_transpose(Image.open(im)).convert('RGB')
    if crop:m=m.crop(crop)
    a=np.asarray(m).astype(float);g=a.min(2) if pale else a.max(2)
    return m,a,g
def trace(cov,min_len=60):
    """cov 0..1 cover. ordered skeleton branches with width and darkness"""
    b=nd.binary_opening(cov>.5,iterations=1);b=remove_small_objects(b,200)
    dt=nd.distance_transform_edt(b);sk=skeletonize(b)
    n=nd.convolve(sk.astype(int),np.ones((3,3)),mode='constant')-1;jn=sk&(n>=3);s2=sk&~nd.binary_dilation(jn,iterations=2)
    lab,k=nd.label(s2,np.ones((3,3)));out=[]
    for i,sl in enumerate(nd.find_objects(lab)):
        p=np.argwhere(lab[sl]==i+1)+[sl[0].start,sl[1].start]
        if len(p)<min_len:continue
        S=set(map(tuple,p));nb=lambda q:[(q[0]+u,q[1]+v) for u in(-1,0,1) for v in(-1,0,1) if (u or v) and (q[0]+u,q[1]+v) in S]
        e=[q for q in S if len(nb(q))==1] or [next(iter(S))];q=e[0];o=[q];S.discard(q)
        while True:
            c=nb(q)
            if not c:break
            q=min(c,key=lambda t:abs(t[0]-o[-1][0])+abs(t[1]-o[-1][1]));S.discard(q);o.append(q)
        if len(o)<min_len:continue
        o=np.array(o);ang=None;f=nd.gaussian_filter1d(o.astype(float),4,axis=0);d=np.gradient(f,axis=0);d/=np.hypot(*d.T)[:,None]+1e-9
        # width as total cover across
        r=dt[tuple(o.T)];H=int(np.median(r)*2.6)+2;t=np.arange(-H,H+.1,.5);N=np.stack([-d[:,1],d[:,0]],1)
        P=f[:,None,:]+t[None,:,None]*N[:,None,:];C=nd.map_coordinates(cov,[P[...,0],P[...,1]],order=1)
        mid=abs(t)<=np.median(r)*.5;th=C>.5
        L=[];Q=[]
        c0=len(t)//2
        for row in th:
            i0=c0
            while i0>0 and row[i0]:i0-=1
            j=c0
            while j<len(t)-1 and row[j]:j+=1
            L.append(-t[i0]);Q.append(t[j])
        out.append(dict(p=f,w=np.array(L)+np.array(Q),l=np.array(L),q=np.array(Q),dk=C[:,mid].mean(1),s=np.r_[0,np.cumsum(np.hypot(*np.diff(f,axis=0).T))]))
    return out
def stats(T,name):
    W=np.median(np.concatenate([x['w'] for x in T]));R={}
    def part(v,a,b):  # variation between scales a..b widths
        return nd.gaussian_filter1d(v,a*W,mode='nearest')-(nd.gaussian_filter1d(v,b*W,mode='nearest') if b else v.mean())
    tr=[x for x in T if len(x['w'])>W*5]
    if not tr:print(name,'none');return
    slow=np.concatenate([part(x['w'],1,None) for x in tr])/W;midd=np.concatenate([part(x['w'],.25,1) for x in tr])/W
    eg=np.concatenate([np.r_[x['l']-nd.gaussian_filter1d(x['l'],.3*W),x['q']-nd.gaussian_filter1d(x['q'],.3*W)] for x in tr])/W
    asym=np.concatenate([part(x['l']-x['q'],.25,1.5) for x in tr])/W;dk=np.concatenate([x['dk'] for x in tr]);ds=np.concatenate([part(x['dk'],.5,None) for x in tr])
    print(f"{name:22s} n{len(tr):3d} W{W:5.1f} slow {slow.std()*100:5.1f}  mid {midd.std()*100:5.1f}  edge {eg.std()*100:5.1f}  onesided {asym.std()*100:5.1f}  dark {dk.mean():.2f} var {ds.std()*100:4.1f}")
def clean(T,name):
    W=np.median(np.concatenate([x['w'] for x in T]));V=[];M=[];E=[]
    for x in T:
        s=x['s'];e=np.minimum(s,s[-1]-s);ok=(e>1.6*W)&(x['w']<1.7*W)&(x['w']>.4*W)
        if ok.sum()<W*2.5:continue
        v=nd.gaussian_filter1d(x['w'],.25*W)/W;v=v[ok];V.append(v/np.median(v));M.append((v-nd.gaussian_filter1d(v,1*W))/np.median(v));q=x['l']-nd.gaussian_filter1d(x['l'],.25*W);E.append(q[ok]/W)
    if not V:print(name,'none');return
    print(f"{name:14s} n{len(V):3d} swell {np.std(np.concatenate(V))*100:5.1f}  ripple {np.std(np.concatenate(M))*100:5.1f}  edge {np.std(np.concatenate(E))*100:4.1f}")
if __name__=='__main__':
    for i,nm in [(39,'MOST'),(69,'GORKA'),(65,'SKEL stock'),(66,'CREYPS'),(31,'ODOR'),(24,'RETRIES'),(20,'GOOOS'),(6,'AKIM'),(12,'ROAM'),(15,'TUNIA'),(74,'BSYLOCK'),(26,'POOPCREE'),(37,'OENO'),(42,'HUA red')]:
        m,a,g=prep('/mnt/user-data/uploads/'+R[i]);h,w=g.shape
        # white square = posts image
        col=(a.min(2)>235).mean(1);ys=np.where(col>.25)[0];runs=np.split(ys,np.where(np.diff(ys)>40)[0]+1);rr=max(runs,key=len)
        g=g[rr[0]+6:rr[-1]-6, 8:w-8];lo=np.percentile(g,1.5);cov=np.clip((250-g)/(250-lo),0,1);clean(trace(cov),nm)
    m,a,g=prep('/mnt/user-data/uploads/582869fe-image.png',(40,200,1120,800))
    lum=a.mean(2);bg=nd.percentile_filter(nd.zoom(lum,.25),90,size=25);bg=nd.zoom(nd.gaussian_filter(bg,6),(lum.shape[0]/bg.shape[0],lum.shape[1]/bg.shape[1]),order=1);cov=np.clip((bg*.80-lum)/(bg*.80-22),0,1)
    clean(trace(cov),'HIS PIECE (ours)')
