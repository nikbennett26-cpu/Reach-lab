"""The tunnel over the water for the painting app, from the owner's picture (189765.png).
python3 tools/walls/watertunnel.py <picture> docs/pieces
Writes water.webp, water-map.webp (paintable, light and shade, reach, height), water-glow.webp (green: the daylight along the tunnel; blue: moss) and the button picture on the end of walls-25.webp."""
import sys
import cv2, numpy as np
src,out=sys.argv[1:]
im=cv2.imread(src);H,W=im.shape[:2];f=im.astype(np.float32);b,g,r=f[...,0],f[...,1],f[...,2];l=f.mean(2)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);G=lambda a,s:cv2.GaussianBlur(a.astype(np.float32),(0,0),s);cp=np.clip;K=lambda n:np.ones((n,n),np.uint8)
u8=lambda a:cp(a*255+.5,0,255).astype(np.uint8);g3=lambda a:cv2.merge([u8(a)]*3);S=8
def poly(P):b=np.zeros((H*2,W*2),np.uint8);cv2.fillPoly(b,[np.int32(np.float32(P)*2*S)],255,cv2.LINE_AA,3);return cv2.resize(b,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255
# --- the wall between its two ledges, from where the ivy ends
m=poly([[52,114],[W+9,114],[W+9,640],[72,643],[63,600],[60,520],[61,440],[52,400],[50,250]])
ivy=((np.maximum(r,g)-b>95)&(xx<80)).astype(np.uint8);m*=1-cp(G(cv2.dilate(ivy,K(3)),.8)*1.2,0,1)
# --- the daylight: strong at the opening on the left, dying away to the right. It has a picture of its own, so it stays on the paint however thick that is
bw=((yy>125)&(yy<520)&(np.abs(xx-685)>14)&(np.abs(xx-1337)>14)&(xx>75)).astype(np.float32)
prof=np.array([np.median(l[150:480,max(75,min(x,W-32)-30):max(x,110)+31]) for x in range(W)],np.float32);prof=np.convolve(np.pad(prof,90,'edge'),np.hanning(181)/np.hanning(181).sum(),'valid')
lit=(prof/prof[int(W*.16)])[None,:]*np.ones((H,1),np.float32)                 # 1 is a little way in
lit=np.where(lit<1,lit**.92,1+(lit-1)*.8)                                       # paint has to stay a colour at the far end
lit*=1-.20*np.exp(-cp(yy-114,0,999)/60)-.10*np.exp(-cp(640-yy,0,999)/40)        # under the ledge, and down by the water
lit=cp(lit,.30,1.18)
# --- moss: it drinks paint, stands off the wall in tufts and keeps showing green through a coat
gr=cp((g-np.maximum(r*.985,b)+1.5)/np.maximum(l,30)*11,0,1)*cp(((g-b)/np.maximum(l,30)-.10)*4.5,0,1);moss=cp(G(gr,1.8)*1.7-.08,0,1)*cp((yy-370)/40,0,1)
# --- the concrete: pores, holes and grain, measured against what is right round them so the dark end is as rough as the bright one
loc=G(l,5);sd=np.sqrt(G((l-loc)**2,30))+1.5;hp=cp((l-loc)/sd,-3.5,3)
rng=np.random.default_rng(11);grit=G(rng.standard_normal((H,W)),.8);grit/=grit.std();lump=G(rng.standard_normal((H,W)),2.6);lump/=lump.std()
seal=np.zeros((H,W),np.float32)
for x in(685,1337):seal=np.maximum(seal,cp((8.2-np.abs(xx-x))/2,0,1))        # the black strips between the slabs lie in a groove
rough=G(hp,.5)*.70+grit*.38+lump*.28;tuft=G(hp,.6)*.9+lump*.5
hole=cp(-rough*.38-.24,0,1);hole=np.maximum(hole*(1-moss),moss*cp(.44-tuft*.16,.10,.80));hole=np.maximum(hole,seal*.35);tip=cp(rough*.28-.10,0,.5)*(1-seal)
fine=cp(1+rough*.10+moss*tuft*.13,.55,1.35)*(1-.50*seal);edge=1-.30*np.exp(-cp(yy-114,0,999)/5)
shade=fine*edge;reach=1-hole*.95;high=.5-G(hole,.6)*.46+tip*.60
near=cp(G(cv2.dilate((m>.02).astype(np.float32),K(9)),1.5),0,1);shade=1+(shade-1)*near;reach=1+(reach-1)*near;high=.5+(high-.5)*near
cv2.imwrite(out+'/water.webp',im,[cv2.IMWRITE_WEBP_QUALITY,86])
cv2.imwrite(out+'/water-map.webp',np.vstack([g3(m),g3(shade*.5),g3(cp(reach,.05,1)),g3(cp(high,0,1))]),[cv2.IMWRITE_WEBP_QUALITY,78])
w2,h2=W//2,H//2;a=np.full((h2,w2,3),255,np.uint8);cv2.imwrite(out+'/water-glow.webp',np.vstack([cv2.resize(cv2.merge([u8(moss),u8(lit*.5),u8(lit*.5)]),(w2,h2),interpolation=cv2.INTER_AREA),a]),[cv2.IMWRITE_WEBP_QUALITY,95])
q=f.copy();q[...,2]=q[...,2]*(1-.6*moss)+255*.6*moss;q[...,0]=q[...,0]*(1-.3*m)+255*.3*m;cv2.imwrite('/tmp/tr/bq.png',np.vstack([q.astype(np.uint8),g3(lit*.5)]))
t=cv2.imread(out+'/walls-25.webp')
if t.shape[1] in(4320,4560):t=t[:,:4320];cv2.imwrite(out+'/walls-25.webp',np.hstack([t,cv2.resize(im[0:778,0:1037],(240,180),interpolation=cv2.INTER_AREA)]),[cv2.IMWRITE_WEBP_QUALITY,88])
