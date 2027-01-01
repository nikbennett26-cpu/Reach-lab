"""Old shops' day photo (shops-day.webp, 1448 across, no shadows in it) as fine as the one before it (7.99.917): the detail finer than a dot of the small one is taken from shops.webp, 2896 across, and laid on it. Colour and light stay the new photo's.
usage: python3 tools/walls/shops_day_sharp.py    (reads the small photo as in git at SMALL; that commit is in pull request 1013: git fetch origin pull/1013/head)"""
import os,subprocess,cv2,numpy as np
P=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../docs/pieces/');SMALL='73fb774';f4=np.float32
b=cv2.imdecode(np.frombuffer(subprocess.check_output(['git','-C',P,'show',SMALL+':docs/pieces/shops-day.webp']),np.uint8),1);o=cv2.imread(P+'shops.webp').astype(f4);H,W=o.shape[:2]
low=cv2.resize(cv2.resize(o,b.shape[1::-1],interpolation=cv2.INTER_AREA),(W,H),interpolation=cv2.INTER_CUBIC);y=lambda a:a@np.array([.11,.59,.30],f4)
r=np.clip((y(o)+14)/(y(low)+14),.62,1.5)[...,None]
# where the old photo had the edge of a hard shadow, its detail is that edge: leave it out
s=cv2.resize(b,(W,H),interpolation=cv2.INTER_CUBIC).astype(f4);e=lambda a:cv2.GaussianBlur(np.log(y(a)+14),(0,0),2.5);q=e(o)-e(s);g=np.hypot(cv2.Sobel(q,-1,1,0),cv2.Sobel(q,-1,0,1));k=1-np.clip((cv2.dilate(g,np.ones((5,5)))-.16)/.25,0,1)*.8
r=1+(r-1)*cv2.GaussianBlur(k,(0,0),2)[...,None]
cv2.imwrite(P+'shops-day.webp',np.clip((s+14)*r-14,0,255).round().astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,88])
