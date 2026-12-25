# A man walking past the Shutter wall (painting app), from the owner's picture of eight steps on green (189533.png).
#   python walker.py <his picture> <out folder>     writes walker.webp, and prints what the page needs to know about it
# Eight steps are too few to look like walking, and one of them has the wrong leg in front. So he is taken apart: head and body, and one leg that shows whole.
# The leg bends at hip, knee and ankle through the angles of a real walk, and each foot is held to the ground while it carries him, so it never slides.
# The tick on his shoes is painted out: it is a sports brand's mark.
import sys,json,cv2,numpy as np
f=np.float32;A=cv2.imread(sys.argv[1]).astype(f);out=sys.argv[2];N=40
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
# one stride, fitted by gait.py to the hip, knee and foot angles of a measured walk (a first try by eye went along with bent knees: "it doesn't look natural lol").
# Each foot stands still on the ground while it carries him, rolls from heel to toe, and swings forward. The knee follows from hip and ankle
from scipy.interpolate import CubicSpline as CS
WALK=np.array([320.044, 76.516, 222.857, 3.435, 0.002, 4.537, 20.734, 4.426, 1.704, 0.303, 1.563, 0.798, 0.12, 0.098, 0.138, -3.87, -11.584, -23.504, -39.037, -55.434, -45.257, -33.883, -16.739, -1.946, 9.257, 20.647, -49.756, -60.126, 8.445, -43.776, 63.9, -35.036]);STR,X0F,H0,HA,HPH,PR=WALK[:6];ON=.62;pf=CS(np.linspace(0,1,21),np.r_[WALK[6:26],WALK[6]],bc_type='periodic');SWP=WALK[26:].reshape(3,2)
heel,ball,tip=(q+np.array([0,PAD],f) for q in P((683,865),(726,866),(746,862)))
def pitch(t):return float(pf(t%1))
def st_(t):a=pitch(t);v=heel if a>0 else ball+(tip-ball)*min(1,-a/40)**1.3;d=rot(a)@(ank-v);return np.array([X0F-STR*t+(v-heel)[0]+d[0]-(ank-heel)[0],d[1]])
e_=1e-3;_a,_b=st_(ON),st_(0);SW=[CS([ON]+[ON+(1-ON)*q for q in(.25,.5,.75)]+[1],np.vstack([_a,SWP,_b])[:,i],bc_type=((1,((_a-st_(ON-e_))/e_)[i]),(1,((st_(e_)-_b)/e_)[i]))) for i in(0,1)]
def foot(t):t=t%1;return st_(t) if t<=ON else np.array([float(c(t)) for c in SW])
def hipY(t):return H0-HA*np.cos(4*np.pi*(t-HPH))
def hipX(t):return PR*np.cos(2*np.pi*(t-.02))# the hips turn a little with the legs
def pose(t):
    J=foot(t)+np.array([-hipX(t),hipY(t)]);D=min(np.hypot(*J),l1+l2-.3);a=np.degrees(np.arctan2(J[0],J[1]));A=np.degrees(np.arccos((l1*l1+D*D-l2*l2)/(2*l1*D)));th=a+A;R1=rot(th-TH0);K=R1@(knee-hip);sh=ang(K,J);return R1,rot(sh-SH0),rot(pitch(t)),K,J
low=lambda p:max(((p[4]+p[2]@(s-ank)) for s in sole),key=lambda q:q[1])
CX,CY=150,234;FW,FH=300,440# the hip's place across, and the size of one picture
GY=FH-8
ss=lambda x,e:np.clip((x+e)/(2*e),0,1)**2*(3-2*np.clip((x+e)/(2*e),0,1))
ax=lambda p,q:(q-p)/np.hypot(*(q-p));KD=ax(hip,knee)+ax(knee,ank);KD/=np.hypot(*KD);AD=np.array([.25,.97])
def draw(p,hy,hx=0,Z=2):# one leg in this pose, hip at (CX,hy)
    R1,R2,R3,K,J=p;yy,xx=np.mgrid[0:FH*Z,0:FW*Z].astype(f);q=np.stack([(xx+.5)/Z-CX-hx,(yy+.5)/Z-hy],-1).reshape(-1,2);sg=lambda u,v:np.hypot(*(q-u-np.clip(((q-u)@(v-u))/((v-u)@(v-u)),0,1)[:,None]*(v-u)).T);tip=J+R3@np.array([52,22.])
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
    t_=i/N;fa=draw(q,hy[i],hipX(t_+.5));y=np.linspace(0,1,FH)[:,None,None];fa[...,:3]*=.80# the far leg is in the shade of the near one
    o=over(fa,draw(p,hy[i],hipX(t_)));u=2*np.pi*t_
    # his top half gives with every step: the shoulders turn against the hips, the elbow swings a little in the pocket, the pack and hood land a moment late, the head stays level
    gy,gx=np.mgrid[0:H,0:W].astype(f);bump=lambda x,y,a,b:np.exp(-((gx-(x-X0))/a)**2-((gy-(y-Y0))/b)**2);up=np.clip((650-Y0-gy)/110,0,1);hd=np.clip((520-Y0-gy)/30,0,1)
    sx=-4.2*np.cos(u)*bump(652,598,34,46)-2.0*np.cos(u)*up*(1-hd)+1.6*np.cos(2*u-.9)*bump(612,590,26,52);sy=2.6*np.cos(2*u-1.3)*bump(610,595,30,60)+1.3*np.cos(2*u-1.0)*bump(640,520,26,22)-.55*HA*np.cos(2*(u-2*np.pi*HPH))*hd
    dm=cv2.remap(top,(gx-sx).astype(f),(gy+sy).astype(f),cv2.INTER_CUBIC,borderValue=0);w=-1.6-.7*np.cos(2*u+.5)
    M=cv2.getRotationMatrix2D((float(hip[0]),float(hip[1]-PAD)),w,1);M[0,2]+=CX-hip[0];M[1,2]+=hy[i]-(hip[1]-PAD);t=cv2.warpAffine(dm,M,(FW,FH),flags=cv2.INTER_CUBIC).clip(0,255)
    d=cv2.GaussianBlur(np.roll(t[...,3],5,0),(0,0),4)/255;o[...,:3]*=(1-.40*d)[...,None];o=over(o,t);fr.append(o)
# the light of the street: grey sky, a little less contrast than on the green
fr=np.array(fr);aa=fr[...,3:]/255;co=fr[...,:3]/np.maximum(aa,1e-3);lu=co.mean(-1,keepdims=True);co=(lu+(co-lu)*.86)*np.array([1.0,.985,.965],f)*.93+7;fr=np.concatenate([co.clip(0,255),fr[...,3:]],-1)
xs=np.where(fr[...,3].max((0,1))>4)[0];ys=np.where(fr[...,3].max((0,2))>4)[0];x0,x1,y0,y1=xs[0]-1,xs[-1]+2,ys[0]-1,min(FH,ys[-1]+2);fr=fr[:,y0:y1,x0:x1];h,w=fr.shape[1:3];C=8;sheet=np.zeros((h*(N//C),w*C,4),np.uint8)
for i,o in enumerate(fr):sheet[(i//C)*h:(i//C+1)*h,(i%C)*w:(i%C+1)*w]=o.clip(0,255)
from PIL import Image
Image.fromarray(cv2.cvtColor(sheet,cv2.COLOR_BGRA2RGBA)).save(out+'/walker.webp',quality=82,alpha_quality=90,method=6)
feet=[[round(float(CX-x0+hipX(i/N)+p[4][0]+14)),round(float(max(0,GY-(hy[i]+low(p)[1]))))] for i,(p,q) in enumerate(poses)]
print(json.dumps(dict(w=int(w),h=int(h),n=N,cols=C,hip=int(CX-x0),ground=int(GY-y0),stride=float(round(STR,1)),feet=feet),separators=(',',':')));np.save(sys.argv[3],fr.clip(0,255).astype(np.uint8)) if len(sys.argv)>3 else None
