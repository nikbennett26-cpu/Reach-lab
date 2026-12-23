# The box van wall, from the owner's two photos: python3 vanphoto.py rear.png side.png outdir
# Only the big white sheet takes ink. Everything else (frame, rails, yellow bar, lights, trim, hedge, road) is masked, so it stands in front.
import sys,cv2,numpy as np
rear,side,out=cv2.imread(sys.argv[1]),cv2.imread(sys.argv[2]),sys.argv[3]
def mask(shape,poly,holes=(),k=8):
    h,w=shape[:2];m=np.full((h*k//2,w*k//2),255,np.uint8);s=k//2
    cv2.fillPoly(m,[np.int32(np.array(poly)*s)],0)
    for p in holes:cv2.fillPoly(m,[np.int32(np.array(p)*s)],255)
    return cv2.resize(m,(w,h),interpolation=cv2.INTER_AREA)
R=mask(rear.shape,[(137.2,144.5),(852,143.5),(852,1308.5),(645.5,1308.5),(645.5,1297),(618.5,1297),(618.5,1308.5),(200,1308.5),(200,1297.3),(171,1297.3),(171,1332),(143.5,1333),(140,740)])
S=mask(side.shape,[(146.2,93.5),(1373,93),(1373,796.5),(146.2,798)])
for n,p,m in (('van',rear,R),('van-l',side,S)):
    cv2.imwrite(f'{out}/photo-{n}.jpg',p,[cv2.IMWRITE_JPEG_QUALITY,90,cv2.IMWRITE_JPEG_OPTIMIZE,1])
    cv2.imwrite(f'{out}/mask-{n}.png',np.dstack([m*0,m*0,m*0,m]),[cv2.IMWRITE_PNG_COMPRESSION,9])
