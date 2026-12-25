# A man walking past the Shutter wall (painting app), from the owner's picture of eight steps on green (189533.png).
#   python walker.py <his picture> <out folder>     writes walker.webp, and prints what the page needs to know about it
# Eight steps are too few to look like walking, and one of them has the wrong leg in front. So he is taken apart: head and body, and one leg that shows whole.
# The leg bends at hip, knee and ankle through the angles of a real walk, and each foot is held to the ground while it carries him, so it never slides.
# The tick on his shoes is painted out: it is a sports brand's mark.
import sys,json,cv2,numpy as np
f=np.float32;A=cv2.imread(sys.argv[1]).astype(f);out=sys.argv[2];N=30
X0,Y0=555,450;a=A[Y0:872,X0:760];H,W=a.shape[:2];P=lambda *l:np.array([(x-X0,y-Y0) for x,y in l],f)
# ---- off the green: how much of each dot is him, and his own colour without the green light
b,g,r=cv2.split(a);k=g-np.maximum(r,b);al=np.clip(1-(k-6)/150,0,1);al=np.clip((al-.12)/.80,0,1);g2=np.minimum(g,np.maximum(r,b)*1.0+2);im=np.dstack([b,g2,r])
bg=np.dstack([np.zeros_like(b),np.minimum(g,np.maximum(r,b)),np.zeros_like(b)]);c=np.where(al[...,None]>.05,im/np.maximum(al,.35)[...,None],0).clip(0,255);im=np.where(al[...,None]<.97,c,im)
# colour carried a little way out past the edge, so a turned edge never picks up nothing
sol=(al>.9).astype(np.uint8);ker=np.ones((3,3),np.uint8)
for _ in range(5):
    s=sol[...,None].astype(f);q=cv2.blur(im*s,(3,3));n=cv2.blur(s,(3,3))[...,None];gr=cv2.dilate(sol,ker);im=np.where((gr>sol)[...,None],q/np.maximum(n,1e-3),im);sol=gr
poly=lambda p:cv2.GaussianBlur(cv2.fillPoly(np.zeros((H,W),np.uint8),[np.round(p*16).astype(np.int32)],255,cv2.LINE_AA,4).astype(f)/255,(0,0),.5)
# ---- the tick
L=im.mean(2);m=poly(P((680,842),(688,843),(704,848),(712,846),(714,857),(704,858),(690,853),(680,848)));t=((L<172)&(m>.4)).astype(np.uint8);t=cv2.dilate(t,np.ones((3,3),np.uint8));t[:round(841-Y0)]=0
im=cv2.inpaint(im.clip(0,255).astype(np.uint8),t,4,cv2.INPAINT_TELEA).astype(f)
# ---- body and leg
hem=poly(P((540,440),(770,440),(770,650),(711,652),(708,659),(700,662),(690,657),(672,660),(655,662),(638,661),(626,657),(540,657)));body=al*hem
leg=al*poly(P((634,655),(800,655),(800,880),(660,880),(676,800),(682,757),(684,744),(679,730),(671,715),(662,701),(650,690),(643,678)))
PAD=30;im2=cv2.copyMakeBorder(im,PAD,0,0,0,cv2.BORDER_REPLICATE);y0=round(664-Y0);leg2=np.vstack([np.zeros((PAD,W),f),leg]);
for y in range(PAD+y0):# the top of the thigh, hidden by the jacket, carries on up
    if y>PAD+y0-52:e=PAD+y0+(PAD+y0-y)%9;im2[y]=im2[e];leg2[y]=leg2[PAD+y0]*np.clip((y-(PAD+y0-52))/8,0,1)
hip,knee,ank=(q+np.array([0,PAD],f) for q in P((668,643),(701,746),(693,838)));sole=[q+np.array([0,PAD],f) for q in P((679,861),(684,865),(700,866),(722,866),(738,865),(750,859))]
ang=lambda p,q:np.degrees(np.arctan2(q[0]-p[0],q[1]-p[1]));TH0,SH0=ang(hip,knee),ang(knee,ank);l1,l2=np.hypot(*(knee-hip)),np.hypot(*(ank-knee))
rot=lambda d:np.array([[np.cos(np.radians(d)),np.sin(np.radians(d))],[-np.sin(np.radians(d)),np.cos(np.radians(d))]])# plus swings a part forward, the way he faces
# one stride: each foot stands still on the ground while it carries him (so it never slides), rolls from heel to toe, and swings forward. The knee follows from hip and ankle
STR,ON=290.,.61;heel,ball,tip=(q+np.array([0,PAD],f) for q in P((683,865),(726,866),(746,862)));smooth=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
def pitch(t):# how the foot is tipped: toes up is plus
    t=t%1;return 19*(1-smooth(t/.10)) if t<.32 else -44*smooth((t-.32)/.30) if t<ON else -44+63*smooth((t-ON)/.33)
def foot(t):# the ankle, seen from the hip: across, and up from the ground
    t=t%1;x0=84.
    if t<ON:
        a=pitch(t);R=rot(a);v=heel if a>0 else ball+(tip-ball)*min(1,-a/36)**1.3;d=R@(ank-v);return np.array([x0-STR*t+(v-heel)[0]+d[0]-(ank-heel)[0],d[1]])
    a,b=foot(ON-1e-6),foot(0);e=1e-3;va,vb=(a-foot(ON-e))/e,(foot(e)-b)/e;u=(t-ON)/(1-ON);h=1-ON
    q=(2*u**3-3*u*u+1)*a+(u**3-2*u*u+u)*h*va+(-2*u**3+3*u*u)*b+(u**3-u*u)*h*vb;q[1]-=5*np.sin(np.pi*u)**2;return q
def hipY(t):return 211+7*(1-np.cos(4*np.pi*(t-.04)))
def pose(t):
    J=foot(t)+np.array([0,hipY(t)]);D=min(np.hypot(*J),l1+l2-.6);a=np.degrees(np.arctan2(J[0],J[1]));A=np.degrees(np.arccos((l1*l1+D*D-l2*l2)/(2*l1*D)));th=a+A;R1=rot(th-TH0);K=R1@(knee-hip);sh=ang(K,J);return R1,rot(sh-SH0),rot(pitch(t)),K,J
low=lambda p:max(((p[4]+p[2]@(s-ank)) for s in sole),key=lambda q:q[1])
CX,CY=150,234;FW,FH=300,440# the hip's place across, and the size of one picture
GY=FH-8
ss=lambda x,e:np.clip((x+e)/(2*e),0,1)**2*(3-2*np.clip((x+e)/(2*e),0,1))
ax=lambda p,q:(q-p)/np.hypot(*(q-p));KD=ax(hip,knee)+ax(knee,ank);KD/=np.hypot(*KD);AD=np.array([.25,.97])
def draw(p,hy,Z=2):# one leg in this pose, hip at (CX,hy)
    R1,R2,R3,K,J=p;yy,xx=np.mgrid[0:FH*Z,0:FW*Z].astype(f);q=np.stack([(xx+.5)/Z-CX,(yy+.5)/Z-hy],-1).reshape(-1,2);sg=lambda u,v:np.hypot(*(q-u-np.clip(((q-u)@(v-u))/((v-u)@(v-u)),0,1)[:,None]*(v-u)).T);tip=J+R3@np.array([52,22.])
    idx=np.where((np.minimum(sg(np.array([0,-25.]),K),sg(K,J))<44)|(sg(J,tip)<34))[0];q=q[idx]
    a1,a2,a3=(np.degrees(np.arctan2(R[0,1],R[0,0])) for R in(R1,R2,R3));best=np.full(q.shape,-99.,f);err=np.full(len(q),9.,f)
    for R,o,O in((R3,ank,J),(R2,knee,K),(R1,hip,np.zeros(2))):
        s=(q-O)@R+o
        for i in range(14):
            wk=ss((s-knee)@KD,27);wa=ss((s-ank)@AD,7)
            def fw(s,wk,wa):
                d=np.radians(a1+(a2-a1)*wk+(a3-a2)*wa);co,si=np.cos(d),np.sin(d)
                # turn about the joint each spot belongs to, sliding from one to the next
                o=hip+(knee-hip)*wk[:,None]+(ank-knee)*wa[:,None];O=K*wk[:,None]+(J-K)*wa[:,None];v=s-o;return np.stack([co*v[:,0]+si*v[:,1],-si*v[:,0]+co*v[:,1]],-1)+O,co,si
            p1,co,si=fw(s,wk,wa);e=q-p1;s=s+.8*np.stack([co*e[:,0]-si*e[:,1],si*e[:,0]+co*e[:,1]],-1)
        p1,*_=fw(s,ss((s-knee)@KD,27),ss((s-ank)@AD,7));e=np.hypot(*(q-p1).T);ok=(e<.35)&(err>.35);best[ok]=s[ok];err[ok]=e[ok]
    mp=np.full((FH*Z*FW*Z,2),-99.,f);mp[idx]=best-.5;mp=mp.reshape(FH*Z,FW*Z,2);src=np.dstack([im2*leg2[...,None],leg2*255]);o=cv2.remap(src,mp[...,0],mp[...,1],cv2.INTER_CUBIC,borderValue=0);return cv2.resize(o,(FW,FH),interpolation=cv2.INTER_AREA).clip(0,255)
over=lambda d,s:s+d*(1-s[...,3:]/255)
poses=[(pose(i/N),pose(i/N+.5)) for i in range(N)];hy=np.array([GY-hipY(i/N) for i in range(N)]);dx=np.full(N,STR/N)
top=np.dstack([im*body[...,None],body*255]);fr=[];sh=[]
for i,(p,q) in enumerate(poses):
    fa=draw(q,hy[i]);y=np.linspace(0,1,FH)[:,None,None];fa[...,:3]*=.80# the far leg is in the shade of the near one
    o=over(fa,draw(p,hy[i]));w=1.1*np.sin(4*np.pi*(i/N)+.6);M=cv2.getRotationMatrix2D((float(hip[0]),float(hip[1]-PAD)),-w,1);M[0,2]+=CX-hip[0];M[1,2]+=hy[i]-(hip[1]-PAD);t=cv2.warpAffine(top,M,(FW,FH),flags=cv2.INTER_CUBIC).clip(0,255)
    d=cv2.GaussianBlur(np.roll(t[...,3],5,0),(0,0),4)/255;o[...,:3]*=(1-.40*d)[...,None];o=over(o,t);fr.append(o)
# the light of the street: grey sky, a little less contrast than on the green
fr=np.array(fr);aa=fr[...,3:]/255;co=fr[...,:3]/np.maximum(aa,1e-3);lu=co.mean(-1,keepdims=True);co=(lu+(co-lu)*.86)*np.array([1.0,.985,.965],f)*.93+7;fr=np.concatenate([co.clip(0,255),fr[...,3:]],-1)
xs=np.where(fr[...,3].max((0,1))>4)[0];ys=np.where(fr[...,3].max((0,2))>4)[0];x0,x1,y0,y1=xs[0]-1,xs[-1]+2,ys[0]-1,min(FH,ys[-1]+2);fr=fr[:,y0:y1,x0:x1];h,w=fr.shape[1:3];C=6;sheet=np.zeros((h*(N//C),w*C,4),np.uint8)
for i,o in enumerate(fr):sheet[(i//C)*h:(i//C+1)*h,(i%C)*w:(i%C+1)*w]=o.clip(0,255)
from PIL import Image
Image.fromarray(cv2.cvtColor(sheet,cv2.COLOR_BGRA2RGBA)).save(out+'/walker.webp',quality=82,alpha_quality=90,method=6)
feet=[[round(float(CX-x0+p[4][0]+14)),round(float(max(0,GY-(hy[i]+low(p)[1]))))] for i,(p,q) in enumerate(poses)]
print(json.dumps(dict(w=int(w),h=int(h),n=N,cols=C,hip=int(CX-x0),ground=int(GY-y0),stride=STR,feet=feet),separators=(',',':')));np.save(sys.argv[3],fr.clip(0,255).astype(np.uint8)) if len(sys.argv)>3 else None
