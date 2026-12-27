"""Night over the places that stand outside (7.99.768): what is sky, which windows have a light on, and the stars.
python3 tools/walls/night.py docs/pieces
Writes night-<id>.webp. red: lit from inside, green: sky, blue: stars. Sky comes from sky-<id>.webp (sky.py); the windows are traced on the pictures by hand. Only a few are lit: a whole street with its lights on looks like a film set."""
import sys
import cv2, numpy as np
D=sys.argv[1]+'/';G=lambda a,s:cv2.GaussianBlur(a.astype(np.float32),(0,0),s)
LIT={'gate':[(769,165,826,229,1),(1114,154,1141,190,.7)],'panel':[(711,2,808,54,.95),(856,108,910,158,.8),(1250,70,1340,108,.9),(150,0,193,42,.6)],
 'shutter':[(404,43,600,185,.95),(1219,42,1385,184,.55),(203,42,386,182,.14),(620,43,805,185,.14),(824,42,1003,183,.10),(1022,42,1202,185,.10),(72,42,185,182,.10)],
 'sprinter':[(1064,298,1290,484,.85),(1356,298,1460,484,.85)],
 'longsprinter':[(a,146,b,228,.85) for a,b in((571,673),(705,810),(838,936),(961,1061),(1088,1184),(1210,1306),(1331,1430),(1452,1545),(1567,1660),(1684,1780),(1800,1890))],'beck':[],'hopper':[],'van':[]}
for k,L in LIT.items():
    im=cv2.imread(D+k+'.webp');im=cv2.resize(im,(2172,517),interpolation=cv2.INTER_AREA) if im.shape[1]>2172 else im;H,W=im.shape[:2];lit=np.zeros((H,W),np.float32);sky=lit.copy();star=lit.copy()
    for a,b,c,d,v in L:lit[b:d,a:c]=v
    lit=np.maximum(G(lit,.7),G(lit,9)*.16)                                   # a little spills round the frame
    s=cv2.imread(D+f'sky-{k}.webp') if k not in('panel','shutter') else None
    if s is not None:sky[:s.shape[0]]=s[...,2]/255.
    elif k=='panel':b,g,r=[im[...,i].astype(np.float32) for i in range(3)];m=((b>r*1.22)&(b>150)).astype(np.float32);m[:,:1040]=0;m[62:]=0;sky=G(m,.6)
    if sky.any():                                                            # the pale fringe of daylight round leaves and twigs is sky too, or every tree gets a white outline
        l=im.max(2).astype(np.float32);near=cv2.dilate(sky,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)));far=G(cv2.dilate(np.where(sky>.9,l,0),np.ones((25,25),np.uint8)),6)
        f=near*np.clip((l/np.maximum(far,60)-.36)/.2,0,1);sky=np.where(sky>.93,sky,np.maximum(np.minimum(sky,.5),f*.5))  # half: the page darkens those most
    rng=np.random.default_rng(len(k)*7+ord(k[0]));n=int(sky.sum()/1500)
    if n>3:
        ys,xs=np.where(sky>.97);i=rng.choice(len(ys),min(n,170),replace=False)
        for y,x in zip(ys[i],xs[i]):
            v=.22+.78*rng.random()**4;cv2.circle(star,(int(x*8),int(y*8)),int((.45+.55*v)*8),float(v),-1,cv2.LINE_AA,3)
        star=G(star,.55)*1.5*sky
    cv2.imwrite(D+f'night-{k}.webp',(np.dstack([star,sky,lit])*255).clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,90]);print(k,(H,W),'stars',n)
