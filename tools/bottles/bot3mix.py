# passes -> picture the app tints. Plastic: R light on the inside, G shine, B towards the edge. Tin: R light on paper (for the label), G the metal itself. The cap is finished colour, as in botmix.py
import cv2,numpy as np
from PIL import Image
Q8=lambda v:(np.dstack([(v[...,:3].clip(0,1)*127).round()*2,(v[...,3].clip(0,1)*255).round()])).clip(0,255).astype(np.uint8)
OUT='/home/claude/reach-lab/src/assets/';rd=lambda f:cv2.imread(f,-1).astype(np.float32)[...,[2,1,0,3]]/65535
lin=lambda v:np.where(v<=.04045,v/12.92,((v+.055)/1.055)**2.4);srgb=lambda v:np.where(v<=.0031308,v*12.92,1.055*np.clip(v,1e-6,None)**(1/2.4)-.055);G=lambda a,s:cv2.GaussianBlur(a.astype(np.float32),(0,0),s)
MET=('tin','alu','fcan')
for k in ('squeeze','tin','square','jug','alu','fcan','big','slim','flip','wide'):
    p,q,c=(rd(f'out/{k}-{z}.png') for z in 'PKC');m=np.clip(p[...,3],0,1);un=lambda v:v[...,:3]/np.maximum(v[...,3:],.02);lp,lk=lin(un(p)).mean(2),lin(un(q)).mean(2);H,W=m.shape
    d=srgb(np.clip(lp-(0 if k in MET else lk),0,None));R=np.clip(d/np.percentile(d[m>.95],97)*.98,0,1);g=srgb(lk);g=np.clip(g*1.02,0,1) if k in MET else np.clip((g-.12)*1.12,0,1)
    dist=cv2.distanceTransform((np.pad(m,1)>.5).astype(np.uint8),cv2.DIST_L2,5)[1:-1,1:-1];B=np.zeros_like(R) if k in MET else np.clip(1-dist/(36 if k!='slim' else 21),0,1)**2*.85
    ca=np.clip(c[...,3],0,1);cc=np.clip(un(c)*(1.30 if k in ('jug','big','flip','wide') else 1),0,1);rows=np.where(ca.max(1)>.5)[0];cut=rows.max()+1
    rgb=np.dstack([R,g,B]);a=np.maximum(m,ca)
    # rgb under half-covered edge pixels: spread the solid colour outward so nothing dark fringes
    def spread(v,al):
        w=(al>.92).astype(np.float32);b=np.maximum(G(w,2.4),1e-4);return np.where((al>.92)[...,None],v,np.dstack([G(v[...,i]*w,2.4)/b for i in range(3)]))
    rgb=spread(rgb,m);cs=spread(cc,ca);rgb=rgb*(1-ca[...,None])+cs*ca[...,None];only=(m<.02);rgb[only]=cs[only]
    e=int(np.where(ca.max(0)>.5)[0].max())+4;e=e if k in ('jug','fcan') else W;rgb[:cut,:e]=cs[:cut,:e];a[:cut,:e]=ca[:cut,:e]   # beside the cap nothing of the raw passes may show
    # which pixels are cap goes in a separate row-free way: the jug's handle stands beside its cap, so the cap's right edge is reported too
    cols=np.where(ca.max(0)>.5)[0];Image.fromarray(Q8(np.dstack([rgb,a]))).save(f'{OUT}bot3-{k}.webp',lossless=True,method=6,quality=100)
    import os;print(k,W,'cap',round(cut/H,4),'right',round((cols.max()+1.5)/W,4),'kb',os.path.getsize(f'{OUT}bot3-{k}.webp')//1024,'R',np.percentile(R[m>.95],[5,50,95]).round(2),'g',np.percentile(g[m>.95],[5,50,95]).round(2))
