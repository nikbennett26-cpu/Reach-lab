"""Depth on the Shutter wall (7.99.760): the windows, their frames, the ledge, the panel and the shutter were one flat sheet in the light map, so paint looked pasted across them.
   python3 shopdepth.py <shutter.webp> <shutter-map.webp from before 7.99.760: git show 325e505:docs/pieces/shutter-map.webp> <out map>
Light and shade come from the photo (frames, ledge) or from what stands in front of what (glass, panel, shutter). How far each part stands out is `deep` in WALLS; this prints the panes for it."""
import sys,cv2,numpy as np
f=np.float32;P=cv2.imread(sys.argv[1]).astype(f);M=cv2.imread(sys.argv[2]).astype(f)[:,:,0];H,W=P.shape[:2];L=cv2.cvtColor(P.clip(0,255).astype(np.uint8),cv2.COLOR_BGR2GRAY).astype(f)
r,g,b,a=[M[i*H:(i+1)*H] for i in range(4)];y,x=np.mgrid[0:H,0:W].astype(f)
# the panes: the old map has the glass lower than the frame
z=((abs(a-165)<14)&(y>30)&(y<196)&(r>200)).astype(np.uint8);z=cv2.morphologyEx(z,cv2.MORPH_OPEN,np.ones((9,9),np.uint8));n,_,st,_=cv2.connectedComponentsWithStats(z)
panes=sorted([int(s[0]),int(s[1]),int(s[0]+s[2]),int(s[1]+s[3])] for s in st[1:] if s[4]>3000);print('panes',panes)
glass=np.zeros((H,W),bool)
for q in panes:glass[q[1]:q[3],q[0]:q[2]]=1
s=g/127.
# frames: their own ridges and grooves, from the photo
fr=(y>=32)&(y<199)&~glass;s[fr]=(.34+.74*(cv2.GaussianBlur(L,(0,0),.7)/205).clip(0,1.05)**.9)[fr]
# glass is flat and lies behind the frame: the frame's shadow falls on it from above, a little from the sides
for X,Y,X2,Y2 in panes:
    q=(slice(Y,Y2),slice(X,X2));s[q]=.97*(1-.52*np.exp(-(y[q]-Y)/5.5))*(1-.34*np.exp(-(x[q]-X)/3.2))*(1-.20*np.exp(-(X2-x[q])/2.6))
# the ledge takes paint now: a dark groove above it, its face, the bright lip, a dark groove under it
led=(y>=198)&(y<217);s[led]=(.30+.80*(cv2.GaussianBlur(L,(0,0),.6)/150).clip(0,1.12)**.8)[led]
open_=led&(x>90)&~((x>1140)&(x<1182));r[open_]=255;b[open_]=235;a[open_]=128
# what stands out throws its shadow on what is under it
s*=1-.50*np.exp(-((y-217)/8.5)**2)*(y>=217)*(y<250)
sh=(x>78)&(x<1136)&(y>=352)&(y<812);d=np.maximum(y-352,0)
s=np.where(sh,s*(1-.62*np.exp(-(d/27)**1.7))*(1-.30*np.exp(-(x-79)/7))*(1-.30*np.exp(-(1135-x)/7)),s)
g[:]=(s*127).clip(0,255);cv2.imwrite(sys.argv[3],M.clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,90])
