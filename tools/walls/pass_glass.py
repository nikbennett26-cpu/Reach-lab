"""The train going by on Tracks: you look in at its near windows and out at the far ones (7.99.896). The owner: "The train that goes passed doesn't have see through windows on the
other side either". Its panes were solid, with a flat wall painted inside. Each pane gets the window on the far side: a little smaller, because it is further off, tinted glass, a thin dark
frame round it. Seats, grab rails, strip lights and the near frame stay as they are in the owner's picture. The frosted window stays frosted.
usage: python3 tools/walls/pass_glass.py       after sprinter.py. Reads pass-a.webp as it was in git (BEFORE), so it can be run again"""
import os,subprocess,cv2,numpy as np
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..');BEFORE='9629b0e'
a=cv2.imdecode(np.frombuffer(subprocess.check_output(['git','-C',R,'show',BEFORE+':docs/pieces/pass-a.webp']),np.uint8),-1).astype(np.float32);H,W=a.shape[:2];G=lambda x,s:cv2.GaussianBlur(x,(0,0),s)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
def pane(x0,y0,x1,y1,r):  # 1 inside a window with round corners, soft over one dot
    dx=np.maximum(np.maximum(x0+r-xx,xx-(x1-r)),0);dy=np.maximum(np.maximum(y0+r-yy,yy-(y1-r)),0);return np.clip(r-np.hypot(dx,dy)+.5,0,1)
SALOON=[(554,648),(689,785),(821,907),(944,1038),(1073,1164),(1197,1289),(1322,1407),(1438,1524),(1557,1641),(1673,1758),(1791,1870)]
W1=[(x0+10,143,x1-10,184,5) for x0,x1 in SALOON]+[(196,113,242,190,7),(1920,113,1954,190,7),(98,112,134,186,7),(2013,112,2043,186,7)]
b,g,r,al=[a[...,i] for i in range(4)];l=(b+g+r)/3
keep=np.maximum(np.clip((b-r+1)/7,0,1),np.clip((l-88)/30,0,1))              # seats are blue or pale, the wall inside is a dull olive
keep=np.maximum(keep,np.clip((np.maximum(r,g)-b-34)/14,0,1))                  # and have yellow grab handles
dim=np.clip((30-l)/14,0,1)*(yy>150);keep=np.maximum(keep,dim)                 # the dark side of a seat
keep=np.clip(G(cv2.morphologyEx(cv2.morphologyEx((keep>.45).astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8)),cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)).astype(np.float32),.7)*1.25,0,1)
out=a.copy()
for x0,y0,x1,y1,rr in W1:
    door=y1-y0>60;m=pane(x0,y0,x1,y1,rr);rim=pane(x0-2.5,y0-2.5,x1+2.5,y1+2.5,rr+2)-m;kp=G(((b-r>1)&(yy>157)).astype(np.float32),.8)*np.clip((yy-156)/3,0,1) if door else keep*(yy>y0+(y1-y0)*.30)
    if door:kp=np.maximum(kp,np.clip((l-70)/20,0,1)*(yy<146)*(xx>180)*(xx<1990))   # the sticker on a door
    f=rim*(1-kp);out[...,:3]*=1-.55*f[...,None]
    s=m*(1-kp);glass=np.float32([30,33,28])+6*np.clip((y0+14-yy)/14,0,1)[...,None]   # what is left in it: dirt and tint, a touch of the strip light near the top
    out[...,:3]=out[...,:3]*(1-s[...,None])+glass*s[...,None];out[...,3]=out[...,3]*(1-s*.70)
cv2.imwrite(R+'/docs/pieces/pass-a.webp',np.clip(out+.5,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,88])
