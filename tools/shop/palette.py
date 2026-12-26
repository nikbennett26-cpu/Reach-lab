# The colours of the paint rack, read off the two charts the owner sent (one for black cans, one for gold), and put in colour order:
#   python3 tools/shop/palette.py <black chart> <gold chart> out.txt
# Only the colours are taken: no names, no numbers, no maker. The metallic and see-through chrome bands are left out, the app has metallics of its own.
# "Some of the shades look the same on yours": the closest twins on each chart are left out until no two are hard to tell apart (thin).
# Order: whites and greys, yellow, orange, red, pink, violet, blue, turquoise, green, sand, brown; light at the top of a column, dark at the foot. Black cans first, 21 columns, then 19 of gold.
import sys,cv2,numpy as np,math,random
def smp(im,y,x0,x1):# the flat colour of a band, text-free part, middle rows; the most common colour of what is there
    p=im[y-4:y+5,x0:x1].reshape(-1,3);return tuple(int(v) for v in np.median(p,axis=0)[::-1])
b=cv2.imread(sys.argv[1]);g=cv2.imread(sys.argv[2])
SEG=((100,507,20),(533,1026,24),(1049,1541,24),(1574,2046,23))
L=lambda s:[round(a+(z-a)*i/(n-1)) for a,z,n in s for i in range(n)]
bl=[smp(b,y,215,290) for y in L(SEG)+[2076,2097,2119,2140]]+[smp(b,y,592,645) for y in L(SEG)+[2076]]
sk=set(95+20+24+24+k for k in(7,8,9,10));black=[c for i,c in enumerate(bl) if i not in sk]
gy=[round(15+(2559-15)*i/90) for i in range(91)];gl=[smp(g,y,130,190) for y in gy]+[smp(g,y,370,425) for y in gy]
nm=lambda y0:round((y0-15)/28.267);sk=set([nm(2220),nm(2248)]+[91+nm(y) for y in(2107,2135,2163,2192,2220)])
gold=[c for i,c in enumerate(gl) if i not in sk];print(len(black),len(gold))
def lab(c):
    v=np.array(c)/255;v=np.where(v<=.04045,v/12.92,((v+.055)/1.055)**2.4);l=np.cbrt(np.array([[.4122214708,.5363325363,.0514459929],[.2119034982,.6806995451,.1073969566],[.0883024619,.2817188376,.6299787005]])@v);return np.array([[.2104542553,.7936177850,-.0040720468],[1.9779984951,-2.4285922050,.4505937099],[.0259040371,.4072426305,-.4328086454]])@l*100
D=lambda a,b:min(float(np.linalg.norm((lab(a)-lab(b))*[1,2,2])),float(np.linalg.norm(np.subtract(a,b)))/6)# lightness steps, and colour steps counted double: about how the eye does it on small spots. Near black a screen shows far less than the numbers say, so there the plain step counts
def thin(P,n):
    P=list(dict.fromkeys(P));gone=[]
    while len(P)>n:
        M=np.array([[1e9 if i==j else D(P[i],P[j]) for j in range(len(P))] for i in range(len(P))]) if not gone or True else M
        i,j=np.unravel_index(M.argmin(),M.shape);d=M[i,j];a=np.sort(M[i])[1];b=np.sort(M[j])[1];k=i if a<b else j
        if sum(P[k]) in(0,765):k=j if k==i else i# pure black and pure white stay
        gone.append(('#%02x%02x%02x'%P[k],round(float(d),1)));P.pop(k)
    return P,gone,min(D(P[i],P[j]) for i in range(len(P)) for j in range(i))
def order(P,seed=1):
    n=len(P);C=n//8;Lb=np.array([lab(c) for c in P]);ch=np.hypot(Lb[:,1],Lb[:,2]);h=np.degrees(np.arctan2(Lb[:,2],Lb[:,1]))%360
    # families, in the order the rack runs: whites, greys and blacks; yellow, orange, red, pink, violet, blue, turquoise, green; then sand and brown
    grey=ch<np.where(Lb[:,0]>85,2.2,2.6);warm=(h>28)&(h<112)&~grey
    brown=warm&((ch<8.2)|((Lb[:,0]<58)&(ch<13)&(h<100)))&~((h<34)&(Lb[:,0]<45)&(ch>9))
    hue=((112-h)%360)# yellow first, then on through red, pink, violet, blue to green
    fam=np.where(grey,0,np.where(brown,2,1));idx=sorted(range(n),key=lambda i:(fam[i],-Lb[i,0] if fam[i]!=1 else hue[i]))
    # sand and brown: by hue too, so olive sands and red browns stand apart
    b=[i for i in idx if fam[i]==2];b.sort(key=lambda i:-h[i]);idx=[i for i in idx if fam[i]!=2]+b
    G=np.array(idx).reshape(C,8)
    for c in range(C):G[c]=sorted(G[c],key=lambda i:-Lb[i,0])
    pos=np.zeros(n);pos[np.array(idx)]=np.arange(n)/8
    W=Lb*[1,2,2];DD=np.sqrt(((W[:,None]-W[None])**2).sum(2))
    def cost(c,r,g):
        i=g[c,r];s=0
        for cc,rr,w in((c-1,r,1.),(c+1,r,1.),(c,r-1,.55),(c,r+1,.55)):
            if 0<=cc<C and 0<=rr<8:s+=w*min(DD[i,g[cc,rr]],45)
        if r and Lb[g[c,r-1],0]<Lb[i,0]:s+=4*(Lb[i,0]-Lb[g[c,r-1],0])+2
        if r<7 and Lb[g[c,r+1],0]>Lb[i,0]:s+=4*(Lb[g[c,r+1],0]-Lb[i,0])+2
        return s+3*abs(pos[i]-(c+.5))**2+.35*abs(Lb[i,0]-(95-r*10.5))
    rng=random.Random(seed);T0=30;N=260000
    for k in range(N):
        T=T0*(1-k/N)**2+.02;c,r=rng.randrange(C),rng.randrange(8);c2=min(C-1,max(0,c+rng.randint(-2,2)));r2=rng.randrange(8)
        if (c,r)==(c2,r2):continue
        a=cost(c,r,G)+cost(c2,r2,G);G[c,r],G[c2,r2]=G[c2,r2],G[c,r];b_=cost(c,r,G)+cost(c2,r2,G)
        if b_>a and rng.random()>math.exp((a-b_)/T):G[c,r],G[c2,r2]=G[c2,r2],G[c,r]
    for c in range(C):G[c]=sorted(G[c],key=lambda i:-Lb[i,0])
    return [[P[i] for i in G[c]] for c in range(C)]
if __name__=='__main__':
    MET=[tuple(int(c[i:i+2],16) for i in(1,3,5)) for c in '#c4c9d1 #a3a9b3 #6b737e #cfa94e #dcc58c #b9714a #8a6238 #c98f8c'.split()]
    cols=[]
    for n,P,k in(('black',black,168),('gold',gold,152)):
        Q,gone,m=thin(P,k);print(n,len(set(P)),'->',len(Q),'closest left',round(m,2),'gone',gone);cols+=order(Q)
    seen=set();mv=0
    for c in cols:
        for r in range(8):
            v=c[r];s=0
            while v in seen or min(np.linalg.norm(np.subtract(v,m)) for m in MET)<7:# every colour has a number of its own, and none is taken for a metallic
                s+=1;v=tuple(min(255,max(0,x+(s if sum(c[r])<380 else -s))) for x in c[r]);mv+=1
            seen.add(v);c[r]=v
    print('nudged',mv,'columns',len(cols));pal=' '.join('#%02x%02x%02x'%c[r] for r in range(8) for c in cols);g=[pal.split()[r*40:r*40+40] for r in range(8)];q=g[7].index('#000000');g[7][:q+1]=['#000000']+g[7][:q];pal=' '.join(x for r in g for x in r);open(sys.argv[3],'w').write(pal);print(len(pal.split()),len(set(pal.split())))
