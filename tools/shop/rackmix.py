# Dyes the cans from rack.py in the app's 488 colours, in the app's own order, and lays them on the shop's shelves.
#   python rackmix.py <folder of renders> <folder of the tagging app's bottles as png, b_<name>_<height>.png> docs/pieces
# bay0 to bay2: twenty columns each, bay3: the metallics. Nine shelves: the tagging app's pens and ink bottles on top, eight of cans under it.
# taken0 to taken3: the same eight shelves with one can gone from each place, shown where a colour is in the bag.
import sys,re,glob,random,cv2,numpy as np
src,bot,out=sys.argv[1:4];f=np.float32;Q=cv2.IMWRITE_WEBP_QUALITY;CW,CH=103,149.5;rng=random.Random(8);nr=np.random.default_rng(2);root=__import__('os').path.abspath(sys.argv[0]).rsplit('/tools/',1)[0]
page=open(out+'/index.html').read();PAL=re.search(r"PAL='([^']+)'",page)[1].split();MET=re.search(r"METAL='([^']+)'",page)[1].split()
lin=lambda v:np.where(v<=.04045,v/12.92,((v+.055)/1.055)**2.4);pic=lambda v:np.where(v<=.0031308,v*12.92,1.055*np.maximum(v,1e-9)**(1/2.4)-.055)
hexv=lambda c:np.array([int(c[i:i+2],16)/255 for i in(5,3,1)],f)# bgr
rd=lambda n:lin(cv2.imread(f'{src}/{n}.png',-1)[:,:,:3].astype(f)/65535).astype(f)
P={n:rd(n) for n in('w','k','m','tw','tk','tm')};S=P['w'].shape[1]/6# one cell, 206 x 299
h=P['w'].shape[0];S=round(S)
body=(P['w']-P['k']).clip(0,1);tbody=(P['tw']-P['tk']).clip(0,1);metal=(P['m']-P['k']);tmetal=(P['tm']-P['tk'])
# ---- small drawings for the cans, flat: black line, white and tinted fill. Bubbles, a crown, an arrow, a splat, a star, drips
def art(kind,seed):
    q=random.Random(seed);N=256;ink=np.zeros((N,N),np.uint8);fil=ink.copy();hi=ink.copy();L=lambda c,p,t,cl=False:cv2.polylines(c,[np.round(np.array(p)*16).astype(np.int32)],cl,255,t,cv2.LINE_AA,4);F=lambda c,p:cv2.fillPoly(c,[np.round(np.array(p)*16).astype(np.int32)],255,cv2.LINE_AA,4)
    if kind=='bubble':
        for i in range(q.randint(3,4)):cv2.ellipse(fil,(q.randint(70,186),70+i*38),(q.randint(40,62),q.randint(26,38)),q.randint(-25,25),0,360,255,-1,cv2.LINE_AA)
    elif kind=='crown':F(fil,[(40,190),(30,80),(82,130),(128,50),(174,130),(226,80),(216,190)])
    elif kind=='arrow':F(fil,[(40,200),(66,120),(130,96),(118,60),(222,84),(168,176),(150,138),(98,152),(84,214)])
    elif kind=='star':F(fil,[(128+(92 if i%2==0 else 40)*np.cos(i*np.pi/5-1.57+.15),132+(92 if i%2==0 else 40)*np.sin(i*np.pi/5-1.57+.15)) for i in range(10)])
    else:
        n=26;F(fil,[(128+(q.uniform(48,62) if i%2 else q.uniform(70,104))*np.cos(i/n*6.283),118+(q.uniform(46,58) if i%2 else q.uniform(62,92))*np.sin(i/n*6.283)) for i in range(n)])
    if kind in('bubble','splat'):
        for i in range(3):
            x=q.randint(80,176);cv2.line(fil,(x,150),(x,q.randint(196,232)),255,13,cv2.LINE_AA)
    ink=cv2.dilate(fil,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25)));out2=cv2.dilate(ink,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(13,13)))
    cv2.ellipse(hi,(104,92),(34,12),-28,0,360,255,-1,cv2.LINE_AA);hi=cv2.min(hi,cv2.erode(fil,np.ones((15,15))))
    return [a.astype(f)/255 for a in(out2,ink,fil,hi)]
kinds=['bubble','crown','splat','arrow','bubble','star','splat','crown','arrow','bubble','star','splat']
R=.228*200;arts=[]
def wrap(a,cx,rot):# round the can
    xs=np.arange(S*6,dtype=f);t=(xs+.5-cx)/R;ok=np.abs(t)<.985;ang=np.arcsin(np.clip(t,-.985,.985));u=(ang-rot)/.80*.5+.5;ys=np.arange(h,dtype=f);v=(ys-AY0)/(AY1-AY0);mx=np.broadcast_to((u*255)[None],(h,S*6)).astype(f);my=np.broadcast_to((v*255)[:,None],(h,S*6)).astype(f)
    return [cv2.remap(q,mx,my,cv2.INTER_LINEAR,borderValue=0)*ok for q in a]
bw=body.mean(2);rows=np.where(bw[:,round(S*.26)]>.25)[0];top,bt=rows[0],rows[-1];AY0=top+(bt-top)*.17;AY1=top+(bt-top)*.53
random.seed(3);pos=[]
for i in range(6):
    for j in(0,1):pos.append((i+.5)*S+(-.245 if j==0 else .245)*200)
A=[np.zeros((h,S*6),f) for _ in range(4)];xs=np.arange(S*6,dtype=f)+.5;ROUND=np.ones((h,S*6,1),f)
for cx in pos:t=np.clip(np.abs(xs-cx+R*.18)/(R*1.18),0,1);q=np.abs(xs-cx)<=R+2;ROUND[:,q,0]=(1.06-.62*t**2.6)[q]# rounder: darker towards its sides, the right one most
for n,cx in enumerate(pos):
    for q,w in zip(A,wrap(art(kinds[n],n+4),cx,rng.uniform(-.28,.28))):np.maximum(q,w,out=q)
def dye(cell,col,met,tk,warm):
    x=cell*S;s=slice(x,x+S);k=(P['tk'] if tk else P['k'])[:,s];c=lin(hexv(col)).astype(f)
    b=(tmetal if tk else metal)[:,s] if met else (tbody if tk else body)[:,s]
    gone=np.clip((tbody if tk else body)[:,s].mean(2)/np.maximum(body[:,s].mean(2),1e-3),0,1) if tk else 1
    b=b*ROUND[:,s];im=k+b*(c*1.06 if met else c*1.20)
    # the drawing, lit like the can behind it
    lit=body[:,s];o,i,fl,hi=[a[:,s]*gone for a in A];lum=float((c*[.11,.59,.30]).sum());pale=np.array([.86,.90,.92],f);tint=(pale*.86 if lum<.09 else c*.16+.004)
    for a,cc in((o,pale*.9 if lum<.09 else c*.80),(i,np.array([.012,.012,.012],f)),(fl,tint),(hi,pale if lum>=.09 else pale*.5)):im=im*(1-a[...,None]*.94)+(lit*cc+.004)*a[...,None]*.94
    return im*warm
T=round(CH*2);AR=lambda im,w,h:cv2.resize(im,(w,h),interpolation=cv2.INTER_AREA)
def lampy(cx,row):# pools of light along the shelves, and a little less of it lower down. Gentle: a colour must still look like itself
    return np.array([.93,.985,1.035],f)*(1.02-.030*row+.09*np.exp(-((cx%14-7)/3.2)**2-(row/3.4)**2))
def bay(cols,met,tk):# cols: list of columns, each eight colours
    out_=np.zeros((8*T,len(cols)*S,3),f)
    for x,(ci,col) in enumerate(cols):
        for y,c in enumerate(col):cell=(ci*5+y*7+ci//3)%6;im=dye(cell,c,met,tk,lampy(ci,y));out_[y*T:y*T+T,x*S:x*S+S]=cv2.resize(im,(S,T),interpolation=cv2.INTER_LINEAR)
    return out_
# ---- the top shelf: the tagging app's own pens and bottles
empty=np.median(P['tk'][:, :],axis=1)
def shelfbg(n):# back, shelf and lip with nothing on it
    k=P['k'];row=np.minimum(np.percentile(k,2,axis=1),1)[:,None].repeat(n,1).astype(f);tagx=[int((i+.5)*S) for i in range(n//S)]
    for x in tagx:c=int(2.5*S);row[-34:,x-24:x+24]=k[-34:,c-24:c+24]
    return cv2.resize(row,(n,T),interpolation=cv2.INTER_LINEAR)
pens=[(root+'/src/assets/pen2-'+n+'.webp',s,m) for n,s,m in(('eptm05',.78,3),('bpm85',.86,4),('eptchisel8',.84,3),('white56',.66,3),('otr4001e',.80,3),('stick13',.80,4),('eptbullet3',.86,4),('otr8001',.62,2),('eptroller3',.80,3),('tippex',.80,3),('eptneedle1',.84,4))]
btl=[(p,.74*float(re.search(r'_([\d.]+)\.png$',p)[1])**.6,2 if i%3 else 1) for i,p in enumerate(sorted(glob.glob(bot+'/b_*.png')))];rng.shuffle(btl)
items=[];[items.append(x) for a in range(3) for pr in zip(pens[a*4:]+pens[:a*4],btl[a*5:]+btl[:a*5]) for x in pr]
FY=T-34# where things stand
def topshelf(w):
    im=shelfbg(w);x=26;n=0
    while x<w-40:
        p,s,m=items[n%len(items)];n+=1;a=cv2.imread(p,-1).astype(f);H=round(s*1.24*(T-58));W=max(1,round(a.shape[1]*H/a.shape[0]));q=a[:,:,3:]/255;a=cv2.resize(np.concatenate([a[:,:,:3]*q,q],2),(W,H),interpolation=cv2.INTER_AREA)
        for j in range(m):
            if x+W>w-14:x=w;break
            y=FY-H+rng.randint(-2,3);al=a[:,:,3:];sh=cv2.GaussianBlur(np.pad(al[:,:,0],((0,0),(14,14))),(0,0),6)[:,:];X0=max(0,x-14+6);X1=min(w,x-14+6+sh.shape[1]);im[y:y+H,X0:X1]*=(1-.55*sh[:,:X1-X0])[...,None]
            im[FY-3:FY+5,x+2:x+W-2]*=.45
            rgb=lin((a[:,:,:3]/np.maximum(al,1e-3)/255).clip(0,1)).astype(f)*np.array([.86,.95,1.02],f)*.92;im[y:y+H,x:x+W]=im[y:y+H,x:x+W]*(1-al)+rgb*al;x+=W+rng.randint(5,11)
        x+=rng.randint(18,34)
    return im
def post(im,x):# an upright of the racking, between two bays
    w=7;g=np.array([.6,1.0,1.5,1.1,.8,.6,.4],f)[None,:,None]*np.array([.020,.019,.018],f);im[:,max(0,x-3):x+4]=g[:,max(0,3-x):] if x<3 else g[:,:im.shape[1]-x+3]
save=lambda n,im,q:cv2.imwrite(f'{out}/{n}.webp',(pic(cv2.GaussianBlur(im,(0,0),.01) if 0 else im).clip(0,1)*255+nr.normal(0,.7,im.shape)).clip(0,255).astype(np.uint8),[Q,q])
cols=[(x,[PAL[y*60+x] for y in range(8)]) for x in range(60)];TOP=topshelf(61*S)
def half(im):return cv2.resize(im,(im.shape[1]//2,round(im.shape[0]/2)),interpolation=cv2.INTER_AREA)
for b in range(4):
    cs=[(0,MET)] if b==3 else cols[b*20:b*20+20];tp=TOP[:,:S] if b==3 else TOP[:,S+b*20*S:S+(b+1)*20*S]
    for tk in(0,1):
        im=bay(cs,b==3,tk)
        for x in range(0,len(cs)*S+1,10*S):post(im,min(x,im.shape[1]-4))
        if not tk:
            t=tp.copy()
            for x in range(0,len(cs)*S+1,10*S):post(t,min(x,t.shape[1]-4))
            im=np.vstack([t,im])
        save(('taken' if tk else 'bay')+str(b),half(im),80)
# the wooden counter, joined to its own mirror picture so it runs on for ever
c=cv2.imread(src+'/counter.png',-1)[:,:,:3].astype(f)/65535;c=c[:,60:1100];g=c.mean(2,keepdims=True);c=(g+(c-g)*1.02)*np.array([.70,.76,.80],f);c=np.hstack([c,c[:,::-1]]);pl=c[150:-4];c=np.vstack([c[:-4],pl[::-1]]);cv2.imwrite(out+'/ui/counter.webp',(c.clip(0,1)*255).astype(np.uint8),[Q,80])
