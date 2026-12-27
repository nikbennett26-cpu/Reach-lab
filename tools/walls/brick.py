"""Only the cream brick and the red foot take paint: his word (774). A painted brick wall under a fire escape, from the owner's picture (190139.png): cream brick with a dark red foot, boards and windows over it, an ice box and a rolling shutter.
python3 -I tools/walls/brick.py <picture> <folder>/painted_worn_brick_disp_4k.png docs/pieces
Writes brick.webp, brick-map.webp (paintable, light and shade, reach, height), brick-glow.webp (green: the sun that falls through the fire escape and the trees), scan-brick.webp (each material's own surface), night-brick.webp and the button picture on the end of walls-24.webp.
The bumps are Poly Haven's Painted Worn Brick (CC0, the owner sent it), laid course by course on the courses of his picture, so its joints fall on his. Sunlight is light and lies over the paint; the red foot, the white patch and the rust are colour."""
import sys
import cv2, numpy as np
src,disp,out=sys.argv[1:4];f4=np.float32;im=cv2.imread(src);H,W=im.shape[:2];f=im.astype(f4);b,g,r=f[...,0],f[...,1],f[...,2];V=f.max(2);l=f.mean(2)
yy,xx=np.mgrid[0:H,0:W].astype(f4);cp=np.clip;S=8;K=lambda w,h:np.ones((h,w),np.uint8)
G=lambda a,s,t=None:cv2.GaussianBlur(a.astype(f4),(0,0),s,sigmaY=t or s);st=lambda v,a,c:(lambda t:t*t*(3-2*t))(cp((v-a)/(c-a),0,1));u8=lambda a:cp(a*255+.5,0,255).astype(np.uint8);g3=lambda a:cv2.merge([u8(a)]*3)
def poly(P):q=np.zeros((H*2,W*2),np.uint8);cv2.fillPoly(q,[np.int32(f4(P)*2*S)],255,cv2.LINE_AA,3);return cv2.resize(q,(W,H),interpolation=cv2.INTER_AREA).astype(f4)/255
R=lambda a,c,d,e:poly([[a,c],[d,c],[d,e],[a,e]]);mx=lambda *a:np.maximum.reduce(a)
def line(P,w):q=np.zeros((H*2,W*2),np.uint8);cv2.polylines(q,[np.int32(f4(P)*2*S)],False,255,w,cv2.LINE_AA,3);return cv2.resize(q,(W,H),interpolation=cv2.INTER_AREA).astype(f4)/255
# ---- the parts
FOOT=807;ice=poly([[0,556],[154,556],[154,796],[110,818],[0,818]]);pipe=R(169,334,179.5,FOOT+2);gate=R(1612,256,W,FOOT+2);slats=R(1634,326,W,798);win1=R(253,0,414,174);win2=R(650,0,811,176);panes=mx(R(287,0,392,40),R(289,54,391,152),R(677,0,785,40),R(677,50,785,90))
side=R(100,0,1000,235)*(1-mx(win1,win2));red=R(155,720.5,1612,FOOT)*(1-ice)*(1-pipe);wall=R(14,234,1612,FOOT)*(1-ice)*(1-pipe);cream=wall*(1-red)
# ---- what stays clean: duct, fire escape, coolers, cables, leaves
duct=mx(poly([[12,60],[26,55],[90,55],[106,66],[107,134],[93,136],[93,244],[158,244],[189,252],[189,322],[175,328],[85,326],[30,297],[10,250]]),R(0,0,14,560),poly([[52,312],[104,322],[96,362],[76,362]]),R(128,322,152,352),line([[99,100],[104,205],[125,230],[200,252]],7),line([[212,276],[210,325],[186,337],[60,332]],5),R(195,244,232,278))
esc=mx(poly([[1008,0],[W,0],[W,205],[1622,205],[1545,232],[1000,232],[994,214],[1004,150]]),line([[1036,0],[1000,58],[985,170],[971,238],[925,246]],8),R(1011,170,1030,332),poly([[1030,176],[1052,176],[1027,310],[1013,310]]),R(1529,170,1549,334),poly([[1600,180],[1624,180],[1551,310],[1536,310]]))
cool=mx(R(682,87,778,161),R(720,155,737,191),R(5,507,137,557))
band=(yy>228)&(yy<284)&(xx>228)&(xx<1612);bh=cv2.morphologyEx(cv2.morphologyEx(l,cv2.MORPH_CLOSE,K(5,15))-l,cv2.MORPH_OPEN,K(25,1));wire=cp((G(bh,1.4,.5)-20)/16,0,1)*band*(yy>236+0*xx)
# joints are dark and level too: a cable is what hangs together over a long way
n,lab,sts,_=cv2.connectedComponentsWithStats((wire>.35).astype(np.uint8),connectivity=8);keep=np.isin(lab,[i for i in range(1,n) if sts[i,2]>70]);wire*=G(cv2.dilate(keep.astype(np.uint8),K(5,3)),.6)
leaf=cp(G(((g>b*1.45)&(xx<135)&(yy<64)).astype(f4),1.)*2.4,0,1)
m=wall*(1-duct)*(1-esc)*(1-cool)*(1-cp(wire*1.2,0,1))*(1-leaf)
# ---- the sun through the fire escape and the trees, against the open shade next to it. Light, so it lies over the paint however thick
C=cv2.morphologyEx(V,cv2.MORPH_CLOSE,K(7,5));C=cv2.bilateralFilter(cv2.medianBlur(C.astype(np.uint8),5).astype(f4),9,16,4)
D=np.ones((H,W),f4);warm=st(r/np.maximum(b,1),1.10,1.19)
cr=C/207.;D=np.where(cream>.5,cr,D);pat=G(R(212,498,306,616),1.5);D=D*(1-pat)+G(np.where(pat>.02,1,D),14)*pat
sr=cv2.morphologyEx(V,cv2.MORPH_CLOSE,K(3,21));sr=cv2.bilateralFilter(cv2.medianBlur(sr.astype(np.uint8),5).astype(f4),9,18,4)/182.;D=np.where(side>.5,sr,D)
raw=cp(np.where(D>1,D,1),1,1.6);sun=np.where(side>.5,(D-1)*.95,(D-1)*2.1);D=np.where((side>.5)&(D<1),np.maximum(D,.93),D);lit=np.where(D>1.02,1+cp(sun,0,.46),cp(D,.72,1.02)**1.25)
rust=cp(((r-b)-52)/20,0,1)*cream*(V<225);lit=np.where(rust>.4,np.maximum(lit,.97),lit);lit=np.where(m>.02,lit,1);lit=np.where(mx(red,gate,ice,pipe,win1,win2)>.5,.97,lit)
lit*=1-.12*red*np.exp(-cp(FOOT-yy,0,999)/16);lit=G(lit,.8)
# ---- his courses, traced: a joint every 13 dots, followed across the wall where it wanders
hp=l-G(l,4);use=(cream>.9)&(wire<.05)&(duct<.05);w=use.astype(f4);p=(hp*w).sum(1)/np.maximum(w.sum(1),1);w=(red>.9).astype(f4);p=np.where((yy[:,0]>722)&(yy[:,0]<FOOT),(hp*w).sum(1)/np.maximum(w.sum(1),1)*2.,p);p=np.convolve(p,[.25,.5,.25],'same')
def snap(y,k=3):i=int(round(y));q=p[i-k:i+k+1]+np.abs(np.arange(-k,k+1))*.12;return i-k+int(np.argmin(q))
Y=[454]
while Y[-1]+13<FOOT-6:Y.append(snap(Y[-1]+13.06,2))
while Y[0]-13>232:Y.insert(0,snap(Y[0]-13.06,2))
Y=np.array(Y,f4);xs=np.arange(20,1610,40);off=np.zeros((len(Y),len(xs)),f4)
for i,y in enumerate(Y):
    for j,x in enumerate(xs):
        q=hp[int(y)-2:int(y)+3,max(14,x-30):x+30].mean(1)+np.abs(np.arange(-2,3))*.5;off[i,j]=np.argmin(q)-2
off=cv2.GaussianBlur(off,(0,0),2.2,sigmaY=.7);off=np.stack([np.interp(np.arange(W),xs,o) for o in off]);J=Y[:,None]+off+.5;print('courses',len(Y),'pitch',np.diff(Y).min(),np.diff(Y).max(),'wander',np.abs(off).max())
J=np.vstack([J[0]-13,J,J[-1]+13,J[-1]+26]);ci=np.zeros((H,W),np.int32);fr=np.zeros((H,W),f4)
for x in range(W):q=np.interp(np.arange(H)+.5,J[:,x],np.arange(len(J)));ci[:,x]=np.floor(q);fr[:,x]=q-np.floor(q)
near_j=np.minimum(fr,1-fr)*13.;joint=np.exp(-(near_j/1.15)**2)*wall;rg=np.random.default_rng(5);wob=sum(a*(lambda q:q/q.std())(G(rg.standard_normal((H,W)),*z)) for a,z in((.6,(34,2.6)),(.5,(11,2.2))));joint*=cp(.66+.26*wob,.18,1.)      # filled with old paint in places, open in others: ruled lines looked drawn
# ---- the measured bricks, set on those courses
h=cv2.imread(disp,-1).astype(f4)/65535;h=h if h.ndim==2 else h[...,0];P=4096;SJ=np.array([9,215,420,626,830,1029,1230,1433,1636,1837,2042,2246,2457,2668,2870,3073,3272,3495,3690,3898,4105],f4)
wr=cv2.copyMakeBorder(h,400,400,400,400,cv2.BORDER_WRAP);h=h-cv2.GaussianBlur(wr,(0,0),90)[400:-400,400:-400]
def lay(X,cc,ff,blur):                                                                               # X in his dots, course and how far down it
    t=cv2.GaussianBlur(cv2.copyMakeBorder(h,40,40,40,40,cv2.BORDER_WRAP),(0,0),blur)[40:-40,40:-40];t=cv2.copyMakeBorder(t,2,12,0,4,cv2.BORDER_WRAP);o=0
    q=cv2.resize(np.random.default_rng(773).standard_normal((9,15)).astype(f4),(X.shape[1],X.shape[0]),interpolation=cv2.INTER_CUBIC);k=st(q,-.25,.25)      # two layings, one fading into the other in broad patches, so the same brick is never seen twice in a row
    for a,(dj,dx) in zip((k,1-k),((0,0),(7,1700))):
        j=(cc+dj)%20;v=SJ[j]+ff*(SJ[j+1]-SJ[j]);u=(X*204.6/13.06+dx+((cc+dj)//20)*1330.)%P;o=o+a*cv2.remap(t,u.astype(f4),(v%P+2).astype(f4),cv2.INTER_LINEAR)
    return o/h.std()
hb=lay(xx,ci,fr,6.);hb=cp(hb,-3.,1.8)
# ---- light and shade: only shape. The dapple is divided out first
q=l/np.maximum(G(np.where(wall>.5,C,l),1.2),20);loc=G(q,5);n_=cp((q-loc)/.05,-3,3);n_=n_-G(n_,3)*.4
s=np.ones((H,W),f4);re=s.copy();hi=np.full((H,W),.5,f4)
sb=(1-.27*joint)*(1+.045*hb+.030*n_);sb*=1-.13*np.exp(-((yy-718)/2.2)**2)*(yy<721);s=np.where(wall>.5,sb,s)
re=np.where(wall>.5,(1-.42*joint)*(1-.22*cp(-hb-.9,0,1.5)),re);hi=np.where(wall>.5,.5-.17*joint+.045*hb+.012*n_+.05*red,hi)
def med(a,k):return np.sort(np.stack([np.roll(a,i,1) for i in range(-(k//2),k//2+1)]),0)[k//2]
def rows(mask,x0,x1,y0,y1,dark,lo,flat):                                                              # boards and slats: their own edges, taken along the row so nothing but shape stays
    a=med(l/np.maximum(np.where(side>.5,raw,1),.5),41)[y0:y1,x0:x1];t=G(cv2.dilate(a,K(1,23)),1,6);u=G(cv2.erode(a,K(1,23)),1,6);z=cp((a-u)/np.maximum(t-u,14),0,1);M=mask[y0:y1,x0:x1]>.5
    s[y0:y1,x0:x1]=np.where(M,cp(a/t*flat+1-flat,dark,1.04),s[y0:y1,x0:x1]);hi[y0:y1,x0:x1]=np.where(M,.34+.30*z,hi[y0:y1,x0:x1]);re[y0:y1,x0:x1]=np.where(M,lo+(1-lo)*st(z,.05,.55),re[y0:y1,x0:x1])
rows(side,100,1000,0,236,.42,.42,.92);rows(slats,1634,W,326,798,.40,.40,.95)
# windows: black frames are colour. Glass lies back, and the frame throws a little shade on it
for a in(win1,win2):
    fm=a*(1-panes);d=cv2.distanceTransform((panes>.5).astype(np.uint8),cv2.DIST_L2,5);s=np.where(panes*a>.5,1-.34*np.exp(-cp(d-1,0,99)/4),s);s=np.where(fm>.5,.86+.05*cp(n_,-2,2),s);hi=np.where(panes*a>.5,.36,np.where(fm>.5,.58+.02*cp(n_,-2,2),hi))
post=gate*(1-slats);s=np.where(post>.5,.88+.05*n_,s);s*=1-.35*post*np.exp(-((xx-1622)/2.)**2)*(yy>328);hi=np.where(post>.5,.56+.02*n_,hi)
px=(xx-174.2)/5.2;s=np.where(pipe>.5,.60+.44*np.sqrt(cp(1-(px+.25)**2*.75,0,1)),s);hi=np.where(pipe>.5,.62-.10*px*px,hi)
# the ice box: a lid with a lip, a face, and its side turned away from the light
bx=np.ones((H,W),f4);bx*=1-.24*poly([[124,556],[154,556],[154,796],[108,818],[108,684]]);bx*=1-.10*R(0,684,109,818)
for L_,w_,k in(([[0,563],[114,563],[96,677],[0,677]],3,.45),([[0,684],[108,684],[108,817]],3,.28),([[0,559],[126,559],[108,684]],2,.25),([[0,811],[108,811]],2,.25)):bx*=1-k*line(L_,w_)
s=np.where(ice>.5,bx,s);hi=np.where(ice>.5,.55-.10*(1-bx),hi)
def cast(a,dx,dy,k,soft):global s;t=G(cv2.warpAffine(a,f4([[1,0,dx],[0,1,dy]]),(W,H)),soft);s=s*(1-k*cp(t-a,0,1)*(mx(wall,side)>.5))   # a little shade beside what stands out: the photo's own is colour to the paint
cast(pipe,3,1,.30,1.6);cast(ice,5,2,.42,3.);cast(mx(win1,win2),1,4,.32,2.);cast(cool,3,5,.30,2.5);cast(gate,-4,1,.34,2.2)
near=cp(G(cv2.dilate((m>.02).astype(f4),K(9,9)),1.5),0,1);s=1+(s-1)*near;re=1+(re-1)*near;hi=.5+(hi-.5)*near
cv2.imwrite(out+'/brick.webp',im,[cv2.IMWRITE_WEBP_QUALITY,90])
cv2.imwrite(out+'/brick-map.webp',np.vstack([g3(m),g3(cp(s,.12,1.2)*.5),g3(cp(re,.05,1)),g3(cp(hi,0,1))]),[cv2.IMWRITE_WEBP_QUALITY,86])
w2,h2=W//2,H//2;cv2.imwrite(out+'/brick-glow.webp',np.vstack([cv2.resize(cv2.merge([u8(lit*0),u8(lit*.5),u8(lit*0)]),(w2,h2),interpolation=cv2.INTER_AREA),np.full((h2,w2,3),255,np.uint8)]),[cv2.IMWRITE_WEBP_QUALITY,95])
# night: one window with a light on. Blue here says how much sun is painted into the picture, to be taken out again
L=R(678,0,785,87)*.9*(1-cool);L=np.maximum(G(L,.7),G(L,9)*.16);sn=cp(G((raw-1)*(np.maximum(cream,side)>.5)*(1-esc),.7),0,.7);cv2.imwrite(out+'/night-brick.webp',np.dstack([sn,sn*0,L])*255,[cv2.IMWRITE_WEBP_QUALITY,90])
# ---- each material's own surface, once over the whole wall. Catch on top, light below
N=2560;up=lambda a,i=cv2.INTER_LINEAR:cv2.resize(a.astype(f4),(N,N),interpolation=i);Yn,Xn=np.mgrid[0:N,0:N].astype(f4);Xp=(Xn+.5)*W/N;Yp=(Yn+.5)*H/N;cc=np.zeros((N,N),np.int32);ff=np.zeros((N,N),f4);JJ=np.stack([np.interp((np.arange(N)+.5)*W/N,np.arange(W),q) for q in J])
for x in range(N):q=np.interp(Yp[:,0],JJ[:,x],np.arange(len(J)));cc[:,x]=np.floor(q);ff[:,x]=q-np.floor(q)
hb=cp(lay(Xp,cc,ff,3.2),-3.6,2.2);jn=np.exp(-(np.minimum(ff,1-ff)*13./.8)**2);d=np.zeros((N,N),f4);d[1:-1]=hb[2:]-hb[:-2]                      # lit from above: a slope that faces up is bright
bc=.55+.115*cp(hb,-3,1.6)-.12*jn*up(cp(.66+.26*wob,.18,1.));bl=.5+.115*cp(d/d.std(),-2.6,2.6)*.62+.012*hb;CM=355.6
def tile(name,k=1.,dx=0,dy=0):
    t=cv2.imread(f'{out}/scan-{name}.webp',0).astype(f4)/255;n=t.shape[1];X=Xn*CM/N;Yc=Yn*200/N;return [cv2.remap(cv2.copyMakeBorder(a,0,2,0,2,cv2.BORDER_WRAP),((X/100*k+dx)%1*n).astype(f4),((Yc/100*k+dy)%1*n).astype(f4),cv2.INTER_LINEAR) for a in(t[:n],t[n:])]
C_,L_=np.full((N,N),.56,f4),np.full((N,N),.5,f4)
for a,(c,e) in((wall,(bc,bl)),(slats,tile('shutter')),(np.maximum(post,ice),tile('metal',1,.3,.2))):w=cp(up(a),0,1);C_=C_*(1-w)+c*w;L_=L_*(1-w)+e*w
w=up(wall)>.5;print('catch',C_[w].mean(),C_[w].std(),'light',L_[w].mean(),L_[w].std());cv2.imwrite(out+'/scan-brick.webp',np.vstack([u8(C_),u8(L_)]),[cv2.IMWRITE_WEBP_QUALITY,50])
t=cv2.imread(out+'/walls-24.webp')[:,:5280];cv2.imwrite(out+'/walls-24.webp',np.hstack([t,cv2.resize(im[140:830,500:1420],(240,180),interpolation=cv2.INTER_AREA)]),[cv2.IMWRITE_WEBP_QUALITY,88])
q=f.copy();q[...,1]*=.4+.6*m;q[...,2]=q[...,2]*m+255*(1-m);cv2.imwrite('/tmp/tr/bk.png',np.vstack([np.hstack([q,g3(cp(s,0,1.2)*.5)]),np.hstack([g3(lit*.5),g3(hi)])]));cv2.imwrite('/tmp/tr/bk2.png',np.hstack([u8(C_[1300:1900,900:1700]),u8(L_[1300:1900,900:1700])]))
