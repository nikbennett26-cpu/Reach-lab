"""The light itself at night, apart from the colour of the wall it falls on (7.99.847). The owner: paint "turns basically transparent at night or under street lamps".
usage: python3 tools/walls/lamplight.py [id ...]      after dusk.py; reads dark-<id>.webp, writes lamp-<id>.webp

dark-<id>.webp says how his night picture differs from the day one at every spot. On the pink shop that is pink light, on the teal one
teal, so white paint took the wall's own colour and looked see-through. A wall only tells the truth about a colour it gives back well:
pink says how much red there is, teal how much green and blue. So the strength of the light is read from each spot's strong colours, and
its tint from the greys all over the picture (pavement, steel, stone). Paint gets this light; the bare wall still comes out as his picture."""
import sys,os,cv2,numpy as np
P=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../docs/pieces/')
ALL='shops gate panel shutter hopper brick beck warehouse tracks luton under'.split()
G=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
def main(k):
    r=cv2.imread(P+f'dark-{k}.webp').astype(np.float32)/255;r=2*r*r;h,w=r.shape[:2]
    d=cv2.resize(cv2.imread(P+k+'.webp')[:,:,:3],(w,h),interpolation=cv2.INTER_AREA).astype(np.float32)/255
    m=(cv2.imread(P+k+'-map.webp',0)[:h]>110).astype(np.float32)
    hi,lo=d.max(2),d.min(2);grey=((hi-lo)<.13*hi+.02)&(hi>.16)&(hi<.95)&(r.max(2)>.03)
    q=r[grey] if grey.sum()>4000 else r.reshape(-1,3);L=q.mean(1,keepdims=True);t=np.median(q/L,0) # b,g,r
    t=t/t.mean();t=1+(t-1)*.45;t=np.clip(t,.80,1.18)  # a phone camera takes much of the tint out: in his photos white under a street lamp is a warm white, never brown
    if k=='hopper':t=np.array([.985,1.012,1.003])  # the ballast and the sky are blue there, the wagon is not: white on it came out sky blue (870)
    W=(d/np.maximum(hi,.05)[...,None])**4*(hi[...,None]>.10)*m[...,None]
    s=w/1448;num=(W*r/t).sum(2);den=W.sum(2);B=lambda q:(G(num,q)+1e-4)/(G(den,q)+1e-3)
    K=.65*B(20*s)+.35*B(60*s);cov=np.clip(G(m,20*s)*4,0,1);K=np.where(den.sum()>0,K,r.mean(2));K=1.10*np.maximum(K,1e-4)**.86;K=np.where(K<.8,K,.8+.22*(1-np.exp(-(K-.8)/.22)));  # it was 1.22: on every wall white stood 15 to 20 per cent brighter than the light it was in, and burnt out near a lamp, as if it were laid on the photo (870)
    K=K*cov+(1-cov)*np.median(K[m>0])
    e=np.clip(K[...,None]*t,.02,2);e=cv2.resize(e,(w//4,h//4),interpolation=cv2.INTER_AREA);cv2.imwrite(P+f'lamp-{k}.webp',np.clip(np.sqrt(e/2)*255+.5,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,95])
    a=K[m>0];print(f'{k:10} tint r{t[2]:.2f} g{t[1]:.2f} b{t[0]:.2f}  light on the wall {np.percentile(a,5):.2f} {np.median(a):.2f} {np.percentile(a,95):.2f}  white would be',(np.clip(np.median(e.reshape(-1,3),0),0,1)[::-1]*225).round(),os.path.getsize(P+f'lamp-{k}.webp')//1024,'KB')
for k in sys.argv[1:] or ALL:main(k)
