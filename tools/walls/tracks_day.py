"""Tracks from the owner's rough daytime picture (191385.jpg, 2304x1728, 7.99.884): of the one before he said "too soft and smooth".
usage: python3 tools/walls/tracks_day.py <day picture>   then dusk.py tracks <his night picture (191384.jpg)>, lamplight.py tracks, lampcolour.py tracks
It lies dot for dot over the pictures before it, so pieces, the train, the kerb and the ground line stay where they are. The photo is kept at its own size (no sharper.py or
scribbles.py after it), its map stays 1448x1086. What takes paint and the light map are worked out by tracks() in photo3.py. SPOTS had curly marks from the picture's making: they get the grain
of the concrete beside them at the same height, so the lines of the boards run on. His night picture has many more of them: only its light is used, run together widely (FINE in dusk.py)."""
import sys,os,cv2,numpy as np
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..');P=R+'/docs/pieces/';G=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
SPOTS=[(-20,822,104,912,150),(548,790,634,826,-90),(222,808,304,850,-110),(1258,780,1384,872,-150),(1255,868,1330,892,-140),(1688,738,1750,874,-100),(876,884,962,956,-110),(1590,918,1730,968,-170)]  # x0,y0,x1,y1, and how far along the clean grain comes from
O=cv2.imread(sys.argv[1])[:,:,:3];f=O.astype(np.float32);H,W=f.shape[:2];assert (W,H)==(2304,1728);d=f-G(f,9);yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
for a,b,c,e,s in SPOTS:
    m=np.clip(1.5-np.hypot((xx-(a+c)/2)/((c-a)/2),(yy-(b+e)/2)/((e-b)/2)),0,1);m=(m*m*(3-2*m))[...,None];f+=m*(np.roll(d,-s,1)-d)
n=np.clip(f+.5,0,255).astype(np.uint8)
src=open(R+'/tools/walls/photo3.py').read().split('ims=[')[0].replace('QUALITY,86','QUALITY,92').replace('QUALITY,80','QUALITY,88');a=sys.argv;sys.argv=['photo3',P];ns={};exec(src,ns);sys.argv=a
ns['tracks'](cv2.resize(n,(1448,1086),interpolation=cv2.INTER_AREA));cv2.imwrite(P+'tracks.webp',n,[cv2.IMWRITE_WEBP_QUALITY,84])
