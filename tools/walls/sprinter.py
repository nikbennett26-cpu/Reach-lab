"""The owner's new purple and blue train (189709.png, 2172x724, on green), whole, with a cab at each end and one door each side.
python3 tools/walls/sprinter.py <picture.png> <old purple carriage 189633.png> docs/pieces
Makes: pass-a.webp (the train cut out, to pass by on Tracks), longsprinter* (the whole car) and sprinter* (its left end, close up) with maps and doors.
With the owner's sharper picture of the same train (190164.webp, 6144x2048, on his own background) as a fourth argument only the whole car and the passing train are made anew:
python3 tools/walls/sprinter.py <picture.png> <old purple carriage 189633.png> docs/pieces <190164.webp>
It lies dot for dot over the first one, so every number below still holds: the photo and doors are cut from it at 4096 across, the map stays 2172 across, and paint on old pieces stays where it was.
The company's logo, web address and small print are taken off. Sky, trees and rails come from the owner's own older picture."""
import sys,cv2,numpy as np
src,old,out=sys.argv[1:4];new=sys.argv[4] if len(sys.argv)>4 else None;im=cv2.imread(src).astype(np.float32);H,W=im.shape[:2];O=cv2.imread(old).astype(np.float32);rng=np.random.default_rng(5)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);G=lambda a,s:cv2.GaussianBlur(a.astype(np.float32),(0,0),s);cp=np.clip
# --- cut out
b,g,r=im[...,0],im[...,1],im[...,2];ex=g-np.maximum(b,r);inside=((yy>222)&(yy<456)&(xx>97)&(xx<2086))
al=1-cp((ex-26)/70,0,1);al=np.where(inside,1,al);solid=(al>.5).astype(np.uint8);k=cv2.connectedComponentsWithStats(solid,8);big=1+np.argmax(k[2][1:,4]);al*=G((k[1]==big).astype(np.float32),.4)>.2
al=cp(cv2.erode(al,np.ones((2,2),np.uint8))*.5+al*.5,0,1);al[al<.06]=0
g2=np.where(ex>0,np.maximum(b,r)+np.minimum(ex,4)*(inside==0),g);T=np.dstack([b,g2,r])                       # no green left on the edges, nor behind the end windows
for x0,x1 in((104,160),(2018,2072)):
    s=(xx>x0)&(xx<x1)&(yy>244)&(yy<344)&(ex>5);T[s]=(T[s].mean(1,keepdims=True)*.62+[10,11,11])
# --- the company's name off
t=np.zeros((H,W),np.uint8);l=T.min(2)
pur=(xx>940)&(xx<1196)&(yy>387)&(yy<428)&(l>95);t[pur]=1
t=cv2.dilate(t,np.ones((7,7),np.uint8));u8=T.clip(0,255).astype(np.uint8);f=cv2.inpaint(u8,t,6,cv2.INPAINT_TELEA).astype(np.float32);S=G(t,1.2)[...,None]
wide=np.dstack([G(np.where(t>0,0,T[...,c]),9)/np.maximum(G(1-t,9),.02) for c in range(3)]);f=f*.35+wide*.65+G(rng.normal(0,1,(H,W)),.7)[...,None]*3.4
T=T*(1-S)+f*S
a=cp(np.minimum(np.minimum(xx-1572,1816-xx)/5,np.minimum(yy-368,441-yy)/3),0,1)[...,None];bay=T.copy()            # the logo: the same panel one and two bays along, rivets and all
for n in(1,2):o=int(round(116.6*n));x0=1569+int(116.6*(n-1));bay[366:444,x0:x0+125]=T[366:444,x0-o:x0-o+125]
T=T*(1-a)+bay*a
# --- the train going by: over the wall, with the dark under it and a soft shadow round it
def low(a):return (yy>456)&(yy<a)&(xx>96)&(xx<2088)
under=G((low(566)).astype(np.float32),3)*.80;halo=G(np.pad(al,60)[60:-60,60:-60],7)*.34;A=1-(1-al)*(1-np.maximum(under,halo));C=T*(al/np.maximum(A,1e-3))[...,None]
C=np.where(al[...,None]>.985,T,C);X0,X1,Y0,Y1=18,2156,148,604
HI=None
if new:exec(open(__file__.replace('sprinter.py','sprinter_new.py')).read())
cv2.imwrite(out+'/pass-a.webp',np.dstack([C,A*255])[Y0:Y1,X0:X1].clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,88])
# --- both doors as wide as each other (94), so one doorway does for both
mapx=xx.copy()
def widen(a0,a1,b0,b1,pad):
    r=(yy>=219)&(yy<456);px=np.array([b0-pad,b0,b1,b1+pad],float);sx=np.array([b0-pad,a0,a1,b1+pad],float);s=(xx>=b0-pad)&(xx<=b1+pad)&r;mapx[s]=np.interp(xx[s],px,sx)
widen(191,289,193,287,9);widen(1910.5,1995.5,1906,2000,9)
T=cv2.remap(T.astype(np.float32),mapx,yy,cv2.INTER_CUBIC)
# --- behind it: the owner's own sky, trees and rails; the next carriage's gangway at both ends
B=np.zeros_like(T);sky=O[0:63];hz=172
B[hz-63:hz]=sky;B[:hz-63]=sky[:1];fl=sky[::-1];B[hz:hz+63]=fl;B[hz+63:470]=np.array([38,42,44],np.float32);B[hz:hz+80]*=(1-.8*cp((np.arange(80)-20)/50,0,1))[:,None,None]
gr=O[683:724];B[588:588+len(gr)]=gr;n=G(rng.normal(0,1,(H,W)),1.2)*9;d=cp((yy-470)/118,0,1)
sh=(np.dstack([30+22*d,33+25*d,36+28*d])+n[...,None]);m=((yy>=456)&(yy<589))[...,None];B=np.where(m,sh,B)
k=cp((yy-586)/14,0,1)*cp((640-yy)/20,0,1);B*=(1-.42*(yy>=588)*np.exp(-np.maximum(yy-588,0)/16)*cp(np.minimum(xx-60,2110-xx)/40,0,1))[...,None]
al2=al.copy();P=B*(1-al2[...,None])+T*al2[...,None]
j=((np.abs(xx-35)<7)|(np.abs(xx-2138)<7))&(yy>206)&(yy<470);P[j]=P[j]*(1-al2[j][...,None])*.0+P[j]*al2[j][...,None]+np.array([15,15,16],np.float32)*(1-al2[j][...,None])
for x0,x1,f in((0,36,2103),(2137,W,35)):
    w=x1-x0;q=T[:,f:f+w];qa=al[:,f:f+w,None];P[:,x0:x1]=P[:,x0:x1]*(1-qa)+q*qa
if HI is not None:P=cv2.resize(HI,(W,H),interpolation=cv2.INTER_AREA)
# --- inside the doorway: this train's own lobby, after the owner's photo of one with its door open: pale lilac lining, black rubber, the same single door across from it
def inside(ww,hh,s,flip):
    k=4;W_,H_=94*k*2,int(94*k*2*hh/ww);u=W_/94.;C=np.zeros((H_,W_,3),np.float32);yv,xv=np.mgrid[0:H_,0:W_]/u;hc=H_/u
    C[:]=np.array([188,176,172],np.float32);C*=(.62+.34*np.exp(-((yv-14)/60)**2)+.10*(1-yv/hc))[...,None]
    def put(a,b,c,d,col,rad=0.,soft=.35,al_=1.):
        qx=np.abs(xv-(a+c)/2)-(c-a)/2+rad;qy=np.abs(yv-(b+d)/2)-(d-b)/2+rad;t=np.hypot(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0)-rad;m=(np.clip(.5-t/soft,0,1)*al_)[...,None];C[:]=C*(1-m)+np.asarray(col,np.float32)*m
    put(-5,-5,99,9,(120,116,114));put(0,9,94,10,(48,46,46))                      # the panel over the door
    put(14,16,80,hc-15,(42,40,40),1.5);put(16.5,18.5,77.5,hc-16,(150,142,140),1.);put(16.5,18.5,18.2,hc-16,(196,188,184),.5);put(76.4,18.5,77.5,hc-16,(104,98,98),.5)  # the far door
    put(26,34,68,122,(38,36,36),7);x0,y0,x1,y1=[int(q*u) for q in(28,36,66,120)]
    g=cv2.resize(O[2:60,900:926] if HI is None else HI[650:850,0:88],(x1-x0,y1-y0),interpolation=cv2.INTER_CUBIC).astype(np.float32);g=g*(.80 if HI is None else .95)+18;m=np.zeros((H_,W_),np.uint8);cv2.rectangle(m,(x0+int(5*u),y0),(x1-int(5*u),y1),255,-1);cv2.rectangle(m,(x0,y0+int(5*u)),(x1,y1-int(5*u)),255,-1)
    for a,b in((x0+int(5*u),y0+int(5*u)),(x1-int(5*u),y0+int(5*u)),(x0+int(5*u),y1-int(5*u)),(x1-int(5*u),y1-int(5*u))):cv2.circle(m,(a,b),int(5*u),255,-1)
    mm=(cv2.GaussianBlur(m,(0,0),1.2)/255.)[...,None];gg_=C.copy();gg_[y0:y1,x0:x1]=g;C[:]=C*(1-mm)+gg_*mm
    put(29,138,65,140,(112,106,104),1);put(29,136.8,65,138,(202,194,190),.6)      # its pull
    put(4.5,30,8,hc-30,(60,150,170) if 0 else (70,158,196),1.6);put(5.2,31,6.2,hc-31,(150,214,236),.5,al_=.8)       # a grab rail
    put(84,26,91,33.5,(92,120,38),.8);put(85.2,27.4,89.8,28.6,(190,206,170),.3,al_=.8);put(85.2,30.,88.6,31.,(190,206,170),.3,al_=.8)      # a small green sign, no words
    put(-5,hc-15,99,hc+5,(52,48,47));put(-5,hc-15.6,99,hc-14.6,(24,22,22));put(-5,hc-4.6,99,hc-2.2,(60,176,214))       # floor and the yellow strip at the step
    C*=1+(cv2.GaussianBlur(rng.normal(0,1,(H_,W_)),(0,0),1.6)*.035)[...,None]
    C=cv2.GaussianBlur(C,(0,0),u*.28);N=cv2.resize(C,(ww,hh),interpolation=cv2.INTER_AREA);return (N[:,::-1] if flip else N).copy()
# --- its shape, in picture dots
def make(nm,x0,y0,w,h,s,hs=0):
    OW,OH=int(round(w*s)),int(round(h*s));M=np.float32([[1/s,0,x0+.5/s-.5],[0,1/s,y0+.5/s-.5]]);warp=lambda a,i=cv2.INTER_CUBIC:cv2.warpAffine(a.astype(np.float32),M,(OW,OH),flags=i|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
    I=warp(P);
    if s>1.3:I=I+(I-np.dstack([G(I[...,c],1.9) for c in range(3)]))*.75+G(rng.normal(0,1,(OH,OW)),.8)[...,None]*4.2          # a close-up: a little crisper, with the grain of a photo
    v,u=np.mgrid[0:OH,0:OW].astype(np.float32);X=u/s+x0;Y=v/s+y0;g=lambda a,q:cv2.GaussianBlur(a.astype(np.float32),(0,0),q*s)
    def box(a,b,c,d,e=1.,rad=0):
        qx=np.abs(X-(a+c)/2)-(c-a)/2+rad;qy=np.abs(Y-(b+d)/2)-(d-b)/2+rad;t=np.hypot(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0)-rad;return cp(.5-t/e,0,1)
    line=lambda a,c,w:np.exp(-((a-c)/w)**2);z=np.zeros((OH,OW),np.float32);glass=z.copy();seal=z.copy();door=z.copy();gap=z.copy()
    for a,b,c,d,rad in PANES:
        i=box(a+2,b+2,c-2,d-2,1.,rad);o=box(a-1.5,b-1.5,c+1.5,d+1.5,1.,rad+3)
        if a!=313:glass=np.maximum(glass,i)
        seal=np.maximum(seal,o*(1-i))
    for a in(193,1906):door=np.maximum(door,box(a,225,a+94,454.5,1.));gap=np.maximum(gap,box(a-2.2,222.5,a+96.2,455,1.,1)*(1-box(a,225,a+94,454.5,1.)))
    m=box(98,177.5,2083.5,454.5,1.,1);roof=(Y<217)
    ed=warp(al,cv2.INTER_LINEAR);m*=np.where(roof,cp((g(ed,1.2)-.9)*12,0,1)*box(100,176,2080,230,1.),1)
    for q in((186,150,299,177),(1878,150,1988,177),(134,356,160,391),(2008,354,2031,386)):m*=1-box(*q,1.,2)
    m*=1-cp(.5-(np.hypot(X-1229,Y-376)-10),0,1)
    b,gg,r=[g(I[...,c],.9) for c in range(3)];mn=np.minimum(np.minimum(r,gg),b);cl=np.where((r>225*0+190)&(gg>95)&(b<90),3,np.where((gg>110)&(b>110)&(r<110),4,np.where(mn>150,0,np.where((r<62)&(b>r+35),1,2)))).astype(np.uint8);cl=cv2.medianBlur(cl,2*int(1.6*s)+3);cl=np.where(Y<200,5,np.where(Y<216.5,6,cl))
    l=I.mean(2);oth=cp(np.maximum((glass+seal)*4,gap*4),0,1);n=np.ones_like(z);K=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*int(2.3*s)+1,)*2)
    light=np.where(Y<216.5,np.interp(Y,[176,182,192,200,214],[1.02,1.1,1.0,.92,.86]),1).astype(np.float32)*(1-.22*cp((Y-440)/14,0,1))
    for c in range(7):
        q=((cl==c)&(oth<.05)&(m>.5)).astype(np.float32);w_=np.where(q>0,l/light,0);S=6;loc=g(w_,S)/np.maximum(g(q,S),1e-3);e=cv2.erode(q,K)>0;n[e]=(l/light/np.maximum(loc,7))[e]*1.
    amp=np.where(np.isin(cl,(1,)),.55,np.where(cl==2,.8,1.)).astype(np.float32);hp=(cp(n,.45,1.6)-1);hp=(hp-g(hp,3.2))*g(amp,.6)
    for q in((195,226,286,246),(1908,226,1998,246),(200,400,226,432),(1958,406,1984,434),(1000,226,1018,250),(2010,392,2080,424),(227,350,248,374),(1944,350,1964,374),(98,384,164,412)):hp*=1-g(box(*q),1.)*(.92 if q[0]!=98 else .4)
    shade=light*cp(1+hp*1.05,.5,1.35)*(1-.30*cp(seal,0,1))*(1-.55*cp(gap,0,1))
    D0=door>.5;d=cv2.distanceTransform(D0.astype(np.uint8),cv2.DIST_L2,5)/s;shade*=1-.30*np.where(D0,np.exp(-d/2.8),0);shade*=1-.20*D0*np.exp(-cp(Y-225,0,999)/4);shade*=1-.35*np.exp(-cp(455-Y,0,999)/1.8);shade*=1-.12*line(Y,217.5,1.6)
    hole=cp(-g(hp,.35)*2.6-.12,0,1);tip=cp(g(hp,.4)*2.4-.08,0,.5);reach=(1-hole*.8)*(1-.62*cp(gap,0,1));lip=line(Y,218,1.6)
    high=.5-g(hole,.5)*.35+tip*.55-.18*g(gap,.5)-.10*g(door,.7)+.10*g(seal,.5)-.10*g(glass,.7)+.14*g(lip,.5)
    z1=cp(g(cv2.dilate((m>.02).astype(np.float32),np.ones((7,7),np.uint8)),.8),0,1);shade=1+(shade-1)*z1;reach=1+(reach-1)*z1;high=.5+(high-.5)*z1
    U=lambda a:np.clip(a*255+.5,0,255).astype(np.uint8);g3=lambda a:cv2.merge([U(a)]*3)
    mp=[g3(m),g3(np.clip(shade*.5,0,1)),g3(np.clip(reach,.05,1)),g3(np.clip(high,0,1))]
    if hs:                                                                  # the photo and its doors, sharper than the map
        s=hs;OW,OH=int(round(w*s)),int(round(h*s));q=HI.shape[1]/W;M=np.float32([[q/s,0,(x0+.5/s)*q-.5],[0,q/s,(y0+.5/s)*q-.5]]);I=cv2.warpAffine(cv2.GaussianBlur(HI,(0,0),.42*q/s),M,(OW,OH),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
        v,u=np.mgrid[0:OH,0:OW].astype(np.float32);X=u/s+x0;Y=v/s+y0
    # doors: one leaf at each doorway, and the inside of the train behind it
    Q=I.copy();lv=[]
    for n_,(a,pn) in enumerate(((193,(201.9,253,271.4,346)),(1906,(1921,252,1985,346)))):
        X_0,X_1,Y_0,Y_1=[int(round(q)) for q in((a-x0)*s,(a+94-x0)*s,(225-y0)*s,(454.5-y0)*s)]
        if X_1>OW or X_0<0:continue
        L=I[Y_0:Y_1,X_0:X_1].copy();gl=box(pn[0]+2,pn[1]+2,pn[2]-2,pn[3]-2,1.,9)[Y_0:Y_1,X_0:X_1];sat=cp((np.abs(L-L.mean(2,keepdims=True)).max(2)-22)/20,0,1);pale=cp((L.min(2)-105)/40,0,1);lv.append(np.dstack([L,255*(1-gl*.40*(1-np.maximum(sat,pale)))]))
        hh,ww=Y_1-Y_0,X_1-X_0;N=inside(ww,hh,s,n_);yv,xv=np.mgrid[0:hh,0:ww]/s;e=np.minimum(xv,(ww-1)/s-xv);N=N*((1-.80*np.exp(-(e/3.4)**2))*(1-.66*np.exp(-yv/6.))*(1-.35*np.exp(-((hh-1)/s-yv)/2.4)))[...,None];k_=int(round(2*s));Q[Y_0-k_:Y_0,X_0:X_1]=Q[Y_0-k_:Y_0,X_0:X_1]*.18+3;Q[Y_0-k_:Y_1,X_0-k_:X_0]=Q[Y_0-k_:Y_1,X_0-k_:X_0]*.18+3;Q[Y_0-k_:Y_1,X_1:X_1+k_]=Q[Y_0-k_:Y_1,X_1:X_1+k_]*.18+3;Q[Y_0:Y_1,X_0:X_1]=N*.80;print(nm,'door',X_0,X_1,Y_0,Y_1)
    cv2.imwrite(f'{out}/{nm}-doors.webp',np.hstack(lv).clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,92]);cv2.imwrite(f'{out}/{nm}.webp',Q.clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,86 if hs else 90])
    cv2.imwrite(f'{out}/{nm}-map.webp',np.vstack(mp),[cv2.IMWRITE_WEBP_QUALITY,86])
    cv2.imwrite(f'/tmp/tr/{nm}.png',I.clip(0,255));print(nm,OW,OH,'yellow box',((147-x0)*s,(375-y0)*s),((2019-x0)*s,(371-y0)*s),'roof',(177-y0)*s,(200-y0)*s)
    return m,shade,high
PANES=[(104,244,160,342,12),(201.9,253,271.4,346,9),(313,252,376,347,11),(1921,252,1985,346,9),(2019,253,2071,344,9)]+[(a,252,b,347,6) for a,b in((563,675),(697,809),(830,934),(954,1062),(1083,1187),(1207,1310),(1331,1432),(1451,1549),(1567,1664),(1684,1783),(1800,1894))]
make('longsprinter',0,112,2172,517,1.,4096/2172 if new else 0)
if not new:make('sprinter',82,124,660,495,1448/660)
