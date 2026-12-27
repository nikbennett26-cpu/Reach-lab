"""Tracks from the owner's clean daytime picture (190292.png, 7.99.791), in place of the one patched by tracks_clean.py.
usage: python3 tools/walls/tracks_day.py <day picture> [preview.png]   then dusk.py tracks <his clean night picture>
It is laid dot for dot over the old one, so pieces, the train, the kerb and the ground line stay where they are. What takes paint and the light map are worked out by tracks() in photo3.py."""
import sys,os,subprocess,cv2,numpy as np
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..');P=R+'/docs/pieces/';BEFORE='b3a1195'
old=cv2.imdecode(np.frombuffer(subprocess.check_output(['git','-C',R,'show',BEFORE+':docs/pieces/tracks.webp']),np.uint8),1);H,W=old.shape[:2]
n=cv2.imread(sys.argv[1])[:,:,:3];n=cv2.resize(n,(W,H),interpolation=cv2.INTER_AREA)
def g(i):
    i=cv2.GaussianBlur(cv2.cvtColor(i,cv2.COLOR_BGR2GRAY),(0,0),1.4);return cv2.normalize(np.hypot(cv2.Sobel(i,5,1,0),cv2.Sobel(i,5,0,1))**.5,None,0,1,cv2.NORM_MINMAX,cv2.CV_32F)
M=np.eye(2,3,dtype=np.float32);cc,M=cv2.findTransformECC(g(old),g(n),M,cv2.MOTION_AFFINE,(3,200,1e-6),None,5);print('match',round(cc,3),M.round(4).tolist())
n=cv2.warpAffine(n,M,(W,H),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
src=open(os.path.dirname(os.path.abspath(__file__))+'/photo3.py').read().split('ims=[')[0].replace('QUALITY,86','QUALITY,92').replace('QUALITY,80','QUALITY,92');a=sys.argv;sys.argv=['photo3',P];ns={};exec(src,ns);sys.argv=a
ns['tracks'](n)
if len(sys.argv)>2:
    m=cv2.imread(P+'tracks-map.webp');k=m[:H].astype(np.float32)/255;v=(n*(.35+.65*k)).astype(np.uint8);cv2.imwrite(sys.argv[2],np.vstack([v,np.hstack([cv2.resize(n[430:730,1000:1400],(W//2,H//2)),cv2.resize(m[H:2*H][430:730,1000:1400],(W//2,H//2))])]))
