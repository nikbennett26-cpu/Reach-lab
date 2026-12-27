import cv2,numpy as np,subprocess,sys,os
from fontTools.ttLib import TTFont
from PIL import Image,ImageDraw,ImageFont
if not os.path.exists('bc.ttf'):
    f=TTFont('node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-600-normal.woff2');f.flavor=None;f.save('bc.ttf')
F=lambda s:ImageFont.truetype('bc.ttf',s)
W=(236,235,230)
def cap(t,W0,H0,y,size):
    i=Image.new('RGB',(W0,H0),(10,10,11));d=ImageDraw.Draw(i);w=d.textlength(t,font=F(size));d.text(((W0-w)/2,y),t,font=F(size),fill=W);return i
def rounded(im,r):
    m=Image.new('L',(im.width*2,im.height*2),0);ImageDraw.Draw(m).rounded_rectangle((0,0,m.width-1,m.height-1),r*2,fill=255);return m.resize(im.size,Image.LANCZOS)
def shot(src,out,t,S=(1080,1920),top=160,size=70):
    s=Image.open(src).convert('RGB');h=S[1]-top-36;w=round(s.width*h/s.height);s=s.resize((w,h),Image.LANCZOS);c=cap(t,*S,round(top*.22),size);c.paste(s,((S[0]-w)//2,top),rounded(s,30));c.save(out,optimize=False)
P=[('k-tall.png','Paint with spray cans'),('g-gbox.png','Tag with pens and ink that drip'),('u-cans.png','Over 300 colours on the rack'),('u-pens.png','Fill your pen and get up'),('k-tall-night.png','Paint at night by torchlight'),('a-tallA-6.png','See your piece five years on'),('a-tallA-flash.png','Photograph it with a flash'),('g-reddoor.png','Doors, trains, tunnels and shutters')]
for i,(s,t) in enumerate(P): shot(s,f'out/phone/phone-{i+1}.png',t)
for i,(s,t) in enumerate([('k-pad.png','Paint with spray cans'),('d-reddoor.png','Tag with pens and ink that drip'),('k-pad-night.png','Paint at night by torchlight'),('d-gbox.png','Every surface takes ink its own way')]): shot(s,f'out/tablet/tablet-{i+1}.png',t,(1600,2560),190,88)
b=Image.open('k-wide.png').convert('RGB');cw=1500;ch=round(cw*500/1024);x=int(1920*.48-cw/2);y=170;b.crop((x,y,x+cw,y+ch)).resize((1024,500),Image.LANCZOS).save('out/feature-graphic.png')
if len(sys.argv)>1: sys.exit()
# ---------- films ----------
rd=lambda f:cv2.imread(f)
def fit(i,w,h): return cv2.resize(i,(w,h),interpolation=cv2.INTER_AREA)
def frames(f):
    c=cv2.VideoCapture(f)
    while True:
        k,i=c.read()
        if not k: return
        yield i
def pill(t,size,Wd,y):
    f=F(size);w=int(ImageDraw.Draw(Image.new('L',(9,9))).textlength(t,font=f));h=int(size*1.5);i=Image.new('RGBA',(w+size+10,h),(0,0,0,0));d=ImageDraw.Draw(i);d.rounded_rectangle((0,0,i.width-1,h-1),h//2,fill=(10,10,11,215));d.text((i.width/2,h/2),t,font=f,fill=W+(255,),anchor='mm');a=np.array(i);return a[:,:,2::-1].astype(np.float32),a[:,:,3:].astype(np.float32)/255,(Wd-i.width)//2,y
def lay(fr,p,k):
    c,a,x,y=p;h,w=a.shape[:2];r=fr[y:y+h,x:x+w];fr[y:y+h,x:x+w]=(r*(1-a*k)+c*a*k).astype(np.uint8)
class Out:
    def __init__(s,f,w,h): s.f=f;s.w,s.h=w,h;s.last=None;s.n=0;s.p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{w}x{h}','-r','30','-i','-','-c:v','libx264','-crf','18','-preset','medium','-pix_fmt','yuv420p','-movflags','+faststart',f+'.tmp.mp4'],stdin=subprocess.PIPE)
    def scene(s,it,pl=None,fade=9):
        pre=s.last
        for i,fr in enumerate(it):
            fr=fr.copy()
            if pl: lay(fr,pl,min(1,max(0,(i-4)/8)))
            if pre is not None and i<fade: fr=cv2.addWeighted(pre,1-(i+1)/(fade+1),fr,(i+1)/(fade+1),0)
            s.p.stdin.write(fr.tobytes());s.last=fr;s.n+=1
    def end(s): s.p.stdin.close();assert s.p.wait()==0;os.rename(s.f+'.tmp.mp4',s.f);print(s.f,s.n/30)
hold=lambda i,n:[i]*n
def ages(f,w,h,n=16):
    I=[fit(rd(f%k),w,h) for k in range(7)];o=hold(I[0],16)
    for k in range(1,7):
        o+=[cv2.addWeighted(I[k-1],1-t,I[k],t,0) for t in np.linspace(0,1,9)[1:]]+hold(I[k],7 if k<6 else 38)
    return o
def logo(w,h,lw,t2,fs):
    c=Image.new('RGB',(w,h),(10,10,11));l=Image.open('/home/claude/reach-lab/docs/img/logo-tag.webp').convert('RGBA');l=l.resize((lw,round(lw*l.height/l.width)),Image.LANCZOS);y=(h-l.height)//2-fs;c.paste(l,((w-lw)//2,y),l);d=ImageDraw.Draw(c);d.text((w/2,y+l.height+fs*.9),t2,font=F(fs),fill=(210,208,201),anchor='mm');return np.array(c)[:,:,::-1].copy()
def tri(A,h=1040):
    w=round(h*9/16);g=(1920-3*w)//4;o=[];A=[[fit(i,w,h) for i in a] for a in A];n=max(map(len,A))
    for i in range(n):
        c=np.full((1080,1920,3),(11,10,10),np.uint8)
        for j,a in enumerate(A): x=g+j*(w+g);c[20:20+h,x:x+w]=fit(a[min(i,len(a)-1)],w,h)
        yield c
from itertools import chain,islice
def more(f,n,st=1):
    for i,fr in enumerate(frames(f)):
        l=fr
        if i%st==0: yield fr
    for _ in range(n): yield l
o=Out('out/play-video-wide.mp4',1920,1080)
o.scene(hold(logo(1920,1080,820,'The Art of Graffiti',54),50));o.scene(more('s-wide.mp4',24),pill('Paint with spray cans',52,1920,30))
o.scene(hold(fit(rd('k-wide-night.png'),1920,1080),62),pill('Paint at night by torchlight',52,1920,30),20)
o.scene(ages('a-wideA-%d.png',1920,1080),pill('See your piece five years on',52,1920,960))
o.scene(tri([frames('s-gbox.mp4'),frames('s-unity.mp4'),frames('s-reddoor.mp4')]),pill('Tag with pens and ink that drip',52,1920,985))
sh=[fit(rd(f),585,1040) for f in('u-pens.png','k-tall.png','u-cans.png')];o.scene(hold(next(tri([[s] for s in sh])),80),pill('Pick your pen, your ink, your paint',52,1920,985))
o.scene(hold(logo(1920,1080,820,'The Art of Graffiti',54),85),None,14);o.end()
o=Out('out/social-video-tall.mp4',1080,1920)
o.scene(more('s-tall.mp4',20),pill('Paint with spray cans',64,1080,208))
o.scene(hold(rd('k-tall-night.png'),56),pill('Paint at night',64,1080,208),18)
o.scene(ages('a-tallA-%d.png',1080,1920),None)
o.scene(frames('s-gbox.mp4'),pill('Tag with pens and ink',64,1080,212));o.scene(more('s-reddoor.mp4',14,2))
o.scene(hold(logo(1080,1920,860,'handstylestudio.com',62),80),None,14);o.end()
