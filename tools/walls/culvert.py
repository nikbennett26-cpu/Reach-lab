"""The box culvert for the painting app, from the owner's picture (189904.png): a concrete storm water tunnel lit by nothing but a head torch.
python3 tools/walls/culvert.py <picture> docs/pieces
Writes culvert.webp, culvert-map.webp (paintable, light and shade, reach, height), culvert-glow.webp (green: the torch's light) and the button picture on the end of walls-25.webp."""
import sys
import cv2, numpy as np
src,out=sys.argv[1:];cp=np.clip;K=lambda n:np.ones((n,n),np.uint8);G=lambda a,s,t=0:cv2.GaussianBlur(a.astype(np.float32),(0,0),s,sigmaY=t or s)
u8=lambda a:cp(a*255+.5,0,255).astype(np.uint8);g3=lambda a:cv2.merge([u8(a)]*3)
im=cv2.imread(src);H,W=im.shape[:2];yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
# --- square and straight (he asked). Measured: the top edge drops 2.8 dots from left to right, both upright joints lean 6 to 7 dots to the right on the way down, the foot is level
SX=(5.9+7.3)/2/618;X=xx+SX*(yy-509);t=cp((819-yy)/621,0,1.1);im=cv2.remap(im,X,yy+(.00177*(xx-793)-.3)*t,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
f=im.astype(np.float32);l=f.mean(2);T,B=199,818
m=(cp(yy-T+.5,0,1)*cp(B-yy+.5,0,1)).astype(np.float32)
# --- the torch: how bright the wall is without its stains and joints. 1 is well inside the beam; the hot middle washes a colour out a little, the far ends are deep in the dark
w=l[T+4:B-6].copy();w=cv2.morphologyEx(w,cv2.MORPH_CLOSE,K(41));p=90;w=cv2.copyMakeBorder(w,p,p,p,p,cv2.BORDER_REFLECT_101);s1,s2=G(w,30)[p:-p,p:-p],G(w,80,60)[p:-p,p:-p];h_,w_=s1.shape;q=np.exp(-((xx[:h_]-590)/250)**2-((yy[:h_]+T-560)/190)**2);w=s1*q+s2*(1-q)   # close to the beam as it is, further out only the slow falling off, or stains count as light
lit=np.zeros((H,W),np.float32);lit[T+4:B-6]=w;lit[:T+4]=w[0];lit[B-6:]=w[-1];lit/=172;print('light: middle %.2f, left end %.2f, right end %.2f, top %.2f'%(lit.max(),lit[500,20],lit[500,W-20],lit[215,790]))
lit=cp(np.where(lit>1,1+(lit-1)*.9,lit**1.12),.16,1.4)
# --- the concrete: board lines, pits and the two joints, measured against what is right round them so the dark ends are as rough as the lit part
loc=G(l,5);sd=np.sqrt(G((l-loc)**2,30))+1.2;hp=cp((l-loc)/sd,-3.5,3);rng=np.random.default_rng(9);grit=G(rng.standard_normal((H,W)),.8);grit/=grit.std()
line=cp(-G(hp,42,.7)*3.2-.75,0,1)*cp(-G(hp,8,.7)*3+.6,0,1)                                   # the board lines run level
joint=np.zeros((H,W),np.float32)
for x in(407.9,1092.8):joint=np.maximum(joint,cp((3.4-np.abs(xx-x))/1.6,0,1)*cp((yy-218)/10,0,1))
rough=G(hp,.5)*.62+grit*.30;hole=np.maximum(cp(-rough*.34-.24,0,1),np.maximum(line*.55,joint*.75));tip=cp(rough*.24-.10,0,.4)
shade=cp(1+rough*.09,.6,1.3)*(1-.30*line)*(1-.55*joint)*(1-.30*np.exp(-cp(yy-T,0,999)/5))*(1-.22*np.exp(-cp(B-yy,0,999)/4));reach=1-hole*.85;high=.5-G(hole,.7)*.42+tip*.5
near=cp(G(cv2.dilate((m>.02).astype(np.float32),K(9)),1.5),0,1);shade=1+(shade-1)*near;reach=1+(reach-1)*near;high=.5+(high-.5)*near
cv2.imwrite(out+'/culvert.webp',im,[cv2.IMWRITE_WEBP_QUALITY,88])
cv2.imwrite(out+'/culvert-map.webp',np.vstack([g3(m),g3(shade*.5),g3(cp(reach,.05,1)),g3(cp(high,0,1))]),[cv2.IMWRITE_WEBP_QUALITY,80])
w2,h2=W//2,H//2;cv2.imwrite(out+'/culvert-glow.webp',np.vstack([cv2.resize(cv2.merge([u8(lit*0),u8(lit*.5),u8(lit*.5)]),(w2,h2),interpolation=cv2.INTER_AREA),np.full((h2,w2,3),255,np.uint8)]),[cv2.IMWRITE_WEBP_QUALITY,95])
t=cv2.imread(out+'/walls-25.webp')
if t.shape[1] in(4560,4800):t=t[:,:4560];cv2.imwrite(out+'/walls-25.webp',np.hstack([t,cv2.resize(im[130:850,130:1090],(240,180),interpolation=cv2.INTER_AREA)]),[cv2.IMWRITE_WEBP_QUALITY,88])
cv2.imwrite('/tmp/tr/cul.png',np.hstack([np.vstack([im,g3(lit*.5)]),np.vstack([g3(shade*.5),g3(high)])]))
