# Restocks the shop behind the shutter with the app's own plain cans, in the paint rack's own order (the owner: "The order is different in the shop too").
# Used by shopfront.py. His shelves have eight rows and room for sixty columns, just like the rack: metallics on the shelf at the side, then the sixty colours
# from left to right, pale at the top and dark at the bottom. One can for each colour, no labels and no drawings.
import re,glob,random,cv2,numpy as np
f=np.float32
lin=lambda v:np.where(v<=.04045,v/12.92,((v+.055)/1.055)**2.4).astype(f);pic=lambda v:np.where(v<=.0031308,v*12.92,1.055*np.maximum(v,1e-9)**(1/2.4)-.055).astype(f)
hexv=lambda c:np.array([int(c[i:i+2],16)/255 for i in(5,3,1)],f)
class Cans:
    """one can at a time out of the Blender renders in tools/shop/rack.py: dyed, with its outline"""
    def __init__(s,src):
        rd=lambda n:lin(cv2.imread(f'{src}/{n}.png',-1)[:,:,:3].astype(f)/65535);w,k,m=rd('w'),rd('k'),rd('m');S=w.shape[1]/6;s.R=R=.228*200;s.im=[]
        for i in range(6):
            for j in(-1,1):
                cx=(i+.5)*S+j*.245*200;x0=round(cx-R-3);x1=round(cx+R+3)
                if x0<0 or x1>w.shape[1]:continue
                y0,y1=30,272;W,K,M=(q[y0:y1,x0:x1] for q in(w,k,m));xs=np.arange(x0,x1)+.5-cx
                a=((W.max(2)>.2)|(M.max(2)>.25)).astype(np.uint8);a[:,np.abs(xs)>R-2.2]=0;a=cv2.morphologyEx(a,cv2.MORPH_CLOSE,np.ones((13,9),np.uint8));n,lb,st,_=cv2.connectedComponentsWithStats(a);a=(lb==1+np.argmax(st[1:,4])).astype(f)
                a[:,np.abs(xs)>R-2.2]=0;a=cv2.GaussianBlur(a,(0,0),.7)
                t=np.clip(np.abs(xs+R*.18)/(R*1.18),0,1);rd1=(1.06-.62*t**2.6).astype(f)[None,:,None];sh=(.17*np.exp(-((xs+R*.42)/(R*.15))**2)+.05*np.exp(-((xs-R*.70)/(R*.10))**2)).astype(f)[None,:,None]
                s.im.append((K,(W-K).clip(0,1),(M-K),a,rd1,sh))
    def get(s,i,col,met,w,h):
        K,B,M,a,rd1,sh=s.im[i%len(s.im)];c=lin(hexv(col));b=M.clip(0,2)*.62+B*.40 if met else B;b=b*rd1;im=K+b*(c*1.06 if met else c*1.20)
        on=(b.max(2,keepdims=True)>.06) if met else np.clip(b.mean(2,keepdims=True)*2.2-.35,0,1);im=im+sh*on*(.35+.65*float((c*[.11,.59,.30]).sum())**.5)*np.array([.80,.92,1.0],f)
        q=np.dstack([im*a[...,None],a]);return cv2.resize(q,(w,h),interpolation=cv2.INTER_AREA)
def over(dst,q,x,y,k=1.):# paste a can with its outline, whole pixels, clipped
    h,w=q.shape[:2];X0,Y0=max(0,x),max(0,y);X1,Y1=min(dst.shape[1],x+w),min(dst.shape[0],y+h)
    if X1<=X0 or Y1<=Y0:return
    q=q[Y0-y:Y1-y,X0-x:X1-x];dst[Y0:Y1,X0:X1]=dst[Y0:Y1,X0:X1]*(1-q[...,3:])+q[...,:3]*k
LAMPS=((678,196),(1100,198),(1524,198));WARM=np.array([.80,.93,1.03],f)
def light(x,y):return .80+.52*sum(np.exp(-((x-a)/185)**2-((np.maximum(y-b,0))/200)**2) for a,b in LAMPS).clip(0,1.05)
BASE=[293+55.6*i for i in range(8)]# where each row stands
BAYS=[(213,339,5,8),(412,456,2,8),(467,730,10,8),(737,945,8,8),(953,1203,10,8),(1230,1405,7,8),(1415,1632,9,5),(1640,1866,9,5)]# left, right, how many colours, how many rows show
def topshelf(new,was,root,bottles):
    """the tagging app's pens and ink bottles along the top, in the same order as on the rack (rackmix.py)"""
    rng=random.Random(8);pens=[(root+'/src/assets/pen2-'+n+'.webp',s,m) for n,s,m in(('eptm05',.78,3),('bpm85',.86,4),('eptchisel8',.84,3),('white56',.66,3),('otr4001e',.80,3),('stick13',.80,4),('eptbullet3',.86,4),('otr8001',.62,2),('eptroller3',.80,3),('tippex',.80,3),('eptneedle1',.84,4))]
    btl=[(p,.74*float(re.search(r'_([\d.]+)\.png$',p)[1])**.6,2 if i%3 else 1) for i,p in enumerate(sorted(glob.glob(bottles+'/b_*.png')))];rng.shuffle(btl)
    items=[x for a in range(3) for pr in zip(pens[a*4:]+pens[:a*4],btl[a*5:]+btl[:a*5]) for x in pr];n=0;Y=236;Z=4;H,W=new.shape[:2]
    # the little labelled boxes go; the dark behind them carries on down
    for x0,x1 in((213,339),(410,1204),(1229,1868)):
        for y in range(206,Y):new[y,x0:x1]=was[411-y,x0:x1]*(.80-.012*(y-206))
        lum=(new[206:Y,x0:x1]@np.array([.114,.587,.299],f))[...,None];new[206:Y,x0:x1]=np.minimum(new[206:Y,x0:x1],lum.clip(0,46)*np.array([.86,.96,1.10],f))
    for x0,x1,*_ in BAYS:
        x=x0+5
        while x<x1-7:
            p,s,m=items[n%len(items)];n+=1;a=cv2.imread(p,-1).astype(f);h=round(s*1.24*241*.186*Z);w=max(1,round(a.shape[1]*h/a.shape[0]));q=a[:,:,3:]/255;a=cv2.resize(np.concatenate([a[:,:,:3]*q,q],2),(w,h),interpolation=cv2.INTER_AREA);rgb=lin((a[...,:3]/np.maximum(a[...,3:],1e-3)/255).clip(0,1));k=np.dstack([rgb*a[...,3:],a[...,3:]])
            for j in range(m):
                if x+w/Z>x1-4:x=x1;break
                X=int(x)-6;ww=int(np.ceil(w/Z))+14;hh=int(np.ceil(h/Z))+8;t=cv2.resize(lin(new[Y-hh+3:Y+3,X:X+ww]/255),None,fx=Z,fy=Z,interpolation=cv2.INTER_LINEAR);sh=np.zeros(t.shape[:2],f);cv2.rectangle(sh,(6*Z,(hh-3)*Z-h//2),(6*Z+w+5,(hh-3)*Z),.7,-1);t*=(1-cv2.GaussianBlur(sh,(0,0),7))[...,None]
                over(t,np.dstack([k[...,:3]*WARM*(.62*light(float(x),float(Y))),k[...,3:]]),6*Z,(hh-3)*Z-h);new[Y-hh+3:Y+3,X:X+ww]=pic(cv2.resize(t,(ww,hh),interpolation=cv2.INTER_AREA).clip(0,1))*255;x+=w/Z+1.6+rng.random()
            x+=4+3*rng.random()
    # the lamps hang in front, and the door frame covers the tops of what stands in the doorway
    yy,xx=np.mgrid[0:H,0:W].astype(f);k=np.zeros((H,W),f)
    for a,b in LAMPS:k=np.maximum(k,np.clip((40-np.hypot(xx-a,yy-b))/12,0,1))
    k[:214,:345]=1;return new*(1-k[...,None])+was*k[...,None]
def restock(o,src,page,root,bottles):
    s=open(page,encoding='utf8').read();PAL=re.search(r"PAL='([^']+)'",s)[1].split();MET=re.search(r"METAL='([^']+)'",s)[1].split();C=Cans(src);rng=np.random.default_rng(11);H,W=o.shape[:2];was=o.copy();new=o.copy();Z=4
    yy,xx=np.mgrid[0:H,0:W].astype(f);LG=light(xx,yy)[...,None]
    # the posts between the bays, without the old sign in front of them
    for x0,x1 in((730,737),(945,953)):
        p=(np.median(was[490:596,x0-1:x1+1],0)@np.array([.114,.587,.299],f))[:,None]*np.array([.80,.93,1.08],f);new[246:590,x0-1:x1+1]=p*(LG[246:590,x0-1:x1+1]/LG[540:541,x0-1:x1+1])
    col=0;keep=np.zeros((H,W),f)
    for n,(x0,x1,k,rows) in enumerate(BAYS):
        y0,y1=245,692 if rows==8 else 546;r=was[y0:y1,x0:x1];bg=np.sort(r,1);dark=bg[:,max(1,int((x1-x0)*.10))];shelf=bg[:,int((x1-x0)*.40)]
        q=np.zeros(y1-y0,f)
        for b in BASE:
            for y in range(y1-y0):q[y]=max(q[y],np.clip(1.2-abs(y+y0-(b+4.6))/4.2,0,1))
        rowc=cv2.GaussianBlur((dark*(1-q[:,None])+shelf*q[:,None])[:,None].repeat(3,1).astype(f),(3,3),.6)[:,1];rowc=np.clip(rowc@np.array([.114,.587,.299],f),6,78)[:,None]*np.array([.80,.93,1.08],f);back=lin((rowc/255))[:,None].repeat(x1-x0,1);back=back*(.90+.2*cv2.resize(rng.random((3,max(2,(x1-x0)//40))).astype(f),(x1-x0,y1-y0),interpolation=cv2.INTER_CUBIC))[...,None]
        # shade under each shelf
        for b in BASE[:-1]:back*=(1-.55*np.exp(-np.clip(np.arange(y0,y1)-(b+8.5),0,99)/6)*(np.arange(y0,y1)>b+8))[:,None,None]
        big=cv2.resize(back,None,fx=Z,fy=Z,interpolation=cv2.INTER_LINEAR);p=(x1-x0)/k;w=round(min(21.4,p*.86)*Z);h=round(44.5*Z);sd=np.zeros(big.shape[:2],f)
        for rr in range(rows):
            for c in range(k):
                cx=(c+.5)*p+rng.normal(0,.35);x=round(cx*Z-w/2);y=round((BASE[rr]-y0+.6)*Z-h);cv2.rectangle(sd,(x-3,y+h//5),(x+w+5,y+h),1.,-1)
        sd=cv2.GaussianBlur(sd,(0,0),7);big*=(1-.62*sd)[...,None];rng2=np.random.default_rng(40+n)
        for rr in range(rows):
            for c in range(k):
                cx=(c+.5)*p+rng2.normal(0,.35);x=round(cx*Z-w/2);y=round((BASE[rr]-y0+.6)*Z-h);over(big,C.get(rng2.integers(12),PAL[rr*60+col+c],0,w,h),x,y,.94+.10*rng2.random())
        im=cv2.resize(big,(x1-x0,y1-y0),interpolation=cv2.INTER_AREA);im[:,:]*=1
        # the cans take the shop's light; his own shelves already have it
        a=np.clip(sd,0,1);a=cv2.resize(a,(x1-x0,y1-y0),interpolation=cv2.INTER_AREA)[...,None];im=im*(1-a)+im*a*LG[y0:y1,x0:x1]*WARM
        new[y0:y1,x0:x1]=pic(im.clip(0,1))*255;col+=k
    # metallics on the shelf along the side wall, seen at an angle
    YL,YR=(190,247,300,360,414,470,532,595,655),(232,277,326,371,422,468,521,575,628)
    for r in range(8):
        N=5;ww,hh=26*Z,56*Z;st=np.zeros((hh,N*ww,4),f)
        for i in range(N):
            q=C.get(i*3+r,MET[r],1,round(ww*.86),round(hh*.80));y=hh-q.shape[0]-3;x=i*ww+round(ww*.07);t=st[y:y+q.shape[0],x:x+q.shape[1]];t[:]=t*(1-q[...,3:])+q
        a=cv2.getPerspectiveTransform(np.array([(0,0),(N*ww,0),(N*ww,hh),(0,hh)],f),np.array([(82*Z,(YL[r]+4)*Z),(166*Z,(YR[r]+4)*Z),(166*Z,(YR[r+1]-1)*Z),(82*Z,(YL[r+1]-1)*Z)],f)-np.array([80*Z,180*Z],f))
        t=cv2.warpPerspective(st,a,(92*Z,490*Z),flags=cv2.INTER_AREA);t=cv2.resize(t,(92,490),interpolation=cv2.INTER_AREA)
        # what stood there goes: the shelf behind, dark, with the row's own shade
        qd=np.array([(82,YL[r]+3),(167,YR[r]+3),(167,YR[r+1]-2),(82,YL[r+1]-2)],f);m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[np.round(qd*16).astype(np.int32)],255,cv2.LINE_AA,4);m=(m.astype(f)/255)[...,None];m[:216]=0;m[:,:81]=0
        new[:]=new*(1-m)+np.array([13,15,19],f)*m;t=t*np.linspace(1.0,.62,92)[None,:,None].astype(f)
        z=lin(new[180:670,80:172]/255);z=z*(1-t[...,3:])+t[...,:3]*np.array([.74,.89,1.0],f)*1.75;z=pic(z.clip(0,1))*255;mm=m[180:670,80:172];new[180:670,80:172]=new[180:670,80:172]*(1-mm)+z*mm
    # ---- what stands in front of the shelves stays his
    def P(*l):
        m=np.zeros((H,W),np.uint8)
        for q in l:cv2.fillPoly(m,[np.round(np.array(q,f)*16).astype(np.int32)],255,cv2.LINE_AA,4)
        return m.astype(f)/255
    fg=P([(512,728),(541,628),(547,619),(557,615),(563,607),(570,600),(578,599),(735,600),(741,605),(742,680),(748,684),(749,740),(512,740)],[(774,740),(773,611),(777,608),(868,608),(873,614),(874,740)],[(876,740),(876,604),(880,601),(970,601),(976,606),(980,740)],
         [(1408,549),(1410,478),(1461,476),(1459,549)],[(1697,441),(1817,440),(1803,520),(1822,515),(1824,549),(1668,549),(1662,536),(1700,530),(1701,519),(1681,520)],[(1828,549),(1826,499),(1827,486),(1857,485),(1859,499),(1858,549)],[(1859,549),(1864,498),(1905,490),(1900,549)])
    fg[546:,1257:]=1;fg[:,1866:]=1
    g=was[180:400,1780:1960];leaf=((g[...,1]>g[...,2]*.93)&(g[...,1]>g[...,0]*1.28)&(g[...,1]>34)).astype(np.uint8);leaf=cv2.morphologyEx(leaf,cv2.MORPH_OPEN,np.ones((2,2),np.uint8));leaf=cv2.GaussianBlur(cv2.dilate(leaf,np.ones((3,3),np.uint8)).astype(f),(0,0),.8);fg[180:400,1780:1960]=np.maximum(fg[180:400,1780:1960],leaf)
    new=topshelf(new,was,root,bottles);new=new*(1-fg[...,None])+was*fg[...,None]
    # ---- the display on the counter: the same pile in the same colours, plain cans. Clean wood and shade behind it first
    wood=was[547:592,1700:1846];new[547:592,1466:1612]=wood;new[547:592,1612:1690]=wood[:,::-1][:,:78];
    for x in range(1462,1694):# the edge of the counter behind the pile, drawn between what shows on either side of it
        t=(x-1462)/231;new[538:560,x]=was[538:560,1262:1290].mean(1)*(1-t)+was[538:560,1262:1290].mean(1)*t
    m=np.zeros((H,W),f);m[560:661,1470:1682]=1;m[600:661,1467:1684]=1;m=cv2.GaussianBlur(m,(0,0),4)[...,None];new=new*(1-m*.80)
    def stand(rows,w=35,h=71):
        for y,l in rows:
            for x,c in l:
                q=C.get(int(x)%12,c,0,w*Z,h*Z);t=lin(new[y-h-6:y+6,int(x)-30:int(x)+30]/255);t=cv2.resize(t,None,fx=Z,fy=Z,interpolation=cv2.INTER_LINEAR);sh=np.zeros(t.shape[:2],f);cv2.ellipse(sh,(30*Z+6,(h+6)*Z-4),(w*Z//2+6,9),0,0,360,.75,-1);t*=(1-cv2.GaussianBlur(sh,(0,0),6))[...,None]
                q[...,:3]*=WARM*(.92*light(float(x),float(y-90))+.10);over(t,q,30*Z-w*Z//2,(h+6)*Z-h*Z);new[y-h-6:y+6,int(x)-30:int(x)+30]=pic(cv2.resize(t,(60,h+12),interpolation=cv2.INTER_AREA).clip(0,1))*255
    stand([(661,list(zip((1483,1520,1557,1593,1630,1667),('#f28c1c','#f2b71f','#a9cc3a','#1f8fd0','#6a4fc0','#e8488f')))),(599,list(zip((1501,1538,1575,1612,1649),('#f0c51e','#2f9f77','#2f62cf','#c23c9b','#e33431')))),(537,list(zip((1519,1557,1594,1631),('#1799c9','#a046bd','#ea4f86','#ee6a22')))),(476,list(zip((1538,1575,1612),('#2a63d6','#e8432f','#f0a51c')))),])
    # the three on the boxes: his cans come out of the picture first
    m=np.zeros((H,W),np.uint8)
    for x in(1878,1917,1955):cv2.ellipse(m,(x,584),(20,34),0,0,360,255,-1);cv2.rectangle(m,(x-19,574),(x+19,626),255,-1)
    b=new[530:640,1840:1990].clip(0,255).astype(np.uint8);new[530:640,1840:1990]=cv2.inpaint(b,m[530:640,1840:1990],5,cv2.INPAINT_TELEA)
    stand([(627,list(zip((1878,1917,1955),('#f0962a','#17181b','#20294f'))))],w=34,h=72)
    return new.clip(0,255)
