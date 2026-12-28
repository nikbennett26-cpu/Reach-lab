# The tar's own slot on the shelf (7.99.809): the first metallic's slot, its shoulder a glossy bitumen brown. Run after rackmix.py:  python tools/shop/tarcan.py docs/pieces
import sys,cv2,numpy as np
o=sys.argv[1];f=np.float32
E=lambda x,y,a,b,s=5:(lambda Y,X:np.clip((1-np.sqrt(((X+.5)*s-x)**2/a**2+((Y+.5)*s-y)**2/b**2))*18,0,1))(*np.mgrid[0:166,0:103])
def tar(src,y0,dst,tops,collar):
    c=cv2.imread(f'{o}/{src}.webp').astype(f)[y0:y0+166];l=c.mean(2);m=np.zeros((166,103),f)
    for t in tops:m=np.maximum(m,E(*t))
    m*=np.clip((l-70)/50,0,1)*(1-E(*collar))
    g=np.clip((l-205)/45,0,1)**1.5# the strip light mirrored in it
    v=l*.05+g*112;t=np.dstack([v*.94+14,v*.97+24,v*1.03+40]);c=c*(1-m[...,None])+t*m[...,None]
    cv2.imwrite(f'{o}/{dst}.webp',c.clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,82])
tar('bay3',166,'tar',[(268,192,188,102),(252,-20,192,104)],(268,140,92,48))
tar('taken3',0,'tar-out',[(256,86,190,102)],(256,30,92,48))
