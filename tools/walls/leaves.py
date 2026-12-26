"""Packs the plants rendered by leaves_blend.py for both apps (7.99.753).
   python3 tools/walls/leaves.py render.png   writes docs/pieces/leaves.webp (2048 x 1536) and src/assets/leaves.webp (1024 x 768, the tagging app's, which only grows them over the years).
   A bit of bark for the stems goes in the bottom left corner, where the first tuft of grass leaves room: 0 to 9 across, 736 to 768 down, counted on the small sheet."""
import cv2, numpy as np, os, sys
i=cv2.imread(sys.argv[1],-1).astype(np.float32)/65535; H,W=i.shape[:2]; k=W//1024; r=np.random.default_rng(4)
n=cv2.resize(r.random((26,5)).astype(np.float32),(9*k,32*k),interpolation=cv2.INTER_CUBIC); x=(np.arange(9*k)+.5)/(9*k)*2-1; s=(.45+.75*np.sqrt(np.clip(1-x*x,0,1)))[None]*(.75+.5*n)
i[H-32*k:,:9*k,:3]=np.clip(s[...,None]*np.array([46,66,74])/255,0,1); i[H-32*k:,:9*k,3]=1; i[H-32*k:,9*k:12*k]=0
g=(i[...,:3]@np.array([.114,.587,.299],np.float32))[...,None]; i[...,:3]=np.clip((i[...,:3]*.80+g*.20)*.94,0,1)   # real leaves are duller than you think
def save(w,h,p,q):
    a=i[...,3:]; z=cv2.resize(np.dstack([i[...,:3]*a,i[...,3]]),(w,h),interpolation=cv2.INTER_AREA); b=np.maximum(z[...,3:],1e-4); o=np.clip(np.dstack([z[...,:3]/b,z[...,3]])*255+.5,0,255).astype(np.uint8); cv2.imwrite(p,o,[cv2.IMWRITE_WEBP_QUALITY,q]); print(p,os.path.getsize(p))
R=os.path.dirname(os.path.abspath(__file__))+'/../../'; save(W,H,R+'docs/pieces/leaves.webp',84); save(1024,768,R+'src/assets/leaves.webp',84)
