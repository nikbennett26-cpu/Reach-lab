"""The owner's own night pictures of four walls (Old shops, Yellow gate, Roadside, Shutter), for Torch (7.99.786).
usage: python3 dusk.py <id> <night picture>   writes docs/pieces/dark-<id>.webp

They lie dot for dot over the day pictures. What is kept is not the picture but how it differs from the day one: how much
light of each colour is left at every spot (night / day, up to twice, kept as a square root). The page lays that over the
finished picture, so bare wall comes out as his night picture and paint gets the same street light as the wall it is on.
Where paint can land it is run together over a few dots, so no grain of the wall is printed on the paint; everywhere else
(windows, sky, leaves, road) it is exact. KEEP: things of ours that his night picture does not have."""
import sys,cv2,numpy as np,os
P=os.path.join(os.path.dirname(__file__),'../../docs/pieces/')
FINE={'beck':2,'shops':1.4,'brick':.9,'tracks':16,'luton':14}  # the sun's hard shadows in the day picture have to go, so it is run together less. Tracks more: its day and night pictures have slightly different stains, and those must not lie on the paint as light
LOW={'gate':.7,'shops':.7}  # strongly coloured walls say little about the other colours: there the light never strays far from the overall brightness
KEEP={'shutter':[(1134,560,1166,680)]}
def main(k,f):
    m0=cv2.imread(P+k+"-map.webp",0);d=cv2.resize(cv2.imread(P+k+".webp")[:,:,:3],(m0.shape[1],m0.shape[0]//4),interpolation=cv2.INTER_AREA);h,w=d.shape[:2];n=cv2.imread(f)[:,:,:3]
    if n.shape!=d.shape:n=cv2.resize(n,(w,h),interpolation=cv2.INTER_AREA)
    def g(i):
        i=cv2.GaussianBlur(cv2.cvtColor(i,cv2.COLOR_BGR2GRAY),(0,0),1.2);return cv2.normalize(np.hypot(cv2.Sobel(i,5,1,0),cv2.Sobel(i,5,0,1))**.5,None,0,1,cv2.NORM_MINMAX,cv2.CV_32F)
    M=np.eye(2,3,dtype=np.float32);cc,M=cv2.findTransformECC(g(d),g(n),M,cv2.MOTION_AFFINE,(3,200,1e-6),None,5);print(k,'match',round(cc,3))
    n=cv2.warpAffine(n,M,(w,h),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
    D=d.astype(np.float32)+2;N=n.astype(np.float32)+.6
    m=cv2.imread(P+k+'-map.webp',cv2.IMREAD_GRAYSCALE)[:h];soft=(m>=110)
    for a,b,c,e in KEEP.get(k,[]):soft[b:e,a:c]=True
    exact=N/D;exact=exact/np.maximum(exact.max(2,keepdims=True)/2,1)  # right under a lamp it is more than twice as light: the three colours stop together, or red brick turns green
    s=soft.astype(np.float32);B=lambda i,q:cv2.GaussianBlur(i,(0,0),q)
    q=FINE.get(k,5);run=np.dstack([(B(N[...,i]*s,q)+1e-3)/(B(D[...,i]*s,q)+1e-3) for i in range(3)])
    lum=((B(N.sum(2)*s,q)+1e-3)/(B(D.sum(2)*s,q)+1e-3))[...,None];run=np.clip(run,LOW.get(k,.3)*lum,1.7*lum)  # a yellow wall says little about blue: without this white paint came out yellow on it
    x=B(cv2.erode(s,np.ones((3,3))),1.)[...,None]*s[...,None]
    r=np.clip(run*x+exact*(1-x),0,2)
    cv2.imwrite(P+f'dark-{k}.webp',np.clip(np.sqrt(r/2)*255+.5,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,94 if k=='luton' else 90])
    o=cv2.imread(P+f'dark-{k}.webp').astype(np.float32)/255;t=np.clip(d.astype(np.float32)*2*o*o,0,255);print('size',os.path.getsize(P+f'dark-{k}.webp')//1024,'KB, off by',round(float(abs(t-n).mean()),1),'of 255')
    return t
if __name__=='__main__':
    t=main(*sys.argv[1:3])
    if len(sys.argv)>3:cv2.imwrite(sys.argv[3],t)
