# The shop behind the Shutter wall (painting app), from the owner's own picture of the same wall with the shutter up. It lines up with shutter.webp to the pixel.
#   python shopfront.py <his picture> <folder with shutter.webp and shutter-map.webp from before 7.99.683, git show 92ce9d8> docs/pieces <folder of the tagging app's bottles, see rackmix.py>
# The pens and bottles in the window are the tagging app's own. Also draws ui/neon.webp and ui/lamp.webp for the paint screen.
import sys,cv2,numpy as np
src,old,out=sys.argv[1:4];Q=cv2.IMWRITE_WEBP_QUALITY;f=np.float32;rng=np.random.default_rng(5)
a=cv2.imread(src)[:,:,:3].astype(f);P=cv2.imread(old+'/shutter.webp').astype(f);M=cv2.imread(old+'/shutter-map.webp').astype(f);PH=P.shape[0]
# his button box is on the black frame, where the shutter would cover it: it goes on the pillar beside, same size
x0,x1,y0,y1=1109,1127,597,632;box=a[y0:y1,x0:x1].copy();n=y1-y0+8
a[y0-4:y1+4,x0-4:x1+4]=a[y0-4-n:y1+4-n,x0-4:x1+4]
bx,by=1143,640;h,w=box.shape[:2];s=np.zeros(P.shape[:2],f);s[by+2:by+h+3,bx+1:bx+w+2]=1;P*=(1-.5*cv2.GaussianBlur(s,(0,0),1.8))[...,None];P[by:by+h,bx:bx+w]=box
m=np.zeros(P.shape[:2],f);m[by-1:by+h+1,bx-1:bx+w+1]=1;m=cv2.GaussianBlur(m,(0,0),.6)[...,None]
for c,v in((0,0),(1,128),(2,255),(3,128)):q=M[c*PH:(c+1)*PH];q[:]=q*(1-m)+v*m
W=lambda n,i,q:cv2.imwrite(f'{out}/{n}.webp',i.clip(0,255).astype(np.uint8),[Q,q])
W('shutter',P,92);W('shutter-map',M,90)

# ---- the opening, twice as sharp as the wall so the pens and bottles stay crisp when you zoom in
X,Y,X2,Y2,Z=80,353,1134,810,2;# the slats end at 1133: cut at 1132 their ends stayed behind as a dotted line when the shutter was up
o=cv2.resize(a[Y:Y2,X:X2],None,fx=Z,fy=Z,interpolation=cv2.INTER_LANCZOS4).clip(0,255);H,WD=o.shape[:2];yy,xx=np.mgrid[0:H,0:WD].astype(f)
A=lambda p:np.array([((80+u/4-X)*Z,(383+v/4-Y)*Z) for u,v in p]);B=lambda p:np.array([((560+u/4-X)*Z,(383+v/4-Y)*Z) for u,v in p])# points read off two four-times enlargements
poly=lambda l:cv2.fillPoly(np.zeros((H,WD),np.uint8),[np.round(q*16).astype(np.int32) for q in l],255,cv2.LINE_AA,4).astype(f)/255
r=lambda F,a,b,c,d:F([(a,b),(c,b),(c,d),(a,d)])
px=lambda u,v:tuple(int(round(q)) for q in B([(u,v)])[0])
# his made-up pens and bottles come out: the shelves behind them carry on, two shelves at a time
def lift(u0,v0,u1,v1,du,dv):
    (x0,y0),(x1,y1),(dx,dy)=px(u0,v0),px(u1,v1),(round(du/4*Z),round(dv/4*Z));p=o[y0+dy:y1+dy,x0+dx:x1+dx].copy();m=np.zeros((y1-y0,x1-x0),f);m[3:-1,2:-2]=1;m=cv2.GaussianBlur(m,(0,0),1.2)[...,None];o[y0:y1,x0:x1]=o[y0:y1,x0:x1]*(1-m)+p*m
lift(74,1040,478,1264,0,-224)
(x0,y0),(x1,y1)=px(74,1258),px(480,1352);gx=px(54,0)[0];o[y0:y1,x0:x1]=o[y0:y1,gx-6:gx+6].mean(1,keepdims=True)
lift(541,1172,596,1262,0,-224);lift(590,1172,764,1330,0,-158)
(x0,y0),(x1,y1)=px(541,1258),px(592,1330);o[y0:y1,x0:x1]=o[y0:y1,px(300,0)[0]:px(300,0)[0]+4].mean(1,keepdims=True)
(x0,y0),(x1,y1)=px(541,1326),px(764,1352);o[y0:y1,x0:x1]=o[y0:y1,px(790,0)[0]-6:px(790,0)[0]+6].mean(1,keepdims=True)
# and the tagging app's own go in
def stand(p,u,v,hh,k=.93):
    im=cv2.imread(p,-1).astype(f);hh=round(hh/4*Z);w=round(im.shape[1]*hh/im.shape[0]);q=im[:,:,3:]/255;im=cv2.resize(np.concatenate([im[:,:,:3]*q,q],2),(w,hh),interpolation=cv2.INTER_AREA);x,y=px(u,v);y-=hh;al=im[:,:,3:]
    sd=cv2.GaussianBlur(np.pad(al[:,:,0],((4,4),(12,12))),(0,0),5);o[y-4:y+hh+4,x-7:x-7+sd.shape[1]]*=(1-.5*sd)[...,None];o[y:y+hh,x:x+w]=o[y:y+hh,x:x+w]*(1-al)+im[:,:,:3]*np.array([.80,.92,1.0],f)*k;return u+w*4/Z
root=__import__('os').path.abspath(sys.argv[0]).rsplit('/tools/',1)[0];pen=lambda n:f'{root}/src/assets/pen2-{n}.webp';u=80
for n,hh in(('bpm85',262),('eptm05',236),('eptchisel8',250),('stick13',240),('white56',190),('eptbullet3',262),('otr4001e',236)):u=stand(pen(n),u,1343+(3 if hh%4 else 0),hh)+5
import glob;bt=lambda n:glob.glob(f'{sys.argv[4]}/b_*{n}_*.png')[0];u=548
for n,hh in(('alcohol-red',150),('black-vio',176),('oil-yellow',190),('paint-blue',134),('oil-silver',160)):u=stand(bt(n),u,1346,hh)+7
# the shape of the front, for paint on it: the glass is flat, the frame, door and tiles keep their own light and shade
L=cv2.cvtColor(o.astype(np.uint8),cv2.COLOR_BGR2GRAY).astype(f);gl=np.maximum.reduce([poly([q]) for q in(r(A,160,306,678,1596),r(A,124,78,720,154),np.vstack([A([(822,50)]),B([(490,50),(490,1356)]),A([(822,1356)])]),r(B,539,50,2130,1352))])
# paint covers a black frame and green tiles as well as it covers anything: only their shape is kept, never how dark they are. Measured against the flat part round each spot
flat=cv2.medianBlur(L.clip(0,255).astype(np.uint8),41).astype(f);flat=cv2.GaussianBlur(flat,(0,0),5);hp=L-flat;frame=1+np.clip(np.where(hp>0,hp/150,hp/42),-.34,.26)
tl=np.maximum(poly([np.array([(202*2,378*2),(607*2,378*2),(607*2,456*2),(202*2,456*2)],f)]),poly([np.array([(613*2,378*2),(1028*2,378*2),(1028*2,456*2),(613*2,456*2)],f)]))
# the joints are lighter than the tiles, but they are cut in: paint is a little darker there, with a thin lit edge under each
jt=np.clip((cv2.morphologyEx(cv2.GaussianBlur(L,(0,0),.8),cv2.MORPH_TOPHAT,np.ones((11,11),np.uint8))-10)/22,0,1)*tl;jn=np.zeros_like(jt)
for x0,x1 in((404,1214),(1226,2056)):# whole joints, read along their length: the lamps' reflections on the tiles are not joints
    q=jt[756:912,x0:x1];ro=np.clip(np.median(q,1)*1.6,0,1);jn[756:912,x0:x1]=ro[:,None];on=np.r_[True,ro>.35,True];ed=np.flatnonzero(np.diff(on.astype(int)));
    for y0,y1 in zip(ed[::2],ed[1::2]):
        if y1-y0>8:jn[756+y0:756+y1,x0:x1]=np.maximum(jn[756+y0:756+y1,x0:x1],np.clip(np.percentile(q[y0+1:y1-1],35,axis=0)*1.8-.25,0,1)[None])
jt=cv2.GaussianBlur(jn,(0,0),.7)*tl;tile=1-.26*jt+.10*np.clip(np.roll(jt,3,0)-jt,0,1)
x0,x1=px(486,0)[0]-22,px(539,0)[0]+2;frame[90:740,x0:x1]=np.median(frame[90:740,x0:x1],0,keepdims=True)# the post between the windows, the same all the way down
sh=128*(frame*(1-tl)+tile*tl);sh=sh*(1-gl)+128*gl
sh*=1-.45*np.exp(-yy/9)# under the rolled-up shutter
cv2.imwrite(out+'/shutter-doors.webp',np.vstack([o,cv2.merge([sh,sh,sh])]).clip(0,255).astype(np.uint8),[Q,84])
# ---- for the paint screen: his crown sign drawn clean, and a globe lamp, see-through round the glow
def neon(sh,F,t,glow=1.):
    h,w=sh;pk=np.zeros((h,w),np.uint8);bl=pk.copy();S=16
    def ln(c,p):cv2.polylines(c,[np.round(F(p)*S).astype(np.int32)],False,255,max(1,round(t)),cv2.LINE_AA,4)
    for p in([(1447,569),(1490,748),(1835,748),(1885,570)],[(1462,562),(1565,655),(1650,492)],[(1672,492),(1758,655),(1870,562)]):ln(pk,p)
    for cx,cy in((1438,541),(1660,464),(1892,541)):ln(pk,[(cx+27*np.cos(i/20*np.pi),cy+27*np.sin(i/20*np.pi)) for i in range(41)])
    ln(bl,[(1488,793),(1836,793)]);o=np.zeros((h,w,3),f)
    for c,deep,core in((pk,(120,40,255),(235,215,255)),(bl,(235,205,40),(255,255,225))):
        e=c.astype(f)/255;G=lambda s:cv2.GaussianBlur(e,(0,0),s);body=cv2.GaussianBlur(e,(0,0),t*.22);wide=cv2.GaussianBlur(cv2.dilate(e,np.ones((3,3))),(0,0),t*.55)
        o+=(np.clip(wide*1.25,0,1)*.95+G(t*2.2)*1.5*glow+G(t*7)*1.6*glow)[...,None]*np.array(deep,f);o+=np.clip(body*1.15-.25,0,1)[...,None]*(np.array(core,f)-np.array(deep,f)*.6)
    return o
def cut(n,rgb,q=88):
    al=rgb.max(2,keepdims=True).clip(0,255);cv2.imwrite(f'{out}/ui/{n}.webp',np.concatenate([(rgb/np.maximum(al,1)*255).clip(0,255),al],2).astype(np.uint8),[Q,q])
sc=.52;cut('neon',neon((300,390),lambda p:np.array([((u-1290)*sc,(v-340)*sc) for u,v in p]),7))
w,h=240,300;yy,xx=np.mgrid[0:h,0:w].astype(f);d=np.hypot(xx-120,yy-196);ball=np.clip((44-d)/1.6,0,1);lamp=ball[...,None]*np.array([190,232,255],f)*(1-.16*(d/44)**4)[...,None]+((1-ball)*(.50*np.exp(-(np.maximum(d-44,0)/20))+.16*np.exp(-np.maximum(d-44,0)/46)*np.clip((118-d)/40,0,1)))[...,None]*np.array([90,165,255],f)*np.clip((118-d)/50,0,1)[...,None]
al=np.maximum(lamp.max(2),0);cord=((np.abs(xx-120)<1.6)&(yy<146)).astype(f)+((np.abs(xx-120)<9)&(yy>132)&(yy<155)).astype(f);cord=np.clip(cord,0,1)*(1-ball);col=lamp/np.maximum(al,1)[...,None]*255;al=np.maximum(al,cord*255);col=col*(1-cord[...,None])+np.array([34,40,46],f)*cord[...,None]
cv2.imwrite(out+'/ui/lamp.webp',np.dstack([col,al]).clip(0,255).astype(np.uint8),[Q,88])
