"""Painted steel for under the paint, from a measured scan (Poly Haven, CC0). See scan.py for the concrete.
python3 -I tools/walls/scan_metal.py <folder>/green_metal_rust docs/pieces/scan-metal.webp
The scan is one metre and repeats without a seam. Its height picture is full of noise, so the bumps come from the picture of which way the surface leans (<name>_nor_gl_4k.exr).
Rust is rougher, so less of it is flattened: <folder>/rusty_metal_02 docs/pieces/scan-rust.webp .95
Same layout as scan.py: how much paint each spot catches on top, light and shade below."""
import sys
import cv2, numpy as np, OpenEXR    # pip install OpenEXR
src,out=sys.argv[1:3];FLAT=float(sys.argv[3]) if len(sys.argv)>3 else 1.15;cp=np.clip
c=OpenEXR.File(src+'_nor_gl_4k.exr').channels();n=c['RGB'].pixels if 'RGB' in c else np.dstack([c[k].pixels for k in 'RGB']);n=n.astype(np.float32)*2-1
G=lambda a,s:cv2.GaussianBlur(cv2.copyMakeBorder(a,200,200,200,200,cv2.BORDER_WRAP),(0,0),s)[200:-200,200:-200]
s=n[...,1]*.9-n[...,0]*.45                    # lit from above and a little to the left
s=G(s,1.1);s-=G(s,45)
m=np.sqrt((s*s).mean());s/=m              # true heights, not evened out: that blew up faint noise into pits all over
b=np.abs(s);big=cp(G((b>4).astype(np.float32),7)*9,0,1);s*=1-.72*big      # the long gashes nearly go: they were spotted each time the metre came round
b=np.abs(s);s=np.sign(s)*np.tanh(cp(b-FLAT,0,None)/2.4)*2.4+s*.20      # steel is smooth: only blisters, flakes and scratches stand out
s=np.where(s<0,s*.80,s*.72);lit=cp(.5+s/2.4*.42,0,1)      # the lit sides are held back too: on yellow they glinted like gold
low=cp(-s-.8,0,2)/2;catch=np.clip(.59-low*.45+low.mean()*.45,0,1)
R=lambda a:cv2.resize(a.astype(np.float32),(1536,1536),interpolation=cv2.INTER_AREA);catch,lit=R(catch),R(lit-lit.mean()+.5)
print('catch',catch.mean(),'light',lit.mean(),lit.std())
cv2.imwrite(out,np.vstack([(catch*255+.5).clip(0,255).astype(np.uint8),(lit*255+.5).clip(0,255).astype(np.uint8)]),[cv2.IMWRITE_WEBP_QUALITY,50])
