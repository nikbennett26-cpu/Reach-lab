# Restocks the shop behind the shutter with the app's own plain cans, in the paint rack's own order (the owner: "The order is different in the shop too").
# Since 7.99.691 the shelves are lit by one strip light instead of three hanging globes ("further away from it is darker and the light should react with the tins"): the whole rack is
# rendered under it in ../shop/racklight.py, so shoulders shine, shelves throw shadows and the lower rows are dimmer. The pile of cans on the counter and its box are gone, at his request.
# Used by shopfront.py. His shelves have eight rows and room for sixty columns, just like the rack: metallics on the shelf at the side, then the sixty colours
# from left to right, pale at the top and dark at the bottom. One can for each colour, no labels and no drawings.
import re,glob,random,cv2,numpy as np
f=np.float32
lin=lambda v:np.where(v<=.04045,v/12.92,((np.maximum(v,0)+.055)/1.055)**2.4).astype(f);pic=lambda v:np.where(v<=.0031308,v*12.92,1.055*np.maximum(v,1e-9)**(1/2.4)-.055).astype(f)
hexv=lambda c:np.array([int(c[i:i+2],16)/255 for i in(5,3,1)],f)
PX=120;S1=1.03*PX;TP=1.495*np.cos(np.radians(5))*PX;RP=.228*PX# one cell, one shelf and half a can in the renders
# half the width of a can at each height, in shares of its radius
PROF=[(0,.94),(.012,.985),(.030,.985),(.046,1),(.86,1),(.90,.985),(.94,.93),(.978,.80),(1.0,.66),(1.022,.62),(1.026,.50),(1.03,.33),(1.125,.33),(1.137,.29),(1.142,0)]
# the tins with their lids on (one of each pair since 7.99.742), as in racklight.py
PROF2=[(0,.90),(.006,.935),(.02,.935),(.026,.91),(.035,.935),(.846,.935),(.862,.92),(.872,.90),(.884,.90),(.892,.95),(1.228,.95),(1.236,.93),(1.243,.90),(1.247,.80),(1.252,0)]
band=lambda u:np.where(np.abs(u)<1.02,.50+.95*np.exp(-((u+.36)/.20)**2)+.34*np.exp(-((u-.56)/.10)**2)-.34*np.clip(np.abs(u),0,1)**6,.5)# what bare metal mirrors of the room, as in rackmix.py
class Cans:
    """one can at a time out of the renders in tools/shop/racklight.py, as it looks on its own shelf (0 the top one), dyed, with its outline"""
    def __init__(s,src):
        rd=lambda n:lin(cv2.imread(f'{src}/{n}.png',-1)[:,:,:3].astype(f)/65535);s.H=rd('e').shape[0]+6;low=lambda q:np.vstack([q,q[-1:].repeat(6,0)]);s.w,s.k,s.m,s.e=(low(rd(n)) for n in('w','k','m','e'))# the camera sits a hair too high: the lowest lip is cut by six dots
        s.h0,s.h1=round(1.27*PX),round(.012*PX);h=s.h0+s.h1;s.x=round(RP)+3;z=(np.arange(h,0,-1)-s.h1-.5)/PX/np.cos(np.radians(5));xs=np.arange(-s.x,s.x)+.5;s.al=[]
        for P in(PROF,PROF2):r=np.interp(z,[q[0] for q in P],[q[1] for q in P])*RP;r[z<0]=RP*np.sqrt(np.clip(1-(z[z<0]/.020)**2,0,1))*P[0][1];s.al.append(np.clip(r[:,None]-np.abs(xs)[None]+.5,0,1).astype(f))
    def foot(s,row):return s.H-(8-row-1)*TP-.105*np.cos(np.radians(5))*PX-.062*np.sin(np.radians(5))*PX# where the cans of a shelf stand, in the renders
    def tile(s,im,row):b=s.H-(7-row)*TP;return im[max(0,round(b-TP)):round(b)]
    def get(s,i,row,col,met,w,h,gain=1.):
        i%=12;cx=(i//2+.5)*S1+(-.245 if i%2==0 else .245)*PX;y=round(s.foot(row));x=round(cx);sl=(slice(y-s.h0,y+s.h1),slice(x-s.x,x+s.x));K,W,M=s.k[sl],s.w[sl],s.m[sl];a=s.al[i%2==i//2%2]# the lidded one stands left in one place, right in the next
        if K.shape[1]<a.shape[1]:return s.get(i+2,row,col,met,w,h,gain)
        c=lin(hexv(col));B=(W-K).clip(0,2);im=K+((M-K).clip(0,2).mean(2,keepdims=True)*.95+B.mean(2,keepdims=True)*.44)*band((np.arange(a.shape[1])+.5-s.x)/RP).astype(f)[None,:,None]*c*1.42 if met else K+B*c*1.16
        q=np.dstack([im*gain*a[...,None],a]);return cv2.resize(q,(w,h),interpolation=cv2.INTER_AREA if w<q.shape[1] else cv2.INTER_LINEAR)
def over(dst,q,x,y,k=1.):# paste a can with its outline, whole pixels, clipped
    h,w=q.shape[:2];X0,Y0=max(0,x),max(0,y);X1,Y1=min(dst.shape[1],x+w),min(dst.shape[0],y+h)
    if X1<=X0 or Y1<=Y0:return
    q=q[Y0-y:Y1-y,X0-x:X1-x];dst[Y0:Y1,X0:X1]=dst[Y0:Y1,X0:X1]*(1-q[...,3:])+q[...,:3]*k
# the strip light: one long line from x0 to x1 at height y, about sixty centimetres in front of the shelves. 37.2 dots of this picture are one unit of the renders (17.6 cm)
STRIP=(392,1818,152);U=37.2;TINT=np.array([1.0,1.0,1.0],f)
def ends(x,y,d=3.3):
    """how much of the strip a spot sees: all of it in the middle, less towards its ends"""
    r=np.sqrt(((y-STRIP[2])/U)**2+d*d);a,b=(x-STRIP[0])/U,(STRIP[1]-x)/U;return .5*(a/np.sqrt(a*a+r*r)+b/np.sqrt(b*b+r*r))
def light(x,y):return .30+.74*ends(x,y).clip(0,1)
BASE=[293+55.6*i for i in range(8)]# where each row stands
BAYS=[(213,339,5,8),(412,456,2,8),(467,730,10,8),(737,945,8,8),(953,1203,10,8),(1230,1405,7,8),(1415,1632,9,6),(1640,1866,9,6)]# left, right, how many colours, how many rows show
POSTS=((730,737,8),(945,953,8),(1405,1415,6),(1632,1640,6),(408,413,8),(456,467,8))
HELP=(1.0,1.10,1.22,1.34,1.46,1.58,1.68,1.76)# the camera opens up a little for the lower shelves, as the eye does. The shadows on them stay
def shelfgain(x,y):return (.24+.80*ends(x,y).clip(0,1))
def over4(new,x,y,q,Z=4):# paste something drawn Z times too big, in light
    hh,ww=int(np.ceil(q.shape[0]/Z))+6,int(np.ceil(q.shape[1]/Z))+6;X,Y=int(np.floor(x))-3,int(np.floor(y))-3
    if X<0 or Y<0 or X+ww>new.shape[1] or Y+hh>new.shape[0]:return
    t=cv2.resize(lin(new[Y:Y+hh,X:X+ww]/255),None,fx=Z,fy=Z,interpolation=cv2.INTER_LINEAR);over(t,q,round((x-X)*Z),round((y-Y)*Z));new[Y:Y+hh,X:X+ww]=pic(cv2.resize(t,(ww,hh),interpolation=cv2.INTER_AREA).clip(0,1))*255
def topshelf(new,was,root,bottles):
    """the tagging app's pens and ink bottles along the top, in the same order as on the rack (rackmix.py)"""
    rng=random.Random(8);pens=[(root+'/src/assets/pen2-'+n+'.webp',s,m) for n,s,m in(('eptm05',.78,3),('bpm85',.86,4),('eptchisel8',.84,3),('white56',.66,3),('otr4001e',.80,3),('stick13',.80,4),('eptbullet3',.86,4),('otr8001',.62,2),('eptroller3',.80,3),('tippex',.80,3),('eptneedle1',.84,4))]
    btl=[(p,.74*float(re.search(r'_([\d.]+)\.png$',p)[1])**.6,2 if i%3 else 1) for i,p in enumerate(sorted(glob.glob(bottles+'/b_*.png')))];rng.shuffle(btl)
    items=[x for a in range(3) for pr in zip(pens[a*4:]+pens[:a*4],btl[a*5:]+btl[:a*5]) for x in pr];n=0;Y=236;Z=4;H,W=new.shape[:2]
    # the little labelled boxes go; the dark behind them carries on down
    for x0,x1 in((213,339),(410,1204),(1229,1868)):
        for y in range(206,Y):new[y,x0:x1]=was[411-y,x0:x1]*(.80-.012*(y-206))
        lum=(new[206:Y,x0:x1]@np.array([.114,.587,.299],f))[...,None];new[206:Y,x0:x1]=np.minimum(new[206:Y,x0:x1],lum.clip(0,46)*np.array([.96,1.0,1.02],f))
    for x0,x1,*_ in BAYS:
        x=x0+5
        while x<x1-7:
            p,s,m=items[n%len(items)];n+=1;a=cv2.imread(p,-1).astype(f);h=round(s*1.24*241*.186*Z);w=max(1,round(a.shape[1]*h/a.shape[0]));q=a[:,:,3:]/255;a=cv2.resize(np.concatenate([a[:,:,:3]*q,q],2),(w,h),interpolation=cv2.INTER_AREA);rgb=lin((a[...,:3]/np.maximum(a[...,3:],1e-3)/255).clip(0,1));k=np.dstack([rgb*a[...,3:],a[...,3:]])
            # the strip hangs right in front of them: brightest at the top
            k[...,:3]*=np.linspace(1.18,.78,h)[:,None,None].astype(f)
            for j in range(m):
                if x+w/Z>x1-4:x=x1;break
                X=int(x)-6;ww=int(np.ceil(w/Z))+14;hh=int(np.ceil(h/Z))+8;t=cv2.resize(lin(new[Y-hh+3:Y+3,X:X+ww]/255),None,fx=Z,fy=Z,interpolation=cv2.INTER_LINEAR);sh=np.zeros(t.shape[:2],f);cv2.rectangle(sh,(6*Z,(hh-3)*Z-h//2),(6*Z+w+5,(hh-3)*Z),.7,-1);t*=(1-cv2.GaussianBlur(sh,(0,0),7))[...,None]
                over(t,np.dstack([k[...,:3]*(1.0*shelfgain(float(x),float(Y))),k[...,3:]]),6*Z,(hh-3)*Z-h);new[Y-hh+3:Y+3,X:X+ww]=pic(cv2.resize(t,(ww,hh),interpolation=cv2.INTER_AREA).clip(0,1))*255;x+=w/Z+1.6+rng.random()
            x+=4+3*rng.random()
    return new
def restock(o,src,page,root,bottles):
    s=open(page,encoding='utf8').read();PAL=re.search(r"PAL='([^']+)'",s)[1].split();MET=re.search(r"METAL='([^']+)'",s)[1].split();C=Cans(src);H,W=o.shape[:2];was=o.copy();new=o.copy();Z=4
    # one shelf after another with nothing on it: the back, the board, its lip. From the renders, so they fall dark together with the cans
    prof=[]
    for r in range(8):
        e=C.tile(C.e,r).mean(1);k=np.percentile(C.tile(C.k,r),3,axis=1).astype(f);t=np.linspace(0,1,len(e))[:,None];lip=np.clip((t-.90)/.03,0,1);prof.append((e*(.30*(1-lip)+lip)+k*.55*(1-lip))*HELP[r])
    col=0
    for n,(x0,x1,k,rows) in enumerate(BAYS):
        top=BASE[0]+4.1-55.6;y0=int(np.floor(top));y1=int(round(BASE[rows-1]+4.1)) if rows==8 else 546;big=np.zeros(((y1-y0)*Z,(x1-x0)*Z,3),f);yy=(np.arange((y1-y0)*Z)+.5)/Z+y0
        for r in range(rows):
            a=(yy-(BASE[r]+4.1-55.6))/55.6;m=(a>=0)&(a<1);u=a[m]*(len(prof[r])-1);u0=u.astype(int);u1=np.minimum(u0+1,len(prof[r])-1);w=(u-u0)[:,None];big[m]=(prof[r][u0]*(1-w)+prof[r][u1]*w)[:,None]
        xs=(np.arange((x1-x0)*Z)+.5)/Z+x0;p=(x1-x0)/k;w=round(min(21.6,p*.87)*Z);h=round((C.h0+C.h1)/TP*55.6*Z);rng=np.random.default_rng(40+n)
        for r in range(rows):
            for c in range(k):
                cx=(c+.5)*p+rng.normal(0,.35);x=round(cx*Z-w/2);y=round((BASE[r]-y0+.6)*Z-h*C.h0/(C.h0+C.h1));over(big,C.get(int(rng.integers(12)),r,PAL[r*60+col+c],0,w,h,HELP[r]*(.96+.08*rng.random())),x,y)
        big*=shelfgain(xs[None,:],yy[:,None]).astype(f)[...,None]
        new[y0:y1,x0:x1]=pic(cv2.resize(big,(x1-x0,y1-y0),interpolation=cv2.INTER_AREA).clip(0,1))*255;col+=k
    for x0,x1,rows in POSTS:# the uprights between the bays
        y0,y1=236,int(round(BASE[rows-1]+4.1)) if rows==8 else 546;yy=np.arange(y0,y1)+.5;r=np.clip((yy-BASE[0])/55.6,0,7);l=np.interp(r,range(8),[float(C.tile(C.e,q)[-9:-3].mean())*HELP[q] for q in range(8)]);b=np.interp(np.arange(x1-x0),[0,1.2,(x1-x0)*.5,x1-x0-1],[.35,1.25,.85,.5]);v=(l[:,None]*b[None])*shelfgain((x0+x1)/2,yy)[:,None];new[y0:y1,x0:x1]=pic((v[...,None]*np.array([1.02,1.0,.98],f)).clip(0,1).astype(f))*255
    # metallics on the shelf along the side wall, seen at an angle
    YL,YR=(190,247,300,360,414,470,532,595,655),(232,277,326,371,422,468,521,575,628)
    for r in range(8):
        N=5;ww,hh=26*Z,56*Z;st=np.zeros((hh,N*ww,4),f)
        for i in range(N):
            q=C.get(i*3+r,r,MET[r],1,round(ww*.86),round(hh*.875),HELP[r]*1.1);y=hh-q.shape[0]-3;x=i*ww+round(ww*.07);t=st[y:y+q.shape[0],x:x+q.shape[1]];t[:]=t*(1-q[...,3:])+q
        a=cv2.getPerspectiveTransform(np.array([(0,0),(N*ww,0),(N*ww,hh),(0,hh)],f),np.array([(82*Z,(YL[r]+4)*Z),(166*Z,(YR[r]+4)*Z),(166*Z,(YR[r+1]-1)*Z),(82*Z,(YL[r+1]-1)*Z)],f)-np.array([80*Z,180*Z],f))
        t=cv2.warpPerspective(st,a,(92*Z,490*Z),flags=cv2.INTER_AREA);t=cv2.resize(t,(92,490),interpolation=cv2.INTER_AREA)
        qd=np.array([(82,YL[r]+3 if r else 213),(167,YR[r]+3 if r else 213),(167,YR[r+1]-2),(82,YL[r+1]-2)],f);m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[np.round(qd*16).astype(np.int32)],255,cv2.LINE_AA,4);m=(m.astype(f)/255)[...,None];m[:213]=0;m[:,:81]=0
        new[:]=new*(1-m)+np.array([11,12,13],f)*m;t=t*np.linspace(.62,.92,92)[None,:,None].astype(f)
        z=lin(new[180:670,80:172]/255);z=z*(1-t[...,3:])+t[...,:3];z=pic(z.clip(0,1))*255;mm=m[180:670,80:172];new[180:670,80:172]=new[180:670,80:172]*(1-mm)+z*mm
    # ---- what stands in front of the shelves stays his
    def P(*l):
        m=np.zeros((H,W),np.uint8)
        for q in l:cv2.fillPoly(m,[np.round(np.array(q,f)*16).astype(np.int32)],255,cv2.LINE_AA,4)
        return m.astype(f)/255
    fg=P([(512,728),(541,628),(547,619),(557,615),(563,607),(570,600),(578,599),(735,600),(741,605),(742,680),(748,684),(749,740),(512,740)],[(774,740),(773,611),(777,608),(868,608),(873,614),(874,740)],[(876,740),(876,604),(880,601),(970,601),(976,606),(980,740)],
         [(1408,549),(1410,478),(1461,476),(1459,549)],[(1828,549),(1826,499),(1827,486),(1857,485),(1859,499),(1858,549)],[(1859,549),(1864,498),(1905,490),(1900,549)])
    fg[546:,1257:]=1;fg[:,1866:]=1
    g=was[180:400,1780:1960];leaf=((g[...,1]>g[...,2]*.93)&(g[...,1]>g[...,0]*1.28)&(g[...,1]>34)).astype(np.uint8);leaf=cv2.morphologyEx(leaf,cv2.MORPH_OPEN,np.ones((2,2),np.uint8));n_,lb,st,_=cv2.connectedComponentsWithStats(leaf,connectivity=8)
    for i in range(1,n_):# no dark crumbs left floating over the cans
        if st[i,4]<60 or g[...,1][lb==i].mean()<62 or(st[i,1]>66 and st[i,0]+st[i,2]<86):leaf[lb==i]=0
    leaf=cv2.GaussianBlur(cv2.dilate(leaf,np.ones((3,3),np.uint8)).astype(f),(0,0),.8);fg[180:400,1780:1960]=np.maximum(fg[180:400,1780:1960],leaf)
    was=counter(was);room=lit(was,fg);side=new[150:236,80:172].copy();new[150:236]=room[150:236];new[150:236,80:172]=side;new=topshelf(new,room,root,bottles);k=np.ones((H,W),f)# k: where it is still his own picture
    for x0,x1,_,rows in BAYS:k[180:int(BASE[rows-1]+4) if rows==8 else 546,x0:x1]=0
    for x0,x1,rows in POSTS:k[206:int(BASE[rows-1]+4) if rows==8 else 546,x0:x1]=0
    m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[np.array([(82,213),(167,213),(167,626),(82,653)],np.int32)],1);k[m>0]=0;k=np.maximum(k,fg);new=new*(1-k[...,None])+room*k[...,None]
    e=C.e[:round(TP)];lip=np.maximum(e.mean(1)[-22:],0)# the edge of the top shelf, right under the strip
    for x0,x1 in((213,339),(410,1204),(1229,1868)):
        q=cv2.resize(lip[:,None].repeat(3,1),(x1-x0,7),interpolation=cv2.INTER_AREA)*1.5*shelfgain(np.arange(x0,x1)+.5,240.)[None,:,None];a=new[236:243,x0:x1];v=pic(q.clip(0,1).astype(f))*255;hold=fg[236:243,x0:x1,None];new[236:243,x0:x1]=v*(1-hold)+a*hold
    # the three cans on the boxes: his come out of the picture first
    m=np.zeros((H,W),np.uint8)
    for x in(1878,1917,1955):cv2.ellipse(m,(x,584),(20,34),0,0,360,255,-1);cv2.rectangle(m,(x-19,574),(x+19,626),255,-1)
    b=new[530:640,1840:1990].clip(0,255).astype(np.uint8);new[530:640,1840:1990]=cv2.inpaint(b,m[530:640,1840:1990],5,cv2.INPAINT_TELEA)
    for x,c in((1878,'#f0962a'),(1917,'#17181b'),(1955,'#20294f')):
        w,h=35,round(79*(C.h0+C.h1)/C.h0);sh=np.zeros((H,W),f);cv2.ellipse(sh,(x+2,627),(20,4),0,0,360,.75,-1);new*=(1-cv2.GaussianBlur(sh[560:660,x-40:x+40],(0,0),2.2)[...,None]) if 0 else 1;q=cv2.GaussianBlur(sh[600:640,x-40:x+40],(0,0),2.2)[...,None];new[600:640,x-40:x+40]*=1-q
        over4(new,x-w/2,628-72,C.get(x%12,4,c,0,w*Z,h*Z,1.7))
    new=keeper(new,root);return strip(front(new)).clip(0,255)
def front(o):
    """the frame and the green tiles under the windows: the yellow glints of his lamps come off them. Whole tiles are laid over them from two tiles along, cut in the middle of a tile so no joint shows twice"""
    o=o.copy();rows=(756,795,829,862,895,912)
    for n,(a,b) in enumerate(zip(rows,rows[1:])):
        for x0,x1,d in(((567,773,147),(1650,1794,147)) if n%2==0 else((555,739,146),(1613,1830,147))):m=np.zeros(o.shape[1],f);m[x0:x1]=1;m=cv2.GaussianBlur(m[None],(0,0),1.5)[0][None,:,None];o[a:b]=o[a:b]*(1-m)+np.roll(o[a:b],d,1)*m
    # crumbs of light left on the tiles, never the joints
    t=o[757:911].clip(0,255).astype(np.uint8);g=cv2.morphologyEx(cv2.cvtColor(t,cv2.COLOR_BGR2GRAY),cv2.MORPH_TOPHAT,np.ones((11,11),np.uint8));j=((g>9)*255).astype(np.uint8);j=np.maximum(cv2.morphologyEx(j,cv2.MORPH_OPEN,np.ones((13,1),np.uint8)),cv2.morphologyEx(j,cv2.MORPH_OPEN,np.ones((1,23),np.uint8)));j=cv2.dilate(j,np.ones((3,3),np.uint8))
    md=cv2.medianBlur(t,15);w=((np.abs(t.astype(int)-md).max(2)>7)&(j==0)).astype(np.uint8);w[:,:404]=0;w[:,2056:]=0;w[:,1206:1226]=0;w=cv2.GaussianBlur(cv2.dilate(w,np.ones((3,3),np.uint8)).astype(f)*(j==0),(0,0),.8)[...,None];o[757:911]=o[757:911]*(1-w)+md*w
    for x0,x1 in((404,1206),(1226,2036)):
        t=o[739:757,x0:x1];w=cv2.GaussianBlur(cv2.dilate(((t[...,2]-t[...,0])>7).astype(np.uint8),np.ones((3,17),np.uint8)).astype(f),(0,0),1.6)[...,None];t[:]=t*(1-w)+np.median(t,1,keepdims=True)*w
    return o
def counter(o):
    """the pile of cans and its box come off the window sill: the planks of the counter behind them are laid again from the two boards that show whole, its edge from the part that shows"""
    o=o.copy();X0,X1=1412,1757;y0,y1=563,722
    A,B=o[y0:y1,1330:1378].copy(),o[y0:y1,1757:1804].copy()# a board from the left, one from the right, each with the gap on its right side
    pa,pb=(cv2.GaussianBlur(q.mean(1,keepdims=True),(1,55),sigmaX=1,sigmaY=9) for q in(A,B));ta,tb=A/np.maximum(pa,1),B/np.maximum(pb,1);n=7;w=(X1-X0)/n;rng=np.random.default_rng(3)
    for i in range(n):
        t=(ta if i%2 else tb);t=t[::-1] if i%4 in(1,2) else t;a,b=round(X0+i*w),round(X0+(i+1)*w);m=(i+.7)/(n+.4);q=cv2.resize(t,(b-a,y1-y0),interpolation=cv2.INTER_AREA)*(pa*(1-m)+pb*m)*(.95+.10*rng.random());o[y0:y1,a:b]=q
    # the sill in front of the counter, and the edge of the counter above it
    s0,s1=722,738;lo,hi=o[s0:s1,1736:1808].mean(1,keepdims=True),o[s0:s1,1240:1258].mean(1,keepdims=True)
    for x in range(1405,1738):m=(x-1405)/333;o[s0:s1,x]=(o[s0:s1,1737+int(35+34*np.sin(x*.043))]*.5+lo[:,0]*.5)*(1-.0*m)
    e0,e1=543,565;L=o[e0:e1,1674:1696].mean(1,keepdims=True);R=o[e0:e1,1440:1470].mean(1,keepdims=True);src=o[e0:e1,1270:1400].copy();src=src/np.maximum(cv2.GaussianBlur(src,(0,0),14),1)
    for x in range(1466,1668):m=(x-1466)/202;o[e0:e1,x]=(R[:,0]*(1-m)+L[:,0]*m)*src[:,(x*1)%130 if (x//130)%2==0 else 129-(x%130)].clip(.7,1.3)
    return o
def lit(o,fg):
    """what is left of his own picture (ceiling, side wall, plant, counter, boxes, doorway) with the globes taken out and the strip's light put on"""
    o=o.copy();H,W=o.shape[:2];yy,xx=np.mgrid[0:H,0:W].astype(f)
    # the three hanging globes, their cords and hooks: the beams run straight across, so each line is carried over from both sides
    for cx,cy,x0,x1 in((678,196,606,752),(1100,198,1036,1166),(1524,198,1456,1594)):
        for y in range(86,240):
            a,b=o[y,x0-14:x0].mean(0),o[y,x1:x1+14].mean(0);t=((np.arange(x0,x1)-x0)/(x1-x0))[:,None];w=x1-x0;g=o[y,x0-w:x0] if cx!=1100 else o[y,x0-w-70:x0-70];tex=g-cv2.GaussianBlur(g[None],(0,0),30)[0];o[y,x0:x1]=a*(1-t)+b*t+tex*.75*np.clip(np.minimum(t,1-t)*6,0,1)
    l=lin(o/255);ceil=np.zeros((H,W),f);ceil[86:240,410:1866]=1
    # their warm pools on the beams are evened out along each beam
    q=cv2.GaussianBlur(l.mean(2),(0,0),sigmaX=46,sigmaY=3);med=np.median(q[86:240,410:1866],1);r=np.ones((H,W),f);r[86:240]=(med[:,None]/np.maximum(q[86:240],1e-4)).clip(.35,1.8);c=cv2.GaussianBlur(ceil,(0,0),3);l*=(1-c+c*r)[...,None]
    dx=np.maximum(np.maximum(STRIP[0]-xx,xx-STRIP[1]),0);d=np.hypot(dx,yy-STRIP[2])
    up=.20+.85*np.exp(-d/34)# the ceiling only gets what spills upwards
    wall=.20+1.05/(1+(d/190)**2)# the side wall and the plant: bright beside the end of the strip, dark at the floor
    front=.40+.18*np.exp(-np.maximum(yy-546,0)/60)# the counter and the boxes face the window, away from the light
    g=np.where(yy<240,up,front);k=np.zeros((H,W),f);k[:546,1866:]=1;k[:,1950:]=1;k[546:,1950:]=np.clip(1-(yy[546:,1950:]-546)/60,0,1);k=cv2.GaussianBlur(k,(0,0),5);g=g*(1-k)+wall*k
    leaf=np.zeros((H,W),f);leaf[86:400,1780:1960]=((o[86:400,1780:1960,1]>o[86:400,1780:1960,2]*.93)&(o[86:400,1780:1960,1]>o[86:400,1780:1960,0]*1.2));leaf=cv2.GaussianBlur(leaf,(0,0),1.5);g=g*(1-leaf)+(wall*1.05)*leaf
    door=np.zeros((H,W),f);door[214:862,78:342]=1;door[98:142,60:364]=1;g=g*(1-door)+door*(.24+.22*np.clip((xx-80)/260,0,1)+.10*np.clip((yy-700)/160,0,1))
    inside=np.zeros((H,W),f);inside[84:738,408:1206]=1;inside[84:738,1228:2030]=1;inside=np.maximum(inside,door);inside=cv2.GaussianBlur(inside,(0,0),.8)
    # his globes were yellow, the strip is white: wood and wall lose most of the yellow
    l2=l*g[...,None]*np.array([1.34,1.07,.93],f);l=l*(1-inside[...,None])+l2*inside[...,None];return pic(l.clip(0,1))*255
def keeper(new,root):
    """the man behind the counter, cut out of the owner's own picture (shopkeeper.png), with his till. He leans on the counter's edge. The stripes on his sleeves are left out: they are a sports brand's mark"""
    q=cv2.imread(root+'/tools/walls/shopkeeper.png',-1).astype(f);S=.86;AX,AY,X,Y=156,219.6,1690,546.5;Z=3;h,w=q.shape[:2];a=q[...,3:]/255;rgb=lin(q[...,:3]/255)
    # white light from above and a little behind him, where his picture had yellow lamps in front
    yy,xx=np.mgrid[0:h,0:w].astype(f);rgb=rgb*np.array([1.20,1.05,.94],f)*(1.04-.34*np.clip((yy-20)/200,0,1))[...,None]
    q=np.dstack([rgb*a,a]);M=np.array([[S*Z,0,(X%1)*Z-AX*S*Z+400*Z],[0,S*Z,(Y%1)*Z-AY*S*Z+300*Z]],f);t=cv2.warpAffine(q,M,(800*Z,340*Z),flags=cv2.INTER_CUBIC);t=cv2.resize(t,(800,340),interpolation=cv2.INTER_AREA).clip(0,1);x0,y0=int(X)-400,int(Y)-300
    l=lin(new/255);sl=(slice(y0,y0+340),slice(x0,x0+800));z=l[sl];al=t[...,3]
    # the shelves right behind him get less light, and his hands rest on the wood
    back=cv2.GaussianBlur(al,(0,0),16);back[300:]=0;z*=(1-.42*back)[...,None]
    hand=al.copy();hand[:300]=0;z*=(1-.65*np.roll(cv2.GaussianBlur(hand,(0,0),2.2),2,0))[...,None];under=np.zeros_like(al);under[300:304]=al[296:300];z*=(1-.45*cv2.GaussianBlur(under,(0,0),1.5))[...,None]
    l[sl]=z*(1-al[...,None])+t[...,:3];return pic(l.clip(0,1))*255
def strip(o):
    H,W=o.shape[:2];Z=4;x0,x1,y=STRIP;l=lin(o/255);c=np.zeros((120,W),f);yc=60
    b=np.zeros((120*Z,W*Z),np.uint8);cv2.rectangle(b,(x0*Z,(yc-4)*Z),(x1*Z,(yc+4)*Z),255,-1,cv2.LINE_AA);bar=cv2.resize(b,(W,120),interpolation=cv2.INTER_AREA).astype(f)/255
    b[:]=0;cv2.rectangle(b,((x0-5)*Z,(yc-9)*Z),((x1+5)*Z,(yc-4)*Z),255,-1,cv2.LINE_AA);cv2.rectangle(b,((x0-5)*Z,(yc-9)*Z),((x0)*Z,(yc+4)*Z),255,-1);cv2.rectangle(b,((x1)*Z,(yc-9)*Z),((x1+5)*Z,(yc+4)*Z),255,-1);case=cv2.resize(b,(W,120),interpolation=cv2.INTER_AREA).astype(f)/255
    b[:]=0
    for x in range(x0+70,x1,238):cv2.line(b,(x*Z,0),(x*Z,(yc-8)*Z),255,3,cv2.LINE_AA)
    wire=cv2.resize(b,(W,120),interpolation=cv2.INTER_AREA).astype(f)/255
    vis=np.zeros((H,W),f);vis[86:730,410:1204]=1;vis[86:730,1230:2028]=1# only through the glass
    A=lambda q:np.pad(q,((y-60,H-y-60),(0,0)))
    bar,case,wire=A(bar),A(case),A(wire);wire[:86]=0
    glow=.55*cv2.GaussianBlur(bar,(0,0),5)+.62*cv2.GaussianBlur(bar,(0,0),16)+.60*cv2.GaussianBlur(bar,(0,0),52);v=vis[...,None]
    l=l*(1-wire[...,None]*.7*v);l=l*(1-case[...,None]*v)+np.array([.060,.062,.064],f)*case[...,None]*v;l=l+glow[...,None]*np.array([1.0,1.0,.97],f)*.30*v;l=l*(1-bar[...,None]*v)+np.array([1,1,.985],f)*bar[...,None]*v
    return pic(l.clip(0,1))*255
