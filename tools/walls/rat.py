"""The rat in the Subway (7.99.801), cut out of the owner's clip Rat-Sniff-and-Dash.mp4: a rat side-on on flat green.
python3 tools/walls/rat.py clip.mp4 docs/pieces/rat-a.webp
Only frames where the whole animal is in the picture. The run and the dash are kept at 60 a second, the sniffing at 30. Two stretches go round without a jump (measured): frames 73 to 97 of the run, 481 to 489 of the dash.
Prints what the page needs: how far along the clip each picture's left edge is, in the clip's dots."""
import cv2,json,sys,numpy as np
K,W,H,Y,COLS=.32,750,216,446,8
F=[*range(73,111),*range(111,466,2),*range(466,493)]
c=cv2.VideoCapture(sys.argv[1]);fr={}
i=0
while 1:
    ok,f=c.read()
    if not ok:break
    if i in F:fr[i]=f
    i+=1
w,h=round(W*K),round(H*K);X=[];out=np.zeros((h*-(-len(F)//COLS),w*COLS,4),np.uint8)
for n,i in enumerate(F):
    f=fr[i][Y:Y+H].astype(np.float32);b,g,r=f[...,0],f[...,1],f[...,2]
    a=1-np.clip((g-np.maximum(b,r))/250,0,1);a[a<.02]=0
    col=np.clip((f-(1-a)[...,None]*np.array([0,255,0],np.float32))/np.maximum(a,.05)[...,None],0,255)
    col[...,1]=np.minimum(col[...,1],np.maximum(col[...,2],col[...,0]))# no green left in the fur
    xs=np.where((a>.3).any(0))[0];x=int(xs.min())-16;X.append(x)
    # the light of the platform: from tubes high up, dim and a little warm down here, and darker under the belly
    v=np.linspace(1,0,H)[:,None,None];col*=np.array([.60,.66,.68],np.float32)*(.62+.42*v)
    p=np.dstack([col*a[...,None],a*255]);p=cv2.copyMakeBorder(p,0,0,60,800,cv2.BORDER_CONSTANT)[:,x+60:x+60+W]
    p=cv2.resize(p,(w,h),interpolation=cv2.INTER_AREA);q=p[...,3:]/255
    p[...,:3]/=np.maximum(q,1e-3);y0,x0=n//COLS*h,n%COLS*w;out[y0:y0+h,x0:x0+w]=np.clip(p,0,255)
cv2.imwrite(sys.argv[2],out,[cv2.IMWRITE_WEBP_QUALITY,82])
print(json.dumps({'w':w,'h':h,'cols':COLS,'n':len(F),'foot':round((627-Y)*K,1),'k':K,'run':[F.index(73),F.index(98)],'sniff':[F.index(111),F.index(465)],'dash':[F.index(466),F.index(481),F.index(490)],'x':X},separators=(',',':')))
