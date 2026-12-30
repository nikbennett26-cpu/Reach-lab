"""More moon in the Warehouse at night (7.99.873), "the light source should be a bit brighter with the moon light from the window on the right".
Reads dark- and lamp-warehouse.webp as they were in git; run it after dusk.py and lamplight.py (then put that commit in BEFORE)."""
import io,subprocess,numpy as np
from PIL import Image
from scipy import ndimage as N
BEFORE='7c5f138';P='docs/pieces/'
def old(f):return np.asarray(Image.open(io.BytesIO(subprocess.check_output(['git','show',f'{BEFORE}:{P}{f}']))).convert('RGB')).astype(float)/255
s=lambda a,b,v:(lambda q:q*q*(3-2*q))(np.clip((v-a)/(b-a),0,1))
D=2*old('dark-warehouse.webp')**2;h,w,_=D.shape;Y,X=np.mgrid[0:h,0:w];X=(X+.5)/w;Y=(Y+.5)/h
y=N.gaussian_filter(D@[.3,.59,.11],3)
near=np.exp(-((X-1.0)/.52)**2)                      # the window is on the right: it all falls off from there
wall=s(.16,.24,Y)
moon=s(.40,.66,y)*s(.42,.62,X)*wall                 # the patches it throws on the wall, and in the puddle
g=1.08+.16*near*wall+.20*moon
M=np.array([.97,1.0,1.05]);E=D*g[...,None]*(1+(M-1)*np.clip(near*wall+moon,0,1)[...,None])
E=np.where(E>1.25,1.25+(E-1.25)*.4,E)
Image.fromarray((np.sqrt(np.clip(E,0,2)/2)*255+.5).clip(0,255).astype(np.uint8)).save(P+'dark-warehouse.webp',quality=90,method=6)
L=2*old('lamp-warehouse.webp')**2;H,W,_=L.shape
q=np.asarray(Image.fromarray(N.gaussian_filter(moon,4).astype(np.float32)).resize((W,H),Image.BILINEAR));n=np.asarray(Image.fromarray((near*wall).astype(np.float32)).resize((W,H),Image.BILINEAR))
K=L*(1.05+.11*n+.15*q)[...,None];K=np.where(K>.98,.98+(K-.98)*.4,K)
Image.fromarray((np.sqrt(np.clip(K,0,2)/2)*255+.5).clip(0,255).astype(np.uint8)).save(P+'lamp-warehouse.webp',quality=92,method=6)
a=np.asarray(Image.open(P+'warehouse.webp').convert('RGB').resize((w,h))).astype(float)/255
Image.fromarray((np.clip(a*E,0,1)*255).astype(np.uint8)).resize((1200,900)).save('/tmp/mv/n.jpg');r=[.1,.3,.5,.7,.8,.9]
print('light',[round(float(D[int(.45*h),int(x*w)].mean()),2) for x in r],[round(float(E[int(.45*h),int(x*w)].mean()),2) for x in r]);print('paint',[round(float(L[int(.45*H),int(x*W)].mean()),2) for x in r],[round(float(K[int(.45*H),int(x*W)].mean()),2) for x in r])
