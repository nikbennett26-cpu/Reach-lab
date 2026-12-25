# Lifts someone walking out of a clip filmed (or made) over one still background, for the painting app's Shutter wall. First used on the owner's 189544.mp4: a woman walking past his own shop.
#   python clipwalker.py <clip> <out.webp> <frames in a stride> <dots moved in a stride> <first frame> <left edge there> <top> <width> <height> <ground>
# She repeats the same steps against different bits of wall. What changes with the wall behind is how see-through she is there, what stays is her own colour: one straight-line fit for every dot
# gives both, loose hair and soft shadow included. No green screen needed.
import sys,json,cv2,numpy as np
f=np.float32;clip,out=sys.argv[1:3];N,ST,I0,X0,TOP,W,H,GR=map(int,sys.argv[3:11])
v=cv2.VideoCapture(clip);fr=[]
while True:
    ok,a=v.read()
    if not ok:break
    fr.append(a[TOP:TOP+H].copy())
bg=np.median(np.array(fr[::5]),0).astype(f);WW=bg.shape[1];go=lambda i:round((i%N)*ST/N)
G=lambda q,s=.8:cv2.GaussianBlur(q,(0,0),s);res=[];stat=[];sh=[];HAIR,BACK=175,125# loose hair flies in this corner, behind the head: there the fit alone decides
for i in range(N):
    O,B=[],[]
    for c in range(-20,20):
        j=I0+i+c*N;x=X0+go(i)+c*ST
        if 0<=j<len(fr) and x>=0 and x+W<=WW:O.append(fr[j][:,x:x+W].astype(f));B.append(bg[:,x:x+W])
    O,B=np.array(O),np.array(B);stat.append(len(O));om,bm=O.mean(0),B.mean(0);do,db=O-om,B-bm
    cov,var=G((do*db).sum((0,3))),G((db*db).sum((0,3)));d=G(np.abs(O-B).max(3).mean(0),1.);guess=np.clip(1-(d-3)/26,0,1)# where the wall behind hardly changes: is it the bare wall or not
    lam=90.;t=np.clip((cov+lam*guess)/(var+lam),0,1);a=1-t
    # the wall never moves, so any spot that differs from it in any view has her in front of it: her outline to the dot, whatever is behind
    df=np.abs(O-B).max(3);vs=np.sort(df,0);foot=G(vs[-2] if len(df)>2 else vs[-1],.6);t2=np.clip((G((do*db).sum((0,3)),1.4)+60*(foot<10))/(G((db*db).sum((0,3)),1.4)+60),0,1);v2=G((db*db).sum((0,3)),1.4)
    m=((foot>11)&~((v2>260)&(t2>.52)&~((np.arange(H)[:,None]<HAIR)&(np.arange(W)[None]<BACK-22)))).astype(np.uint8);# the clip's own squeezing smears the wall round her: where the wall shows straight through, it is wall
    yy=np.arange(H)[:,None]
    floor=yy>GR-TOP-30;bright=(om.mean(2)>np.maximum(bm.mean(2)+12,0))|(a>.62);m=np.where(floor&~bright,0,m).astype(np.uint8)# the shadow on the pavement is dealt with below
    m=cv2.medianBlur(m,3);n,l,s,_=cv2.connectedComponentsWithStats(m);k=1+np.argmax(s[1:,4]);m=(l==k).astype(np.uint8);inv=(1-m).astype(np.uint8);n,l,s,_=cv2.connectedComponentsWithStats(inv,connectivity=4)
    for q in range(1,n):
        if s[q,4]<40:m[l==q]=1
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(3,3)));n,l,s,_=cv2.connectedComponentsWithStats(m);m=(l==1+np.argmax(s[1:,4])).astype(np.uint8);
    # trouser legs have even edges: any raggedness there is the tiles or the clip's squeezing
    e=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(11,11));sm=cv2.morphologyEx(cv2.morphologyEx(m,cv2.MORPH_CLOSE,e),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)));sf=G(sm.astype(f),2.6);cool=G((((om[...,0]-om[...,2])>4)&(m>0)).astype(f),3)>.30*np.maximum(G(m.astype(f),3),.05);leg=(yy>170)&(yy<GR-TOP-26)&cool
    m=np.where(leg,sf>.5,m).astype(np.uint8);d=cv2.distanceTransform(m,cv2.DIST_L2,5)
    hair=(yy<HAIR)&(np.arange(W)[None]<BACK);edge=np.clip((G(np.minimum(d,4).astype(f),.8)-.3)/1.8,0,1);rows=np.where(hair,np.where(m>0,a,0),edge);sure=np.where(hair,cv2.erode((cv2.morphologyEx((a>.9).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))),np.ones((3,3),np.uint8))>0,d>2.4);a=np.where(sure,1,rows);a=np.where(a<.04,0,a)
    F=om-(1-a[...,None])*bm;c=np.where(a[...,None]>.5,F/np.maximum(a,.5)[...,None],0)# colour of the soft edge is carried out from just inside
    ok=((d>2.4)|(hair&(a>.6))).astype(np.uint8);C_=np.where((d>2.4)[...,None],om,c).clip(0,255)
    for _ in range(6):
        w=cv2.blur(ok.astype(f),(3,3))[...,None];q=cv2.blur(C_*ok[...,None],(3,3));g2=cv2.dilate(ok,np.ones((3,3),np.uint8));C_=np.where((g2>ok)[...,None],q/np.maximum(w,1e-3),C_);ok=g2
    res.append(np.dstack([C_*a[...,None],a*255]));sh.append(np.where(cv2.dilate(m,np.ones((9,9),np.uint8))>0,np.nan,1-t))
# her shadow, the same soft patch under every step: the middle value of all steps, smoothed
R=np.array(res);print('views of each step',stat,file=sys.stderr);import warnings;warnings.simplefilter('ignore')
q=np.nanmedian(np.array(sh),0);q=np.where(np.isfinite(q),q,.2);q[:GR-TOP-14]=0;q=np.clip(cv2.GaussianBlur(q.astype(f),(0,0),sigmaX=14,sigmaY=3),0,.5);q*=np.clip(np.minimum(np.arange(W),W-1-np.arange(W))/40,0,1)[None]*np.clip((H-1-np.arange(H))/6,0,1)[:,None]
for x in R:x[...,3]+=q*255*(1-x[...,3]/255)
C=8;S=np.zeros((H*((N+C-1)//C),W*C,4),np.uint8)
for i,q in enumerate(R):
    a=np.maximum(q[...,3:]/255,1e-3);S[(i//C)*H:(i//C+1)*H,(i%C)*W:(i%C+1)*W]=np.dstack([(q[...,:3]/a).clip(0,255)*(q[...,3:]>0),q[...,3]]).round()
from PIL import Image
Image.fromarray(cv2.cvtColor(S,cv2.COLOR_BGRA2RGBA)).save(out,quality=84,alpha_quality=92,method=6)
print(json.dumps(dict(w=W,h=H,n=N,cols=C,hip=W//2,ground=GR-TOP,stride=ST,fps=30),separators=(',',':')))
if len(sys.argv)>11:np.save(sys.argv[11],R.astype(np.uint8))
