"""Real wall surface from a measured scan (Poly Haven, CC0), laid under the paint.
python3 -I tools/walls/scan.py <folder>/concrete_wall_006 docs/pieces/scan-concrete.webp
                                 <folder>/concrete_wall_007 docs/pieces/scan-cast.webp clean
                                 <folder>/stone_wall_02 docs/pieces/scan-stone.webp blocks
                                 <folder>/rough_plaster_brick_04 docs/pieces/scan-plaster.webp plain 2580,3095,285     (a mark to take out: x,y,radius in the scan's own dots)
                                 <folder>/concrete_block_wall docs/pieces/scan-block.webp grain
Takes the height picture (<name>_disp_4k.png, 2 m across) and keeps one metre of it, without its bolt holes and form lines, joined so it repeats without a seam.
Top half: how much paint each spot catches (pores little, high spots more). Bottom half: light and shade of the same bumps, lit from above."""
import sys
import cv2, numpy as np
src,out=sys.argv[1:3]
h=cv2.imread(src+'_disp_4k.png',-1).astype(np.float32)/65535;h=h if h.ndim==2 else h[...,0];P=4096;N=2048;E=256
G=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
wrap=lambda a,m:cv2.copyMakeBorder(a,m,m,m,m,cv2.BORDER_WRAP)
def lev(a,s):b=wrap(a,300);return G(b,s)[300:-300,300:-300]
grain=len(sys.argv)>3 and sys.argv[3]=='grain';hp=h-lev(h,12 if grain else 26)
# the calmest metre: no bolt holes, no big scars
b=wrap((np.abs(h-lev(h,60))>.075).astype(np.uint8),0);t=np.vstack([np.hstack([b,b])]*2);I=cv2.integral(t);M=N+E;best=None
for y in range(0,P,64):
    for x in range(0,P,64):
        s=int(I[y+M,x+M]-I[y,x+M]-I[y+M,x]+I[y,x])
        if best is None or s<best[0]:best=(s,y,x)
s,y,x=best;print('from',y,x,'scars',s)
t=np.roll(hp,(-y,-x),(0,1))[:M,:M]
# board lines go, whole or in pieces: the wall photo has joints of its own
plain=len(sys.argv)>3 and sys.argv[3]=='plain' or grain      # plaster has no board lines: looking for them there only leaves streaks
if not plain:c=np.clip(t,-.02,.02);t=t-cv2.GaussianBlur(c,(0,0),sigmaX=34,sigmaY=1.3);c=np.clip(t,-.02,.02);t=t-cv2.GaussianBlur(c,(0,0),sigmaX=1.3,sigmaY=34)
# with 'clean' at the end: board lines and scars that are left are patched with plain wall from beside them, or they would be spotted each time the metre comes round
# 'grain': split stone with ledges and joints everywhere. Only its grit is wanted, so the metre is laid from many small bits off the calm parts of the stones, each used once, the joins faded so it stays as rough
if grain:
    S=192;H=S//2;L=np.sqrt(G(hp*hp,5));I2=cv2.integral((L>np.quantile(L,.80)).astype(np.float32));K=[]
    for yy in range(0,P-S,64):
        for xx in range(0,P-S,64):K.append((I2[yy+S,xx+S]-I2[yy,xx+S]-I2[yy+S,xx]+I2[yy,xx],yy,xx))
    K.sort();n=(M//H+2)**2;K=K[:int(n*1.02)];R=np.random.default_rng(7);R.shuffle(K);print('bits',n,'worst',K and max(q[0] for q in K)/S/S)
    wn=np.sin((np.arange(S,dtype=np.float32)+.5)/S*np.pi);wn=wn[:,None]*wn[None];t=np.zeros((M+2*S,M+2*S),np.float32);i=0
    for yy in range(0,M+S,H):
        for xx in range(0,M+S,H):
            _,a,c=K[i%len(K)];i+=1;q=hp[a:a+S,c:c+S];q=q-q.mean();q=q/(q.std()**.6);t[yy:yy+S,xx:xx+S]+=(q[:,::-1] if R.random()<.5 else q)*wn
    t=t[H:H+M,H:H+M];t=np.clip(t,-5*t.std(),4*t.std())
elif len(sys.argv)>3:
    lp=t-G(t,9);long=cv2.blur((np.abs(cv2.blur(lp,(61,1)))>.22*lp.std()).astype(np.float32),(301,1));row=(cv2.dilate((long>.42).astype(np.uint8),np.ones((13,121),np.uint8)))
    if plain:row[:]=0
    e2=np.sqrt(G(t*t,11));scar=(e2>np.quantile(e2,.955)).astype(np.uint8);n,lab,st,_=cv2.connectedComponentsWithStats(scar);scar=np.isin(lab,[i for i in range(1,n) if st[i,4]>1500]).astype(np.uint8)
    if sys.argv[3]=='blocks':      # a wall of blocks: the mortar and the deep holes go too, only the faces of the stones stay
        q=np.roll(h-lev(h,60),(-y,-x),(0,1))[:M,:M];q=(cv2.blur(q,(9,9))<-.028).astype(np.uint8);n,lab,st,_=cv2.connectedComponentsWithStats(q);scar=np.maximum(scar,np.isin(lab,[i for i in range(1,n) if st[i,4]>700]).astype(np.uint8))
    for a in sys.argv[4:]:X,Y,R=map(int,a.split(','));cv2.circle(scar,((X-x)%P,(Y-y)%P),R,1,-1)
    m=G(cv2.dilate(np.maximum(row,scar),np.ones((25,25),np.uint8)).astype(np.float32),5);print('patched',m.mean())
    for dy,dx in((67,431),(-83,-517),(151,-263),(-211,389),(301,719),(-397,-811),(521,97),(-613,-151),(733,611),(-877,-433),(1013,-907),(-1151,257)):
        f=np.roll(t,(dy,dx),(0,1));fm=np.roll(m,(dy,dx),(0,1));use=m*(1-np.minimum(1,fm*3));t=t*(1-use)+f*use;m=m*(1-use)
    print('left',m.mean())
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
