# The neon sign: "Handstyle Studio" bent out of one pink tube, "ART SUPPLIES" in blue under it. For the shop window and the paint screen, instead of the old crown.
#   sign(width) gives (light, solid, solid colour): linear light, what the glass, frame and end caps hide, and their colour.
# Letters come from two free fonts (Yellowtail and Tilt Neon, both under the Open Font License): python neonsign.py <folder with yel.ttf and tilt.ttf> to try it out.
import sys,cv2,numpy as np
from PIL import Image,ImageDraw,ImageFont
from skimage.morphology import skeletonize
f=np.float32
def text(font,s,size,pad=60):
    F=ImageFont.truetype(font,size);b=F.getbbox(s);im=Image.new('L',(b[2]-b[0]+2*pad,b[3]-b[1]+2*pad),0);ImageDraw.Draw(im).text((pad-b[0],pad-b[1]),s,font=F,fill=255);return np.array(im)
def bones(m,spur):# the middle line of the letters, without the little hairs a skeleton grows at corners
    sk=skeletonize(m>127).astype(np.uint8);k=np.array([[1,1,1],[1,10,1],[1,1,1]],np.uint8)
    dt=cv2.distanceTransform((m>127).astype(np.uint8),cv2.DIST_L2,5)
    for _ in range(6):
        n=cv2.filter2D(sk,-1,k)*sk;ends=np.argwhere(n==11);cut=False
        for y,x in ends:
            path=[(y,x)];p=None;c=(y,x)
            while len(path)<spur:
                nb=[(c[0]+a,c[1]+b) for a in(-1,0,1) for b in(-1,0,1) if (a or b) and sk[c[0]+a,c[1]+b] and (c[0]+a,c[1]+b)!=p and (c[0]+a,c[1]+b) not in path[-3:]]
                if len(nb)!=1:break
                p,c=c,nb[0];path.append(c)
            if len(path)<spur and len(nb)>1:
                for q in path[:-1]:sk[q]=0
                cut=True
        sk=skeletonize(sk).astype(np.uint8)
        if not cut:break
    return sk
def lay(fonts,U=4.0,wide=False):
    """middle lines of both colours on one sheet; U sheet pixels to a unit, the sign is 400 units wide. wide: the name on one line, for the paint screen"""
    H,W=int((128 if wide else 262)*U),int(400*U);pk=np.zeros((H,W),np.uint8);bl=pk.copy()
    def put(dst,m,x,y,w,spur):
        h=round(m.shape[0]*w/m.shape[1]);sk=bones(m,spur);d=cv2.dilate(sk,np.ones((3,3),np.uint8)).astype(f);d=cv2.resize(d,(w,h),interpolation=cv2.INTER_AREA);d=(cv2.GaussianBlur(d,(0,0),1.6*U/4)>.06).astype(np.uint8);d=skeletonize(d).astype(np.uint8)
        x,y=int(x),int(y);X0,Y0=max(0,x),max(0,y);s=d[Y0-y:min(h,H-y),X0-x:min(w,W-x)];dst[Y0:Y0+s.shape[0],X0:X0+s.shape[1]]|=s
    if wide:
        a=text(fonts+'/yel.ttf','Handstyle Studio',420);c=text(fonts+'/tilt.ttf','ART SUPPLIES',230);put(pk,a,-4*U,-12*U,round(408*U),46);put(bl,c,150*U,80*U,round(222*U),20);return pk,bl
    a=text(fonts+'/yel.ttf','Handstyle',420);b=text(fonts+'/yel.ttf','Studio',420);c=text(fonts+'/tilt.ttf','ART SUPPLIES',230);k=356*U/a.shape[1]
    put(pk,a,14*U,-4*U,round(a.shape[1]*k),46);put(pk,b,142*U,84*U,round(b.shape[1]*k),46);put(bl,c,52*U,196*U,round(296*U),20);return pk,bl
def sign(fonts,width,glow=1.,frame=True,wide=False,pad=110):
    U=4.;pk,bl=lay(fonts,U,wide);H,W=pk.shape;P=int(pad*U);z=lambda m:cv2.copyMakeBorder(m,P,P,P,P,cv2.BORDER_CONSTANT,value=0);pk,bl=z(pk),z(bl);H,W=pk.shape;s=width/(400*U);light=np.zeros((H,W,3),f);dark=np.zeros((H,W),f);dc=np.zeros((H,W,3),f)
    if frame:# a smoked panel behind the letters, or they are lost against coloured cans. Its edge catches the light, a bolt in each corner
        yy,xx=np.mgrid[0:H,0:W].astype(f);qx=np.abs(xx/U-P/U-200)-(196-14);qy=np.abs(yy/U-P/U-127)-(122-14);sd=np.hypot(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0)-14
        pan=np.clip(.5-sd*U,0,1);edge=np.exp(-((sd+1.0)/.9)**2)*pan;dark=np.maximum(dark,pan*.80);dc+=(pan[...,None]*.0045+edge[...,None]*np.array([.075,.030,.095],f)*(1.25-.9*np.clip((yy-P)/(240*U),0,1))[...,None]);
        for x in(18,382):
            for y in(19,235):b=np.clip((3.0-np.hypot(xx/U-P/U-x,yy/U-P/U-y))*U*.6+.5,0,1);hl=np.clip((1.3-np.hypot(xx/U-P/U-x+.9,yy/U-P/U-y+1.0))*U*.5+.5,0,1);dark=np.maximum(dark,b);dc=dc*(1-b[...,None])+b[...,None]*.09+hl[...,None]*.30
    if frame==2:# a thin black frame behind the letters
        fr=np.zeros((H,W),np.uint8);q=lambda x,y:(int(P+x*U),int(P+y*U))
        for y in(52,150,214):cv2.line(fr,q(26,y),q(374,y),255,int(2.0*U),cv2.LINE_AA)
        for x in(26,374):cv2.line(fr,q(x,40),q(x,226),255,int(2.0*U),cv2.LINE_AA)
        v=fr.astype(f)/255;dark=np.maximum(dark,v);hi=np.clip(v-np.roll(v,int(U*.8),0),0,1);dc+=v[...,None]*np.array([.010,.011,.012],f)+hi[...,None]*np.array([.05,.04,.055],f)
    for m,r,deep,core in((pk,2.9 if wide else 3.5,(.34,.035,1.),(.80,.62,1.)),(bl,2.3 if wide else 2.7,(1.,.62,.035),(1.,.95,.66))):
        deep,core=np.array(deep,f),np.array(core,f);d=cv2.distanceTransform(1-m,cv2.DIST_L2,5)/U
        body=np.clip((r-d)*U/2+.5,0,1);t=np.clip(d/r,0,1)
        # glass: hot in the middle, its own colour towards the edge, a thin bright rim where you look along the glass
        e=(core*(1-t[...,None]**2.2)*1.35+deep*(.45+.75*t[...,None]**2)+deep*.55*np.exp(-((t-.93)/.07)**2)[...,None])*body[...,None]
        k=np.zeros((H,W),np.uint8);kk=cv2.filter2D(m,-1,np.array([[1,1,1],[1,10,1],[1,1,1]],np.uint8))*m
        n,lb,st,_=cv2.connectedComponentsWithStats(m,connectivity=8)
        if m is pk:
            for y,x in np.argwhere(kk==11):# where a tube ends the glass is painted black, with a little collar. Not on the small blue letters: there it is only a mess of dots
                if st[lb[y,x],4]>60*U:cv2.circle(k,(int(x),int(y)),int((r-.5)*U),255,-1,cv2.LINE_AA)
        k=cv2.GaussianBlur(k,(0,0),U*.35).astype(f)/255;ex=k[...,None];e=e*(1-ex*.96)
        dark=np.maximum(dark,np.maximum(body*.88,k));dc=dc*(1-ex)+ex*np.array([.022,.020,.022],f)
        G=lambda w,q:cv2.GaussianBlur(q,(0,0),w*U)
        low=cv2.resize(e,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA);L=lambda w:cv2.resize(cv2.GaussianBlur(low,(0,0),w*U*.25),(W,H),interpolation=cv2.INTER_LINEAR)
        tint=deep/deep.max();light+=e+(G(2.0,e)*.50*(1-ex*.8)+L(6)*.52*(1-ex*.7)+L(17)*.42+L(46)*.26)*glow*(tint*.88+.12)
    w,h=round(W*s),round(H*s);R=lambda q:cv2.resize(q,(w,h),interpolation=cv2.INTER_AREA);return R(light),R(dark),R(dc),P*s
if __name__=='__main__':
    l,d,c,p=sign(sys.argv[1],760);bg=np.full(l.shape,.004,f)+np.array([0,.001,.003],f);x=bg*(1-d[...,None])+c+l;x=1-np.exp(-x*1.5);cv2.imwrite('/tmp/neon.png',(np.clip(x,0,1)**(1/2.2)*255).astype(np.uint8));print(l.shape,p)
