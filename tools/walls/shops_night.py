"""Old shops at night, after its day photo became shops-day.webp with no shadows in it (7.99.917).
dark-shops.webp says how much of the DAY photo's light is left at night. It was measured against the old photo with its hard shadows, so on the new one those shadows came out backwards, as bright patches. Here the same night is measured against the new photo: old day x old night = new day x new night.
usage: python3 tools/walls/shops_night.py    (reads the pictures as in git at BEFORE, so it can be run again; once more if shops-day.webp changes)"""
import os,subprocess,cv2,numpy as np
P=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../docs/pieces/');BEFORE='3e8fda3';f4=np.float32
old=lambda n:cv2.imdecode(np.frombuffer(subprocess.check_output(['git','-C',P,'show',BEFORE+':docs/pieces/'+n]),np.uint8),1)
r=old('dark-shops.webp');h,w=r.shape[:2];S=lambda a:cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA).astype(f4)
a,b=S(old('shops.webp')),S(cv2.imread(P+'shops-day.webp'));r=2*(r.astype(f4)/255)**2;n=a*r;q=np.clip((n+.6)/(b+.6),0,2)
print('new against old night, mean difference of 255:',np.abs(b*q-n).mean().round(2))
cv2.imwrite(P+'dark-shops.webp',np.round(np.sqrt(q/2)*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,94])
