# Pens for the big line-up, 10 px per mm. Body: the photographed pen, enlarged, with wear drawn at full sharpness. Ink: real relief (height -> light), so drips stand off the barrel.
import cv2,numpy as np,sys
from PIL import Image
A='/home/claude/pen-ideas/v2/src/';I10='/home/claude/pen-ideas/v2/';OUT=sys.argv[1]
AA=cv2.LINE_AA;G=lambda a,s,t=None:cv2.GaussianBlur(a.astype(np.float32),(0,0),sigmaX=max(s,.01),sigmaY=max(t if t is not None else s,.01))
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
#            scratches scuffs grime edge  fingerprints
P={'stick13':(150,4,.7,.9,1),'white56':(110,3,.55,.8,0),'eptneedle1':(70,1,.35,.5,0),'eptbullet3':(120,3,.35,.7,1),'otr4001e':(150,4,.8,.9,1),'eptchisel8':(130,3,.45,.7,1),'bpm85':(210,5,.8,.9,1),'tippex':(170,4,.8,.9,1),'otr8001':(120,4,1.,1.,1),'eptroller3':(230,6,.7,1.,2),'eptm05':(200,5,1.,1.,2)}
def noise(r,h,w,sx,sy):
    n=G(r.normal(size=(h,w)),sx,sy);return (n-n.mean())/(n.std()+1e-6)
def body(k,ph=None):
    sc,sf,gr,ed,fp=P[k];r=np.random.default_rng(sum(map(ord,k)));a0=np.asarray(Image.open(ph or A+f'rack-photo-pen-{k}.webp').convert('RGBA')).astype(np.float32);al=cv2.imread(I10+k+'-a.png',0);H,W=al.shape
    if k in('eptbullet3','otr4001e') and not ph:   # felt tip and neck from the drawn pen, body from the photo, joined on the narrow neck
        g=np.asarray(Image.open(A+f'pen-{k}.webp').convert('RGBA')).astype(np.float32);lo,hi=(.22,.36) if k=='otr4001e' else (.135,.165);t=np.clip((np.linspace(0,1,a0.shape[0])-lo)/(hi-lo),0,1)[:,None,None]
        pa,ga=a0[...,3:]/255,g[...,3:]/255;oa=pa*t+ga*(1-t);a0=np.dstack([(a0[...,:3]*pa*t+g[...,:3]*ga*(1-t))/np.maximum(oa,1e-3),oa*255])
    m=(a0[...,3]>225).astype(np.uint8);m=cv2.erode(m,np.ones((3,3),np.uint8));c=a0[...,:3].copy();miss=(m==0)     # pale rim of the cut-out: repaint it from inside
    c=cv2.inpaint(c.clip(0,255).astype(np.uint8),(miss&(a0[...,3]>0)).astype(np.uint8),3,cv2.INPAINT_TELEA).astype(np.float32)
    c=cv2.resize(c,(W,H),interpolation=cv2.INTER_CUBIC);a=cv2.resize(a0[...,3],(W,H),interpolation=cv2.INTER_CUBIC)/255;a=np.clip((G(a,.8)-.42)/.26,0,1)
    c=np.dstack([cv2.bilateralFilter(c.clip(0,255).astype(np.float32),5,9,2)]);c=c+(.12 if ph else .45)*(c-G(c,1.5))+.06*(c-G(c,6));c=c.clip(2,252)/255;L=c.mean(2);dark=1-ss(.22,.55,G(L,3));Y,X=np.mgrid[0:H,0:W].astype(np.float32)
    e0=np.array([np.argmax(q>.5) if (q>.5).any() else W/2 for q in a]);e1=np.array([W-np.argmax(q[::-1]>.5) if (q>.5).any() else W/2 for q in a]);u=(X-e0[:,None])/np.maximum(e1-e0,2)[:,None];cen=np.clip(1-np.abs(u-.5)*2,0,1)
    top=int(H*{'stick13':.112,'white56':.105,'eptneedle1':.09,'eptbullet3':.10,'otr4001e':.14,'eptchisel8':.07,'bpm85':.10,'tippex':.26,'otr8001':.12,'eptroller3':.088 if ph else .05,'eptm05':.08}[k]);on=(Y>top)*1.
    row=np.array([np.median(L[j][(u[j]>.2)&(u[j]<.8)]) if ((u[j]>.2)&(u[j]<.8)).any() else 0 for j in range(H)]);sg=np.abs(np.gradient(G(row[:,None],.01,1.2)[:,0]));sg+=3*np.abs(np.gradient(G((e1-e0)[:,None]/W,.01,1.5)[:,0]));seam=np.clip(sg/.035,0,1);sn=G(seam[:,None],.01,3)[:,0][:,None];sw=G(seam[:,None],.01,14)[:,0][:,None]
    def add(m,li,dk,al=1.):   # mark that is pale on dark plastic and dark on pale plastic
        nonlocal c;t=(dark[...,None]*np.array(li)+(1-dark[...,None])*np.array(dk));q=np.clip(m*al*on,0,1)[...,None];c=c*(1-q)+t*q
    # rubbed, slightly matt patches where it is held
    h=ss(.4,1.9,noise(r,H,W,26,60))*ss(.0,.4,cen);c=c+(h*dark*on*.030)[...,None]*np.array([1,.97,.92]);
    # hairlines, most of them along the barrel; and scuffs: a bundle of them from one knock
    def line(x,y,l,an,w=1):
        q=np.zeros((H,W),np.uint8);b=r.normal(0,.05);pts=[(x+t*l*np.cos(an)+b*l*np.sin(t*3),y+t*l*np.sin(an)) for t in np.linspace(0,1,8)];cv2.polylines(q,[np.int32(np.array(pts)*16)],False,255,w,AA,4);return q.astype(np.float32)/255
    M=np.zeros((H,W),np.float32)
    for i in range(sc):
        an=np.pi/2+r.normal(0,.55) if r.random()<.7 else r.uniform(0,np.pi);l=r.gamma(1.6,13);M=np.maximum(M,line(r.uniform(0,W),r.uniform(top,H),min(l,120),an)*r.uniform(.08,.5)*(1 if l<60 else .6))
    for i in range(sf):
        x,y=r.uniform(.15,.85)*W,r.uniform(top+.12*H,H*.97);an=r.uniform(-.5,.5) if r.random()<.6 else np.pi/2+r.normal(0,.3);n=r.integers(14,34)
        for j in range(n):o=r.normal(0,r.uniform(4,11));M=np.maximum(M,line(x-o*np.sin(an)+r.normal(0,14)*np.cos(an),y+o*np.cos(an)+r.normal(0,14)*np.sin(an),r.uniform(8,42),an+r.normal(0,.07))*r.uniform(.12,.55))
    br=ss(-1.2,1,noise(r,H,W,3,3));add(M*br,(.70,.69,.66),(.30,.25,.20),.62);c=c+(np.roll(M,1,1)*br*(1-dark)*on*.10)[...,None]
    # chipped, polished edges at every step and along the sides
    n=noise(r,H,W,1.7,1.1);n2=noise(r,H,W,14,5);ch=np.clip((n+n2*.8+1.5*np.clip(sn*1.4,0,1)-3.35)*1.7,0,1)*ss(-.6,.9,noise(r,H,W,1.1,1.1))*np.clip(sn*3,0,1);side=np.exp(-((np.minimum(u,1-u)*(e1-e0)[:,None]-3)/3.5)**2);ch=np.maximum(ch,np.clip((n+n2-2.6)*1.6,0,1)*side*.7);add(ch,(.60,.585,.56),(.36,.30,.24),.42*ed)
    # grime: settles in the joints, rubs in where fingers go, thickest near the working end
    g=np.clip(sw*1.9,0,1)*.55*ss(-.9,1.1,noise(r,H,W,16,4))+.40*ss(.35,2.1,noise(r,H,W,20,34)+.8*(1-Y/H))+.22*ss(.9,2.2,noise(r,H,W,4,7));g=np.clip(g,0,1)*gr*on;c=c*(1-(g*(1-dark)*.34)[...,None]*np.array([.62,.82,1.05]))*(1-(g*dark*.25)[...,None])
    c=c+(g*dark*ss(.2,1.4,noise(r,H,W,1.4,1.4))*.045)[...,None]*np.array([1.,.88,.70])
    sp=np.clip((noise(r,H,W,.9,.9)-3.05)*2,0,1);add(sp,(.62,.58,.52),(.16,.12,.09),.75*gr)
    # greasy finger marks, only readable on the shiny dark plastic
    for i in range(fp):
        fx,fy=r.uniform(.30,.70)*W,r.uniform(.42,.86)*H;rx,ry=min(W*.30,52),68;t=r.normal(0,.35);dx,dy=(X-fx)*np.cos(t)+(Y-fy)*np.sin(t),-(X-fx)*np.sin(t)+(Y-fy)*np.cos(t);e=(dx/rx)**2+(dy/ry)**2;w=noise(r,H,W,9,9)*1.1
        rd=.5+.5*np.sin((np.sqrt((dx*1.25)**2+(dy*.8+22)**2)+w*2.2)*2*np.pi/5.4);q=ss(1.05,.55,e)*ss(-1.1,.6,noise(r,H,W,10,14))*(.35+.65*rd);c=c+(q*dark*on*.075)[...,None]*np.array([1,.98,.94]);c=c*(1-(q*(1-dark)*on*.10*gr)[...,None]*np.array([.7,.9,1.1]))
    c=c*(1+.022*noise(r,H,W,.55,.55)[...,None]);ao=np.exp(-(np.minimum(u,1-u)*(e1-e0)[:,None]/3.2)**2);c=c*(1-.30*ao*a)[...,None]
    if k=='eptm05':c,a=squeezer_top(c,a)
    if k=='otr8001' and not ph:
        pm=cv2.imread(I10+k+'.png',0).astype(np.float32)/255;pm=ss(.05,.4,G(cv2.dilate(pm,np.ones((13,13),np.uint8)),3))*ss(.56,.48,Y/H)*ss(.075,.095,Y/H);base=G(c.mean(2),3.2);l_=c.mean(2);f_=np.clip(base/np.maximum(l_,.02),.45,1.9);c=c*(1+(f_-1)*pm*.72)[...,None]
    if k=='eptroller3' and not ph:   # the photo's own dried runs glitter through the colour: level their highlights, only under the paint and down the runs
        pm=cv2.imread(I10+k+'.png',0).astype(np.float32)/255;pm=ss(.05,.4,G(cv2.dilate(pm,np.ones((13,13),np.uint8)),3))*ss(.60,.50,Y/H)*ss(.028,.040,Y/H);base=cv2.GaussianBlur(cv2.erode(c.astype(np.float32),np.ones((7,7),np.uint8)),(0,0),4)
        hi=np.clip(c.mean(2)-base.mean(2)-.03,0,1);k_=(pm*ss(0,.10,hi)*.88)[...,None];c=c*(1-k_)+(base*1.06+.012)*k_
    if k in FELT:
        nm=felt(k)[0];c=c*(1-nm[...,None])+.06*nm[...,None]
        if k=='eptneedle1':a=np.where(np.arange(H)[:,None]<16,nm,a)
    Image.fromarray(np.dstack([c.clip(0,1)*255,a*255]).round().astype(np.uint8)).save(f'{OUT}/pen2-{k}.webp',quality=84,method=6,alpha_quality=92);return c,a,dark
NIB={}
FELT={'white56':('b',.32),'eptneedle1':('b',.35),'eptbullet3':('b',.8),'otr4001e':('b',1.),'eptchisel8':('c',1.),'bpm85':('c',1.)}
def felt(k):
    """a pressed felt nib, after Nik's RZ30 photo: fine speckle of fibres, a flat front with rounded sides (or a dome), a worn cut edge that catches the light, a dark gap at the socket.
    Gives where it is, how brightly its ink is lit, and a little wet sheen."""
    if k in NIB:return NIB[k]
    kind,tx=FELT[k];r=np.random.default_rng(len(k)*31+5);a=cv2.imread(I10+k+'-a.png',0).astype(np.float32)/255;H,W=a.shape
    if kind=='c':pa=np.asarray(Image.open(A+f'rack-photo-pen-{k}.webp').convert('RGBA'))[...,3].astype(np.float32)/255;a=np.maximum(a,cv2.resize(pa,(W,H),interpolation=cv2.INTER_CUBIC))
    on=a>.5;wd=on.sum(1)
    if kind=='c':   # the nib is the part above the first wide step
        e=next(j for j in range(int(W*.45),H) if wd[j]>1.12*np.median(wd[max(0,j-40):j-6]) and wd[max(0,j-12)]>W*.25)
    else:
        e=next(j for j in range(12,H) if wd[j]>1.10*wd[max(0,j-5)] and j>wd[j]*.55)
    e={'white56':64,'eptneedle1':17,'eptchisel8':73,'eptbullet3':79,'bpm85':112}.get(k,e)
    m=a.copy();m[e:]=0;m[max(0,e-8):e]=np.where(m[max(0,e-9)]>.5,m[max(0,e-9)],0)[None];Y,X=np.mgrid[0:H,0:W].astype(np.float32)
    m=np.vstack([np.repeat(m[:1],20,0)*0,m,np.repeat(m[e-1:e],0,0)])[20:];m=ss(.32,.68,G(m,2.0));m[e:]=0;m[e-6:e]=m[e-8][None]
    if k=='eptneedle1':   # a real 1 mm point: slim, slightly tapered, small round end
        pa=np.asarray(Image.open(A+'rack-photo-pen-eptneedle1.webp').convert('RGBA'))[...,3].astype(np.float32);pa=cv2.resize(pa,(W,H));q_=np.where(pa[e-6]>128)[0];c0=(q_[0]+q_[-1])/2;yy=np.arange(H)-2.;w_=4.0+.7*np.clip(yy/(e-2),0,1);R0=4.0;w_=np.where(yy<R0,np.sqrt(np.clip(R0**2-(R0-np.clip(yy,0,R0))**2,0,None)),w_);m=np.clip(w_[:,None]-np.abs(X-c0)+.5,0,1)*(Y>=2);m[e:]=0;m=m.astype(np.float32)
    b=m>.5;x0=np.argmax(b,1).astype(np.float32);x1=W-1-np.argmax(b[:,::-1],1);ok=b.any(1);t0=np.argmax(ok);lo=min(e-10,t0+int(.75*(e-t0)));full0,full1=np.median(x0[lo:e-8]),np.median(x1[lo:e-8]);cx,hw=(full0+full1)/2,(full1-full0)/2;u=((X-cx)/hw).clip(-1.05,1.05)
    top=np.array([np.argmax(b[:,x]) if b[:,x].any() else e for x in range(W)],np.float32);top=G(top[None],1.5,.01)[0];dt=Y-top[None]                     # distance below the writing edge
    if kind=='c':
        f=.70-.16*((Y-t0)/max(e-t0,1)).clip(0,1);q=((np.abs(u)-f)/(1-f)).clip(0,1);nx=np.sign(u)*np.sin(q*1.35);nz=np.sqrt(np.maximum(1-nx*nx,.02));lit=.66+.30*nz-.26*nx-.10*q+.05*np.exp(-((np.abs(u)-f)/.05)**2)*(u<0)
        bw=8.5+3*np.sin(X/W*7);bev=ss(bw+1.2,bw-1.2,dt);lit=lit*(1-bev)+(1.12-.10*u)*bev;lit*=1-.26*np.exp(-((dt-bw-1.5)/2.0)**2)
    else:
        R=hw*1.05;v=((R-dt.min(1,keepdims=True)*0-(Y-t0))/R).clip(0,1);nx=u*.97;ny=v;nz=np.sqrt(np.maximum(1-nx*nx*(1-0*v)-ny*ny*.9,.02));lit=.30+.62*np.clip(-.45*nx+.40*ny+.72*nz,0,1)+.10*nz
        w=ss(1.,.72,((X-cx-hw*.30)/(hw*.52))**2+((Y-t0-hw*.16)/(hw*.34))**2)*tx;lit=lit*(1-w)+(1.02)*w*1.0+0*lit;lit*=1-.16*w*(1-w)*4*.5   # worn flat where it is pushed
    # fibres: a mat of short hairs lying every way, light ones over dark gaps
    T=np.zeros((H,W),np.float32);h0,h1=max(0,t0-4),e
    for z in range(int((h1-h0)*hw*2/(26 if tx>.5 else 60))):
        px,py=r.uniform(full0-2,full1+2),r.uniform(h0,h1);an=r.uniform(0,np.pi);l=r.uniform(3,9);bd=r.normal(0,.5);pts=[(px+q_*l*np.cos(an+bd*q_),py+q_*l*np.sin(an+bd*q_)) for q_ in np.linspace(0,1,4)];x_,y_=int(px)-12,int(py)-12;c_=np.zeros((25,25),np.uint8);cv2.polylines(c_,[np.int32((np.array(pts)-[x_,y_])*16)],False,255,1,AA,4)
        yy0,yy1,xx0,xx1=max(y_,0),min(y_+25,H),max(x_,0),min(x_+25,W);
        if yy1>yy0 and xx1>xx0:T[yy0:yy1,xx0:xx1]+=c_[yy0-y_:yy1-y_,xx0-x_:xx1-x_].astype(np.float32)/255*r.choice([-1,1,1])*r.uniform(.35,1)
    T=T/(T[h0:h1].std()+1e-3);g1=noise(r,H,W,.95,.95);g2=noise(r,H,W,1.7,1.7);gr_=.022*T+.062*g1+.072*g2-.11*ss(1.1,2.4,g2*.8+g1*.5)+.045*noise(r,H,W,4.2,4.6)+.045*noise(r,H,W,13,16);sh=lit*(1+gr_*tx)
    sh*=1-.30*np.exp(-dt.clip(0,99)/26)*(kind=='c')*.35                                                                  # wetter, so deeper, near the working edge
    db=e-Y;sh*=(1-.62*np.exp(-(db/3.2).clip(0,50)**1.3)-.16*np.exp(-(db/16).clip(0,50)));sh=sh.clip(.05,1.35)
    # a little fuzz breaks the outline
    fz=np.zeros((H,W),np.uint8);ys,xs=np.where((cv2.dilate(b.astype(np.uint8),np.ones((3,3),np.uint8))-b)>0);pk=[z for z in range(len(ys)) if ys[z]<e-14]
    for z in r.choice(pk,int(len(pk)*.11*tx),replace=False):
        an=np.arctan2(ys[z]-(t0+e)/2,xs[z]-cx)+r.normal(0,.8);l=r.uniform(.8,2.6);cv2.line(fz,(int(xs[z]*16),int(ys[z]*16)),(int((xs[z]+l*np.cos(an))*16),int((ys[z]+l*np.sin(an))*16)),int(r.uniform(90,210)),1,AA,4)
    al=np.maximum(m,fz.astype(np.float32)/255*(Y<e))*.99;sh=np.where(m>.3,sh,.75)
    sp=m*(.085*np.exp(-((u+.38)/.22)**2)*(1+.55*np.clip(g2,-1,2))).clip(0,1)*(Y<e-6);print(k,'nib',t0,e,round(hw*2));NIB[k]=(al,sh,sp);return NIB[k]
def lathe(H,W,prof,ribs=0):
    "turned part seen side on: prof = [(y mm, radius mm)..] -> mask, normals"
    q=np.array(sorted(prof));yy=131.9-(np.arange(H)+.5)/10;rr=np.interp(yy,q[:,0],q[:,1],left=0,right=0);rr=np.where((yy<q[0,0])|(yy>q[-1,0]),0,rr);X=(np.arange(W)+.5-W/2)/10;m=np.clip((rr[:,None]-np.abs(X[None]))*10+.5,0,1)*(rr[:,None]>0);u=np.clip(X[None]/np.maximum(rr[:,None],1e-3),-1,1);z=np.sqrt(np.maximum(1-u*u,0));ny=-np.repeat(np.gradient(G(rr[:,None],.01,.8)[:,0])[:,None]*10,W,1)*-1;ny=np.clip(ny,-3,3);L=np.sqrt(u*u+ny*ny+z*z)+1e-5;return m,u/L,-ny/L,z/L
def light(nx,ny,nz):
    lam=np.clip(-.50*nx-.45*ny+.74*nz,0,1);return .24+.92*lam,.70*np.exp(-((nx+.52)/.11)**2)*(ny<.6)+.22*np.exp(-((nx-.74)/.06)**2)
def arc(y0,y1,r,b,n=16):   # a rolled band: radius r, edges rounded by b
    t=np.linspace(0,np.pi/2,n);return [(y0+b*(1-np.sin(v)),r-b*(1-np.cos(np.pi/2-v))*0-b*(1-np.sin(np.pi/2-v))) for v in t[::-1]][::-1]+[(y1-b*(1-np.sin(v)),r-b*(1-np.sin(np.pi/2-v))) for v in t[::-1]]
def squeezer_top(c,a):
    "from Nik's photo of 5 mm squeezers: neck, white collar, glossy ring, fuzzy pad"
    H,W=a.shape;r=np.random.default_rng(55);Y=np.arange(H);cut=131.9-Y/10>112.4;a=a.copy();a[cut]=0;y=131.9-Y[:,None]/10
    th=[(q,5.35+.75*(.5-.5*np.cos((q-114.6)/2.75*2*np.pi))**.7) for q in np.linspace(114.6,123.2,60)]
    for pr in(th,arc(111.9,114.6,7.6,.9)):   # frosted see-through neck: two turns of thread and the flange the cap closes on
        m,nx,ny,nz=lathe(H,W,pr);l,sp=light(nx,ny,nz);l=.42+.62*l;e=np.sqrt(np.clip(1-nz,0,1));col=np.array([.83,.835,.80])[None,None]*(l*(.90-.34*e**3)*(1+.03*noise(r,H,W,5,2)))[...,None]+sp[...,None]*.50;gm=ss(.2,1.7,noise(r,H,W,9,3)+1.2*np.clip(-ny,0,1));col*=np.array([1,.90,.74])**(gm*.75)[...,None];col*=(1-.45*np.exp(-((y-114.7)/.4)**2)*(pr is th))[...,None];c=c*(1-m[...,None])+col*m[...,None];a=np.maximum(a,m)
    
    m,nx,ny,nz=lathe(H,W,arc(122.9,126.9,4.55,.35));l,sp=light(nx,ny,nz);col=np.array([.93,.925,.90])[None,None]*l[...,None]*.92+sp[...,None]*.55;col*=(1-.42*np.exp(-((y-126.5)/.45)**2)-.35*np.exp(-((y-123.0)/.35)**2))[...,None];st=ss(.6,1.8,noise(r,H,W,7,3));col*=(1-st*.22)[...,None]*np.array([1,.94,.84])**st[...,None];c=c*(1-m[...,None])+col*m[...,None];a=np.maximum(a,m)
    m,nx,ny,nz=lathe(H,W,arc(126.4,130.0,5.0,1.25));l,sp=light(nx+.05*noise(r,H,W,9,3),ny,nz);ra,rs,rp=m,l*1.02,sp*m+m*.55*np.exp(-(((ny+.62)/.12)**2+((nx+.25)/.34)**2));
    pad=np.zeros((H,W),np.float32);sh=np.zeros((H,W),np.float32)
    for i in range(2600):   # looped bristles, nearest the front last
        t=r.uniform(-1,1);px=W/2+t*37*np.sqrt(1-.0*t*t);top=20-15.5*np.sqrt(max(0,1-(t*.97)**2));py=r.uniform(top,21) if i>500 else top+r.normal(0,1.4);an=r.uniform(0,2*np.pi);R_=r.uniform(1.3,3.0);q=np.zeros((H,W),np.uint8)[:40];cv2.ellipse(q,(int(px*16),int(py*16)),(int(R_*16),int(R_*r.uniform(.5,1)*16)),np.degrees(an),0,r.uniform(130,290),255,1,AA,4);q=q.astype(np.float32)/255;v=r.uniform(.12,.62)*(1.15-.45*(t+1)/2)+.42*(r.random()<.10);pad[:40]=np.maximum(pad[:40],q);sh[:40]=sh[:40]*(1-q)+v*q
    base=lathe(H,W,[(129.2,3.7)]+[(129.8+1.55*np.sin(v),3.75*np.cos(v)+.01) for v in np.linspace(0,1.55,14)])[0];sh=np.where(pad>base*.999,sh,sh*pad+.13*(1-pad));pa=np.maximum(pad,base);pa=pa*(1-ra*ss(129.75,129.35,y));o=pa+ra*(1-pa);rs=(sh*pa+rs*ra*(1-pa))/np.maximum(o,1e-3);rp=rp*(1-pa)+pa*np.clip(sh-.72,0,1)*.7
    NIB['ring']=(o,rs,rp);dk=.05*np.ones((H,W,3));c=c*(1-o[...,None])+(dk+rs[...,None]*.10)*o[...,None];return c,np.maximum(a,o)
def squeeze_mask(i,r):
    H,W=i.shape;Y,X=np.mgrid[0:H,0:W].astype(np.float32);y=131.9-Y/10;run=ss(.1,.7,noise(r,H,W,7,60));i=i*np.where(y>113.5,run,1)*(y<129.4)
    for x,w,e in((W*.40,4.6,112.),(W*.585,3.4,118.6),(W*.47,2.4,121.4)):   # over the collar and down
        xx=X-x-2.2*np.sin(y*.9+x);ww=w*(.8+.2*np.sin(y*1.7+x));i=np.maximum(i,np.clip((ww-np.abs(xx))/1.6,0,1)*(y<129.4)*(y>e)*.9);i=np.maximum(i,np.clip((w*1.25-np.sqrt(xx**2+((y-e)*10)**2))/1.6,0,1)*.9)
    dab=(y>113)*(y<123);i=np.maximum(i*np.where(y>112,(np.abs(X-W/2)<61+0*y),1),0);return i
def ink(k,t,c,a):
    "RGB = how much of the ink colour is lit, alpha = where it is (plus its shadow); second picture = shine to add on top"
    r=np.random.default_rng(len(k)*7+ord(k[-1]));i=cv2.imread(I10+f'{k}{t}.png',0).astype(np.float32)/255;H,W=i.shape;Y,X=np.mgrid[0:H,0:W].astype(np.float32);i=G(cv2.morphologyEx(i,cv2.MORPH_CLOSE,np.ones((3,3),np.uint8)),.6);sq=k=='eptm05'
    if sq:i=squeeze_mask(i,r)
    if t:   # dye has no body: it soaks in, pools darker at its edge, and the felt still shows through
        cov=ss(.05,.26,i)*a;rim=np.clip(cov-G(cov,3.2),0,1);l=c.mean(2);tex=np.clip(l/np.maximum(G(l,5),.05),.6,1.5);sh=np.clip((.80+.10*noise(r,H,W,2,6)-rim*.75)*tex**.28,.12,1.5);nib=Y<H*.16;al=cov*np.where(nib,.97,.80);sp=np.clip(l-G(l,2.4),0,1)*cov*.5
    else:   # paint that has been wiped, handled and worn thin: a flat stain. No thickness, no shadow; it takes the light of the barrel and lets the pen show through
        m=ss(.13,.30,i);m=ss(.30,.70,G(m,1.6));d=cv2.distanceTransform((m>.5).astype(np.uint8),cv2.DIST_L2,5);wide=ss(9,15,G(cv2.dilate(d,np.ones((25,25),np.uint8)),4))*ss(.28,.40,Y/H)
        cl=noise(r,H,W,13,22)+.6*noise(r,H,W,5,11)+.35*noise(r,H,W,1.2,9)
        cov=G(m,.9)*(1-(.16+.30*wide)*ss(-.2,1.7,cl))*(1-.55*wide*ss(-.9,1.0,.8*noise(r,H,W,1.6,20)+noise(r,H,W,12,12)-np.clip(d/16,0,1)*.6))
        halo=np.clip(G(m,5.5)-m,0,1)*.42*(1-wide*.6);cov=np.clip(cov*(.93-.22*wide)+halo,0,1)*a
        rim=np.clip(m-G(m,3),0,1);l=c.mean(2);tex=np.clip(G(l,.8)/np.maximum(G(l,6),.06),.62,1.45);e=np.where(a>.5,1,0);x0=np.argmax(e,1);x1=W-np.argmax(e[:,::-1],1);u=((X-x0[:,None])/np.maximum(x1-x0,2)[:,None]*2-1).clip(-1,1)
        sh=(.74+.30*np.exp(-((u+.42)/.30)**2)-.34*np.abs(u)**3)*(1-.20*rim)*tex**.45*(1+.035*cl);al=cov;sp=np.clip(G(l,.7)-G(l,9),0,1)*cov*.42
    if k=='eptroller3' and not t:   # smooth, thin colour on the neck; the runs and hand smears are only a faint trace
        sh=(.74+.30*np.exp(-((u+.42)/.30)**2)-.34*np.abs(u)**3)*(1-.10*G(rim,1.5))*tex**.10;sh=G(sh,1.1);y_=Y/H
        # a stained lip under the ball, fading to a thin wash down the neck and one faint run. The hand marks on the barrel (below .42) stay as they are
        a0=al.copy();up=1-ss(.045,.105,y_);streak=ss(-.6,1.2,noise(r,H,W,5,70));al=G(al,1.6);al=al*(up*.80+(1-up)*(.17+.27*streak)*(1-.35*ss(.18,.40,y_)));w_=ss(.40,.45,y_)*np.maximum(ss(.54,.58,X/W),ss(.53,.56,y_))*.88;al=al*(1-ss(.26,.50,y_)*.55);al=(al*(1-w_)+a0*w_)*a;sp=G(sp,1.6)*.35
    if k=='eptroller3' and not t:   # wet paint carried round on the ball: it covers most of it, slides off to one side, and the bright steel shows past the edge
        yb=(Y-1)/10.;x_=(X-W/2)/10.;r_=np.hypot(x_,yb-3.1)/3.2;ball=a*(Y<39);l=c.mean(2);edge_=(x_*.62+(yb-2.6)*.34)+.16*noise(r,H,W,9,6);pt=ss(1.15,.75,edge_)*ball;lb=np.clip(-.50*x_/3.2-.55*(yb-3.1)/3.2+.62*np.sqrt(np.clip(1-r_**2,0,1)),0,1)
        s2=(.36+.86*lb)*(1-.30*np.exp(-((1-r_)/.10)**2));o=pt*.965;sh=(s2*o+sh*al*(1-o))/np.maximum(o+al*(1-o),1e-3);al=o+al*(1-o)
        sp=sp*(1-ball)+ball*(pt*(.80*np.exp(-(((x_+1.05)/.55)**2+((yb-1.75)/.36)**2))+.14*np.exp(-(((x_-.9)/.4)**2+((yb-3.2)/.7)**2)))+.18*np.exp(-((edge_-1.02)/.05)**2))
    if k=='otr8001' and not t:   # the same for the metal tip: colour on the cone, a thin wash over the threads, marks on the label left alone
        sh=(.74+.30*np.exp(-((u+.42)/.30)**2)-.34*np.abs(u)**3)*(1-.10*G(rim,1.5))*tex**.10;sh=G(sh,1.1);y_=Y/H
        a0=al.copy();up=1-ss(.17,.27,y_);streak=ss(-.6,1.2,noise(r,H,W,5,60));al=G(al,1.5);al=al*(up*.80+(1-up)*(.16+.26*streak));al=al*(1-ss(.45,.80,y_)*.6)
        run=(np.abs(X/W-.30)<.075)*1.;w_=ss(.52,.58,y_)*(1-G(run,3))*.88;al=(al*(1-w_)+a0*w_)*a;sp=G(sp,1.6)*.35
    if k in FELT:
        nm,ns,np_=felt(k)
        if k=='eptneedle1':al[:17]=0;sp[:17]=0
        sh=(ns*nm+sh*al*(1-nm))/np.maximum(nm+al*(1-nm),1e-3);al=nm+al*(1-nm);sp=sp*(1-nm)+np_;a=np.maximum(a,nm)
    if sq:   # see-through bottle takes the colour of what is in it; then the ring and the fuzzy pad on top
        z=np.zeros_like(al);yy=131.9-Y/10;reg=np.clip((yy-88.05)*4,0,1)*np.clip((125.7-yy)*4,0,1)+np.clip((59.3-yy)*4,0,1);l=G(c.mean(2),.8);lv=1;x0=np.argmax(a>.5,1);x1=W-np.argmax((a>.5)[:,::-1],1);cen=np.clip(1-np.abs((X-x0[:,None])/np.maximum(x1-x0,2)[:,None]*2-1),0,1)
        uu=(X-x0[:,None])/np.maximum(x1-x0,2)[:,None]*2-1
        # upright and part full: the ink stops in the shoulder. Front waterline, the far side of the surface just behind it, then clear plastic with a dried film
        up=yy>60;q=np.sqrt(np.clip(1-uu*uu,0,1));front=101.2-.55*q;back=101.2+.75*q;below=ss(.10,-.10,yy-front);surf=ss(.12,-.12,yy-back)*(1-below);film=ss(-.3,1.7,noise(r,H,W,5,38)+.5*noise(r,H,W,14,14))*np.exp(-np.clip(yy-back,0,99)/7.5)
        lv=np.where(up,.05+.42*film,0.);edge=0*reg   # only the dried film is painted here; the ink itself is a picture of its own (-fill) that the app cuts at a moving waterline
        tsh=(.13+.98*l**1.35)*(1.10-.46*np.abs(uu)**2.6)+.20*np.exp(-((uu+.52)/.10)**2)*(yy<112);full_=reg*(.40+.42*np.clip(cen*3,0,1))*a;tal=full_*lv
        if not t:Image.fromarray(np.dstack([np.repeat((tsh*170).clip(0,255)[...,None],3,2),full_*255]).round().astype(np.uint8)).save(f'{OUT}/pen2-eptm05-fill.webp',quality=82,method=6,alpha_quality=90)
        hz=np.clip(l-.62,0,1)*reg*.30+edge*.42*(np.abs(uu)<.96);o=al+tal*(1-al);sh=(sh*al+tsh*tal*(1-al))/np.maximum(o,1e-3);al=o;sp=np.maximum(sp,hz*(1-al*.5))
        ra,rs,rp=NIB['ring'];sh=(rs*ra+sh*al*(1-ra))/np.maximum(ra+al*(1-ra),1e-3);al=ra+al*(1-ra);sp=sp*(1-ra)+rp;a=np.maximum(a,ra)
    Image.fromarray(np.dstack([np.repeat((sh*170).clip(0,255)[...,None],3,2),al*255]).round().astype(np.uint8)).save(f'{OUT}/pen2-{k}{t}-ink.webp',quality=82,method=6,alpha_quality=90)
    Image.fromarray((sp*a*255).clip(0,255).round().astype(np.uint8)).save(f'{OUT}/pen2-{k}{t}-shine.webp',quality=78,method=6)
    return sh,al,sp
def dress(c,a,ik,col):
    sh,al,sp=ik;o=c*(1-al[...,None])+(np.array(col)/255*sh[...,None]).clip(0,1)*al[...,None];return np.dstack([(o+sp[...,None]*.85).clip(0,1),a])
if __name__=='__main__':
    ks=sys.argv[2:] or list(P);W=Image.new('RGB',(2560,1500),(58,58,60));x=10;C=dict(zip(P,[(45,10,134),(79,4,120),(170,6,6),(45,10,134),(200,204,210),(246,246,242),(216,24,24),(20,64,200),(240,240,235)]))
    for k in ks:
        c,a,dk=body(k);T=ink(k,'',c,a);D=ink(k,'-t',c,a);o=dress(c,a,D if k in('eptneedle1','eptbullet3','otr4001e','eptchisel8') else T,C[k]);i=Image.fromarray((o*255).astype(np.uint8));W.paste(i,(x,1470-i.height),i);x+=i.width+14;print(k,flush=True)
    W.save('/tmp/out/p2.png')
    if 'eptroller3' in ks or 'otr8001' in ks:
        Q=Image.new('RGB',(1300,1390),(58,58,60));x=8
        for cc in ((240,195,10),(20,64,200),(216,24,24),(240,240,235)):
            kk='otr8001' if 'otr8001' in ks else 'eptroller3';c,a,dk=body(kk);i=Image.fromarray((dress(c,a,ink(kk,'',c,a),cc)*255).astype(np.uint8));Q.paste(i,(x,8),i);x+=322
        Q.save('/tmp/out/rb.png')
    Q=Image.new('RGB',(2400,1300),(70,70,72));x=10
    for k,cs in (('eptneedle1',[(45,10,134)]),('eptbullet3',[(170,6,6)]),('otr4001e',[(79,4,120),(20,18,22)]),('eptchisel8',[(45,10,134),(170,6,6),(20,64,200)]),('bpm85',[(200,204,210),(216,24,24)])):
        if k not in ks:continue
        c,a,dk=body(k)
        for q,cc in enumerate(cs):
            i=Image.fromarray((dress(c,a,ink(k,'' if k=='bpm85' or q==2 else '-t',c,a),cc)*255).astype(np.uint8)).crop((0,0,c.shape[1],330));i=i.resize((i.width*2,660),3);Q.paste(i,(x%2380,10+650*(x//2380)),i);x+=i.width+12
    Q.save('/tmp/out/nibs.png')
    if 'eptm05' in ks:
        Q=Image.new('RGB',(1640,1330),(205,206,207));x=10
        for q,cc in (('',(240,240,235)),('',(20,64,200)),('',(216,24,24)),('-t',(45,10,134)),('-t',(20,18,24)),('',(240,195,10))):
            c,a,dk=body('eptm05');T=ink('eptm05',q,c,a);i=Image.fromarray((dress(c,a,T,cc)*255).astype(np.uint8));Q.paste(i,(x,5),i);x+=270
        Q.save('/tmp/out/sq.png')
