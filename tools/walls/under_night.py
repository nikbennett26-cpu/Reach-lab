"""Paint in the Underpass at night (7.99.887): the LAST step for this wall's night, after dusk.py, lamplight.py and lampcolour.py.
usage: python3 tools/walls/under_night.py
dark-under.webp says how the night differs from the DAY, and by day the left end lies in deep shade already. Paint gets that shade from the wall's own light picture by day,
which is off at night, so at night it was as bright in the black corner as beside the lamp: white stood twelve times brighter than the wall there, twice as bright under the lamp.
Here the strength is read from the night itself (day picture times night over day), run together widely so no stain counts as light, going along with it by a little under its square root, as eyes and
cameras do; the colour stays lampcolour.py's. It reads the lamp picture as it was in git, so it can be run again."""
import os,subprocess,cv2,numpy as np
H0=os.path.dirname(os.path.abspath(__file__));P=os.path.join(H0,'../../docs/pieces/');f4=np.float32;G=lambda a,s:cv2.GaussianBlur(a,(0,0),s);BEFORE='6c171d3'
l=cv2.imdecode(np.frombuffer(subprocess.run(['git','show',BEFORE+':docs/pieces/lamp-under.webp'],cwd=H0,capture_output=True,check=True).stdout,np.uint8),1).astype(f4)/255;l=2*l*l
h,w=384//2*2,576;r=cv2.imread(P+'dark-under.webp').astype(f4)/255;r=cv2.resize(2*r*r,(w,h),interpolation=cv2.INTER_AREA)
d=cv2.resize(cv2.imread(P+'under.webp')[:,:,:3],(w,h),interpolation=cv2.INTER_AREA).astype(f4)/255;m=cv2.imread(P+'under-map.webp',0);m=(cv2.resize(m[:m.shape[0]//4],(w,h),interpolation=cv2.INTER_AREA)>110).astype(f4)
n=(d*r)@np.array([.11,.59,.30],f4);E=0;D=0
for s,a in((7,1),(22,.10),(80,.003)):E=E+a*G(n*m,s);D=D+a*G(m,s)
n=E/np.maximum(D,1e-6);K=l.mean(2);L=cv2.resize(l,(w,h),interpolation=cv2.INTER_CUBIC);k=L.mean(2)
ref=np.median(n[(m>0)&(np.mgrid[0:h,0:w][1]>w*.78)]);want=np.median(k[(m>0)&(np.mgrid[0:h,0:w][1]>w*.78)])*1.16*np.clip(n/ref,.02,3)**.46;want=np.where(want<.95,want,.95+.12*(1-np.exp(-(want-.95)/.12)))
e=L/np.maximum(k,.02)[...,None]*want[...,None];e=cv2.resize(e,(192,128),interpolation=cv2.INTER_AREA)
cv2.imwrite(P+'lamp-under.webp',np.clip(np.sqrt(np.clip(e,.02,2)/2)*255+.5,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,101])
for x in np.linspace(.03,.97,10):c=int(x*w);print(round(x,2),'wall',round(float(np.median(n[int(.36*h):int(.6*h),c-4:c+5])),3),'paint was',round(float(np.median(k[int(.36*h):int(.6*h),c-4:c+5])),2),'now',round(float(np.median(want[int(.36*h):int(.6*h),c-4:c+5])),2))
