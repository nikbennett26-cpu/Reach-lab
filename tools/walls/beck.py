"""The wall along the beck for the painting app, from the owner's picture (189759.jpg).
python3 tools/walls/beck.py <picture> docs/pieces
Writes beck.webp, beck-map.webp (paintable, light and shade, reach, height), beck-glow.webp (red: where the water mirrors, and how strongly; green: dead moss) and the button picture on the end of walls-27.webp."""
import sys
import cv2, numpy as np
src,out=sys.argv[1:]
W,H=1448,1086;O=cv2.imread(src);KX,KY=W/2211,H/1658  # the numbers below are dots of his first picture (189759.jpg, 2211x1658); his sharper one of 31 December (191380.jpg, 2304x1728) lies on it dot for dot
im=cv2.resize(O,(W,H),interpolation=cv2.INTER_AREA);f=im.astype(np.float32);b,g,r=f[...,0],f[...,1],f[...,2];l=f.mean(2)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);G=lambda a,s:cv2.GaussianBlur(a.astype(np.float32),(0,0),s);cp=np.clip;K=lambda n:np.ones((n,n),np.uint8)
u8=lambda a:cp(a*255+.5,0,255).astype(np.uint8);g3=lambda a:cv2.merge([u8(a)]*3);S=8
def poly(P):b=np.zeros((H*2,W*2),np.uint8);cv2.fillPoly(b,[np.int32(np.float32(P)*[KX,KY]*2*S)],255,cv2.LINE_AA,3);return cv2.resize(b,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255
# --- only the concrete takes paint: under the coping, down to the moss, round the outlet
m=poly([[-9,451],[2222,449],[2222,1262],[-9,1262]])*(1-poly([[117,1062],[265,1062],[265,1290],[117,1290]]))
moss=((g-np.maximum(r,b)>7)&(g>b*1.45)&(yy>1205*KY)).astype(np.uint8);moss=cv2.morphologyEx(moss,cv2.MORPH_CLOSE,K(3));moss=(np.maximum.accumulate(moss,0)*(yy>1205*KY)).astype(np.uint8)
n,lab,st,_=cv2.connectedComponentsWithStats(moss);moss=np.isin(lab,[i for i in range(1,n) if st[i,4]>60]).astype(np.uint8);m*=1-cp(G(moss,.7)*1.25,0,1)
# --- light: a dull day, so almost even. The black streaks and the yellow band are only colour and must not show through as shade
light=1-.30*np.exp(-cp(yy-451*KY,0,999)/5)-.10*np.exp(-cp(1250*KY-yy,0,999)/9)
# every pore, grain and joint of the concrete, measured against what is right round it, so a dark streak is as rough as a pale one
loc=G(l,5);sd=np.sqrt(G((l-loc)**2,30))+2.5;hp=cp((l-loc)/sd,-3,3)
joint=np.zeros((H,W),np.float32)
for x in(86,512,1061,1163,1505):joint=np.maximum(joint,np.exp(-((xx-x*KX)/1.25)**2))
joint=np.maximum(joint,np.exp(-((yy-870.5*KY)/1.2)**2))
rng=np.random.default_rng(7);grit=G(rng.standard_normal((H,W)),.8);grit/=grit.std();lump=G(rng.standard_normal((H,W)),2.6);lump/=lump.std()
rough=G(hp,.45)*.95+grit*.30+lump*.22                          # the photo's own grain, with a finer one in between
crack=cp((cv2.morphologyEx(l,cv2.MORPH_BLACKHAT,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)))/(loc+12)-.16)/.30,0,1)  # thin cracks and chipped edges, on dark and pale concrete alike
hole=cp(cp(-rough*.42-.22,0,1)+np.maximum(joint*.75,crack*.55),0,1);tip=cp(rough*.30-.10,0,.5)
# the black streaks are dead moss: the darker, the more they drink, so paint stays thin there and they show through it
wide=G(l,2.2);dead=cp((112-wide)/52,0,1);dead=dead*dead*(3-2*dead)*cp((1120*KY-yy)/40,0,1)
hole=np.maximum(hole*(1-.35*dead),dead*cp(.42-(G(hp,.6)*.5+lump*.6+grit*.25)*.16,.10,.80))
fine=cp(1+rough*.135,.58,1.38)*(1-.42*joint)*(1-.22*crack);shade=light*fine;reach=1-hole*.92;high=.5-G(hole,.6)*.46+tip*.60
near=cp(G(cv2.dilate((m>.02).astype(np.float32),K(9)),1.5),0,1);shade=1+(shade-1)*near;reach=1+(reach-1)*near;high=.5+(high-.5)*near
cv2.imwrite(out+'/beck.webp',O,[cv2.IMWRITE_WEBP_QUALITY,84])  # the photo at its own size: no sharper.py or scribbles.py needed any more
cv2.imwrite(out+'/beck-map.webp',np.vstack([g3(m),g3(shade*.5),g3(cp(reach,.05,1)),g3(cp(high,0,1))]),[cv2.IMWRITE_WEBP_QUALITY,84])
# --- the water runs, so it gives back only a hint: most near the wall, less further out, broken by its own ripples and none where the sky glints
w=cp((yy-1286*KY)/5,0,1);far=cp((yy-1286*KY)/(H-1286*KY),0,1);wl=G(l,.8);rip=(wl-G(l,7))/np.maximum(G(l,7),18)
p=w*(.62-.34*far)*(.30+.70*cp(.5-rip*2.2,0,1))*(1-cp((wl-95)/50,0,1))
a=np.full((H,W),255,np.uint8);cv2.imwrite(out+'/beck-glow.webp',cv2.resize(np.vstack([cv2.merge([u8(dead),u8(dead),u8(p)]),cv2.merge([a]*3)]),(W//2,H),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,84])
q=f.copy();q[...,0]=q[...,0]*(1-.7*dead)+255*.7*dead;q[...,1]=q[...,1]*(1-.4*m)+255*.4*m;q[...,2]=q[...,2]*(1-p)+255*p;cv2.imwrite('/tmp/tr/bq.png',np.hstack([q.astype(np.uint8),g3(cp(reach,0,1))]))
print('dead moss',round(float(dead[m>.5].mean()),3),'pits',round(float(hole[m>.5].mean()),3),'reach',round(float(reach[m>.5].mean()),3))
