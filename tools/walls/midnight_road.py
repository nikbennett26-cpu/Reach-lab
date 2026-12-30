"""Midnight Shutters without the curly marks an AI picture has in it (7.99.846). The owner, zoomed in on the wet road: "Can we fix this ai curliness".
usage: python3 tools/walls/midnight_road.py [preview folder]      it reads the picture as it was in git (BEFORE), so it can be run again.
The road becomes wet tarmac: small round stones, bigger towards you, that catch the light where the photo is light. Colour, reflections, painted letters, manhole and kerb stay the photo's. The dark window and door glass is only smoothed. Nothing here takes paint, and the shutters are not touched."""
import os,sys,subprocess,cv2,numpy as np
H0=os.path.dirname(os.path.abspath(__file__));F='docs/pieces/midnight.webp';BEFORE='944ac41';f4=np.float32;pv=sys.argv[1] if len(sys.argv)>1 else None
rng=np.random.default_rng(846);G=lambda a,s,t=None:cv2.GaussianBlur(a.astype(f4),(0,0),s,sigmaY=t or s)
a=cv2.imdecode(np.frombuffer(subprocess.run(['git','show',f'{BEFORE}:{F}'],cwd=os.path.join(H0,'../..'),capture_output=True,check=True).stdout,np.uint8),1);h,w=a.shape[:2];o=a.copy()
# ---- the road
y0=3640;A=a[y0:];hh=h-y0;yy=np.arange(hh)[:,None].astype(f4)
m=cv2.medianBlur(cv2.medianBlur(cv2.medianBlur(A,25),35),35).astype(f4)
wide=G(A,7,5);b=G(m,5,4);b=b*(np.clip(wide.mean(2)/np.maximum(b.mean(2),3),.8,1.7)**.8)[...,None]  # the median loses the glints; give their light back, softly
br=A.max(2).astype(f4)
# what stays: the painted letters, the manhole
lim=np.where(np.arange(w)>5300,34,62);L=(cv2.medianBlur(A,15).min(2)>lim).astype(np.uint8);L[:4180-y0]=0
for x,y,X,Yy in((0,4170,600,4224),(600,4170,1030,4308),(888,4170,1030,4390),(1590,4170,1810,4262),(490,4366,890,4560)):L[y-y0:Yy-y0,x:X]=0  # lit road beside the manhole, not paint
L=cv2.morphologyEx(L,cv2.MORPH_CLOSE,np.ones((31,31)));n,lab,S,_=cv2.connectedComponentsWithStats(L);ok=S[:,4]>4000;ok[0]=False;L=ok[lab].astype(np.uint8)
hole=np.zeros((hh,w),np.uint8);cv2.fillPoly(hole,[np.int32([[655,4640],[800,4470],[905,4330],[985,4278],[1060,4262],[1740,4262],[1792,4290],[1796,4335],[1690,4640]])-[0,y0]],1)
keep=np.maximum(cv2.dilate(L,np.ones((9,9))),hole)
R=np.clip((yy-118)/90,0,1)*(1-np.clip(G(keep,2.2)*1.15,0,1))  # fades in under the kerb, where the water lies smooth
# stones: one field, squeezed flat with distance
def stones(sc,seed):
    r=np.random.default_rng(seed);out=np.zeros((hh,w),f4);H=np.zeros((hh,w),f4)
    y=0.
    while y<hh:
        d=(.55+.75*y/hh)*sc;row=max(2.,d*.62);x=0.
        k=int(w/d)+2;xs=np.arange(k)*d+r.normal(0,d*.33,k);ys=y+r.normal(0,row*.36,k);rs=d*.46*r.lognormal(0,.2,k);v=r.normal(0,1,k);g=r.random(k)
        for X,Y,q,c,e in zip(xs,ys,rs,v,g):
            p=(int(X*16),int(Y*16));cv2.ellipse(out,p,(int(q*16),int(q*.64*16)),r.uniform(-25,25),0,360,float(c),-1,cv2.LINE_AA,4)
            if e<.30:cv2.ellipse(H,(p[0]+int(r.normal(0,q*4)),p[1]-int(q*4)),(int(q*16*r.uniform(.22,.5)),int(q*16*r.uniform(.14,.26))),0,0,360,float(r.uniform(.35,1)**2),-1,cv2.LINE_AA,4)
        y+=row
    return G(out,.8),G(H,.7)
s1,h1=stones(15,1);s2,h2=stones(9,2)
fine=G(rng.standard_normal((hh,w)),1.,.8);fine/=fine.std()
Y=b.mean(2);lump=G(rng.standard_normal((hh,w)),16,7);lump/=lump.std()
rough=.35+.65*np.clip((yy-90)/190,0,1)  # the puddle by the kerb is smoother
t=1+rough*(.17*s1+.12*s2+.08*fine+.04*lump)
glint=rough*(h1*1.0+h2*.55)*np.clip(1+.45*lump,.2,2)
n=b*.90*np.clip(t,.35,1.8)[...,None]+(glint*(5+Y*1.6))[...,None]*(.62*b/np.maximum(Y,6)[...,None]+.38)
o[y0:]=np.clip(A*(1-R[...,None])+n*R[...,None]+.5,0,255).astype(np.uint8)
# ---- dark glass: only faint marks in there, so smooth is enough. x0,y0,x1,y1 in dots of the photo
def smooth(x0,y0,x1,y1,lim):
    P=a[y0:y1,x0:x1];q=G(cv2.medianBlur(cv2.medianBlur(P,21),21),3);d=abs(G(P.mean(2),1.)-q.mean(2));n,lb,S,_=cv2.connectedComponentsWithStats((d>lim).astype(np.uint8));ok=(S[:,4]>420)|(S[:,2]>70)|(S[:,3]>70);ok[0]=False;k=np.clip(G(cv2.dilate(ok[lb].astype(np.uint8),np.ones((9,9))),2)*1.3,0,1)
    e=np.zeros(P.shape[:2],f4);e[6:-6,6:-6]=1
    for u,v,U,V in((664,2268,892,2604),(396,2208,596,2318)):  # the notice and the label on the door stay
        if x0<u<x1 and y0<=v<y1:e[v-y0:V-y0,u-x0:U-x0]=0
    t=(G(e,2.5)*(1-k))[...,None];z=q+(1.1*G(rng.standard_normal(P.shape[:2]),.8)/.35)[...,None]*.5;o[y0:y1,x0:x1]=np.clip(P*(1-t)+z*t+.5,0,255).astype(np.uint8)
for q in((230,1080,1300,1610),(290,2200,1270,2830),(3420,1080,5260,1610),(5500,2100,6144,3300)):smooth(*q,9)
cv2.imwrite(os.path.join(H0,'../..',F),o,[cv2.IMWRITE_WEBP_QUALITY,90])
if pv:
    for k,(x,y,X,Yy) in dict(road=(1500,3450,3000,4608),left=(300,3600,1800,4608),right=(4400,3600,5900,4608),glass=(230,1080,1300,1610)).items():cv2.imwrite(f'{pv}/n-{k}.jpg',o[y:Yy,x:X])
    cv2.imwrite(f'{pv}/n-all.jpg',cv2.resize(o[3400:],None,fx=.32,fy=.32,interpolation=cv2.INTER_AREA));cv2.imwrite(f'{pv}/keep.jpg',cv2.resize(keep*255,None,fx=.32,fy=.32))
