"""Doors for the train wall: a pair that meets in the middle (the owner's angled photo shows solid panel on both sides, each long enough to hide half). python3 tools/walls/doors.py <clean train-map.webp> <clean train-glow.webp> docs/pieces
Builds the shut doors out of the train's own side, so ribs, stripe and light match. Writes train-doors.webp (the leaves; see-through where the glass is)
and puts the shut doors into train-map.webp and train-glow.webp. Run it on the versions from before 7.99.664: it is not made to run twice."""
import sys
import cv2, numpy as np
mapf,glowf,out=sys.argv[1:]
X0,X1,Y0,Y1=1115,1358,282,912;W,H=X1-X0,Y1-Y0;half=W/2
im=cv2.imread(out+'/train.webp').astype(np.float32);m=cv2.imread(mapf);g=cv2.imread(glowf);PH=1086
def side(a):   # the plain strip between the two windows, mirrored to fill the width
    s=a[Y0:Y1,512:584];r=np.concatenate([s,s[:,::-1]],1);r=np.concatenate([r,r],1);return r[:,:W]
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);xx+=.5;yy+=.5
lx=np.where(xx<half,xx,W-xx)                    # distance from the frame on each leaf
def rr(cx,cy,w,h,r):                              # signed distance to a rounded box
    qx=np.abs(xx-cx)-w/2+r;qy=np.abs(yy-cy)-h/2+r;return np.hypot(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0)-r
cy=30+146;d=np.minimum(rr(half/2-3,cy,78,292,27),rr(W-half/2+3,cy,78,292,27))   # tall windows high up, in the proportions of the yellow doors on the far side
c=lambda a:np.clip(a+.5,0,1)
glass=c(-d-11);rub=c(-d)*(1-c(-d-7));lip=c(-d-7)*(1-c(-d-11));seam=c(7.5-np.abs(xx-half))
col=side(im).copy()
a0,a1=348-Y0,424-Y0;t=np.linspace(0,1,a1-a0)[:,None,None];col[a0:a1]=col[a0-3:a0].mean((0,1))*(1-t)+col[a1:a1+3].mean((0,1))*t   # one lamp glint there would show four times over
side_sh=(1-.50*np.exp(-lx/4))*(1-.30*np.exp(-xx/20))*(1-.16*np.exp(-(W-xx)/12));top_sh=(1-.45*np.exp(-yy/7))*(1-.30*np.exp(-yy/26))   # the light comes from up and to the left, so the frame's shadow is widest there
col*=(side_sh*top_sh)[...,None]*.95          # set back in the frame: shade at the sides and top
kick=c(yy-(H-34));col=col*(1-kick[...,None])+kick[...,None]*(np.array([92,96,99.])*(1+.10*np.sin(yy/34*3.1)[...,None])*(.92+.10*np.random.default_rng(3).random((H,1)))[...,None])
edge=c(1.2-np.abs(yy-(H-34)));col*=1-.5*edge[...,None]
out_shadow=np.exp(-np.maximum(d,0)/3.2)*(d>0);col*=1-.35*out_shadow[...,None]
R=np.array([26,24,23.]);col=col*(1-rub[...,None])+rub[...,None]*(R*(1.+.9*np.exp(-((d+2.4)/1.1)**2))[...,None])
L=np.array([120,150,170.]);col=col*(1-lip[...,None])+lip[...,None]*L*(.62+.5*np.exp(-((d+9)/1.2)**2))[...,None]
s=np.abs(xx-half);sc=R*(.8+1.1*np.exp(-((s-3.8)/1.)**2))[...,None];sc*=(1-.75*np.exp(-(s/1.1)**2))[...,None];col=col*(1-seam[...,None])+seam[...,None]*sc
# a soft reflection down the glass: light added by the page, so it lives in the colour of a nearly clear layer
refl=.10+.16*np.exp(-(((xx%half)-yy*.10-16)/7)**2)
a=1-glass*(1-refl);col=col*(1-glass[...,None])+glass[...,None]*np.array([205,215,220.])
cv2.imwrite(out+'/train-doors.webp',np.dstack([np.clip(col,0,255),a*255]).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,94])
def put(k,v):m[k*PH+Y0:k*PH+Y1,X0:X1]=np.clip(v,0,255)[...,None] if v.ndim==2 else np.clip(v,0,255)
body=1-c(-d)-seam;body=np.clip(body*(1-kick),0,1)
S=lambda k:side(m[k*PH:(k+1)*PH].astype(np.float32)).mean(2)
put(0,np.full((H,W),255.))
sh=S(1)*body+128*(1-body);sh=sh*(1-.55*rub+.0)+0;sh=np.where(lip>.5,150,sh);sh*=1-.60*np.exp(-(s/1.3)**2)*seam;sh*=side_sh*top_sh*.95;put(1,sh)
rc=S(2)*body+255*(1-body);rc*=1-.45*rub*np.exp(-((d+.5)/1.6)**2);rc*=1-.8*np.exp(-(s/1.4)**2)*seam;rc*=1-.62*np.exp(-lx/4);put(2,np.maximum(rc,14))
ht=S(3)*body+128*(1-body);ht=ht*(1-c(-d))+c(-d)*(255*(1-c(-d-11))+30*glass);ht=ht*(1-seam)+seam*190;put(3,ht)
# the black frame takes paint too: it is the side wall of the opening, dark, and a pass only half reaches it
for a,b in ((1104,X0),(X1,1391)):
    n=b-a;u=(np.arange(n)+.5)/n;u=u if a<X0 else 1-u
    for k,v in ((0,np.full(n,255.)),(1,64-26*u),(2,150-60*u),(3,np.full(n,128.))):m[k*PH+Y0:k*PH+Y1,a:b]=np.broadcast_to(v[None,:,None],(H,n,3))
cv2.imwrite(out+'/train-map.webp',m,[cv2.IMWRITE_WEBP_QUALITY,86])
# the light inside, seen through the door glass
q=g.shape[0]//2;top,bot=g[:q].astype(np.float32),g[q:].astype(np.float32);k=q/PH
ins=cv2.GaussianBlur(im[Y0-30:Y1+30,X0-30:X1+30],(0,0),14)[30:-30,30:-30]*1.05
sz=(round(X1*k)-round(X0*k),round(Y1*k)-round(Y0*k));ys,xs=round(Y0*k),round(X0*k)
al=cv2.resize(np.maximum(glass,.28*np.exp(-np.maximum(d+11,0)/9)),sz,interpolation=cv2.INTER_AREA);iz=cv2.resize(ins,sz,interpolation=cv2.INTER_AREA)
top[ys:ys+sz[1],xs:xs+sz[0]]=iz*np.clip(al*3,0,1)[...,None];bot[ys:ys+sz[1],xs:xs+sz[0]]=(al*255)[...,None]
cv2.imwrite(out+'/train-glow.webp',np.vstack([top,bot]).clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,86])
