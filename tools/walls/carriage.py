"""The purple and blue carriage, from the owner's picture (1448x1086).
python3 tools/walls/carriage.py <picture.png> docs/pieces
Only the body, the glass, the doors and the grey strip of roof take paint. Its white, blue and purple are colour, not light: each is evened out first, or the old pattern would show through a fill as shadows."""
import sys
import cv2, numpy as np
src,out=sys.argv[1:]
im=cv2.imread(src);H,W=im.shape[:2];f=im.astype(np.float32);b,g,r=f[...,0],f[...,1],f[...,2];l=f.mean(2)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
G=lambda a,s:cv2.GaussianBlur(a.astype(np.float32),(0,0),s)
u8=lambda a:np.clip(a*255+.5,0,255).astype(np.uint8)
g3=lambda a:cv2.merge([a]*3)
def box(x0,y0,x1,y1,s=1.,rad=0):
    cx,cy=(x0+x1)/2,(y0+y1)/2;qx=np.abs(xx-cx)-(x1-x0)/2+rad;qy=np.abs(yy-cy)-(y1-y0)/2+rad
    d=np.hypot(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0)-rad
    return np.clip(.5-d/s,0,1)
disc=lambda x,y,rr:np.clip(.5-(np.hypot(xx-x,yy-y)-rr),0,1)
win=[(162,277,453,484),(482,277,778,484),(808,277,1095,484),(1124,277,1420,484)]
door=box(-9,271,132,748)
# where paint lands: from under the roof's top rail (the owner asked for the grey strip) to above the sill
m=box(-9,161.5,W+9,767.5,1.5)*(1-box(-9,748,139,790))*(1-box(-9,262,133,276))
for a in (box(161,514,188,564,1.5,2),disc(317.5,691.5,20),box(464,668,476,696,1.5,4),box(1090,192,1117,220,1.5,2)): m*=1-a        # button plate, lamp, lock
yel=((r>150)&(g>105)&(b<g*.55)&(xx<134)&(yy>262)&(yy<750)).astype(np.uint8)
yel=cv2.dilate(cv2.morphologyEx(yel,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8)),np.ones((3,3),np.uint8)).astype(np.float32)
inner=(xx<113).astype(np.float32)                                                                        # the slanted rails are behind the glass: paint goes over those
rail=np.maximum(yel*(1-inner),box(114,338,131,684,1.5,3))
hand=np.zeros((H,W),np.float32)
for y0,y1 in ((424,516),(563,692)): hand=np.maximum(hand,box(42,y0,63,y1,1.5,8)*(1-box(48,y0+9,55,y1-9,1.5,3)))
m*=1-np.clip(np.maximum(G(rail,.7)*1.3,hand),0,1)
# colour out, light in
body=np.ones((H,W),bool);white=np.minimum(np.minimum(r,g),b)>175;blue=(r<75)&(b>r+45);cl=np.where(white,0,np.where(blue,1,2)).astype(np.uint8);cl=cv2.medianBlur(cl,9);cl=np.where(yy<227,3,np.where(yy<235,4,cl)).astype(np.uint8)   # 3 the roof, 4 the orange stripe
skirt=np.clip((yy-721.5)/2,0,1);light=(1-.25*skirt)*np.where(yy<227,np.interp(yy,[162,170,186,206,226],[1.0,1.12,1.12,.95,.80]),1).astype(np.float32)   # the roof curves away: sky on its top, shade where it turns down
glass=np.zeros((H,W),np.float32);seal=glass.copy();chrome=glass.copy()
for x0,y0,x1,y1 in win:
    o=box(x0,y0,x1,y1,1.5,22);i=box(x0+9,y0+9,x1-9,y1-9,1.5,15);glass=np.maximum(glass,i);seal=np.maximum(seal,o*(1-i))
    c=box(x0+9,285,x1-9,344,1.5,7);chrome=np.maximum(chrome,c*(1-box(x0+18,294,x1-18,334,1.5,3)))
for x0,x1 in ((-20,23),(49,118)):
    o=box(x0,284,x1,670,1.5,12);i=box(x0+4,288,x1-4,666,1.5,9);glass=np.maximum(glass,i);seal=np.maximum(seal,o*(1-i))
n=np.ones((H,W),np.float32);near=np.zeros((H,W),np.float32);k=np.ones((5,5),np.uint8);other=np.maximum(np.clip((glass+seal)*4,0,1),door)
for c in range(5):
    z=((cl==c)&(other<.05)&(yy>162)&(yy<764)).astype(np.float32);v=np.where(z>0,l/light,0);loc=G(v,14)/np.maximum(G(z,14),1e-3)
    s=cv2.erode(z,k)>0;n[s]=(l/light/np.maximum(loc,8))[s]
n=np.clip(n,.35,1.5)
hp=n-G(n,7);amp=np.where(cl==1,.55,1.)                                                                     # dark blue is noisy: half of it
hp=hp*amp;hole=np.clip(-G(hp,.7)*2.6-.12,0,1);tip=np.clip(G(hp,.8)*2.2-.10,0,.5)
dg=np.clip(np.exp(-((xx-41)/3.2)**2)+np.exp(-((xx-129)/3.)**2),0,1)*door                                   # the gaps beside the doors
seam=np.maximum(np.exp(-((xx-802.5)/1.3)**2),np.exp(-((xx-1231.5)/1.3)**2))*(yy>484)*(1-other)
lip=np.exp(-((yy-231)/3.)**2)*(1-other)                                                                    # the stripe is a raised strip between roof and side
fold=(np.exp(-((yy-506)/2.)**2)+np.exp(-((yy-653)/1.6)**2)+np.exp(-((yy-663)/2.)**2))*(1-other)*(xx>134)
shade=light*np.clip(1+hp*1.0,.45,1.35)*(1-.30*np.clip(seal,0,1))*(1-.10*door)*(1-.55*dg)*(1-.35*seam)
shade*=1-.30*door*np.exp(-np.clip(yy-271,0,999)/7)                                                          # the frame's shadow on the doors
shade*=1-.45*np.exp(-np.clip(767-yy,0,999)/3)
reach=(1-hole*.85)*(1-.75*dg)*(1-.55*seam)
high=.5-G(hole,1)*.38+tip*.5+.20*G(fold,1)+.14*G(lip,1)-.22*seam+.10*G(seal,1)-.10*G(glass,1.5)+.18*G(chrome,1)-.16*G(door,1.5)-.2*dg
shade=shade+.12*G(chrome,1)
z=np.clip(G(cv2.dilate((m>.02).astype(np.float32),np.ones((9,9),np.uint8)),1.5),0,1)
shade=1+(shade-1)*z;reach=1+(reach-1)*z;high=.5+(high-.5)*z
# THE DOORS. The picture has them shut, so the leaves are lifted off it (carriage-doors.webp) and the inside is painted behind them.
# The left leaf runs out of the picture: the doorway starts at -49 so that the pair still meets in the middle, at 41
X0,X1,Y0,Y1,S=-49,131,274,748,41
keep=np.clip(np.maximum(hand,G(rail,.7)*1.3),0,1)[...,None]
dim=((r>70)&(b<g*.72)&(r>b+25)&(glass+seal>.1)&(xx<116)&(yy>300)&(yy<740)).astype(np.float32)
hole_=cv2.dilate(np.maximum(np.maximum(yel,dim)*(glass+seal>.1),np.maximum(hand,rail)*(cv2.dilate(glass,np.ones((9,9),np.uint8))>.5)).astype(np.float32),np.ones((9,9),np.uint8))>.3
clean=cv2.inpaint(im,(hole_*255).astype(np.uint8),5,cv2.INPAINT_TELEA)*(1-keep)+im*keep   # the slanted rails are inside, so they stay behind when the glass slides
leaf=np.zeros((Y1-Y0,X1-X0,4),np.float32);leaf[:,49:,:3]=clean[Y0:Y1,0:X1];leaf[:,:49,:3]=clean[Y0:Y1,X1-49-41:X1-41][:,::-1]
leaf[...,3]=255;gl=(glass*(1-np.clip(G(cv2.dilate(hand,np.ones((3,3),np.uint8)),.6)*1.3,0,1)))[Y0:Y1,0:X1];leaf[:,49:,3]=255*(1-.30*gl)
cv2.imwrite(out+'/carriage-doors.webp',np.clip(leaf,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,92])
def inside():
    K=4;h,w=(Y1-Y0)*K,X1*K;Yy,Xx=np.mgrid[0:h,0:w].astype(np.float32);Yy=Yy/K+Y0;Xx=Xx/K
    bx=lambda x0,y0,x1,y1,s=.6,rad=0:(lambda d:np.clip(.5-d/s,0,1))((lambda qx,qy:np.hypot(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0)-rad)(np.abs(Xx-(x0+x1)/2)-(x1-x0)/2+rad,np.abs(Yy-(y0+y1)/2)-(y1-y0)/2+rad))
    P=lambda c,a,v:c*(1-a[...,None])+np.asarray(v,np.float32)*a[...,None] if np.ndim(v)<2 else c*(1-a[...,None])+v*a[...,None]
    c=np.ones((h,w,3),np.float32)*np.array([128,138,140.]);c*=(1.06-.30*(Yy-Y0)/(Y1-Y0))[...,None]                       # pale side walls
    c=P(c,bx(-99,200,300,312),[88,93,94]);c=P(c,bx(-99,297,300,302,1.2),[205,222,226])                                     # ceiling and its strip light
    top,bot=322,694
    trees=cv2.resize(cv2.GaussianBlur(im[350:470,560:680],(0,0),.7),(w,int((bot-top)*K)),interpolation=cv2.INTER_CUBIC).astype(np.float32)
    T=np.zeros_like(c);y=(top-Y0)*K;T[y:y+trees.shape[0]]=trees*1.12+14
    c=P(c,bx(S-70,top-4,S+70,bot),[30,30,32])                                                                             # the doors on the far side: smaller, shut, daylight in the glass
    for x0,x1 in ((S-67,S-2),(S+2,S+67)):
        c=P(c,bx(x0,top,x1,bot-3),[150,160,163]);c=P(c,bx(x0+7,top+9,x1-7,bot-62,.6,7),[26,27,29]);c=P(c,bx(x0+10,top+12,x1-10,bot-65,.6,5),T)
    f=np.clip((Yy-bot)/1.5,0,1);dp=np.clip((Yy-bot)/(Y1-bot),0,1);c=P(c,f,[62,60,58]);c*=(1-f*(.30*(1-dp)))[...,None]        # floor
    sp=cv2.resize(np.random.default_rng(4).random((h//3,w//5)).astype(np.float32),(w,h));c*=(1+f*(sp-.5)*.22)[...,None]
    c=P(c,bx(-99,736,300,743),[38,176,214])                                                                              # yellow edge of the step
    for x in (14,101):                                                                                                    # poles
        u=(Xx-x)/3.2;c=P(c,bx(x-3.2,Y0-9,x+3.2,739),(np.array([20,160,214.])*(.62+.55*np.exp(-((u+.35)/.38)**2))[...,None]));c*=(1-.25*np.exp(-((Xx-x-6)/3)**2)*(np.abs(u)>1))[...,None]
    c*=((1-.60*np.exp(-(X1-Xx)/7))*(1-.62*np.exp(-(Yy-Y0)/13))*(1-.20*np.exp(-(Y1-Yy)/6))*.80)[...,None]                   # the opening's own shadow
    c=cv2.resize(cv2.GaussianBlur(c,(0,0),2.2),(X1,Y1-Y0),interpolation=cv2.INTER_AREA);return c+np.random.default_rng(5).normal(0,1.6,c.shape[:2])[...,None]
openp=im.copy();openp[Y0:Y1,0:X1]=np.clip(inside(),0,255)
cv2.imwrite(out+'/carriage.webp',openp,[cv2.IMWRITE_WEBP_QUALITY,86])
cv2.imwrite(out+'/carriage-map.webp',np.vstack([g3(u8(m)),g3(u8(np.clip(shade*.5,0,1))),g3(u8(np.clip(reach,.05,1))),g3(u8(np.clip(high,0,1)))]),[cv2.IMWRITE_WEBP_QUALITY,82])
w=cv2.imread(out+'/walls-27.webp')
if w.shape[1]==2160: cv2.imwrite(out+'/walls-27.webp',np.hstack([w,cv2.resize(im[180:855,130:1030],(240,180),interpolation=cv2.INTER_AREA)]),[cv2.IMWRITE_WEBP_QUALITY,84])
