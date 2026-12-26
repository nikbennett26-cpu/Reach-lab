"""Real wall surface from a measured scan (Poly Haven, CC0), laid under the paint.
python3 -I tools/walls/scan.py <folder>/concrete_wall_006 docs/pieces/scan-concrete.webp
Takes the height picture (<name>_disp_4k.png, 2 m across) and keeps one metre of it, without its bolt holes and form lines, joined so it repeats without a seam.
Top half: how much paint each spot catches (pores little, high spots more). Bottom half: light and shade of the same bumps, lit from above."""
import sys
import cv2, numpy as np
src,out=sys.argv[1:]
h=cv2.imread(src+'_disp_4k.png',-1).astype(np.float32)/65535;P=4096;N=2048;E=256
G=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
wrap=lambda a,m:cv2.copyMakeBorder(a,m,m,m,m,cv2.BORDER_WRAP)
def lev(a,s):b=wrap(a,300);return G(b,s)[300:-300,300:-300]
hp=h-lev(h,26)
# the calmest metre: no bolt holes, no big scars
b=wrap((np.abs(h-lev(h,60))>.075).astype(np.uint8),0);t=np.vstack([np.hstack([b,b])]*2);I=cv2.integral(t);M=N+E;best=None
for y in range(0,P,64):
    for x in range(0,P,64):
        s=int(I[y+M,x+M]-I[y,x+M]-I[y+M,x]+I[y,x])
        if best is None or s<best[0]:best=(s,y,x)
s,y,x=best;print('from',y,x,'scars',s)
t=np.roll(hp,(-y,-x),(0,1))[:M,:M]
# board lines go, whole or in pieces: the wall photo has joints of its own
c=np.clip(t,-.02,.02);t=t-cv2.GaussianBlur(c,(0,0),sigmaX=34,sigmaY=1.3);c=np.clip(t,-.02,.02);t=t-cv2.GaussianBlur(c,(0,0),sigmaX=1.3,sigmaY=34)
# as rough everywhere, or a patch would show each time it comes round again
sd=np.sqrt(G(t*t,90));t=np.clip(t/(sd*.65+sd.mean()*.35),-4.5,3.5)
# join the edges: the strip past the end is faded into the start
r=np.linspace(0,1,E,dtype=np.float32);r=r*r*(3-2*r);k=1/np.sqrt(r*r+(1-r)**2)
t[:,:E]=(t[:,:E]*r+t[:,N:]*(1-r))*k;t=t[:,:N];t[:E]=(t[:E]*r[:,None]+t[N:]*(1-r)[:,None])*k[:,None];t=t[:N]
# catch: the same spread as the made-up pits it takes the place of, so a coat covers as much as before
v=np.sort(t.ravel()[::64]);q=np.interp(t.ravel(),v,np.linspace(0,1,len(v))).reshape(N,N).astype(np.float32)
u=np.linspace(-3,3,2001);cdf=np.cumsum(np.exp(-u*u/2));cdf/=cdf[-1];n=np.interp(q.ravel(),cdf,.5+.155*u).reshape(N,N)
s=np.clip((n-.22)/.50,0,1);s=s*s*(3-2*s);catch=(.12+1.75*s)/1.87
# light: from above and a little to the left, and pores are dark inside
w=wrap(G(wrap(t,8),.8)[8:-8,8:-8],8);dy=(w[10:-6,8:-8]-w[6:-10,8:-8]);dx=(w[8:-8,10:-6]-w[8:-8,6:-10])
sl=(dy*.9+dx*.45);sl=np.tanh(sl/sl.std()*.62);pore=np.clip(-t-1.1,0,3)/3
lit=np.clip(.5+sl*.26-pore*.42+(pore*.42).mean()-sl.mean()*.26,0,1)
print('catch mean',catch.mean(),'light',lit.mean(),lit.std())
catch,lit=[cv2.resize(q,(1536,1536),interpolation=cv2.INTER_AREA) for q in(catch,lit)]
cv2.imwrite(out,np.vstack([(catch*255+.5).astype(np.uint8),(lit*255+.5).astype(np.uint8)]),[cv2.IMWRITE_WEBP_QUALITY,50])
