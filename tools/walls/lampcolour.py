"""The lamp's colour and how it dies away, spot by spot, on every wall with a night of its own (7.99.878).
usage: python3 tools/walls/lampcolour.py [id ...]      the LAST step for the lamp pictures: after lamplight.py and warehouse_moon.py (then put that commit in BEFORE)

lamplight.py gave each wall ONE tint for all its paint, so on a wall that goes from orange to blue a fill kept the same colour from end to
end and looked laid on top. How bright the paint is was right (870) and stays; here it gets the colour of the light where it is. What colour
that is can only be read off a surface that gives the colour back: red light from the pink boards, green and blue from the teal ones, all
three from white, grey and concrete. The van has a tool of its own (luton_night.py); the Beck wall has the moon, one colour all over."""
import sys,os,subprocess,cv2,numpy as np
H0=os.path.dirname(os.path.abspath(__file__));P=os.path.join(H0,'../../docs/pieces/');BEFORE='eab0b3a';f4=np.float32
ALL='shops shutter hopper brick warehouse tracks under'.split()  # the gate and Roadside stand in one even light: nothing to gain there, and white went pink on Roadside
G=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
# Tracks has new pictures since 884: BEFORE still holds the brightness of the old one, and white glowed in the dark half of the wall (885). It takes what lamplight.py has just made: ALWAYS run that right before
def main(k):
    b=open(P+'lamp-tracks.webp','rb').read() if k=='tracks' else subprocess.run(['git','show',f'{BEFORE}:docs/pieces/lamp-{k}.webp'],cwd=H0,capture_output=True,check=True).stdout
    l=cv2.imdecode(np.frombuffer(b,np.uint8),1).astype(f4)/255;l=2*l*l
    r=cv2.imread(P+f'dark-{k}.webp').astype(f4)/255;r=2*r*r;h,w=r.shape[:2]
    d=cv2.resize(cv2.imread(P+k+'.webp')[:,:,:3],(w,h),interpolation=cv2.INTER_AREA).astype(f4)/255
    m=cv2.imread(P+k+'-map.webp',0);m=m[:m.shape[0]//4*1] if m.shape[0]>h*2 else m[:h]
    m=(cv2.resize(m,(w,h),interpolation=cv2.INTER_AREA)>110).astype(f4)
    w0,h0=w,h;w,h=w//4,h//4;r,d,m=[cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA) for a in(r,d,m)];hi=d.max(2);W=(d/np.maximum(hi,.05)[...,None])**6*((hi>.10)&(hi<.97))[...,None]*m[...,None]
    if k=='tracks':blue=d[...,0]>d[...,2]*.97;W=W*(1-np.clip(G(cv2.dilate(blue.astype(np.uint8),np.ones((5,5),np.uint8)).astype(f4),1.5),0,1))[...,None]  # the buffed squares are bluish paint, not blue light: white went lilac over them
    E=0;D=0  # the shops are pink here and teal there: only over a wide stretch do the two together say what the light is
    for s,a in(((.13,1),(.35,.05)) if k=='shops' else ((.035,1),(.09,.12),(.3,.004))):E=E+a*G(r*W,s*w);D=D+a*G(W,s*w)
    E=E/np.maximum(D,1e-6);L=G(l,1);L=cv2.resize(L,(w,h));K=L.mean(2);q=E.mean(2);on=m>0
    x,y=np.log(np.maximum(q[on],1e-3)),np.log(np.maximum(K[on],1e-3));x0=np.median(x);slope=np.cov(x,y)[0,1]/max(np.var(x),1e-6)
    K=K*np.clip((np.maximum(q,1e-3)/np.exp(x0))**np.clip(.80-slope,0,.6),.72,1.14);K=np.where(K<.9,K,.9+.2*(1-np.exp(-(K-.9)/.2)))  # where the paint faded much less than its wall
    t=(E/q[...,None])**.60;dim=np.clip((.5-K)/.4,0,1)[...,None];t=np.clip(t*(1+dim*np.array([-.05,-.012,.035],f4)),.66,1.32);t[...,1]=np.minimum(t[...,1],1.07*np.sqrt(t[...,0]*t[...,2]));t/=t.mean(2,keepdims=True)  # a lamp goes from orange to blue, never to green: read off a yellow gate it did, and yellow paint came out lime
    e=np.clip(K[...,None]*t,.02,2);e=cv2.resize(e,(w0//8,h0//8),interpolation=cv2.INTER_AREA)
    cv2.imwrite(P+f'lamp-{k}.webp',np.clip(np.sqrt(e/2)*255+.5,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,101])  # without loss: squeezed, its colours came in squares
    H,V=e.shape[:2];ys,xs=np.where(cv2.resize(m,(V,H))>.9);o=np.argsort(e[ys,xs,2]/e[ys,xs,0]);c=e[ys,xs][o];n=len(c)//20+1
    g=lambda a:'/'.join(f'{v:.2f}' for v in a[::-1]);print(f'{k:10} slope was {slope:.2f}  coolest {g(c[:n].mean(0))}  middle {g(c[len(c)//2-n:len(c)//2+n].mean(0))}  warmest {g(c[-n:].mean(0))}  bright {np.percentile(e[ys,xs].mean(1),5):.2f}..{np.percentile(e[ys,xs].mean(1),95):.2f}')
if __name__=='__main__':
    for k in sys.argv[1:] or ALL:main(k)
