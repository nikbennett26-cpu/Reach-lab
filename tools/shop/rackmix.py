# Dyes the shoulders of the cans from wirerack.py (white shelves with wire slots, black cans and gold cans) in the app's 328 colours, in the app's own order (palette.py), and lays them on the shop's shelves.
#   python rackmix.py <folder of renders> <folder of the tagging app's bottles as png, b_<name>_<height>.png> docs/pieces
# bay0 and bay1: twenty columns each, bay3: the metallics. Nine shelves: the tagging app's pens and ink bottles on top, eight of cans under it.
# taken0, taken1 and taken3: the same eight shelves with the front can gone from each slot, shown where a colour is in the bag.
import sys,re,glob,random,cv2,numpy as np
src,bot,out=sys.argv[1:4];f=np.float32;Q=cv2.IMWRITE_WEBP_QUALITY;rng=random.Random(8);nr=np.random.default_rng(2);root=__import__('os').path.abspath(sys.argv[0]).rsplit('/tools/',1)[0]
page=open(out+'/index.html').read();PAL=re.search(r"PAL='([^']+)'",page)[1].split();MET=re.search(r"METAL='([^']+)'",page)[1].split()
lin=lambda v:np.where(v<=.04045,v/12.92,((v+.055)/1.055)**2.4);pic=lambda v:np.where(v<=.0031308,v*12.92,1.055*np.maximum(v,1e-9)**(1/2.4)-.055)
hexv=lambda c:np.array([int(c[i:i+2],16)/255 for i in(5,3,1)],f)# bgr
rd=lambda n:lin(cv2.imread(f'{src}/{n}.png',-1)[:,:,:3].astype(f)/65535).astype(f)
S=206;T=332# one slot is 206 x 332 here (1.03 x 1.66 in wirerack.py), saved at half that
def shelves(n):# the eight shelves of cans of one render, top one first, and the empty top shelf above them
    im=rd(n);im=cv2.resize(im,(6*S,9*T),interpolation=cv2.INTER_AREA if im.shape[1]>6*S else cv2.INTER_CUBIC).clip(0,None);return [im[r*T:r*T+T] for r in range(9)]
P={n:shelves(n) for n in('w','k','m','tw','tk','tm','e')}
# the light falls away from the strip, but this is where colours are picked: the lower shelves are helped a little, so the lowest still gets about two thirds of the light of the top one
avg=[float((P['w'][r]-P['k'][r])[60:150].mean()) for r in range(1,9)];HELP=[min(1.6,max(1,(1-.045*r)*avg[0]/avg[r])) for r in range(8)];print('help',[round(h,2) for h in HELP])
# only the coloured shoulders get more light on the lower shelves (7.99.747), never the cans, the shelves or the dark behind: brighter all over, black goes grey and white glares.
# TOPS is set by measuring each shelf's front shoulders, so a can shows its paint as it is, a tenth lighter at the top and up to a third at the foot. With more than that (747) a dark red
# looked like the bright red one shelf up: "some of the shades look the same" (748)
SHOW=(1.08,1.10,1.12,1.15,1.18,1.22,1.28,1.36);lit=[float(np.mean([np.median((P['w'][r]-P['k'][r])[84:116,x*S+44:x*S+162]) for x in range(6)]))*1.12*HELP[r-1] for r in range(1,9)];TOPS=[SHOW[r]/lit[r] for r in range(8)];print('tops',[round(h,2) for h in TOPS])
# very dark paint is lifted a little, keeping its hue, or the last row is one black next to another. A pale paint is left alone
def seen(c):
    l=float(c@np.array([.114,.587,.299],f));g=max(0,.060-l)*.42;return c*(1+g/max(l,.012)*.8)+g*.25
gold=lambda ci:ci>=21# 21 columns of black cans, then 19 of gold ones. canOf in the page knows the same rule
def dye(cell,row,col,met,tk):
    x=cell*S;s=slice(x,x+S);t='t' if tk else '';k,wh,m=(P[t+n][row+1][:,s] for n in 'kwm');c=lin(hexv(col)).astype(f);c=c if met else seen(c);b=(wh-k).clip(0,2)*TOPS[row]
    return (k+((m-k).clip(0,2).mean(2,keepdims=True)*.80*TOPS[row]+b.mean(2,keepdims=True)*.55)*c*1.25 if met else k+b*c*1.12)*HELP[row]
AR=lambda im,w,h:cv2.resize(im,(w,h),interpolation=cv2.INTER_AREA)
def bay(cols,met,tk):# cols: list of columns, each eight colours
    out_=np.zeros((8*T,len(cols)*S,3),f)
    for x,(ci,col) in enumerate(cols):
        for y,c in enumerate(col):cell=(ci+y*2)%3+(0 if met or not gold(ci) else 3);out_[y*T:y*T+T,x*S:x*S+S]=dye(cell,y,c,met,tk)
    return out_
# ---- the top shelf: the tagging app's own pens and bottles
def shelfbg(n):# back, shelf and lip with nothing on it, right under the strip
    row=np.median(P['e'][0],axis=1)[:,None].repeat(n,1).astype(f);y=np.linspace(0,1,T)[:,None,None];return row*np.where(y<.915,.16+.50*np.exp(-y/.10),1).astype(f)
pens=[(root+'/src/assets/pen2-'+n+'.webp',s,m) for n,s,m in(('eptm05',.78,3),('bpm85',.86,4),('eptchisel8',.84,3),('white56',.66,3),('otr4001e',.80,3),('stick13',.80,4),('eptbullet3',.86,4),('otr8001',.62,2),('eptroller3',.80,3),('tippex',.80,3),('eptneedle1',.84,4))]
btl=[(p,.74*float(re.search(r'_([\d.]+)\.png$',p)[1])**.6,2 if i%3 else 1) for i,p in enumerate(sorted(glob.glob(bot+'/b_*.png')))];rng.shuffle(btl)
items=[];[items.append(x) for a in range(3) for pr in zip(pens[a*4:]+pens[:a*4],btl[a*5:]+btl[:a*5]) for x in pr]
FY=T-30# where things stand: right behind the white lip
def topshelf(w):
    im=shelfbg(w);x=26;n=0
    while x<w-40:
        p,s,m=items[n%len(items)];n+=1;a=cv2.imread(p,-1).astype(f);H=round(s*320);W=max(1,round(a.shape[1]*H/a.shape[0]));q=a[:,:,3:]/255;a=cv2.resize(np.concatenate([a[:,:,:3]*q,q],2),(W,H),interpolation=cv2.INTER_AREA)
        for j in range(m):
            if x+W>w-14:x=w;break
            y=FY-H+rng.randint(-2,3);al=a[:,:,3:];sh=cv2.GaussianBlur(np.pad(al[:,:,0],((0,0),(14,14))),(0,0),6)[:,:];X0=max(0,x-14+6);X1=min(w,x-14+6+sh.shape[1]);im[y:y+H,X0:X1]*=(1-.55*sh[:,:X1-X0])[...,None]
            im[FY-3:FY,x+2:x+W-2]*=.45
            rgb=lin((a[:,:,:3]/np.maximum(al,1e-3)/255).clip(0,1)).astype(f)*np.linspace(1.22,.86,H)[:,None,None].astype(f);im[y:y+H,x:x+W]=im[y:y+H,x:x+W]*(1-al)+rgb*al;x+=W+rng.randint(5,11)
        x+=rng.randint(18,34)
    return im
def post(im,x):# where two bays meet: a dark gap between two white shelf ends
    a,b=max(0,x-3),x+3;g=im[:,a:b];g[:]=np.where(g>.10,g*.10,g*.5)
save=lambda n,im,q:cv2.imwrite(f'{out}/{n}.webp',(pic(cv2.GaussianBlur(im,(0,0),.01) if 0 else im).clip(0,1)*255+nr.normal(0,.7,im.shape)).clip(0,255).astype(np.uint8),[Q,q])
cols=[(x,[PAL[y*40+x] for y in range(8)]) for x in range(40)];TOP=topshelf(41*S)
SEAM=(0,10,21,30,40)# where the shelving is joined, one of them where the black cans end
def half(im):return cv2.resize(im,(im.shape[1]//2,round(im.shape[0]/2)),interpolation=cv2.INTER_AREA)
for b in(0,1,3):
    cs=[(0,MET)] if b==3 else cols[b*20:b*20+20];tp=TOP[:,:S] if b==3 else TOP[:,S+b*20*S:S+(b+1)*20*S]
    for tk in(0,1):
        im=bay(cs,b==3,tk)
        for x in((0,S) if b==3 else [(q-b*20)*S for q in SEAM if 0<=q-b*20<=20]):post(im,min(x,im.shape[1]-4))
        if not tk:
            t=tp.copy()
            for x in((0,S) if b==3 else [(q-b*20)*S for q in SEAM if 0<=q-b*20<=20]):post(t,min(x,t.shape[1]-4))
            im=np.vstack([t,im])
        save(('taken' if tk else 'bay')+str(b),half(im),75)
# the wooden counter, joined to its own mirror picture so it runs on for ever
c=cv2.imread(src+'/counter.png',-1)[:,:,:3].astype(f)/65535;c=c[:,60:1100];g=c.mean(2,keepdims=True);c=(g+(c-g)*1.02)*np.array([.62,.63,.62],f)*.86;c=np.hstack([c,c[:,::-1]]);pl=c[150:-4];c=np.vstack([c[:-4],pl[::-1]]);cv2.imwrite(out+'/ui/counter.webp',(c.clip(0,1)*255).astype(np.uint8),[Q,80])
