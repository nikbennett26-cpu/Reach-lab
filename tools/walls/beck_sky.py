"""A night sky of its own for the Beck wall (7.99.902). The owner: "Noticed the beck wall at night uses the same sky as day just night". His night picture has the day's clouds, shape for shape, only darker.
This lays another sky in dark-beck.webp: dark blue, darkest at the top, a little of the town's light low down, a few thin torn clouds that are not the day's, stars where it is clear.
Trees, old wall and concrete stay as they are. Run it after dusk.py; it reads the picture as it was in git (BEFORE).
usage: python3 tools/walls/beck_sky.py [preview.png]"""
import os,subprocess,sys,cv2,numpy as np
H0=os.path.dirname(os.path.abspath(__file__));P=os.path.join(H0,'../../docs/pieces/');f4=np.float32;BEFORE='3a3aa85';rng=np.random.default_rng(902)
G=lambda a,s,t=None:cv2.GaussianBlur(a.astype(f4),(0,0),s,sigmaY=t or s)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
r=cv2.imdecode(np.frombuffer(subprocess.run(['git','show',BEFORE+':docs/pieces/dark-beck.webp'],cwd=H0,capture_output=True,check=True).stdout,np.uint8),1);H,W=r.shape[:2];r=2*(r.astype(f4)/255)**2
D=cv2.imread(P+'beck.webp').astype(f4)/255;h1,w1=D.shape[:2]
# sky is where there is much blue light: leaves have hardly any, also round the small gaps in a tree
m=ss(.34,.56,D[...,0]);yy=np.mgrid[0:h1,0:w1][0]/h1
m*=ss(.2475,.2465,yy);m[int(.158*h1):,:int(.139*w1)]*=0                                  # only above the coping and the old wall
m=cv2.resize(m.astype(f4),(W,H),interpolation=cv2.INTER_AREA);d=cv2.resize(D,(W,H),interpolation=cv2.INTER_AREA)
# how bright the day is right there, without the twigs in it: the sky has to come out the same between them
k=ss(.6,.95,m);f=lambda z:np.dstack([G(d[...,i]*k,z)/(G(k,z)+1e-4)for i in range(3)]);a=ss(.1,.4,G(k,3))[...,None];ds=f(3)*a+np.maximum(f(30),.55)*(1-a)   # in the small gaps of a tree: the sky round about
S=int(.25*H);v=np.linspace(0,1,S,dtype=f4)[:,None]*np.ones((1,W),f4)
N=np.dstack([.112+.045*v,.068+.056*v,.045+.072*v]).astype(f4)                     # blue, green, red: deep blue at the top, a little warmer low down
def cloud(w,h,o):
    n=0
    for i in range(o):n=n+cv2.resize(rng.standard_normal((max(2,S*2**i//h+3),max(2,W*2**i//w+3))).astype(f4),(W+80,S+80),interpolation=cv2.INTER_CUBIC)[40:40+S,40:40+W]*.55**i
    return n/n.std()
c=ss(.1,1.9,cloud(520,70,6)+.6*v-.1)                                            # thin long banks, mostly low
N=N*(1-.25*c[...,None])+c[...,None]*np.array([.085,.080,.082],f4)*(.55+.75*v[...,None])
st=np.zeros((S,W),f4);open_=cv2.erode(m,np.ones((7,7)));live=[]                  # the brightest ones, clear of leaves, twinkle in the page (STARS in docs/pieces/index.html): only half of their light is in the picture
for _ in range(300):
    x,y=rng.uniform(2,W-3),rng.uniform(1,S-3);p=min(.75,.10*rng.pareto(1.5)+.06);X,Y=int(x),int(y);fx,fy=x-X,y-Y
    if p>.13 and open_[Y,X]>.95 and c[Y,X]<.5:live.append([round(x/W*1e4),round(y/H*1e4),round(p*100)]);p*=.5
    for dx,dy,q in((0,0,(1-fx)*(1-fy)),(1,0,fx*(1-fy)),(0,1,(1-fx)*fy),(1,1,fx*fy)):st[Y+dy,X+dx]+=p*q
print(len(live),'STARS',str(live).replace(' ',''))
N+=(G(st,.55)*1.9*(1-c)**2*(1-.55*v))[...,None]*np.array([1,.96,.92],f4)
sky=np.zeros_like(r);sky[:S]=N;q=ss(.04,.45,m)[...,None];t=np.clip(sky/np.maximum(ds,.2),0,2)
e=ss(.015,.14,G(m,2))[...,None];r=r*(1-e)+np.minimum(r,t*1.15)*e;r=r*(1-q)+t*q     # the rims of leaves and twigs hold some of the day's white sky
cv2.imwrite(P+'dark-beck.webp',np.round(np.sqrt(np.clip(r,0,2)/2)*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,94])
if sys.argv[1:]:
    R=2*(cv2.resize(cv2.imread(P+'dark-beck.webp'),(w1,h1)).astype(f4)/255)**2;n=np.clip(D*R*255,0,255).astype(np.uint8)[:int(.3*h1)];cv2.imwrite(sys.argv[1],np.vstack([cv2.resize(n,(1500,int(1500*n.shape[0]/w1)),interpolation=cv2.INTER_AREA),n[20:320,1:1501]]))
