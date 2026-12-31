"""Which parts of the Cake Tin (longsprinter) are glass (7.99.899). Makes longsprinter-glow.webp: what lies behind the glass, softly, in the top half,
and how much is glass in the bottom half, as wallLoad reads it. Run it after sprinter.py. The panes are the ones in `deep` in docs/pieces/index.html, plus the two
in the doors. The aluminium bar across each big window is metal, so it is left out.
usage: python3 tools/walls/sprinter_glass.py"""
import cv2,numpy as np,os
P=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../docs/pieces/');W,H=2172,517
ph=cv2.resize(cv2.imread(P+'longsprinter.webp')[:,:,:3],(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)
END=[(106,143,158,232),(318,143,374,232),(2021,143,2069,232),(220,147,260,233),(1932,147,1974,233)]
BIG=[(566,671),(699,805),(832,930),(957,1059),(1087,1184),(1212,1307),(1334,1430),(1453,1544),(1570,1660),(1687,1779),(1804,1890)]
a=np.zeros((H*4,W*4),np.uint8);S=4
def pane(x0,y0,x1,y1,r=8):
    x0,y0,x1,y1,r=[int(v*S) for v in(x0,y0,x1,y1,r)];cv2.rectangle(a,(x0+r,y0),(x1-r,y1),255,-1);cv2.rectangle(a,(x0,y0+r),(x1,y1-r),255,-1)
    for x in(x0+r,x1-r):
        for y in(y0+r,y1-r):cv2.circle(a,(x,y),r,255,-1)
for q in END:pane(*q)
for x0,x1 in BIG:pane(x0,143,x1,232);cv2.rectangle(a,(x0*S,int(173.5*S)),(x1*S,int(181.5*S)),0,-1)
a=cv2.GaussianBlur(cv2.resize(a,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255,(0,0),.6)
hard=(a>.5).astype(np.float32);B=lambda i:cv2.GaussianBlur(i,(0,0),4.5);rgb=B(ph*hard[...,None])/(B(hard)[...,None]+1e-3)*(B(hard)[...,None]>.02)
cv2.imwrite(P+'longsprinter-glow.webp',np.vstack([rgb,np.dstack([a*255]*3)]).clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,88])
if __import__('sys').argv[1:]:
    o=ph.copy();o[...,1]=np.maximum(o[...,1],a*200);cv2.imwrite(__import__('sys').argv[1],np.uint8(np.vstack([o[90:260,60:760],o[90:260,1472:2172]]).clip(0,255)))
