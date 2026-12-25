# The second light of the painting app's tunnel, switched off: python3 tools/walls/tunnel_lamp.py docs/pieces/tunnel.webp docs/pieces/tunnel-off.webp
# Only a strip of the picture round that light: the tube, its glow on the ceiling and its shine on the tiles and the floor.
# The page fades to it for a moment when the light flickers. The dimmer light round it is worked out in the page (pool).
import sys,cv2,numpy as np
im=cv2.imread(sys.argv[1]).astype(np.float32);X0,X1=345,745;o=im.copy()
soft=lambda m,s:cv2.GaussianBlur(m,(0,0),s)
yy,xx=np.mgrid[0:im.shape[0],0:im.shape[1]].astype(np.float32)
ramp=lambda v,a,b:np.clip((v-a)/(b-a),0,1)
side=ramp(xx,X0,X0+45)*(1-ramp(xx,X1-45,X1))            # the strip meets the picture at its sides
# ceiling: brought down to how it looks half way between two lights
T,B,L,R=203,237,429,661
c=im.copy();c[T:B,L:R]=np.nan
ok=np.isfinite(c[...,0]).astype(np.float32);ok[B-4:]=0;c=np.nan_to_num(c)*ok[...,None]
blur=soft(c,9)/np.maximum(soft(ok,9),1e-3)[...,None]
far=np.median(blur[:,715:740],1)[:,None]*.86
k=np.minimum(1,far/np.maximum(blur,1));k=1+(k-1)*side[...,None]
o[:B]=(im*k)[:B]
# floor: the same, a little finer because the shine is streaky
F=852;fl=im[F:];b=soft(fl,7);ref=soft(np.repeat((np.median(b[:,370:420],1)+np.median(b[:,690:740],1))[:,None]/2,im.shape[1],1),6)
k=np.minimum(1,ref/np.maximum(b,1));k=1+(k-1)*side[F:,:,None]
f=fl*k;hi=soft(np.maximum(0,f-ref*1.35).max(2),1)[...,None]*side[F:,:,None]*(1-ramp(yy[F:],1000,1040))[...,None];gl=ramp(b.mean(2),ref.mean(),ref.mean()*1.5)[...,None]
o[F:]=np.maximum(f-hi*.6*gl,f*.45)
# shine on the tiles: the same joints a few rows further down
y0,y1,x0,x1=240,312,440,655;best=None
g=im.mean(2)
for d in range(55,112):
    a=g[y0:y1,350:435];b2=g[y0+d:y1+d,350:435];e=np.corrcoef(a.ravel(),b2.ravel())[0,1]
    if best is None or e>best[0]:best=(e,d)
d=best[1];print('joints match',best)
m=np.zeros(g.shape,np.float32);m[y0+6:y1-6,x0+8:x1-8]=1;m=soft(m,4)[...,None]
o[y0-20:y1+20]=(o*(1-m)+np.roll(im,-d,0)*m)[y0-20:y1+20]
# the tube: grey plastic with the last of the heat at each end
t=im[T:B,L:R]/255;lum=t.mean(2,keepdims=True)
off=np.where(lum>.55,(.17+.17*lum)*np.array([.90,1,.98]),t*.55)*255
off=cv2.GaussianBlur(off.astype(np.float32),(0,0),.6)
Y,X=np.mgrid[0:B-T,0:R-L].astype(np.float32)
for cx in (16,R-L-17):
    q=np.exp(-((X-cx)/9)**2-((Y-16)/7)**2)*(lum[...,0]>.55)
    off+=q[...,None]*np.array([22,62,120])
o[T:B,L:R]=off
cv2.imwrite(sys.argv[2],np.clip(o[:,X0:X1],0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,90])
