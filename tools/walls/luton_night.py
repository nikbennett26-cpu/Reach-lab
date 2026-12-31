"""The street lamp on the Luton van at night (7.99.877). The owner: "the lighting could be better on Luton van at night too".
usage: python3 tools/walls/luton_night.py      after dusk.py and lamplight.py; reads dark-luton.webp as it was in git, so it can be run again

The van's side goes from orange beside the lamp to grey at the cab, but paint on it had one flat warm light all the way along, so a fill
looked lit from inside. The side is white, so it says itself how much light of each colour falls on every spot: paint takes that. And the
lamp dies away along the van a little more than in the picture, as one lamp close to the left end would."""
import os,io,subprocess,cv2,numpy as np
H0=os.path.dirname(os.path.abspath(__file__));P=os.path.join(H0,'../../docs/pieces/');BEFORE='6b2cad6'
f4=np.float32;G=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
b=subprocess.run(['git','show',BEFORE+':docs/pieces/dark-luton.webp'],cwd=H0,capture_output=True,check=True).stdout
r=cv2.imdecode(np.frombuffer(b,np.uint8),1).astype(f4)/255;r=2*r*r;h,w=r.shape[:2]
y,x=np.mgrid[0:h,0:w].astype(f4);d=np.hypot(x/w+.02,(y/h-.05)*h/w)
fall=.62+.47*np.exp(-(d/.52)**2);r*=fall[...,None]
day=cv2.resize(cv2.imread(P+'luton.webp')[:,:,:3],(w,h),interpolation=cv2.INTER_AREA).astype(f4)/255
m=(cv2.imread(P+'luton-map.webp',0)[:h]>110);m=(m&(day.min(2)>.55)).astype(f4)  # clean white only: rust and dirt say nothing about the light
s=w/1448;num=G(r*m[...,None],14*s)+.02*G(r*m[...,None],70*s);den=G(m,14*s)+.02*G(m,70*s);L=num/np.maximum(den,1e-5)[...,None]
a=cv2.GaussianBlur(cv2.erode(m,np.ones((5,5))),(0,0),2*s)[...,None]*.85;r0=r;r=r*(1-a)+L*a  # the plain white panel: only smooth light, the night picture had faint waves in it
cv2.imwrite(P+'dark-luton.webp',np.clip(np.sqrt(r/2)*255+.5,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,96])
far=G(r*m[...,None],260*s)/np.maximum(G(m,260*s),1e-5)[...,None];k=np.clip(den/.01,0,1)[...,None];L=L*k+far*(1-k)
q=L.mean(2,keepdims=True);t=(L/q)**.72;t/=t.mean(2,keepdims=True)  # a camera takes some of the tint out
dim=np.clip((.75-q)/.3,0,1);t=t*(1+dim*np.array([-.07,-.015,.05],f4))  # yellow goes olive in a dim neutral light, and he can't stand that
e=np.clip(1.17*q**.80*t,.02,1.25);e=cv2.resize(e,(w//8,h//8),interpolation=cv2.INTER_AREA)
cv2.imwrite(P+'lamp-luton.webp',np.clip(np.sqrt(e/2)*255+.5,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,101])  # without loss: squeezed, its colours came in squares and showed in a plain fill
for a in(.09,.2,.35,.5,.66,.8):print(a,'light on paint r g b',e[int(.5*h/8),int(a*w/8)][::-1].round(2),'wall',r[int(.5*h),int(a*w)][::-1].round(2))
