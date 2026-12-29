"""The freight hopper wagon for the painting app, from the owner's picture (189734.png, 1448x1086).
python3 tools/walls/hopper.py <picture> docs/pieces
Writes hopper.webp, hopper-map.webp (paintable, light and shade, reach, height) and the button picture on the end of walls-27.webp."""
import sys
import cv2, numpy as np
src,out=sys.argv[1:]
im=cv2.imread(src);H,W=im.shape[:2];l=im.astype(np.float32).mean(2);yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
G=lambda a,s:cv2.GaussianBlur(a.astype(np.float32),(0,0),s);cp=np.clip;u8=lambda a:cp(a*255+.5,0,255).astype(np.uint8);g3=lambda a:cv2.merge([u8(a)]*3)
def poly(P):b=np.zeros((H*2,W*2),np.uint8);cv2.fillPoly(b,[np.int32(np.float32(P)*2*8)],255,cv2.LINE_AA,3);return cv2.resize(b,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255
# --- all the sheet steel: the curved top with its yellow edge, the side, and the dark strip along its foot between the fittings. Not the brake wheel or the hollow it sits in
TOP,EDGE,FOOT=469.,534.,717.
m=poly([[128.5,469],[1320.5,469],[1334,479],[1345,491.5],[1357,512],[1367.5,535],[1429.5,717],[1358,717],[1358,738.5],[242,738.5],[242,717],[18.5,717],[87.5,534.5],[97,512],[108,490],[117.5,478.5]])
m*=cp(np.hypot(xx-100,(yy-738))-47.5,0,1)
# --- its shape: seams run the whole height, so they are found column by column; what is only dirt changes from place to place and drops out
def hp(a,s):return (a-G(a,s))/np.maximum(G(a,s),30)
side=np.median(hp(l,5)[539:714],0);SEAM=[int(a-6+side[a-6:a+7].argmin()) for a in(201,386,554,749,874,993,1120,1258)];print('seams',SEAM)
win=np.max([np.exp(-((np.arange(W)-a)/4.5)**4) for a in SEAM],0);seam=np.zeros((H,W),np.float32)
for y0,y1,k in((476,531,1.),(539,714,1.),(720,737,.6)):seam[y0-3:y1+3]=np.median(hp(l,5)[y0:y1],0)*(win*.94+.06)*k          # between the seams: streaks of dirt, left almost out
row=np.zeros((H,1),np.float32);r=np.median(hp(l,5)[:,260:1300],1);row[466:741,0]=r[466:741];row=np.repeat(row,W,1);row[466:477]*=.25       # the yellow edge is a colour, the ridge under the curved top is a shape
grain=hp(l,2.2)*.34
shape=G(seam,.5)*1.5+row*1.1+grain
# --- light: a grey sky, so the curved top is brightest on its shoulder; the side stands square and gets a little darker towards the foot, the strip under it is in shadow
t=cp((yy-TOP)/(EDGE-TOP),0,1);light=np.where(yy<EDGE,.90+.24*np.sin(np.pi*cp(t*.86+.10,0,1)),.98-.09*cp((yy-EDGE)/(FOOT-EDGE),0,1));light=np.where(yy>FOOT,.60,light);light=G(light,1.1)
shade=light*cp(1+shape*1.35,.5,1.4);hole=cp(-G(shape,.5)*2.4-.06,0,1);tip=cp(G(shape,.5)*2.-.05,0,.5);reach=1-hole*.8
high=.5-G(hole,.8)*.40+tip*.55-.10*cp((yy-FOOT)/2,0,1)
near=cp(G(cv2.dilate((m>.02).astype(np.float32),np.ones((9,9),np.uint8)),1.5),0,1);shade=1+(shade-1)*near;reach=1+(reach-1)*near;high=.5+(high-.5)*near
cv2.imwrite(out+'/hopper.webp',im,[cv2.IMWRITE_WEBP_QUALITY,86])
cv2.imwrite(out+'/hopper-map.webp',np.vstack([g3(m),g3(shade*.5),g3(cp(reach,.05,1)),g3(cp(high,0,1))]),[cv2.IMWRITE_WEBP_QUALITY,84])
q=im.astype(np.float32);q[...,1]=q[...,1]*(1-.45*m)+255*.45*m;cv2.imwrite('/tmp/tr/hq.png',np.hstack([q.astype(np.uint8)[440:780],cv2.cvtColor(u8(cp(shade*.5,0,1)),cv2.COLOR_GRAY2BGR)[440:780]]))
w=cv2.imread(out+'/walls-27.webp')
if w.shape[1] in(3840,4080):cv2.imwrite(out+'/walls-27.webp',np.hstack([w[:,:3840],cv2.resize(im[330:960,0:840],(240,180),interpolation=cv2.INTER_AREA)]),[cv2.IMWRITE_WEBP_QUALITY,86])
