"""One whole carriage from end to end, from the owner's two pictures (2172x724): the blue metro and the purple and blue one.
python3 tools/walls/wholecar.py blue|purple <picture.png> docs/pieces
Only this carriage takes paint, never the gaps or its neighbours: people are to paint one each and hang them together. Its colours are not light: each is evened out first, or the old pattern would show through a fill."""
import sys,cv2,numpy as np
kind,src,out=sys.argv[1:];im=cv2.imread(src);H,W=im.shape[:2];f=im.astype(np.float32);b,g,r=f[...,0],f[...,1],f[...,2];l=f.mean(2)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);G=lambda a,s:cv2.GaussianBlur(a.astype(np.float32),(0,0),s);u8=lambda a:np.clip(a*255+.5,0,255).astype(np.uint8);g3=lambda a:cv2.merge([a]*3)
def box(x0,y0,x1,y1,s=1.,rad=0):
    qx=np.abs(xx-(x0+x1)/2)-(x1-x0)/2+rad;qy=np.abs(yy-(y0+y1)/2)-(y1-y0)/2+rad;d=np.hypot(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0)-rad;return np.clip(.5-d/s,0,1)
Z=np.zeros((H,W),np.float32);glass=Z.copy();seal=Z.copy();door=Z.copy();chrome=Z.copy();gap=Z.copy();fold=Z.copy();lip=Z.copy()
def pane(x0,y0,x1,y1,rad,t):
    global glass,seal
    i=box(x0,y0,x1,y1,1.2,rad);o=box(x0-t,y0-t,x1+t,y1+t,1.2,rad+t);glass=np.maximum(glass,i);seal=np.maximum(seal,o*(1-i))
line=lambda a,c,w:np.exp(-((a-c)/w)**2)
if kind=='blue':
    m=box(83.5,188,2096.5,644,1.2,3)
    for a in (133,1827):m*=1-box(a-3,624,a+220,660,1.2)                                   # the steps under the doors
    for x0,x1 in ((406,723),(765,1066),(1111,1413),(1460,1770)):pane(x0,234,x1,430,24,13)
    for a,D in ((133,(159,217,266,323)),(1827,(1853,1911,1961,2018))):
        fr=box(a,218.5,a+216,640,1.2,12);inn=box(a+5,223.5,a+211,640,1.2,9);door=np.maximum(door,inn);gap=np.maximum(gap,fr*(1-inn));gap=np.maximum(gap,box(a+107,223,a+114,626,1.2))
        for x0,x1 in (D[:2],D[2:]):pane(x0,243,x1,417,11,6)
    # the raised ribs, long ones between the doors and short ones at the ends
    for y in (451,509,560,613):
        for x0,x1 in ((88,128),(355,1822),(2050,2092)):fold=np.maximum(fold,box(x0,y,x1,y+15,3,3))
    cream=(r>180)&(b>130)&(((yy>184)&(yy<201))|((yy>470)&(yy<506)));cl=np.where(cream,1,0);N=2;light=np.ones((H,W),np.float32);top=188
else:
    m=box(70.5,103.5,2099.5,550,1.2,9)
    for a in (134,1858):m*=1-box(a-6,543,a+190,560,1.2)
    for x0,x1 in ((373,692),(743,1062),(1111,1430),(1479,1798)):pane(x0,220,x1,361,16,8);c=box(x0,221,x1,267,1.2,6);chrome=np.maximum(chrome,c*(1-box(x0+8,229,x1-8,259,1.2,3)))
    hand=Z.copy()
    for a,D,h in ((134,(149,207,242,299),230),(1862,(1875,1933,1968,2027),1957)):
        w=178 if a==134 else 180;fr=box(a,198,a+w,546,1.2,4);inn=box(a+5,206,a+w-5,546,1.2,2);door=np.maximum(door,inn);gap=np.maximum(gap,fr*(1-inn));gap=np.maximum(gap,box(a+83.5,206,a+95.5,546,1.2))
        for x0,x1 in (D[:2],D[2:]):pane(x0,217,x1,478,9,4)
        for x0,x1 in ((a+1,a+12.5),(a+w-12.5,a+w-1)):hand=np.maximum(hand,box(x0,258,x1,491,1.2,3))
        for y0,y1 in ((319,389),(417,492)):hand=np.maximum(hand,box(h,y0,h+16,y1,1.2,5)*(1-box(h+4,y0+6,h+11,y1-6,1.2,2)))
    m*=1-np.clip(hand,0,1)
    for q in ((99,378,121,412),(327,378,351,414),(1822,378,1846,412),(2052,378,2076,412),(666,486,682,512),(1077,126,1106,152)):m*=1-box(*q,1.2,2)   # button plates, lock, roof hatch
    m*=1-np.clip(.5-(np.hypot(xx-481,yy-503)-17.5),0,1)                                    # lamp
    m*=1-np.maximum(box(890,40,1168,104.5,1.2),box(1800,40,1922,103,1.2))                  # boxes on the roof
    white=np.minimum(np.minimum(r,g),b)>165;blue=(r<75)&(b>r+45);cl=np.where(white,0,np.where(blue,1,2)).astype(np.uint8);cl=cv2.medianBlur(cl,9);cl=np.where(yy<159,3,np.where(yy<168,4,cl));N=5;top=104
    light=(1-.25*np.clip((yy-532)/2,0,1))*np.where(yy<159,np.interp(yy,[104,110,122,140,157],[1.,1.12,1.12,.95,.80]),1).astype(np.float32)
    for y,w in ((186,1.6),(380,1.6),(474,1.5),(480,1.6)):fold=np.maximum(fold,line(yy,y,w)*(1-np.clip(door+gap,0,1)))
    lip=line(yy,163,2.4)
other=np.clip(np.maximum((glass+seal)*4,np.maximum(gap*4,door if kind!='blue' else 0)),0,1)
n=np.ones((H,W),np.float32);k3=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7))# well clear of where two colours meet, or the join shows through a fill
bot=640 if kind=='blue' else 548
for c in range(N):
    z=((cl==c)&(other<.05)&(yy>top)&(yy<bot)&(m>.5)).astype(np.float32);v=np.where(z>0,l/light,0);S=10 if kind!='blue' else 16;loc=G(v,S)/np.maximum(G(z,S),1e-3);s=cv2.erode(z,k3)>0;n[s]=(l/light/np.maximum(loc,8))[s]
n=np.clip(n,.35,1.5);hp=n-G(n,5);hp*=np.where(cl==1,.55,1.) if kind!='blue' else 1.
hole=np.clip(-G(hp,.6)*2.6-.12,0,1);tip=np.clip(G(hp,.7)*2.2-.10,0,.5)
if kind=='blue':
    form=np.clip(n,.55,1.35)-1;near=np.clip(G(fold,5)*3,0,1);shade=light*(1+form*near*.9+hp*(1-near)*.8)          # the ribs keep their own light and shadow under paint
else:shade=light*np.clip(1+hp,.45,1.35)
shade=shade*(1-.30*np.clip(seal,0,1))*(1-.55*np.clip(gap,0,1))
D0=door>.5;d=cv2.distanceTransform(D0.astype(np.uint8),cv2.DIST_L2,5);shade*=1-.34*np.where(D0,np.exp(-d/4.5),0)   # the doors sit back: the frame's shadow on them
y0=218 if kind=='blue' else 206;shade*=1-.22*D0*np.exp(-np.clip(yy-y0,0,999)/6)
shade*=1-.40*np.exp(-np.clip((644 if kind=='blue' else 550)-yy,0,999)/2.6)
ends=np.minimum(xx-(83 if kind=='blue' else 70),(2097 if kind=='blue' else 2100)-xx);shade*=1-.30*np.exp(-np.clip(ends,0,999)/5)    # it turns away at both ends
shade+=.12*G(chrome,.8);reach=(1-hole*.85)*(1-.62*np.clip(gap,0,1))
seams=[(1090,1.1)] if kind=='purple' else []
for x,w in seams:s=line(xx,x,w)*(yy>168)*(1-other);shade*=1-.35*s;reach*=1-.55*s
high=.5-G(hole,.8)*.38+tip*.5-.18*G(gap,.8)-.10*G(door,1.2)+.10*G(seal,.8)-.10*G(glass,1.2)+(.46*G(fold,.9) if kind=='blue' else .18*G(fold,.8))+.14*G(lip,.8)+.18*G(chrome,.8)
z=np.clip(G(cv2.dilate((m>.02).astype(np.float32),np.ones((7,7),np.uint8)),1.2),0,1);shade=1+(shade-1)*z;reach=1+(reach-1)*z;high=.5+(high-.5)*z
nm='longtrain' if kind=='blue' else 'longcarriage'
cv2.imwrite(f'{out}/{nm}.webp',im,[cv2.IMWRITE_WEBP_QUALITY,90])
cv2.imwrite(f'{out}/{nm}-map.webp',np.vstack([g3(u8(m)),g3(u8(np.clip(shade*.5,0,1))),g3(u8(np.clip(reach,.05,1))),g3(u8(np.clip(high,0,1)))]),[cv2.IMWRITE_WEBP_QUALITY,86])
if kind=='blue':
    w2,h2=W//2,H//2;ins=np.where((glass>.5)[...,None],f,0);wt=G(glass,9);ins=np.dstack([G(ins[...,c],9) for c in range(3)])/np.maximum(wt,.05)[...,None]*1.02;al=np.maximum(glass,.28*np.exp(-cv2.distanceTransform((glass<.5).astype(np.uint8),cv2.DIST_L2,5)/6)*(m>.5));ins*=np.clip(al*3,0,1)[...,None]
    rs=lambda a:cv2.resize(a.astype(np.float32),(w2,h2),interpolation=cv2.INTER_AREA);cv2.imwrite(f'{out}/{nm}-glow.webp',np.vstack([rs(ins),g3(rs(al)*255)]).clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,86])
