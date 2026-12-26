"""The two black joints of the Water tunnel (7.99.765): they were a flat grey stripe in the light map, so paint went over them as if they were printed on the wall.
   python3 tools/walls/waterjoints.py <water-map.webp from before 7.99.765: git show 2d95713:docs/pieces/water-map.webp> <out map> <water-glow.webp from the same place> <out glow>
A solid coat on a rough wall fades the light map, so the shadow down in the joint also goes into the daylight picture, which stays on the paint however thick it is.
Run it after watertunnel.py. Only the strips round x 685 and 1337 change: the broken lip of each slab, a dark corner on both sides, and a rubber seal with two ribs and a groove down its middle. The light comes from the opening on the left."""
import sys,cv2,numpy as np
f=np.float32;M=cv2.imread(sys.argv[1]).astype(f)[:,:,0];H=M.shape[0]//4;W=M.shape[1];r,g,b,a=[M[i*H:(i+1)*H] for i in range(4)]
y,x=np.mgrid[0:H,0:W].astype(f);rng=np.random.default_rng(65);S=lambda v,e0,e1:(lambda t:t*t*(3-2*t))(np.clip((v-e0)/(e1-e0),0,1))
def wob(s,k):n=rng.standard_normal(H+200).astype(f);n=cv2.GaussianBlur(n[None],(0,0),s)[0,100:-100];return (n/n.std()*k)[:,None]
B=lambda q,c,w:np.exp(-((q-c)/w)**2)
gl=cv2.imread(sys.argv[3]).astype(f);h2=gl.shape[0]//2;D=np.ones((H,W),f)
for X in(685,1337):
    q=x-X-wob(26,.22);L=-5.0+wob(2.2,.32)-np.maximum(0,wob(5,1.)-1.7)*1.3;R=5.0+wob(2.2,.32)+np.maximum(0,wob(5,1.)-1.7)*1.3      # the lips wander, with a chip here and there
    inn=S(q,L-.5,L+.5)*(1-S(q,R-.5,R+.5));near=(np.abs(x-X)<14).astype(f)
    # the concrete right beside it, taken from a little further out, where the old stripe lay
    def out(m):
        o=m.copy()
        for d in range(5,11):o[:,X-d]=m[:,X-d-10];o[:,X+d]=m[:,X+d+10]
        return o
    g0,b0,a0=out(g),out(b),out(a)
    rib=B(q,-2.35,1.0)+B(q,2.45,1.0);mid=B(q,0,.75);cor=np.maximum(B(q,L,1.15),B(q,R,1.0));grit=wob(1.1,.05)
    shade=(.13+.40*B(q,-2.35,.95)+.54*B(q,2.45,.95)-.06*mid)*(1-.75*cor)*(1+grit)
    reach=np.clip(.34+.56*rib-.16*mid-.42*cor+grit,.07,1);high=.20+.24*rib-.08*cor
    lipL=B(q,L-1.1,.9)*(1-inn);lipR=B(q,R+1.0,.9)*(1-inn)                                                                          # the edge facing the daylight is light, the other one falls away
    s=(g0/127)*(1-.16*lipL)*(1+.17*lipR)
    D*=1-inn*(.36+.26*(1-S(q,-5,0))-.10*B(q,2.6,1.3))*(r>128)          # deepest behind the left slab, which stands between it and the daylight
    ok=near*(r>128)
    for m,n,o in((g,(s*(1-inn)+shade*inn)*127,None),(b,b0*(1-inn)+reach*255*inn,None),(a,a0*(1-inn)+high*255*inn,None)):m[:]=np.where(ok>0,n,m)
cv2.imwrite(sys.argv[2],M.clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,84])
gl[:h2,:,1]*=cv2.resize(D,(gl.shape[1],h2),interpolation=cv2.INTER_AREA);cv2.imwrite(sys.argv[4],gl.clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,95])
