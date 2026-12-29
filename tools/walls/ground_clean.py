"""Pavements, roads and floors without the curly marks an AI picture has in them (7.99.830). The owner: go through all walls and clean up any I find.
usage: python3 tools/walls/ground_clean.py [preview folder]      it reads the pictures as they were in git (BEFORE), so it can be run again. Run it last, after sharper.py.
Only parts that take no paint. The light, colour, stains, slabs, kerbs, painted lines and long joints stay the photo's; short bent marks become plain grit of the same strength. The Hopper's stones, which looked like noodles, are laid again as stones in the photo's own colours. The night pictures (dark-*.webp) are how night differs from day at each spot, so they get the same treatment or the marks would come back at night."""
import os,sys,subprocess,cv2,numpy as np
H0=os.path.dirname(os.path.abspath(__file__));P=os.path.join(H0,'../../docs/pieces/');BEFORE='08e6813';f4=np.float32;pv=sys.argv[1] if len(sys.argv)>1 else None
rng=np.random.default_rng(830);G=lambda a,s,t=None:cv2.GaussianBlur(a.astype(f4),(0,0),s,sigmaY=t or s)
def old(f):return cv2.imdecode(np.frombuffer(subprocess.run(['git','show',f'{BEFORE}:docs/pieces/{f}'],cwd=H0,capture_output=True,check=True).stdout,np.uint8),cv2.IMREAD_COLOR)
def noise(h,w,s,t=None):
    n=G(rng.standard_normal((h,w)),s,t);return n/n.std()
def grit(h,w,c):  # small stones, each its own shade, lit from above, over fine grain. c: how coarse
    f=noise(h,w,1.9*c,1.35*c);m=(f>.75).astype(np.uint8);n,lab=cv2.connectedComponents(m);sh=rng.normal(0,1,n).astype(f4);sh[0]=0;up=(f-np.roll(f,1,0))*m
    d=.62*noise(h,w,.75)+.55*noise(h,w,1.7,1.2)+.55*sh[lab]+1.3*up+.30*noise(h,w,7,4);return d/d.std()
def lines(d):  # long straight dark or light lines: joints, tyre marks, cracks. The average along 121 dots in each direction: a joint with gaps in it stands out, bent marks cancel out
    o=np.zeros_like(d);q=np.clip(d,-16,16);q=q-G(q,5)
    for a in np.arange(0,180,1.5):
        k=np.zeros((121,121),np.uint8);c=np.cos(np.radians(a))*59*16;e=np.sin(np.radians(a))*59*16;cv2.line(k,(int(60*16-c),int(60*16-e)),(int(60*16+c),int(60*16+e)),255,1,cv2.LINE_AA,4);k=k.astype(f4);o=np.maximum(o,abs(cv2.filter2D(q,-1,k/k.sum())))
    return o
# where: polygons in dots of the photo; hold: boxes left alone; c: how coarse; g: strength of the grit against the marks it replaces
W={'shops':dict(p=[[[0,1990],[600,1990],[1400,1985],[1500,1975],[2896,1960],[2896,2172],[0,2172]]],hold=[],c=1.,g=.62,l=5.2),
 'shutter':dict(p=[[[0,1640],[2896,1640],[2896,1851],[0,1851]],[[0,1990],[2896,1990],[2896,2172],[0,2172]]],hold=[[130,1630,400,1750],[2125,1792,2245,1832]],c=1.,g=.72,l=4.8),
 'brick':dict(p=[[[0,1636],[3344,1636],[3344,1882],[0,1882]]],hold=[[0,1600,250,1674],[3190,1600,3344,1650]],c=1.,g=.66,l=4.6),
 'carpark':dict(p=[[[0,1700],[2896,1700],[2896,2172],[0,2172]]],hold=[],c=1.1,g=.72,t=.6),
 'culvert':dict(p=[[[0,1712],[3172,1712],[3172,1984],[0,1984]]],hold=[],c=1.6,g=.85,t=.6),
 'water':dict(p=[[[150,1294],[4044,1286],[4044,1402],[150,1408]]],hold=[],c=1.25,g=1.15,t=.8,m=9,l=11)}
def paint(k,h,w):m=cv2.imdecode(np.frombuffer(subprocess.run(['git','show',f'{BEFORE}:docs/pieces/{k}-map.webp'],cwd=H0,capture_output=True).stdout,np.uint8),0);m=m[:m.shape[0]//4];return cv2.resize(m,(w,h),interpolation=cv2.INTER_LINEAR)
def region(k,h,w,s):
    m=np.zeros((h,w),np.uint8)
    for p in s['p']:cv2.fillPoly(m,[np.int32(p)],255)
    for a,b,c,d in s['hold']:m[b:d,a:c]=0
    m[cv2.dilate(paint(k,h,w),np.ones((9,9)))>40]=0;return G(cv2.erode(m,np.ones((7,7))),2.2)/255
def night(k,R):
    f=P+f'dark-{k}.webp'
    if not os.path.exists(f):return
    d=old(f'dark-{k}.webp');h,w=d.shape[:2];r=cv2.resize(R,(w,h),interpolation=cv2.INTER_AREA)[...,None];b=G(cv2.medianBlur(cv2.medianBlur(d,11),11),2);cv2.imwrite(f,np.clip(d*(1-r)+b*r+.5,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,92])
def show(k,a,o,R):
    if not pv:return
    y=np.where(R.max(1)>.5)[0];y0=max(0,y[0]-30);x=a.shape[1]//3;cv2.imwrite(f'{pv}/gc-{k}.jpg',np.vstack([a[y0:y[-1]+1,x:x+1500],o[y0:y[-1]+1,x:x+1500]]),[1,93])
for k,s in W.items():
    a=old(k+'.webp');h,w=a.shape[:2];y0=max(0,min(min(q[1] for q in p) for p in s['p'])-90);A=a[y0:].astype(f4);R=region(k,h,w,s)[y0:];g=A.mean(2)
    q=s.get('m',15);med=cv2.medianBlur(cv2.medianBlur(a[y0:],q),q);b=G(med,1.6 if q>9 else 1.);d=g-b.mean(2);sat=A.max(2)-A.min(2)
    L=lines(G(d,.6));keep=(L>s.get('l',3.4)).astype(f4)
    big=cv2.medianBlur(a[y0:],61).astype(f4);e=(abs(G(g,1.2)-big.mean(2))>26).astype(np.uint8);n,lab,S,_=cv2.connectedComponentsWithStats(e)
    ok=np.zeros(n,bool);ok[1:]=(S[1:,4]>900)|((S[1:,2]>150)&(S[1:,4]>350));keep=np.maximum(keep,ok[lab].astype(f4)*(k!='water'))
    if k in('shops','shutter','brick'):keep=np.maximum(keep,(G(A[...,1]-np.maximum(A[...,2],A[...,0]),2)>14).astype(f4))  # weeds
    if k=='carpark':keep=np.maximum(keep,cv2.dilate((G(g,1.5)>118).astype(np.uint8),np.ones((9,9))).astype(f4))  # the painted bays
    if k=='brick':keep=np.maximum(keep,(G(A[...,2]-A[...,0],1.5)>34).astype(f4))  # leaves and the chalked cross
    keep=np.clip(G(cv2.dilate(keep,np.ones((3,3))),1.1)*1.25,0,1)
    st=np.minimum(np.sqrt(G(np.clip(d,-22,22)**2,26)),14);near=np.clip(.55+.6*np.arange(len(A))/len(A),0,1.1)[:,None]
    z=grit(*g.shape,s['c'])*st*s['g']*near;n=b+z[...,None]*np.array([.96,.98,1.],f4);t=(R*(1-keep)*s.get('t',1))[...,None]
    o=a.copy();o[y0:]=np.clip(A*(1-t)+n*t+.5,0,255).astype(np.uint8);cv2.imwrite(P+k+'.webp',o,[cv2.IMWRITE_WEBP_QUALITY,88]);F=np.zeros((h,w),f4);F[y0:]=R*(1-keep);night(k,F);show(k,a,o,F);print(k,'cleaned',round(float(F.mean()*100),1),'%')
# ---- the Hopper's ballast
a=old('hopper.webp');h,w=a.shape[:2];y0,y1=1838,2110;A=a[y0:y1].astype(f4);hh=y1-y0;lo=G(cv2.medianBlur(a[y0:y1],31),9)
hsv=cv2.cvtColor(np.clip(G(A,1.4),0,255).astype(np.uint8),cv2.COLOR_BGR2HSV).astype(f4);straw=((A[...,1]-A[...,0]>20)&(A[...,2]-A[...,0]>16)).astype(f4);sm=G(straw,9,7);grass=np.clip((sm-.20)/.22,0,1);blade=np.clip(G(straw,.9)*1.7-.45,0,1)*np.clip((sm-.10)/.14,0,1)
out=np.zeros((hh,w,3),f4);hit=np.zeros((hh,w),np.uint8)
pts=[]
y=-14.
while y<hh+14:
    r=10.5+4.5*max(0,y)/hh;x=-20.+rng.uniform(0,r)
    while x<w+20:pts.append((x+rng.normal(0,r*.42),y+rng.normal(0,r*.34),r*rng.lognormal(.02,.24)));x+=r*1.55
    y+=r*.86
order=np.argsort([p[1]+rng.normal(0,7) for p in pts]);base=lo*.36;out[:]=base
yy,xx=np.mgrid[0:hh,0:w].astype(f4)
for i in order:
    x,y,r=pts[i];n=rng.integers(5,8);an=np.sort(rng.uniform(0,2*np.pi,n)+np.linspace(0,2*np.pi,n,endpoint=False)*1.);an=np.linspace(0,2*np.pi,n,endpoint=False)+rng.normal(0,.24,n);ro=rng.uniform(-.5,.5);q=np.stack([np.cos(an)*r*rng.uniform(.86,1.18,n)*1.18,np.sin(an)*r*rng.uniform(.8,1.12,n)*.80],1);c,s_=np.cos(ro),np.sin(ro);q=q@np.array([[c,s_],[-s_,c]])+[x,y]
    X,Y=int(np.clip(x,0,w-1)),int(np.clip(y,0,hh-1));col=lo[Y,X]*rng.normal(1.04,.17);col=col+(col.mean()-col)*rng.uniform(.1,.7)+np.array([-1,0,1])*rng.normal(0,2.4)
    cv2.fillPoly(out,[np.int32(q*16)],(lo[Y,X]*.30).tolist(),cv2.LINE_AA,4)
    p=q*1.;ctr=np.array([x,y-r*.12]);p=ctr+(p-[x,y])*.90;top=ctr+[rng.normal(0,r*.22),-r*rng.uniform(.05,.34)]
    for j in range(n):  # facets: light from the grey sky above
        u,v=p[j],p[(j+1)%n];mid=(u+v)/2-ctr;f=1.-.34*mid[1]/r+rng.normal(0,.06)+.05*mid[0]/r;cv2.fillPoly(out,[np.int32(np.array([top,u,v])*16)],np.clip(col*np.clip(f,.55,1.42),0,255).tolist(),cv2.LINE_AA,4)
    if rng.random()<.55:cv2.fillPoly(out,[np.int32((top+(p-top)*rng.uniform(.4,.62))*16)],np.clip(col*rng.uniform(1.08,1.28),0,255).tolist(),cv2.LINE_AA,4)
out=G(out,.75)+(5.*noise(hh,w,.8)+4.*noise(hh,w,1.7))[...,None]
R=np.zeros((hh,w),f4);R[14:]=1;edge=np.clip((np.arange(hh)-12)/7,0,1)[:,None];foot=np.clip((hh-24-np.arange(hh))/60,0,1)[:,None];R=edge*foot*(1-grass)*(1-blade)
dk=cv2.cvtColor(a[y0:y1],cv2.COLOR_BGR2GRAY)<34;fit=G((dk&(yy<40)).astype(f4),1.2);R=R*(1-np.clip(fit*2.2,0,1))  # the feet of the sleepers
o=a.copy();t=G(R,.8)[...,None];o[y0:y1]=np.clip(A*(1-t)+out*t+.5,0,255).astype(np.uint8);cv2.imwrite(P+'hopper.webp',o,[cv2.IMWRITE_WEBP_QUALITY,86]);F=np.zeros((h,w),f4);F[y0:y1]=t[...,0];night('hopper',F);show('hopper',a,o,F);print('hopper')
