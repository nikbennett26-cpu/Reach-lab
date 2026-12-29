"""What moves at the motorway sign (7.99.831): the owner picked "1 2 3": speed signs that change, traffic, a failing lamp.
usage: python3 tools/walls/motorway_live.py [preview folder]     after motorway.py; it reads motorway.webp as it was in git (BEFORE).
Writes motorway.webp with an EMPTY road (the page drives the vehicles), motorway-cars.webp (his own car in four colours, a van made here, spray, streaks), motorway-signs.webp (the panel off, 40, 60, red X) and motorway-lamp.webp (the left lamp out: top half the bare sign where the light had bleached it, bottom half green how much light is left, blue where the top half is wanted).
The car has no badge and an empty number plate."""
import os,sys,subprocess,cv2,numpy as np
H0=os.path.dirname(os.path.abspath(__file__));P=os.path.join(H0,'../../docs/pieces/');BEFORE='76ad050';f4=np.float32;Q=cv2.IMWRITE_WEBP_QUALITY;pv=sys.argv[1] if len(sys.argv)>1 else None
rng=np.random.default_rng(831);G=lambda a,s,t=None:cv2.GaussianBlur(a.astype(f4),(0,0),s,sigmaY=t or s);old=lambda f:cv2.imdecode(np.frombuffer(subprocess.run(['git','show',f'{BEFORE}:docs/pieces/{f}'],cwd=H0,capture_output=True,check=True).stdout,np.uint8),cv2.IMREAD_COLOR)
a=old('motorway.webp');H,W=a.shape[:2];A=a.astype(f4);yy,xx=np.mgrid[0:H,0:W].astype(f4)
def poly(p,b=0.,k=1,h=H,w=W):
    m=np.zeros((h,w),np.uint8);cv2.fillPoly(m,[np.int32(f4(p)*16)],255,cv2.LINE_AA,4);m=m.astype(f4)/255;return G(m,b) if b else m
def noise(s,t=None,h=H,w=W):n=G(rng.standard_normal((h,w)),s,t);return n/n.std()
# ---- the road without anybody on it
hole=np.zeros((H,W),f4)
for p in([[1090,2040],[1165,1990],[1215,1905],[1450,1905],[1545,1990],[1585,2060],[1570,2130],[1575,2230],[1550,2443],[1090,2443],[1085,2230],[1060,2160]],[[1835,1765],[2000,1765],[2005,1925],[2010,2000],[1835,2000]],[[2068,1845],[2200,1845],[2200,1925],[2068,1925]],[[2232,1840],[2312,1840],[2300,1884],[2232,1896]],
          [[2700,1880],[2760,1740],[2900,1660],[3060,1645],[3260,1690],[3400,1880],[3370,1985],[3190,2040],[3120,2092],[3060,2074],[2930,2034],[2800,1990]]):hole=np.maximum(hole,poly(p))
def fill(A,hole):  # the light round a gap runs on into it: coarse to fine
    lv=[(A*(1-hole)[...,None],(1-hole))]
    while min(lv[-1][1].shape)>12:c,w=lv[-1];lv.append((cv2.resize(G(c,1.2),(max(1,w.shape[1]//2),max(1,w.shape[0]//2)),interpolation=cv2.INTER_AREA),cv2.resize(G(w,1.2),(max(1,w.shape[1]//2),max(1,w.shape[0]//2)),interpolation=cv2.INTER_AREA)))
    o=lv[-1][0]/np.maximum(lv[-1][1],1e-4)[...,None]
    for c,w in lv[-2::-1]:o=cv2.resize(o,(w.shape[1],w.shape[0]),interpolation=cv2.INTER_CUBIC);t=np.clip(w*1.5,0,1)[...,None];o=c/np.maximum(w,1e-3)[...,None]*t+o*(1-t)
    return o
hd=(cv2.dilate(hole,np.ones((9,9)))>.02).astype(f4);b=fill(cv2.medianBlur(a,9).astype(f4),hd);b=G(b,9)
near=np.clip((yy-1960)/420,0,1);g=(.5+1.7*near)*(.6*noise(.8)+.5*noise(1.7,1.2))+near*3.6*np.clip(noise(1.5)*noise(1.5)-1.6,0,4)+2.2*near*noise(26,60);l=b.mean(2,keepdims=True);far=np.clip((xx-2600)/160,0,1)[...,None];b=l*(1-.12*far)*(1+(f4((1.045,1.0,.965))-1)*np.clip((yy-1950)/50+(xx>1700),0,1)[...,None]+f4((-.05,.0,.07))*np.clip((1965-yy)/30,0,1)[...,None]*(xx<1600)[...,None])*(1-.30*near[...,None]*np.clip(1-abs(xx-1330)/330,0,1)[...,None])  # wet road at night is bluish: what was warm or red there came from the vehicles
b=np.clip(b+g[...,None],0,255)
f=np.clip(G(hd,3.),0,1);above=poly([[2500,1500],[W,1500],[W,2240],[3060,2074],[2850,2004],[2420,1902]],1.2);f=np.where(xx>2600,np.clip(G(f,42)*1.25,0,1)*above,f);side=np.clip((xx-1040)/150,0,1);side=side*side*(3-2*side);f=np.where((xx<1300)&(yy>2030),f*side,f);f=f[...,None];o=A*(1-f)+b*f
# the edge line, where the car stood on it
L=[(1040,2112),(1100,2069),(1180,2020),(1270,1988),(1360,1972),(1450,1957),(1490,1949)];ln=np.zeros((H,W),np.uint8)
for (x0,y0),(x1,y1) in zip(L,L[1:]):t0,t1=[max(2.4,(y-1905)*.058) for y in(y0,y1)];cv2.fillPoly(ln,[np.int32(f4([[x0,y0-t0],[x1,y1-t1],[x1,y1+t1],[x0,y0+t0]])*16)],255,cv2.LINE_AA,4)
col=f4((150,152,154))*np.clip(.50+(yy-1950)/260,.42,1)[...,None];t=(G(ln,1.1)/255*.9*f[...,0])[...,None];o=o*(1-t)+(col+noise(1.4)[...,None]*3)*t
# headlight glare between the posts and on the rail, and the last curly glints on the road
for p,lim in(([[2940,2090],[3110,2130],[3110,2300],[2940,2290]],46),([[2985,2075],[3110,2105],[3110,2125],[2985,2098]],92)):
    m=poly(p,4)[...,None];l=o.mean(2,keepdims=True);q=np.repeat(np.minimum(l,lim+.18*np.maximum(l-lim,0)),3,2)*np.array([.96,.98,1.02],f4);w=m*np.clip((l-lim*.8)/(lim*.3)+np.clip((o[...,2:]-o[...,:1]-10)/10,0,1),0,1);o=o*(1-w)+q*w
for x0,y0,x1,y1 in((2340,2070,2490,2260),(2930,2370,3060,2443)):
    m=poly([[x0,y0],[x1,y0],[x1,y1],[x0,y1]],14)[...,None];s=cv2.medianBlur(np.clip(o,0,255).astype(np.uint8),31);s=G(s,6)+(3.4*noise(1.1)+2.4*noise(2.2,1.4))[...,None];o=o*(1-m)+s*m
cv2.imwrite(P+'motorway.webp',np.clip(o+.5,0,255).astype(np.uint8),[Q,87])
# ---- his car, cut out, in four colours
CAR=[[1181,2186],[1176,2130],[1176,2080],[1182,2045],[1190,2018],[1188,2004],[1206,2001],[1216,2006],[1234,1962],[1247,1946],[1249,1937],[1258,1930],[1414,1930],[1421,1937],[1423,1948],[1436,1960],[1450,1988],[1467,2016],[1478,1998],[1497,1997],[1505,2008],[1500,2021],[1479,2023],[1492,2055],[1497,2090],[1497,2150],[1492,2168],[1466,2172],[1461,2191],[1432,2195],[1421,2184],[1216,2182],[1206,2194],[1184,2193]]
x0,y0,cw,ch=1166,1914,352,296;al=poly(CAR,1.1)[y0:y0+ch,x0:x0+cw];al*=np.clip((2199-yy[y0:y0+ch,x0:x0+cw])/26,.0,1)**.7;c=A[y0:y0+ch,x0:x0+cw].copy()
red=np.clip((c[...,2]-np.maximum(c[...,1],c[...,0])-40)/40,0,1);red=np.maximum(G(cv2.morphologyEx(red,cv2.MORPH_CLOSE,np.ones((31,31))),1.5),red)[...,None];pl=np.clip((c[...,2]-c[...,0]-40)/30,0,1)[...,None]*(1-red);l=c.mean(2,keepdims=True);cars=[]
for mul,ad in(((1,1,1),0),((1.55,1.55,1.5),14),((1.12,.88,.78),0),((.62,.62,1.02),0)):q=l*f4(mul)+ad*np.clip(l/70,0,1);k=np.maximum(red,pl);dark=np.clip((l-20)/22,0,1);cars.append(np.dstack([np.clip(np.where(ad or mul!=(1,1,1),q*dark+c*(1-dark),c)*(1-k)+c*k,0,255),al*255]))
# ---- a panel van's back doors, 2.05 m wide and 2.6 m high at the same scale (161 dots a metre). A lorry of 4 m stood here first (832): close up it rose into the gantry
lw,lh=352,425;v=np.zeros((lh,lw,4),f4);X,Y=np.meshgrid(np.arange(lw,dtype=f4),np.arange(lh,dtype=f4))
def lay(m,col):
    global v
    c=np.broadcast_to(f4(col),(lh,lw,3)) if np.ndim(col)<3 else col;v[...,:3]=v[...,:3]*(1-m[...,None])+c*m[...,None];v[...,3]=np.maximum(v[...,3],m*255)
rect=lambda x0,y0,x1,y1,col,al=1.:lay(poly([[x0,y0],[x1,y0],[x1,y1],[x0,y1]],0,1,lh,lw)*al,col)
def soft(x0,y0,x1,y1,r,col,al=1.,inn=0.,b=0.):  # a rounded box, narrower at the top by `inn`
    k=inn*np.clip((y1-Y)/(y1-y0),0,1)**1.6;dx=np.maximum(np.maximum(x0+k+r-X,X-(x1-k-r)),0);dy=np.maximum(np.maximum(y0+r-Y,Y-(y1-r)),0);m=np.clip(r+.5-np.hypot(dx,dy),0,1)*al;lay(G(m,b) if b else m,col)
N1=noise(9,40,lh,lw);N2=noise(6,3,lh,lw);t=np.clip((Y-20)/330,0,1);sh=(112+26*np.exp(-((X-176)/120)**2)-26*t+8*np.exp(-((Y-40)/22)**2)+2.2*N1+7*t**2*N2-24*np.clip((Y-290)/70,0,1));sh=np.dstack([sh*k for k in(.96,1.,1.)])
rect(34,372,92,421,(9,9,10));rect(260,372,318,421,(9,9,10));rect(90,376,262,396,(11,11,13),.92)
soft(14,8,338,382,34,sh,1,16)
soft(38,26,314,352,18,(40,41,43),1,12);soft(41,29,311,349,16,sh*.98,1,12);rect(174,28,178,350,(30,31,33))   # the doors and the gap between them
for x0,x1 in((62,160),(192,290)):soft(x0,52,x1,148,12,(24,25,27));soft(x0+4,56,x1-4,144,9,np.dstack([(17+15*np.exp(-((X-x0-28+.35*(Y-60))/16)**2))*k for k in(1.12,1.04,1.)]))
for y_ in(74,190,318):rect(33,y_,43,y_+15,(58,59,61));rect(309,y_,319,y_+15,(58,59,61))
rect(186,226,212,234,(26,27,29));rect(41,186,311,188,(70,71,73),.6);rect(41,188,311,190,(140,142,144),.35)
soft(14,352,338,388,10,(27,28,30));rect(24,355,328,358,(58,60,63),.7)
rect(142,300,210,317,(26,92,138),1)  # an empty plate
rect(150,8,202,14,(20,20,120))
for x in(20,308):soft(x,232,x+24,318,7,(24,20,120));soft(x+3,236,x+21,284,5,(70,84,255));soft(x+6,242,x+18,276,4,(160,184,255));soft(x+4,290,x+20,300,3,(90,95,105))
v[...,:3]+=(2.0*noise(.9,None,lh,lw))[...,None];v[...,3]=G(v[...,3],1.)*np.clip((lh-2-Y)/18,0,1);v[...,:3]=G(v[...,:3],1.);lum=v[...,2:3]-v[...,:1];k=(.50+.22*np.exp(-((Y-60)/70)**2)-.10*np.clip((Y-250)/120,0,1)-.10*np.clip((abs(X-176)-90)/70,0,1))[...,None];lit=np.exp(-((X-32)/42)**2-((Y-275)/55)**2)+np.exp(-((X-320)/42)**2-((Y-275)/55)**2);v[...,:3]=np.where(lum>60,v[...,:3],v[...,:3]*k*(1+lit[...,None]*f4((-.1,-.1,1.1))))
# ---- spray and a wet streak (white; the page colours nothing, so one red, one warm white)
def puff(w,h):
    X,Y=np.meshgrid(np.linspace(-1,1,w),np.linspace(0,1,h));n=noise(20,14,h,w)*.5+noise(9,7,h,w)*.3;e=np.exp(-(X/.62)**4)*np.clip((1-Y)/.25,0,1)*np.clip(Y/.75,0,1)**1.3;al=np.clip(e*(.62+.30*n),0,1);al=G(al,5);al[:3]=al[-3:]=0;al[:,:3]=al[:,-3:]=0;return np.dstack([np.full((h,w),126.),np.full((h,w),122.),np.full((h,w),120.),al*255])
def streak(w,h,c0,c1):
    X,Y=np.meshgrid(np.linspace(-1,1,w),np.linspace(0,1,h));wob=.20*noise(5,3,h,w);n=np.clip(.62+.55*noise(9,2.4,h,w),0,1.4);e=np.exp(-((X+wob)/.34)**2)*np.clip(Y/.06,0,1)*(1-Y)**1.25*n;e=G(e,1.1);k=np.clip(e*1.3-.35,0,1)[...,None];al=np.clip(e*1.05,0,1);al[:,0]=al[:,-1]=0;return np.dstack([f4(c0)*(1-k)+f4(c1)*k,al*255])
AT=np.zeros((560+300,352*4,4),f4)
for i,q in enumerate(cars):AT[:ch,i*352:i*352+cw]=q
AT[300:725,:352]=v;AT[300:560,360:760]=puff(400,260);AT[300:560,780:860]=streak(80,260,(20,20,235),(110,120,255));AT[300:560,870:950]=streak(80,260,(150,205,250),(235,248,255))
cv2.imwrite(P+'motorway-cars.webp',np.clip(AT+.5,0,255).astype(np.uint8),[Q,88])
# ---- the speed signs: one panel, 280 x 250 dots, over the photo's own
sx,sy,sw,shh=390,1340,280,250;pn=A[sy:sy+shh,sx:sx+sw].copy();U,V=np.meshgrid(np.arange(sw,dtype=f4),np.arange(shh,dtype=f4));cx,cy=533-sx,1463-sy;R=93.5
r=np.hypot(U-cx,V-cy);offp=np.zeros_like(pn)+f4((15,15,20));mm=((r>128)|(U<22)|(U>250))[...,None].astype(f4);des=pn.mean(2,keepdims=True)*f4((.95,.95,1.05))*.75;k=np.clip((r-104)/26,0,1)[...,None];offp=offp*(1-k)+des*k+noise(1.2,None,shh,sw)[...,None]*1.1
def leds(pts,c,ring=False):
    n=np.zeros((shh,sw),f4)
    for x,y in pts:cv2.circle(n,(int((cx+x)*16),int((cy+y)*16)),int(3.0*16),1.,-1,cv2.LINE_AA,4)
    core=G(n,.9);gl=G(n,5.)*2.1+G(n,13)*1.5;return core[...,None]*f4(c[0])+gl[...,None]*f4(c[1])
ring=[(R*np.cos(t),R*np.sin(t)) for t in np.linspace(0,2*np.pi,56,endpoint=False)];band=np.exp(-(abs(r-R)/9.)**4)[...,None]*f4((8,6,232))+np.exp(-(abs(r-R)/17)**2)[...,None]*f4((3,2,120))
def path(P_,n):P_=f4(P_);d=np.r_[0,np.cumsum(np.hypot(*np.diff(P_,axis=0).T))];q=np.linspace(0,d[-1],n);return list(zip(np.interp(q,d,P_[:,0]),np.interp(q,d,P_[:,1])))
el=lambda x,y,a,b,t0,t1,n:[(x+a*np.cos(np.radians(t)),y+b*np.sin(np.radians(t))) for t in np.linspace(t0,t1,n)]
zero=lambda x:el(x,0,21,36,0,342,20);four=lambda x:path([[x+8,36],[x+8,-36]],10)+path([[x+1,-30],[x-22,14]],6)+path([[x-15,15],[x+19,15]],5);six=lambda x:path([[x+15,-36],[x-4,-26],[x-17,-6],[x-20,12]],8)+el(x,15,20,21,150,-190,16)
wh=((225,240,255),(40,44,58));rd=((190,200,255),(10,8,200));PP=lambda b,*l:np.clip(sum(l,b),0,255)
S40=PP(offp,band,leds(ring,((200,215,255),(8,6,60))),leds(four(-27)+zero(26),wh));S60=PP(offp,band,leds(ring,((200,215,255),(8,6,60))),leds(six(-27)+zero(26),wh))
xs=[];
for s in(1,-1):
    for d in(-9,0,9):xs+=[(t+d*.7,s*t-s*d*.7) for t in np.linspace(-62,62,15)]
SX=PP(offp,leds(xs,((170,180,255),(8,6,190)))*.95)
ed=np.minimum.reduce([U,V,sw-1-U,shh-1-V]);ea=np.clip(ed/9,0,1)*255;cv2.imwrite(P+'motorway-signs.webp',np.hstack([np.dstack([q,ea]) for q in(np.clip(offp,0,255),S40,S60,SX)]).astype(np.uint8),[Q,92])
# ---- the left lamp out
mW,mH=1536,1047;B=cv2.resize(A,(mW,mH),interpolation=cv2.INTER_AREA);gw=old('motorway-glow.webp')[:mH,:,1].astype(f4)/127.5;lit=np.where(gw<1,np.clip(gw,.01,9)**(1/.68),gw);X,Y=np.meshgrid(np.arange(mW,dtype=f4),np.arange(mH,dtype=f4));map0=old('motorway-map.webp')[:mH,:,1].astype(f4)/255
d1=((X-494)/1.25)**2+(Y-545)**2;d2=((X-1068.5)/1.25)**2+(Y-545)**2;s1=(1/(d1+3600))/((1/(d1+3600))+(1/(d2+3600)));amb=.27;L2=np.minimum(lit,amb+np.maximum(lit-amb,0)*(1-s1*.98));ra=np.clip(L2/np.maximum(lit,.05),.12,1)
nl=np.exp(-((X-494)/75)**2-((Y-560)/42)**2);box=lambda x0,y0,x1,y1,s:G(((X>=x0)&(X<=x1)&(Y>=y0)&(Y<=y1)).astype(f4),s)
ra=ra*map0+(1-map0)*(1-.55*nl);lens=box(470,539,519,552,1.);ra=ra*(1-lens)+.14*lens;ra=G(ra,1.)
hsv=cv2.cvtColor(B.astype(np.uint8),cv2.COLOR_BGR2HSV).astype(f4);sat=hsv[...,1]/255;blown=np.clip((B.min(2)-120)/70,0,1)*box(320,440,680,538,4)*map0;whi=np.clip((.42-sat)/.12,0,1);whi=whi*(1-box(330,498,660,536,2));lev=np.clip(L2*232,20,255)[...,None]
m_=np.interp(lev[...,0],[0,100,117,139,155,168,194,213,230],[0,22,30,44,53,61,73,93,118])  # how bright the blue is where white is this bright (measured by motorway.py)
bb=(sat>.62)&(hsv[...,0]>98)&(hsv[...,0]<124)&(map0>.98);mb=B.mean(2);K=[8,14,20,28,36,46,58,72,90,110];C=np.array([np.median(B[bb&(abs(mb-k)<3)],0) if (bb&(abs(mb-k)<3)).sum()>80 else (np.nan,)*3 for k in K]);ok=~np.isnan(C[:,0]);print('blue',np.round(C[ok]).tolist());bl=np.dstack([np.interp(m_,np.r_[0,np.array(K)[ok]],np.r_[0,C[ok][:,q]]) for q in range(3)])
wt=lev*f4((1.0,.97,.95));off=bl*(1-whi[...,None])+wt*whi[...,None]
need=np.clip((1-ra-.12)/.25,0,1)*(1-whi)*box(302,398,1420,536,1.5)*map0*np.clip((sat*-1+3),0,1);need=np.maximum(need,np.clip(blown*1.4,0,1)*np.clip((s1-.35)/.3,0,1)*np.clip(box(330,507,660,536,2)+0,0,1));need=G(need,.8)
cv2.imwrite(P+'motorway-lamp.webp',np.clip(np.vstack([off,np.dstack([need*255,ra*255,ra*0])]),0,255).astype(np.uint8),[Q,93])
if pv:
    cv2.imwrite(pv+'/l1.png',np.vstack([np.clip((o[1700:,600:3500]/255)**.7*255,0,255).astype(np.uint8)]));bg=np.full(AT.shape[:2]+(3,),40.);k=AT[...,3:]/255;cv2.imwrite(pv+'/l2.png',bg*(1-k)+AT[...,:3]*k)
    n=need[...,None];z=B*ra[...,None]*(1-n)+off*n;cv2.imwrite(pv+'/l3.png',np.vstack([np.hstack([np.clip(q,0,255) for q in(offp,S40,S60,SX,pn)]).astype(np.uint8)[:, :1400],cv2.resize(z[130:640],(1400,465)).astype(np.uint8)]))
