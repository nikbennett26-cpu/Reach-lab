# Blender passes -> the picture the app tints: R how the light falls on what is inside, G reflections on the glass, B how dark the thick glass goes with light behind it; the cap is finished colour
import cv2,numpy as np,sys
from PIL import Image
sys.path.insert(0,'/home/claude/blender')
Q8=lambda v:(np.dstack([(v[...,:3].clip(0,1)*127).round()*2,(v[...,3].clip(0,1)*255).round()])).clip(0,255).astype(np.uint8)
OUT='/home/claude/reach-lab/src/assets/';S=7.5;H=645;G=lambda a,s:cv2.GaussianBlur(a.astype(np.float32),(0,0),s)
rd=lambda f:cv2.imread(f,cv2.IMREAD_UNCHANGED).astype(np.float32)[...,[2,1,0,3]]/65535
lin=lambda v:np.where(v<=.04045,v/12.92,((v+.055)/1.055)**2.4);srgb=lambda v:np.where(v<=.0031308,v*12.92,1.055*np.clip(v,1e-6,None)**(1/2.4)-.055)
hp=np.pi/2;arc=lambda cx,cy,rx,ry,a0,a1,n=18:[(cy+ry*np.sin(t),cx+rx*np.cos(t)) for t in np.linspace(a0,a1,n)]
src=open('/home/claude/blender/hi/bot.py').read();i=src.index('SH={');ns={'arc':arc,'hp':hp};exec(src[i:src.index('def cap')],ns);SH=ns['SH']
for k,(W,P,_,_) in SH.items():
    if len(sys.argv)>1 and k not in sys.argv[1:]:continue
    q=np.array(P);yy=(H-4.5-np.arange(H)-.5)/S;r=np.interp(yy,q[:,0],q[:,1],left=0,right=0);X=(np.arange(W)+.5-W/2)/S;m=np.clip((r[:,None]-np.abs(X[None]))*S+.5,0,1)*(r[:,None]>.2)
    p,kk,t,c=(rd(f'out/{k}-{z}.png') for z in ('PKPC' if k=='violet' else 'PKTC'));lp,lk=lin(p[...,:3]).mean(2),lin(kk[...,:3]).mean(2);d=srgb(np.clip(lp-lk,0,None));g=srgb(lk)
    top=int((H-4.5)-70.5*S);d[:top+12]=d[top+12];R=np.clip(d/np.percentile(d[m>.9],97)*.98,0,1);g=np.clip((g-.03)*1.06,0,1);g[:top]=g[top+3]
    B=np.clip(1-srgb(np.clip(lin(t[...,:3]).mean(2),0,1))/.93,0,1);B=np.clip(np.abs(X[None])/np.maximum(r[:,None],.1),0,1)**5*np.ones_like(B)*.9 if k=='violet' else B;B[:3]=0;R[:int((H-4.5)-66*S)]=np.maximum(R[:int((H-4.5)-66*S)],.82);g[:int((H-4.5)-66*S)]*=.75;R[-39:]=np.maximum(R[-39:],.52);B=np.clip(B*.92,0,1);ca=np.clip(c[...,3],0,1);cc=c[...,:3]/np.maximum(ca,1e-3)[...,None] if False else c[...,:3]
    rgb=np.dstack([R,g,B]);rgb=rgb*(1-ca[...,None])+cc*ca[...,None];a=np.maximum(m,ca);q_=np.where(ca.max(1)>.5)[0].max()+1;w_=(ca>.9).astype(np.float32);sp_=np.dstack([G(cc[...,i]*w_,1.8)/np.maximum(G(w_,1.8),1e-3) for i in range(3)]);rgb[:q_]=np.where(ca[:q_,:,None]>.9,cc[:q_],sp_[:q_]);a[:q_]=ca[:q_];Image.fromarray(Q8(np.dstack([rgb,a]))).save(f'{OUT}bot2-{k}.webp',lossless=True,method=6,quality=100);cy=np.where(ca.max(1)>.5)[0].max();print(k,W,'cap',round((cy+1)/H,3),'R',np.percentile(R[m>.9],[5,50,95]).round(2))
