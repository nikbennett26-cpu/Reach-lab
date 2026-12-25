# Cuts a WHOLE walk out of a clip filmed on flat green, camera still, for the painting app's walls: every picture of it, so no step ever comes round again. First used on the owner's 10 second clip (25 Dec).
#   python -I greenwalk.py <clip> <out folder> <name> <first frame> <last frame> <dots a frame> <left edge at the first frame> <top> <width> <height> <ground row in the clip>
# The box slides along with her at one steady pace (dots a frame, rounded the same way as in the page), so her own speeding up and slowing down, and feet that stay put, are kept to the dot.
# Pictures go on sheets of 24 (<name>0.webp, <name>1.webp ...), because the page keeps only two sheets open at a time.
import sys,json,cv2,numpy as np
from PIL import Image
clip,out,name=sys.argv[1:4];I0,I1=int(sys.argv[4]),int(sys.argv[5]);MV=float(sys.argv[6]);X0,TOP,W,H,GR=map(int,sys.argv[7:12]);f=np.float32;C,PER=8,24;RES=.8
w2,h2=round(W*RES),round(H*RES)
def small(q):# the outline is only half as fine as the clip's size, so nothing is lost at four fifths
    q=cv2.resize(q.astype(f),(w2,h2),interpolation=cv2.INTER_AREA);a=np.maximum(q[...,3:]/255,1e-3);return np.dstack([(q[...,:3]/a)*(q[...,3:]>1),q[...,3]]).round().clip(0,255).astype(np.uint8)
v=cv2.VideoCapture(clip);i=-1;res=[];gr=GR-TOP;yy=np.arange(H,dtype=f)[:,None];xx=np.arange(W,dtype=f)[None]
while True:
    ok,a=v.read();i+=1
    if not ok or i>I1:break
    if i<I0:continue
    x=X0+int(np.floor((i-I0)*MV+.5));p=np.zeros((H,W,3),np.uint8);p[:,:,1]=255;l,r=max(0,x),min(a.shape[1],x+W);q=a[TOP:TOP+H,l:r];p[:len(q),l-x:r-x]=q;o=p.astype(f)
    b,g,rd=o[...,0],o[...,1],o[...,2];hi=np.maximum(b,rd);t=np.clip((g-hi)/250,0,1)# how much of the green shows through
    hair=(yy<135)&(xx<150)
    # the clip stores colour at half size, so its outline has steps in it: rounded off, and drawn in by about a dot
    m1=1-t;n,lb,st,_=cv2.connectedComponentsWithStats((m1>.08).astype(np.uint8));k=1+np.argmax(st[1:,4]);m1=np.where(lb==k,m1,0).astype(f)
    soft=cv2.GaussianBlur(m1,(0,0),1.5);body=np.clip((soft-.56)/.36,0,1);loose=np.clip((cv2.GaussianBlur(m1,(0,0),.8)-.22)/.70,0,1);dark=np.clip((95-cv2.GaussianBlur(hi,(0,0),3)/np.maximum(cv2.GaussianBlur(m1,(0,0),3),.25))/30,0,1)*hair;al=loose*dark+body*(1-dark)
    F=o.copy();F[...,1]-=t*255;F=(F/np.maximum(1-t,.12)[...,None]).clip(0,255)
    # green has crept a few dots into her: there the colour is carried out from further in. Loose hair has no inside, so it only loses its green
    core=cv2.erode((m1>.97).astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7))).astype(f);w=cv2.GaussianBlur(core,(0,0),2.2);near=cv2.GaussianBlur(F*core[...,None],(0,0),2.2)/np.maximum(w,1e-3)[...,None];lu=F.max(2);ln=near.max(2);rim=np.clip((7-cv2.distanceTransform((m1>.5).astype(np.uint8),cv2.DIST_L2,5))/2,0,1);mx=np.clip(w*14,0,1)*(1-core)*(1-dark)*rim*np.clip((lu-70)/40,0,1)*np.clip((ln-70)/40,0,1);F=F*(1-mx[...,None])+near*mx[...,None]
    cap=np.where(dark>0,(F[...,0]*.45+F[...,2]*.55),(F[...,0]*.35+F[...,2]*.65)+np.where(core>0,np.clip((F[...,2]-F[...,0]-12)/2,0,10),0));q=np.maximum(dark,1-core);F[...,1]=np.where((F[...,1]>cap)&(q>0),F[...,1]*(1-q)+cap*q,F[...,1])
    # skin in the clip is on the yellow side for a grey street
    sk=np.clip((F[...,2]-F[...,0]-35)/30,0,1)*np.clip((F[...,2]-90)/40,0,1);F[...,0]+=sk*.13*(F[...,2]-F[...,0]);F[...,1]-=sk*4;F=F.clip(0,255)
    # the top of her far arm is in the clip as bright as the near one, with an edge across it: it is in her own shade
    for y in range(100,150):
        e=np.where(al[y]>.5)[0]
        if len(e)<30:continue
        a0=e[0];row=F[y,a0:a0+30];skin=(row[:,2]-row[:,0]>28);z=np.argmin(skin[2:])+2
        if 3<z<25 and row[min(z+3,29)].min()>135:F[y,:a0+z]*=.80
    # her shadow under a grey sky: close and dark where a shoe touches, faint and wide under her body
    up=np.clip(gr-yy,0,None);touch=(al*np.exp(-up/7)*(yy<=gr+2)).max(0)[None];lift=(al*np.exp(-up/34)*(yy<=gr+2)).max(0)[None]
    s1=cv2.GaussianBlur(touch,(0,0),4)*np.exp(-((yy-gr+1)/3.2)**2/2)*.62;s2=cv2.GaussianBlur(lift,(0,0),17)*np.exp(-((yy-gr)/7.)**2/2)*.30
    cx=(al*xx).sum()/al.sum();s3=np.exp(-((xx-cx)/58)**2/2-((yy-gr)/9.)**2/2)*.17
    sh=1-(1-s1)*(1-s2)*(1-s3);sh*=np.clip(np.minimum(xx,W-1-xx)/24,0,1)*np.clip((H-1-yy)/8,0,1);sh=np.where(sh<.012,0,sh)
    A=al+sh*(1-al);col=F*(al/np.maximum(A,1e-3))[...,None];res.append(small(np.dstack([col[...,::-1]*A[...,None],A*255])))
    e=np.where(al.max(0)>.1)[0];
    if e[0]<2 or e[-1]>W-3:print('too narrow at',i,e[0],e[-1],file=sys.stderr)
n=len(res);S=(n+PER-1)//PER
for s in range(S):
    part=res[s*PER:s*PER+PER];sheet=np.zeros((h2*((len(part)+C-1)//C),w2*C,4),np.uint8)
    for j,q in enumerate(part):sheet[j//C*h2:(j//C+1)*h2,j%C*w2:(j%C+1)*w2]=q
    Image.fromarray(sheet).save(f'{out}/{name}{s}.webp',quality=74,alpha_quality=85,method=5)
print(json.dumps(dict(src=name,w=w2,h=h2,n=n,cols=C,per=PER,hip=w2//2,ground=round(gr*RES,1),move=MV,res=RES,fps=60),separators=(',',':')))
if len(sys.argv)>12:np.save(sys.argv[12],np.array(res[::23]))
