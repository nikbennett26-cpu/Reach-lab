# Blender pens -> years of use -> ink layers the app tints. Light on the ink comes from the Blender passes.
import sys;ks=sys.argv[1:];OUT='/tmp/pen4';sys.argv=['x',OUT];sys.path.insert(0,'/home/claude/pen-ideas/v2')
import enhance as E,cv2,numpy as np,os,shutil
from PIL import Image
from enhance import G,ss,noise,AA
os.makedirs(OUT,exist_ok=True);D0='/home/claude/blender/a/';os.makedirs(D0,exist_ok=True);B='/home/claude/blender/out/n-';OLD='/home/claude/pen-ideas/v2/'
rd=lambda f:cv2.imread(f,cv2.IMREAD_UNCHANGED).astype(np.float32)[...,[2,1,0,3]]/65535
ALL='stick13 white56 eptneedle1 eptbullet3 otr4001e eptchisel8 bpm85 tippex otr8001 eptm05'.split();ks=ks or ALL
def prep(k):
    x=rd(f'{B}{k}-A.png');a=x[...,3];Image.fromarray((a*255).round().astype(np.uint8)).save(D0+k+'-a.png');Image.fromarray((x*255).clip(0,255).round().astype(np.uint8)).save(D0+f'rack-photo-pen-{k}.webp',lossless=True)
    if k=='stick13':   # crumbs and smears of solid paint rubbed over the collar
        h,w=a.shape;r=np.random.default_rng(12);Y=np.arange(h)[:,None];n=noise(r,h,w,9,13)+.7*noise(r,h,w,2.5,4)+.5*noise(r,h,w,1.,1.);o=np.clip((n-.3-(Y-128)/34.)*1.6,0,1)*(Y>127)*(Y<262);n2=noise(r,h,w,5,2)+.8*noise(r,h,w,1.4,1.);o=np.maximum(o,np.clip((n2-2.35-(Y-260)/700.)*1.5,0,1)*(Y>262)*(Y<800)*.8);o=(o*235).astype(np.uint8)
        for t in('','-t'):cv2.imwrite(D0+k+t+'.png',o)
        return
    if k=='white56':   # its paint: the broad marker's neck, shrunk to this collar; less of it down the barrel
        i=cv2.imread(OLD+'bpm85.png',0);h,w=a.shape;i=cv2.resize(i,None,fx=.78,fy=.64,interpolation=cv2.INTER_AREA);o=np.zeros((h,w),np.uint8);x0=(w-i.shape[1])//2;o[:,x0:x0+i.shape[1]]=i[:h];o[330:]=(o[330:]*.0).astype(np.uint8);o[60:70]=0
        for t in('','-t'):cv2.imwrite(D0+k+t+'.png',o)
        return
    for t in('','-t'):
        i=cv2.imread(OLD+k+t+'.png',0)
        if k=='eptm05':i=np.vstack([i[:640],i[885:]])
        cv2.imwrite(D0+k+t+'.png',cv2.resize(i,(a.shape[1],a.shape[0]),interpolation=cv2.INTER_AREA))
def mop(c,a):   # the little mop: looped bristles over the modelled dome
    H,W=a.shape;r=np.random.default_rng(55);pad=np.zeros((H,W),np.float32);sh=np.zeros((H,W),np.float32)
    for i in range(2600):
        t=r.uniform(-1,1);px=W/2+t*33.5;top=23-20.5*np.sqrt(max(0,1-(t*.97)**2));py=r.uniform(top,24) if i>500 else top+r.normal(0,1.2);an=r.uniform(0,2*np.pi);R_=r.uniform(1.3,3.0);q=np.zeros((40,W),np.uint8);cv2.ellipse(q,(int(px*16),int(py*16)),(int(R_*16),int(R_*r.uniform(.5,1)*16)),np.degrees(an),0,r.uniform(130,290),255,1,AA,4);q=q.astype(np.float32)/255;v=r.uniform(.12,.62)*(1.15-.45*(t+1)/2)+.42*(r.random()<.10);pad[:40]=np.maximum(pad[:40],q);sh[:40]=sh[:40]*(1-q)+v*q
    Y=np.arange(H)[:,None];base=a*(Y<25);sh=np.where(pad>base*.999,sh,sh*pad+.13*(1-pad));pa=np.maximum(pad,base)*ss(25.5,23.0,Y);E.NIB['ring']=(pa,sh,pa*np.clip(sh-.72,0,1)*.7);c=c*(1-pa[...,None])+(.05+sh[...,None]*.10)*pa[...,None];return c,np.maximum(a,pa)
E.squeezer_top=mop
src=open(OLD+'enhance.py').read()
def fillpic(k,reg,dn,gl,out):   # the ink inside: lit like the body, thinner and lighter at the walls
    H,W=dn.shape;l=(dn*.98).clip(0,1.25);Image.fromarray(np.dstack([np.repeat((l*170+gl*70).clip(0,255)[...,None],3,2),reg.clip(0,1)*255]).round().astype(np.uint8)).save(f'{out}/pen2-{k}-fill.webp',quality=84,method=6,alpha_quality=90)
def one(k):
    prep(k);E.A=D0;E.I10=D0;E.NIB.pop(k,None);P0=E.P[k];E.P[k]=(int(P0[0]*.8),P0[1],P0[2]*.75,P0[3],P0[4])
    c,a,dk=E.body(k,D0+f'rack-photo-pen-{k}.webp');E.P[k]=P0;H,W=a.shape;Dm=rd(f'{B}{k}-D.png');Dv=Dm[...,:3].mean(2);w=(Dm[...,3]>.95).astype(np.float32);Dv=np.where(w>0,Dv,G(Dv*w,3)/np.maximum(G(w,3),1e-3));dn=(Dv/np.percentile(Dv[w>0],72)).clip(.15,1.3);gl=np.clip(rd(f'{B}{k}-G.png')[...,:3].mean(2)-.05,0,1);r=np.random.default_rng(3);Y=np.arange(H)[:,None]/10.
    X_=(np.arange(W)[None]+.5)/10.-W/20.
    if k=='eptbullet3':   # clear barrel: the wall shows through, its thick edges read darker, scratches and shine stay
        x=rd(f'{B}{k}-A.png');ga=x[...,3];u=np.abs(X_)/6.88;tube_=ss(30.0,30.3,Y)*ss(128.8,128.5,Y);inner=ga>.9;edge=np.clip(u,0,1)**9;col=x[...,:3];vis=np.clip(.10+ga*.95+.62*edge+gl*.5,0,1)*(u<1.002);cc=col*np.clip(ga/np.maximum(vis,1e-3),0,1)[...,None]+np.array([.30,.31,.32])*(.62*edge/np.maximum(vis,1e-3))[...,None].clip(0,1)*.8+gl[...,None]*.7+.10
        cc=cc.clip(0,1);t_=tube_[...,None];c=c*(1-t_)+cc*t_;a=a*(1-tube_)+np.minimum(a,vis)*tube_;Image.fromarray((np.dstack([c.clip(0,1),a.clip(0,1)])*255).round().astype(np.uint8)).save(f'{OUT}/pen2-{k}.webp',quality=86,method=6,alpha_quality=95)
        fillpic(k,ss(30.2,30.7,Y)*ss(128.6,128.1,Y)*np.clip((5.98-np.abs(X_))*8+.5,0,1)*.97,dn,gl,OUT)
    if k=='otr4001e':   # clear frosted plastic: a little of the wall comes through, less at the thick edges; the ink shows above and below the sticker
        hw=np.array([max(1,(q>.5).sum()/20.) for q in a])[:,None];u=np.clip(np.abs(X_)/hw,0,1);pl=np.clip(ss(8.4,8.6,Y)*ss(37.25,37.1,Y)+ss(92.65,92.8,Y),0,1)
        c=c*(1-pl[...,None])+(c*np.array([.95,.975,1.0])*(1-.20*(u**6))[...,None])*pl[...,None];vis=.70+.30*u**5+gl*.4;a0=a.copy();a=a*(1-pl)+np.minimum(a,vis)*pl
        Image.fromarray((np.dstack([c.clip(0,1),a.clip(0,1)])*255).round().astype(np.uint8)).save(f'{OUT}/pen2-{k}.webp',quality=86,method=6,alpha_quality=95)
        reg=np.clip(ss(15.6,17.5,Y)*ss(37.25,37.1,Y)+ss(92.65,92.8,Y)*ss(103.2,102.0,Y),0,1)*a0*np.clip(.55+.42*np.minimum(1,(hw-np.abs(X_))/1.2),0,1);fillpic(k,reg,dn*(.93+.10*np.clip((c.mean(2)-G(c.mean(2),6))*6,-1,1)),gl,OUT)
    if k=='otr8001':
        x=rd(f'{B}{k}-D.png')[...,3];fillpic(k,np.clip(ss(31.9,33.0,Y)*ss(39.3,39.1,Y)+ss(70.7,70.9,Y)*ss(75.2,74.4,Y),0,1)*x*np.clip(.55+.42*np.minimum(1,(15.3-np.abs(X_))/1.2),0,1)*np.where(c.mean(2)>.30,1,.25),dn,gl,OUT)
    if k in E.FELT:al,s_,sp=E.felt(k);E.NIB[k]=(al,s_*(.35+.65*dn)*1.06 if k!='white56' else (.30+.62*(s_*(.35+.65*dn))).clip(0,1.02),sp)
    res={}
    if k=='white56':   # from the owner's close-up: a cream-yellow felt, white paint caked on the tip only
        n0,s0,_=E.NIB[k];k_=(n0*(s0.clip(.2,1.1)))[...,None];sm_=G(s0,1.6);cr=np.array([.95,.90,.73])*(.42+.62*sm_.clip(0,1.05))[...,None]*(1+.035*noise(r,H,W,1.1,1.1)[...,None]);n1=n0[...,None];c=c*(1-n1)+cr.clip(0,1)*n1
        Image.fromarray((np.dstack([c.clip(0,1),a.clip(0,1)])*255).round().astype(np.uint8)).save(f'{OUT}/pen2-{k}.webp',quality=88,method=6,alpha_quality=95)
    for t in('','-t'):
        sh,al,sp=E.ink(k,t,c,a);nib=E.NIB[k][0] if k in E.FELT else (E.NIB['ring'][0] if k=='eptm05' else np.zeros_like(a));pt=1-nib
        if k!='eptm05':
            sh=np.where(nib>.4,sh,dn*(.92 if not t else .80)*(1+.03*noise(r,H,W,3,9)));thin=dict(bpm85=.62,tippex=.72,otr8001=.85).get(k,.9);al=al*(nib+pt*thin);al=al*np.where((k=='eptneedle1')&(Y>1.7)&(Y<6.4)&(nib<.4),.45,1)
            al=al*(1-(Y>60.5)*(Y<67))*(1-(Y>27)*(Y<32)*(np.arange(W)[None]/10.<8.6)) if k=='otr4001e' else al;sp=sp*nib+pt*gl*al*(.40 if not t else .22)
            if k=='eptbullet3':u=(Y>30)*(Y<128.7);al=al*(1-u*.8);sp=np.maximum(sp,gl*u*.8)
        if k=='tippex' and not t:   # correction fluid: a dried crust round the needle, thin film below
            pass
        if k=='white56':   # keep the paint on the dome, ragged where it stops
            lim=3.3+.35*noise(r,H,W,9,4)+.25*noise(r,H,W,2,2);al=np.where(Y<6.45,al*np.clip((lim-Y)/.35+.5,0.03,1),al)
        if k=='stick13':   # the paint itself: smooth and waxy, a little scuffed, rubbed flat at the point
            tip=a*(Y<12.75);wx=dn*(1+.030*noise(r,H,W,1.2,1.2)+.035*noise(r,H,W,5,8));fl=np.exp(-((Y-.9)/.8)**2)*.18;sh=np.where(tip>.3,wx*1.02+fl,sh);al=np.maximum(al*(1-tip),tip);sp=sp*(1-tip)+tip*gl*.55
        for nm,arr,q in(('ink',np.dstack([np.repeat((sh*170).clip(0,255)[...,None],3,2),al.clip(0,1)*255]),82),):Image.fromarray(arr.round().astype(np.uint8)).save(f'{OUT}/pen2-{k}{t}-{nm}.webp',quality=84,method=6,alpha_quality=92)
        Image.fromarray((sp*a*255).clip(0,255).round().astype(np.uint8)).save(f'{OUT}/pen2-{k}{t}-shine.webp',quality=80,method=6);res[t]=(sh,al.clip(0,1),sp)
    return c,a,res
def lids():   # the same stick with its lid on, for the row of colours: a body, and a grey picture of the lid that the app tints
    x=rd(f'{B}stickcap-A.png');d=rd(f'{B}stickcap-D.png');g=rd(f'{B}stickcap-G.png');H,W=x.shape[:2];Y=np.arange(H)[:,None]/10.;r=np.random.default_rng(4);a=x[...,3];c=x[...,:3]*(1+.02*noise(r,H,W,.7,.7)[...,None]);dv=d[...,:3].mean(2);w=(d[...,3]>.95).astype(np.float32);dv=np.where(w>0,dv,G(dv*w,3)/np.maximum(G(w,3),1e-3));dn=(dv/np.percentile(dv[w>0],72)).clip(.15,1.3);gl=np.clip(g[...,:3].mean(2)-.05,0,1);cap=a*(Y<30.65)
    q=lambda m:cv2.resize(m.astype(np.float32),(W//2,H//2),interpolation=cv2.INTER_AREA)
    c=c*(1-.05*np.clip(noise(r,H,W,9,30),0,1)[...,None])
    Image.fromarray((np.dstack([q(c),q(a)]).clip(0,1)*255).round().astype(np.uint8)).save(f'{OUT}/stick-lid.webp',quality=86,method=6,alpha_quality=95);Image.fromarray(np.dstack([q(dn*170).clip(0,255),q(gl*255*.5).clip(0,255),np.zeros((H//2,W//2)),q(cap)*255]).round().astype(np.uint8)).save(f'{OUT}/stick-lid-ink.webp',quality=86,method=6,alpha_quality=95)
if __name__=='__main__' and 'lids' in ks:lids();ks=[]
if __name__=='__main__' and ks:
    Q=Image.new('RGB',(4400,1450),(70,70,72));x=6;C=dict(stick13=(222,28,30),white56=(244,243,238),eptneedle1=(45,10,134),eptbullet3=(170,6,6),otr4001e=(20,64,200),eptchisel8=(200,24,24),bpm85=(196,200,206),tippex=(246,246,242),otr8001=(216,24,24),eptm05=(216,24,24))
    for k in ks:
        c,a,R=one(k)
        for cc,t in((C[k],'-t' if k in('eptneedle1','eptbullet3','otr4001e','eptchisel8') else ''),):i=Image.fromarray((E.dress(c,a,R[t],cc)*255).astype(np.uint8));Q.paste(i,(x,1440-i.height),i);x+=i.width+14
        print(k,flush=True)
    Q.crop((0,0,x,1450)).save('/tmp/pens.jpg',quality=90)
