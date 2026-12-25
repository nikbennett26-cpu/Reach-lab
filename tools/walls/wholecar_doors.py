"""The doors of the two whole carriages. Run after wholecar.py: python3 tools/walls/wholecar_doors.py blue|purple <picture.png> docs/pieces
Lifts both pairs off the picture into <name>-doors.webp (left pair and right pair side by side, a little see-through at the glass) and puts the inside of the train behind them.
The insides come from the owner's own short trains: the open doorway in train.webp, and the one made for carriage.webp."""
import sys,cv2,numpy as np
kind,src,out=sys.argv[1:];im=cv2.imread(src).astype(np.float32);H,W=im.shape[:2];G=lambda a,s:cv2.GaussianBlur(a.astype(np.float32),(0,0),s)
nm,(X0,X1,Y0,Y1),off=('longtrain',(138,344,223,625),1694) if kind=='blue' else ('longcarriage',(135,312,206,543),1728);w,h=X1-X0,Y1-Y0
yy,xx=np.mgrid[0:h,0:w].astype(np.float32)
def box(x0,y0,x1,y1,rad,s=1.2):
    qx=np.abs(xx-(x0+x1)/2)-(x1-x0)/2+rad;qy=np.abs(yy-(y0+y1)/2)-(y1-y0)/2+rad;d=np.hypot(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0)-rad;return np.clip(.5-d/s,0,1)
short=cv2.imread(out+('/train.webp' if kind=='blue' else '/carriage.webp')).astype(np.float32)
if kind=='blue':ins=short[284:910,1117:1352]
else:a=short[276:746,41:130];ins=np.hstack([a[:,::-1],a])
leaves=[];pic=im.copy()
for n,o in enumerate((0,off)):
    L=im[Y0:Y1,X0+o:X1+o].copy();g=np.zeros((h,w),np.float32)
    P=((159,217),(266,323)) if n==0 else ((1853,1911),(1961,2018))
    if kind!='blue':P=((149,207),(242,299)) if n==0 else ((1875,1933),(1968,2027))
    for x0,x1 in P:g=np.maximum(g,box(x0-X0-o,(243 if kind=='blue' else 217)-Y0,x1-X0-o,(417 if kind=='blue' else 478)-Y0,11 if kind=='blue' else 9))
    b_,g_,r_=L[...,0],L[...,1],L[...,2];yel=G(cv2.dilate(((r_>125)&(g_>85)&(b_<g_*.62)).astype(np.float32),np.ones((3,3),np.uint8)),.6) if kind!='blue' else 0
    al=1-g*((.68 if kind=='blue' else .34)*(1-np.clip(yel,0,1)));leaves.append(np.dstack([L,al*255]))
    I=cv2.resize(ins,(w,h),interpolation=cv2.INTER_AREA if ins.shape[1]>w else cv2.INTER_CUBIC);I=I[:,::-1] if n else I
    if kind=='purple':I=I*(1.05 if n==0 else .92)
    e=np.minimum(xx,w-1-xx);I=I*((1-.62*np.exp(-e/4.5))*(1-.60*np.exp(-yy/8))*(1-.25*np.exp(-(h-1-yy)/4)))[...,None]              # the opening is deep: its own shadow
    pic[Y0:Y1,X0+o:X1+o]=I
if kind=='blue':                                                                  # the short train's silver button, beside each pair
    B=short[578-26:578+27,1065-26:1065+27];q=cv2.resize(B,(35,35),interpolation=cv2.INTER_AREA);v,u=np.mgrid[0:35,0:35]-17.;a=np.clip(12.2-np.hypot(u,v),0,1)[...,None]
    for x,y in ((370,405),(1805,405)):s=pic[y-17:y+18,x-17:x+18];sh=(.30*np.exp(-((np.hypot(u-1,v-1.5)-11)/2.6)**2))[...,None];s[:]=s*(1-sh)*(1-a)+q*a
    m=cv2.imread(out+f'/{nm}-map.webp');V,U=np.mgrid[0:H,0:W]
    for x,y in ((370,405),(1805,405)):m[:H]=np.clip(m[:H]*np.clip(np.hypot(U-x,V-y)-12,0,1)[...,None],0,255).astype(np.uint8)
    cv2.imwrite(out+f'/{nm}-map.webp',m,[cv2.IMWRITE_WEBP_QUALITY,88])
cv2.imwrite(out+f'/{nm}-doors.webp',np.hstack(leaves).clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,93]);cv2.imwrite(out+f'/{nm}.webp',pic.clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,90])
