"""The wear on a painted steel shutter, from a measured scan (Poly Haven, CC0). See scan.py and scan_metal.py.
python3 -I tools/walls/scan_shutter.py <folder>/painted_metal_shutter docs/pieces/scan-shutter.webp
The scan's own slats are taken out: ours are in the owner's picture and a different size. What is left is pitting, scuffs and small dents. Same layout as scan.py, one metre, no seam."""
import sys
import cv2, numpy as np, OpenEXR    # pip install OpenEXR
src,out=sys.argv[1:];cp=np.clip;N=2048;E=256
c=OpenEXR.File(src+'_nor_gl_4k.exr').channels();n=c['RGB'].pixels if 'RGB' in c else np.dstack([c[k].pixels for k in 'RGB']);n=n.astype(np.float32)*2-1
s=n[...,1]*.9-n[...,0]*.45
s=cv2.GaussianBlur(s,(0,0),.9);s=s-cv2.GaussianBlur(s,(0,0),sigmaX=16,sigmaY=.6)      # anything long and level is a slat
s=s[1200:1200+N+E,-(N+E)-60:-60]
r=np.sqrt(cv2.GaussianBlur((s*s).mean(1,keepdims=True),(1,31),sigmaX=0,sigmaY=5).reshape(-1,1));s=s/(r*.85+r.mean()*.15)      # as worn on the joints as between them, or our slats would get a second set of stripes
t=np.linspace(0,1,E,dtype=np.float32);t=t*t*(3-2*t);k=1/np.sqrt(t*t+(1-t)**2)
s[:,:E]=(s[:,:E]*t+s[:,N:]*(1-t))*k;s=s[:,:N];s[:E]=(s[:E]*t[:,None]+s[N:]*(1-t)[:,None])*k[:,None];s=s[:N]
s/=s.std();b=np.abs(s);s=np.sign(s)*np.tanh(cp(b-1.0,0,None)/2.4)*2.4+s*.22;s=np.where(s<0,s*.85,s*.75);lit=cp(.5+s/2.4*.42,0,1)
low=cp(-s-.8,0,2)/2;catch=cp(.59-low*.45+low.mean()*.45,0,1)
R=lambda a:cv2.resize(a.astype(np.float32),(1536,1536),interpolation=cv2.INTER_AREA);catch,lit=R(catch),R(lit-lit.mean()+.5)
print('catch',catch.mean(),'light',lit.mean(),lit.std())
cv2.imwrite(out,np.vstack([(catch*255+.5).clip(0,255).astype(np.uint8),(lit*255+.5).clip(0,255).astype(np.uint8)]),[cv2.IMWRITE_WEBP_QUALITY,50])
