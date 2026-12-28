# The ground of the Roadside wall (827): the soil and the tarmac were full of curly marks from the picture's making, and the enlarging of 803 drew them sharper. Light, colour and grass stay the
# photo's; the curls are swapped for grit: small stones, grains and a few straight dry stalks. Run it once, after sharper.py, on the picture from before 827.  python3 tools/walls/roadside_ground.py in.webp out.webp
import sys,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G,binary_dilation,label
rng=np.random.default_rng(827)
im=Image.open(sys.argv[1]).convert('RGB');W,H=im.size;a=np.asarray(im).astype(np.float32);assert (W,H)==(2896,2172)
k=2896/2576;Y0=int(H*.68);x=np.arange(W)
line=lambda l,r:(Y0+(l+(r-l)*x/W)*k)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
top,foot,road=line(150.5,158.5),line(301.5,308.5),line(311,318.5)
soil=(yy>top+1)&(yy<foot+1)
for l,r in((243.5,289),(1321.5,1366),(2424,2473)):soil&=~((xx>l*k)&(xx<r*k))
tar=yy>road+3;s=a.sum(2);white=G(s,2)>655;white=binary_dilation(white&(np.abs(yy-(Y0+434*k))<18*k),iterations=5);tar&=~white
def low(m,sig):
    w=G(m.astype(np.float32),sig)+1e-4;return np.stack([G(a[...,c]*m,sig)/w for c in range(3)],2)
def noise(sig,sy=None):
    n=G(rng.standard_normal((H,W)).astype(np.float32),(sy or sig,sig));return n/n.std()
def stones(size,part):# little stones: islands of a soft field, each its own shade, light on top and dark underneath
    f=noise(size);m=f>np.quantile(f[::7,::7],1-part);lab,n=label(m);sh=rng.normal(0,1,n+1).astype(np.float32);sh[0]=0;up=np.clip(f-np.roll(f,2,0),-1,1)*m;return sh[lab],up,m
# tarmac
b=low(tar,16);s1,u1,_=stones(2.0,.30);s2,u2,_=stones(3.4,.10)
d=5.0*noise(.7)+4.0*noise(1.6)+7*s1+9*s2+16*u1+18*u2+3*noise(40)
near=np.clip((yy-road)/(H-road),0,1);d*=.62+.5*near
t=b+d[...,None]*np.array([1,.99,.97],np.float32)
f=np.clip(G(tar.astype(np.float32),1.2)*2-1,0,1)[...,None];a2=a*(1-f)+t*f
# soil
b=low(soil,5);r,g,bl=a[...,0],a[...,1],a[...,2];green=np.clip((g-np.maximum(r*.97,bl*1.12))/12,0,1);green=np.clip(G(green,2.2)*2.6-.25,0,1)*soil
s1,u1,_=stones(2.2,.34);s2,u2,_=stones(5.0,.16)
st=np.zeros((H,W),np.float32)
for _ in range(2600):# dry stalks, straight and thin, mostly lying down
    X=rng.uniform(0,W-1);Y=rng.uniform(top[int(X)]+30,foot[int(X)]-4);an=rng.normal(0,.55);L=rng.uniform(8,46);v=rng.uniform(30,95)
    for q in np.arange(0,L,.5):
        i=int(X+np.cos(an)*q);j=int(Y+np.sin(an)*q)
        if 0<=i<W and 0<=j<H:st[j,i]=max(st[j,i],v)
st=G(st,.75)*1.9;st=st-.75*np.roll(G(st,1.0),(3,1),(0,1))
bright=b.mean(2)/130;s3,u3,_=stones(3.2,.20);d=(10*noise(.8)+9*noise(2.0)+7*noise(7,4)-13*np.clip(noise(2.6)-.7,0,2)+13*s1+20*s2+17*s3+60*u1+95*u2+80*u3+st-6)*np.clip(bright,.3,1.15)
t=b*.95+d[...,None]*np.array([1,.93,.78],np.float32);t=t*(1-green[...,None])+a*green[...,None]
f=np.clip(G(soil.astype(np.float32),1.2)*2-1,0,1)[...,None];a2=a2*(1-f)+t*f
Image.fromarray(np.clip(a2,0,255).astype(np.uint8)).save(sys.argv[2],quality=90,method=6)
