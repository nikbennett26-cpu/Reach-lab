"""Where the sky is in the walls that show some (7.99.762): white is open sky, black is anything a bird passes behind: roofs, trees, every twig, wires, the train. One small grey picture each, sky-<id>.webp, as wide as the wall's own picture and only as tall as its sky.
   python3 sky.py <docs/pieces>"""
import sys,cv2,numpy as np
D=sys.argv[1];f=np.float32;ss=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
def go(n,h,rule):
    a=cv2.imread(f'{D}/{n}.webp');a=(cv2.resize(a,(2172,517),interpolation=cv2.INTER_AREA) if a.shape[1]>2172 else a)[:h].astype(f);b,g,r=a[...,0],a[...,1],a[...,2];L=a.min(2);m=rule(a,b,g,r,L)
    # only what hangs together with the top of the picture: windows and white walls are not sky
    k,l,st,_=cv2.connectedComponentsWithStats((m>.35).astype(np.uint8));top=set(np.unique(l[:3]))-{0}
    keep=np.isin(l,[i for i in range(1,k) if i in top or n!='gate' and (st[i,4]<900 or 'sprinter' in n)])
    m=m*cv2.dilate(keep.astype(np.uint8),np.ones((3,3),np.uint8));cv2.imwrite(f'{D}/sky-{n}.webp',(m*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,80]);print(n,m.shape,round(float(m.mean()),2));return m
row=lambda L:cv2.GaussianBlur(np.percentile(L,82,axis=1).astype(f)[:,None],(1,31),0)# how light the sky is at each height
go('gate',160,lambda a,b,g,r,L:ss(45,80,b-r))
go('beck',266,lambda a,b,g,r,L:ss(120,152,L)*ss(26,12,abs(g-(r+b)/2))*ss(-6,2,b-r))
go('hopper',268,lambda a,b,g,r,L:ss(-24,-10,L-row(L)))
go('sprinter',106,lambda a,b,g,r,L:ss(-60,-22,L-row(L))*ss(165,190,L))
def city(a,b,g,r,L):                                                         # the towers of the skyline are as pale as the clouds: blocked out by hand
    m=ss(150,172,L)*ss(26,14,abs(b-r))
    for x0,x1,y in((1405,1460,0),(1566,1613,5),(1685,1712,0),(1782,1877,7),(1897,1982,0)):m[y:,x0:x1]=0
    return m
go('longsprinter',44,city)
go('van',62,lambda a,b,g,r,L:ss(-40,-14,L-row(L))*ss(175,195,L))
