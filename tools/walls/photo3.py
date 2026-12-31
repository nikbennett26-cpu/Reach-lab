"""Three walls for the painting app, from the owner's pictures (1448x1086): the wall by the tracks, the car park and the yellow gate.
python3 tools/walls/photo3.py <tracks.png> <carpark.png> <gate.png> docs/pieces
Each gets <id>.webp and <id>-map.webp (paintable, light and shade, reach, height), and a button picture on the end of walls-27.webp."""
import sys
import cv2, numpy as np
*src,out=sys.argv[1:]
G=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
u8=lambda a:np.clip(a*255+.5,0,255).astype(np.uint8)
g3=lambda a:cv2.merge([a]*3)
def box(H,W,x0,y0,x1,y1,s=1.):
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
    return np.clip((xx-x0)/s+.5,0,1)*np.clip((x1-xx)/s+.5,0,1)*np.clip((yy-y0)/s+.5,0,1)*np.clip((y1-yy)/s+.5,0,1)
def save(id,im,mask,light,bump,rough=None,gap=None,flat=0.):
    """bump: how hard the photo's own fine detail counts. Dark specks and joints are holes, pale ones stand out"""
    l=im.astype(np.float32).mean(2);loc=G(l,7);hp=(l-loc)/np.maximum(loc,24)
    hole=np.clip(-G(hp,.7)*bump-.10,0,1);tip=np.clip(G(hp,.8)*bump*.8-.08,0,.5)
    if rough is not None: hole=np.clip(hole*(1+rough),0,1)
    fine=np.clip(1+(G(l,.6)-G(l,5))/np.maximum(G(l,5),24)*.85*(1-flat),.45,1.45);tip=tip*(1-flat)   # flat: marks that are only colour, like chips in old paint
    shade=light*fine;reach=1-hole*.85;high=.5-G(hole,1)*.38+tip*.6
    if gap is not None: shade*=1-.80*gap;reach*=1-.90*gap;high-=.35*gap
    near=np.clip(G(cv2.dilate((mask>.02).astype(np.float32),np.ones((9,9),np.uint8)),1.5),0,1)   # plain outside the wall: smaller files
    shade=1+(shade-1)*near;reach=1+(reach-1)*near;high=.5+(high-.5)*near
    m=np.vstack([g3(u8(mask)),g3(u8(np.clip(shade*.5,0,1))),g3(u8(np.clip(reach,.05,1))),g3(u8(np.clip(high,0,1)))])
    cv2.imwrite(f'{out}/{id}.webp',im,[cv2.IMWRITE_WEBP_QUALITY,86]);cv2.imwrite(f'{out}/{id}-map.webp',m,[cv2.IMWRITE_WEBP_QUALITY,80])
def tracks(im):
    H,W=im.shape[:2];f=im.astype(np.float32);b,g,r=f[...,0],f[...,1],f[...,2];l=f.mean(2);yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
    m=box(H,W,-9,341,W+9,864,1.5)
    # leaves: a fresher green than the moss, only near the foot. The dry stalk is brown, so it is found by being darker than the wall round it
    leaf=((g-np.maximum(r,b)>9)&(g-b>26)&(yy>770)).astype(np.uint8)
    leaf=cv2.morphologyEx(leaf,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))
    n,lab,st,_=cv2.connectedComponentsWithStats(leaf);keep=np.zeros(n,np.uint8);keep[1:]=st[1:,4]>26;leaf=keep[lab]
    near=np.zeros((H,W),np.uint8)
    for x0,x1,y0 in ((38,206,778),(426,492,816),(536,580,780),(1172,1216,840),(1318,1364,824),(214,236,850),(270,292,850),(870,890,850)): near[y0:866,x0:x1]=1
    stalk=((l<G(l,14)*.80)&(near>0)&((xx<1000)|(g-b>18))).astype(np.uint8);leaf=((leaf&near)|stalk)
    n,lab,st,_=cv2.connectedComponentsWithStats(cv2.dilate(leaf.astype(np.uint8),np.ones((3,3),np.uint8)));ok=np.zeros(n,np.uint8);ok[1:]=st[1:,4]>90;leaf=leaf*ok[lab]  # pits of rough concrete are dark too: only what hangs together is a plant (884)
    leaf=G(cv2.dilate(leaf,np.ones((3,3),np.uint8)).astype(np.float32),.8)
    row=G(np.median(l,1).reshape(-1,1).astype(np.float32),26);light=np.clip(row/row[620],.72,1.08)
    light=np.repeat(light,W,1)*(1-.35*np.exp(-np.clip(yy-341,0,999)/9))
    save('tracks',im,m*(1-np.clip(leaf*1.5,0,1)),light,2.6)
def carpark(im):
    H,W=im.shape[:2];l=im.astype(np.float32).mean(2);yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
    m=box(H,W,-9,310,W+9,829,1.5)
    # the lamps' pools of light stay on the paint. Below the orange stripe the wall is blue, so the light there is carried down from the grey
    w=G(l,24);lit=w.copy();base=G(l[590:655].mean(0).reshape(1,-1).astype(np.float32),40)[0]
    lo=G(l[340:655],20);lit[340:655]=lo
    lit[:340]=np.minimum(w[:340]*1.15,lit[340]);t=np.clip((yy-610)/45,0,1);fall=1-.16*np.clip((yy-655)/175,0,1)
    lit=lit*(1-t)+base[None]*fall*t;light=np.clip(G(lit,6)/168,.38,1.22)
    blue=np.clip((yy-664)/3,0,1)
    save('carpark',im,m,light,2.3,rough=-.45*blue,flat=.88*blue)
def gate(im):
    H,W=im.shape[:2];f=im.astype(np.float32);b,g,r=f[...,0],f[...,1],f[...,2];l=f.mean(2);yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
    m=box(H,W,41,325,1404,860,1.5)
    # the pull handles take paint too (the owner asked, 7.99.735): dark iron, so paint on them keeps their own shape in light and shade
    hand=sum(box(H,W,x-8.6,584.5,x+8.6,632.5,1.2) for x in (475.5,930.5,1384.5))
    fl=(((r-g>70)&(b>g*.95)|(g>r*1.0)&(g-b>18)|(l<62))&(xx>1262)&(yy<378)).astype(np.uint8)
    fl=cv2.dilate(cv2.morphologyEx(fl,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)),np.ones((3,3),np.uint8));m*=1-np.clip(G(fl.astype(np.float32),.8)*1.4,0,1)
    gap=np.zeros((H,W),np.float32)
    for x in (495.8,950.8): gap=np.maximum(gap,np.exp(-((xx-x)/1.5)**2))
    row=G(np.median(f[...,2],1).reshape(-1,1).astype(np.float32),5);light=np.repeat(np.clip(row/row[560],.55,1.06),W,1)
    light=light*(1-hand)+np.clip(.30+.62*(l/100),.34,1.22)*hand
    rust=np.clip((yy-790)/60,0,1)
    save('gate',im,m,light,2.2,rough=rust*.8-.35,gap=gap)
ims=[cv2.imread(s) for s in src]
for fn,im in zip((tracks,carpark,gate),ims): fn(im)
w=cv2.imread(out+'/walls-27.webp')
if w.shape[1]==1440:
    for im,(y0,y1,cx) in zip(ims,((250,970,640),(190,910,724),(230,950,724))):
        c=im[y0:y1,cx-480:cx+480];w=np.hstack([w,cv2.resize(c,(240,180),interpolation=cv2.INTER_AREA)])
    cv2.imwrite(out+'/walls-27.webp',w,[cv2.IMWRITE_WEBP_QUALITY,84])
