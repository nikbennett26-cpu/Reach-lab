# The chrome and the tar side by side on the first shelf (7.99.843), each with a plain red stripe so they are found at a glance: chrome's at the foot of the can, tar's right under the shoulder.
# The tar is the chrome's own slot with a glossy bitumen brown shoulder. The seven metals under them stand two slots wide. No names, letters or marks.
# Run ONCE after rackmix.py, which makes bay3 and taken3 one slot wide, and before small.py:  python tools/shop/tarcan.py docs/pieces
import sys,cv2,numpy as np
o=sys.argv[1];f=np.float32
E=lambda x,y,a,b,s=5:(lambda Y,X:np.clip((1-np.sqrt(((X+.5)*s-x)**2/a**2+((Y+.5)*s-y)**2/b**2))*18,0,1))(*np.mgrid[0:166,0:103])
def tar(c,tops,collar):
    c=c.copy();l=c.mean(2);m=np.zeros((166,103),f)
    for t in tops:m=np.maximum(m,E(*t))
    m*=np.clip((l-70)/50,0,1)*(1-E(*collar))
    g=np.clip((l-205)/45,0,1)**1.5# the strip light mirrored in it
    v=l*.05+g*112;t=np.dstack([v*.94+14,v*.97+24,v*1.03+40]);c=c*(1-m[...,None])+t*m[...,None]
    return c
def stripe(c,cx,a,cy,b,up,dn):# a band round the can: from up to dn dots below its curved edge. What stands in front (the white wire) stays, and the can's own light and shade lies on it
    Y,X=np.mgrid[0:166,0:103].astype(f);u=(X-cx)/a;e=cy+b*np.sqrt(np.clip(1-u*u,0,1));m=np.clip(Y-e-up+.5,0,1)*np.clip(e+dn-Y+.5,0,1)*np.clip((1-np.abs(u))*a+.3,0,1);l=c.mean(2);m*=np.clip((150-l)/40,0,1)
    k=(.50+.0062*l)*(1-.42*np.abs(u)**3);r=np.dstack([36*k,30*k,214*k]);return c*(1-m[...,None])+r*m[...,None]
full=cv2.imread(f'{o}/bay3.webp').astype(f);gone=cv2.imread(f'{o}/taken3.webp').astype(f);assert full.shape[1]==103 and gone.shape[1]==103,'run rackmix.py first'
A=full[166:332];B=gone[:166]
ch=stripe(A,53.5,36.5,124.5,20.5,-19,-1.5);ta=stripe(tar(A,[(268,192,188,102),(252,-20,192,104)],(268,140,92,48)),53.5,38.5,41.5,21,1.5,14)
co=stripe(B,51.7,36.5,104,20,-19,-1.5);to=stripe(tar(B,[(256,86,190,102)],(256,30,92,48)),51.7,38.5,19.5,21,1.5,14)
# the shelf above them: the tagging app's bottles, one slot more of them, cut where there is a gap on both sides
t=cv2.imread(f'{o}/bay1.webp').astype(f)[:166];d=t[20:140].max(axis=(0,2));x=min(range(206,1850),key=lambda x:d[x:x+3].max()+d[x+100:x+103].max())
top=np.hstack([t[:,x:x+103],full[:166]]);W=np.hstack([full]*2);W[:166]=top;W[166:332]=np.hstack([ch,ta]);G=np.hstack([gone]*2);G[:166]=np.hstack([co,to])
for n,im in(('bay3',W),('taken3',G),('chrome-out',co),('tar-out',to)):cv2.imwrite(f'{o}/{n}.webp',im.clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,84])
