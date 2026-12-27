"""Real ivy (7.99.784), cut from the owner's own photo of an old black door (190204.jpg).
   python3 tools/walls/ivy_cut.py photo.jpg   cuts the leaves out into tools/walls/ivy-cut.png, 8 x 2 cells of 256: the top row is ivy (0 to 7), the bottom one dead leaves (48 to 53), a yellowing one (54) and a grey green one (55)
   python3 tools/walls/ivy_cut.py             lays them into leaves.webp for both apps: over the first row, and in a new row at the foot
   Every leaf hangs from its stalk, top middle of its cell, with the tip straight down."""
import cv2, numpy as np, os, sys, subprocess
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=T+'../../'; BEFORE='45b1acc'
# middle x, y and span in the photo; then, counted from the corner of that square less 10: box l, t, r, b, stalk, tip
L={0:(316,897,130,(34,44,114,120),(68,52),(78,118)),1:(994,460,140,(44,42,116,127),(62,50),(78,125)),2:(767,930,130,(34,42,112,110),(82,58),(70,108)),3:(1157,2025,180,(58,70,144,142),(98,75),(97,138)),4:(966,1856,150,(46,49,106,119),(75,72),(81,117)),5:(616,1494,150,(48,40,124,126),(94,66),(84,122)),
6:(779,1981,170,(50,62,137,154),(100,90),(80,150)),7:(1004,1372,110,(42,44,88,89),(62,50),(75,87)),
48:(540,565,150,(53,49,123,122),(78,52),(88,120)),49:(670,570,180,(55,50,134,150),(95,56),(94,148)),50:(332,275,150,(50,44,118,126),(82,48),(83,122)),51:(410,502,120,(43,43,99,105),(65,46),(70,103)),52:(612,560,120,(41,41,97,98),(75,56),(64,97)),53:(407,182,140,(55,35,106,125),(75,38),(95,122)),
54:(841,1634,130,(44,47,108,114),(70,52),(82,110)),55:(776,2056,130,(47,44,102,114),(73,70),(78,112))}
def cut(b,i,Z=4):
    x,y,s,(l,t,r,bt),st,tp=L[i]; n=s+20; ox,oy=x-s//2-10,y-s//2-10; C=cv2.resize(b[oy:oy+n,ox:ox+n],None,fx=Z,fy=Z,interpolation=cv2.INTER_LANCZOS4)
    m=np.full(C.shape[:2],cv2.GC_BGD,np.uint8); m[t*Z:bt*Z,l*Z:r*Z]=cv2.GC_PR_BGD; c=(int((l+r)/2*Z),int((t+bt)/2*Z))
    cv2.ellipse(m,c,(int((r-l)*.43*Z),int((bt-t)*.43*Z)),0,0,360,cv2.GC_PR_FGD,-1); cv2.ellipse(m,c,(int((r-l)*.22*Z),int((bt-t)*.22*Z)),0,0,360,cv2.GC_FGD,-1); cv2.line(m,(st[0]*Z,st[1]*Z),(tp[0]*Z,(tp[1]-5)*Z),cv2.GC_FGD,6)
    f=C.astype(np.int32); bad=np.zeros(m.shape,bool)
    if i<8 or i>53: bad=(f[...,2]>f[...,1]+(26 if i==54 else 2))
    if 3<=i<8: bad|=f.max(2)<78
    bad=cv2.morphologyEx(bad.astype(np.uint8),cv2.MORPH_OPEN,np.ones((7,7),np.uint8))>0; m[bad]=cv2.GC_BGD
    cv2.grabCut(cv2.bilateralFilter(C,9,30,9),m,None,np.zeros((1,65)),np.zeros((1,65)),7,cv2.GC_INIT_WITH_MASK)
    a=((m==1)|(m==3)).astype(np.uint8); a=cv2.morphologyEx(a,cv2.MORPH_OPEN,np.ones((9,9),np.uint8)); k,lb,ss,_=cv2.connectedComponentsWithStats(a); a=(lb==1+np.argmax(ss[1:,4])).astype(np.uint8)*255; a=cv2.morphologyEx(a,cv2.MORPH_CLOSE,np.ones((13,13),np.uint8))
    a=cv2.GaussianBlur(a,(0,0),2.2).astype(np.float32); a=np.clip((a-140)/60,0,1)  # a hair inside the edge, so no black board comes along
    # the colour just outside is carried out from inside, or a dark line runs round every leaf
    col=C.astype(np.float32); w=(a>.98).astype(np.float32); w=cv2.erode(w,np.ones((5,5),np.uint8)); bl=cv2.GaussianBlur(col*w[...,None],(0,0),5)/np.maximum(cv2.GaussianBlur(w,(0,0),5),1e-3)[...,None]; col=col*w[...,None]+bl*(1-w[...,None])
    Y=col@np.array([.114,.587,.299],np.float32); my=(Y*a).sum()/a.sum(); want={7:98,54:92,6:92}.get(i,69 if i<8 or i==55 else 92); g=(my*.35+want*.65)/my; col*=g
    if i<8 or i==55: y2=(col@np.array([.114,.587,.299],np.float32))[...,None]; col=y2+(col-y2)*(1.0 if i<3 or i==7 else 1.35); col*=np.array([.90,1.0,.96],np.float32) if 3<=i<7 or i==55 else 1
    # turned so the tip hangs, sized to fill the cell
    st=np.array(st,np.float32)*Z; tp=np.array(tp,np.float32)*Z; d=tp-st; ang=np.arctan2(d[0],d[1]); ln=np.hypot(*d); ca,sa=np.cos(ang),np.sin(ang); ys,xs=np.nonzero(a>.5); u=ca*(xs-st[0])-sa*(ys-st[1]); v=sa*(xs-st[0])+ca*(ys-st[1])
    k=min(196/max(v.max(),1),120/max(-u.min(),u.max())); top=26+max(0,-v.min()*k-20)
    M=np.array([[ca*k,-sa*k,128-k*(ca*st[0]-sa*st[1])],[sa*k,ca*k,top-k*(sa*st[0]+ca*st[1])]],np.float32)
    P=np.dstack([np.clip(col,0,255)*a[...,None],a*255]); P=cv2.GaussianBlur(P,(0,0),max(.01,.45/k)); o=cv2.warpAffine(P,M,(256,256),flags=cv2.INTER_LINEAR)
    dead=48<=i<54; q=np.zeros((256,256),np.float32); cv2.line(q,(131,0),(128,int(top)+4),1.,5 if dead else 6,cv2.LINE_AA); c=np.array([70,104,140] if dead else [70,132,120],np.float32); n=np.dstack([np.tile(c,(256,256,1))*q[...,None],q*255]); o=o+n*(1-o[...,3:]/255); al=np.maximum(o[...,3:],1e-3); return np.clip(np.dstack([o[...,:3]/al*255,o[...,3]]),0,255).astype(np.uint8)
if len(sys.argv)>1:
    b=cv2.imread(sys.argv[1]); s=np.zeros((512,2048,4),np.uint8)
    for i in L: s[(256 if i>7 else 0):(512 if i>7 else 256),i%8*256:i%8*256+256]=cut(b,i)
    cv2.imwrite(T+'ivy-cut.png',s)
s=cv2.imread(T+'ivy-cut.png',-1)
def lay(p,w,q):
    o=cv2.imdecode(np.frombuffer(subprocess.check_output(['git','-C',R,'show',BEFORE+':'+p]),np.uint8),-1); k=w//1024; n=np.zeros((896*k,w,4),np.uint8); n[:768*k]=o; f=s.astype(np.float32); al=f[...,3:]/255; z=cv2.resize(np.dstack([f[...,:3]*al,f[...,3]]),(w,256*k),interpolation=cv2.INTER_AREA) if k<2 else np.dstack([f[...,:3]*al,f[...,3]]); z=np.clip(np.dstack([z[...,:3]/np.maximum(z[...,3:]/255,1e-3),z[...,3]]),0,255).astype(np.uint8)
    n[:128*k]=z[:128*k]; n[768*k:]=z[128*k:]
    b=n[736*k:768*k,:9*k,:3].astype(np.float32); y=b.mean(2,keepdims=True); n[736*k:768*k,:9*k,:3]=np.clip(y/y.mean()*np.array([92,124,148]),0,255)  # bare ivy stems are pale and tan, not dark bark
    cv2.imwrite(R+p,n,[cv2.IMWRITE_WEBP_QUALITY,q]); print(p,os.path.getsize(R+p))
lay('docs/pieces/leaves.webp',2048,84); lay('src/assets/leaves.webp',1024,84)
