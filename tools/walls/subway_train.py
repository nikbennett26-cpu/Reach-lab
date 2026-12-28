"""The train that goes by on the Subway wall, lifted out of the owner's clip (Subway-Glass.mp4, camera still).
python3 -I tools/walls/subway_train.py <folder with the clip's frames f0001.jpg ...> docs/pieces [preview folder]
Its cars are all alike and it runs at one speed, so every spot of a car is seen about fifty times against different bits of wall. A straight-line fit (seen = its own light + k times the wall) gives its colour and how much of the wall comes through each pane.
Writes subway-train.webp: one car from gap to gap, see-through where the glass is. The number plate is left blank."""
import sys,cv2,numpy as np
src,out=sys.argv[1:3];f4=np.float32;L=lambda i:cv2.imread(f'{src}/f{i:04d}.jpg').astype(f4);B=L(30);H,W=B.shape[:2];A0,A1=150,248
V,P,G0=139.125,3590.,716.                                                       # its speed in dots a frame, the length of a car and where the gap between two cars is in frame 176: measured on the dark gaps, which can't be mistaken for one another as the windows can
F={i:L(i) for i in range(A0,A1)};N=int(P);xs=np.arange(N,dtype=f4)              # c counts from the middle of one gap to the next
LK=[(i,xs*f4(P/N)+f4(V*(i-176)+G0+q*P)) for i in range(A0,A1) for q in range(-5,1)];LK=[(i,x,(x>2)&(x<W-3)) for i,x in LK];LK=[z for z in LK if z[2].sum()>=40];print('looks',len(LK))
F={i:a.astype(np.uint8) for i,a in F.items()};o=np.zeros((H,N,3),f4);k=np.zeros((H,N),f4);rs=np.zeros((H,N),f4);om=np.zeros((H,N,3),f4);wm=np.zeros((H,N,3),f4);R=20
for r in range(0,H,R):                                                          # a band at a time, or it needs more memory than there is
    h=min(R,H-r);y=np.zeros((len(LK),h,N,3),f4);w=np.zeros_like(y);wt=np.zeros((len(LK),h,N,1),f4);yy=np.arange(h,dtype=f4)
    for j,(i,x,ok) in enumerate(LK):
        mx,my=np.meshgrid(x,yy);y[j]=cv2.remap(F[i][r:r+h].astype(f4),mx,my,cv2.INTER_LINEAR);w[j]=cv2.remap(B[r:r+h],mx,my,cv2.INTER_LINEAR);wt[j]=ok[None,:,None]
    for _ in range(4):
        q=wt.sum(0)+1e-6;my=(y*wt).sum(0)/q;mw=(w*wt).sum(0)/q;dy=y-my;dw=w-mw;kk=np.clip((dy*dw*wt).sum(0).sum(-1)/((dw*dw*wt).sum(0).sum(-1)+3*q[...,0]*6),0,1);c=my-kk[...,None]*mw
        e=np.abs(y-c-kk[...,None]*w).mean(-1,keepdims=True);m=(e*wt).sum(0)/q;wt=wt*(e<3*m+5)
    om[r:r+h]=my;wm[r:r+h]=mw;o[r:r+h]=c;k[r:r+h]=kk;rs[r:r+h]=m[...,0]
print('misfit',np.percentile(rs,[50,90,99]))
# only glass is see-through: steel that moved a little with the noise is steel
G=lambda a,q:cv2.GaussianBlur(a.astype(f4),(0,0),q);yy,xx=np.mgrid[0:H,0:N];q=cv2.medianBlur((np.clip(k,0,1)*255).astype(np.uint8),9).astype(f4)/255
pane=((G(q,2.5)>.27)&(yy>205)&(yy<448)).astype(np.uint8);pane=cv2.morphologyEx(pane,cv2.MORPH_OPEN,np.ones((21,15),np.uint8));pane=cv2.morphologyEx(pane,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8));pn=G(pane,1.3)
k=np.where(yy>330,G(q,1.2),G(q*pane,6)/np.maximum(G(pane,6),.05))*pn;o=om-k[...,None]*wm
pl=o[186:252,3372:3490];w=(pl.mean(2)<60)[...,None];pl[:]=np.where(cv2.dilate((pl.mean(2)>38).astype(np.uint8),np.ones((5,5),np.uint8))[...,None]*((yy[186:252,3372:3490]>196)&(yy[186:252,3372:3490]<243)&(xx[186:252,3372:3490]>3388)&(xx[186:252,3372:3490]<3478))[...,None]>0,np.array([24,24,25],f4),pl)      # no number on it
al=1-k;im=np.dstack([np.clip(o/np.maximum(al,.08)[...,None],0,255),al*255]).astype(f4);pm=im.copy();pm[...,:3]*=al[...,None]
sm=cv2.resize(pm,(2154,652),interpolation=cv2.INTER_AREA);sm[...,:3]/=np.maximum(sm[...,3:]/255,.05);sm=np.clip(sm+.5,0,255).astype(np.uint8);cv2.imwrite(out+'/subway-train.webp',sm,[cv2.IMWRITE_WEBP_QUALITY,86])
if len(sys.argv)>3:
    c=B.astype(np.uint8).copy();cv2.putText(c,'TEST',(180,600),cv2.FONT_HERSHEY_DUPLEX,13,(150,40,210),60);a=sm[...,3:]/255.;z=cv2.resize(sm,(N,H)).astype(f4);a=z[...,3:]/255;t=np.vstack([z[:,j:j+W,:3]*a[:,j:j+W]+c*(1-a[:,j:j+W]) for j in(300,N-W)]);cv2.imwrite(sys.argv[3]+'/car.png',np.clip(t,0,255).astype(np.uint8))
