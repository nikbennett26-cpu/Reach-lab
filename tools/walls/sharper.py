"""Every wall's picture twice as fine as it was (7.99.803): "Upscale all surfaces that might need it".
usage: python3 tools/walls/sharper.py <x4v3.pth> <wdn.pth> [wall ...]     needs torch and Real-ESRGAN's small model, as upscale.py
Always starts from the pictures as they were before (BEFORE, in git), so it can be run again. If a wall is cut again: commit its picture at its own size, put that commit in BEFORE for it, and run this LAST for that wall (after patina.py, shutter_slats.py, dusk.py and the rest). The maps, lights and night pictures stay at their old size: a wall is as big as its map says.
The model makes edges, joints, slats and rivets crisp and smooths what is between them, so part of the old picture and its grain go back in. Nothing is wider than 4096, the most every device takes. The Beck wall and the Water tunnel were full of small curly marks, as Tracks once was, and sharper they showed more: there the concrete is run together, only straight marks and round holes are kept, and the measured concrete gives it a grain (curls). The Car park and the Culvert have hardly any, and cleaning took their chips and patches with it, so they are left."""
import sys,os,subprocess,cv2,numpy as np
H0=os.path.dirname(os.path.abspath(__file__));P=os.path.join(H0,'../../docs/pieces/');f4=np.float32;G=lambda a,s:cv2.GaussianBlur(a,(0,0),s);BEFORE='f9dbc2d'
WALLS='shutter shops brick gate panel tracks beck warehouse subway carpark water culvert metro longtrain hopper luton'.split();PARTS={'metro':['metro-doors'],'longtrain':['longtrain-doors'],'subway':['subway-off']}
def old(n):return cv2.imdecode(np.frombuffer(subprocess.run(['git','-C',H0,'show',f'{BEFORE}:docs/pieces/{n}.webp'],capture_output=True,check=True).stdout,np.uint8),-1)
def model(a,b,d=.5):
    import torch,torch.nn as nn
    class S(nn.Module):
        def __init__(s,nf=64,nc=32,up=4):
            super().__init__();s.up=up;l=[nn.Conv2d(3,nf,3,1,1),nn.PReLU(nf)]
            for _ in range(nc):l+=[nn.Conv2d(nf,nf,3,1,1),nn.PReLU(nf)]
            l+=[nn.Conv2d(nf,3*up*up,3,1,1)];s.body=nn.ModuleList(l);s.ps=nn.PixelShuffle(up)
        def forward(s,x):
            o=x
            for l in s.body:o=l(o)
            return s.ps(o)+nn.functional.interpolate(x,scale_factor=s.up,mode='nearest')
    A,B=[torch.load(f,weights_only=True,map_location='cpu')['params'] for f in(a,b)];m=S();m.load_state_dict({k:A[k]*d+B[k]*(1-d) for k in A});m.eval();T,E=416,12
    def go(im):
        H,W=im.shape[:2];R=cv2.copyMakeBorder(im,E,E,E,E,cv2.BORDER_REFLECT_101);out=np.zeros((H*2,W*2,3),np.uint8)
        with torch.inference_mode():
            for y in range(0,H,T):
                for x in range(0,W,T):
                    h,w=min(T,H-y),min(T,W-x);c=R[y:y+h+2*E,x:x+w+2*E,::-1].astype(f4)/255;o=m(torch.from_numpy(c.transpose(2,0,1)[None].copy()))[0].clamp(0,1).numpy().transpose(1,2,0)[E*4:-E*4,E*4:-E*4,::-1]
                    out[y*2:(y+h)*2,x*2:(x+w)*2]=(cv2.resize(o,(w*2,h*2),interpolation=cv2.INTER_AREA)*255+.5).astype(np.uint8)
        return out
    return go
def mix(o1,u,a=.72,g=.42):
    H,W=u.shape[:2];o=cv2.resize(o1,(W,H),interpolation=cv2.INTER_CUBIC);f=cv2.addWeighted(o,1,cv2.GaussianBlur(o,(0,0),1.5),-1,128);return cv2.addWeighted(cv2.addWeighted(u,a,o,1-a,0),1,f,g,-g*128)
def runmed(a,n,ax):return np.median(np.stack([np.roll(a,i,ax) for i in range(-n,n+1,3)]),0).astype(f4)
def curls(k,m2,scan,cw,amt,keep=()):
    H,W=m2.shape[:2];q=cv2.imread(P+k+'-map.webp',0);h=q.shape[0]//4;M=(q[:h]>150).astype(np.uint8)
    for a,b in keep:M[:,a:b]=0
    M=G(cv2.resize(cv2.erode(M,np.ones((5,5))),(W,H)).astype(f4),2);B=cv2.bilateralFilter(cv2.medianBlur(m2,19),9,16,4).astype(f4);D=m2.astype(f4).mean(2)-B.mean(2)
    v=G(runmed(D,30,0),.6);z=G(runmed(D,30,1),.6);st=np.where(np.abs(v)>np.abs(z),v,z);st*=np.clip((np.abs(st)-1.2)/2.5,0,1)
    n,l,s,c=cv2.connectedComponentsWithStats((D<-26).astype(np.uint8));ok=np.zeros(n,np.uint8);w_,h_,a=s[:,2],s[:,3],s[:,4];ok[(a>=14)&(a<260)&(np.minimum(w_,h_)/np.maximum(w_,h_)>.55)&(a/(w_*h_)>.55)]=1;ok[0]=0;ho=G(cv2.dilate(ok[l],np.ones((3,3))).astype(f4),.9)
    t=cv2.imread(P+f'scan-{scan}.webp',0).astype(f4);N=t.shape[1];px=round(W/cw*100);t=cv2.resize(t[N:2*N],(px,px),interpolation=cv2.INTER_AREA if px<N else cv2.INTER_CUBIC);t=t-G(np.tile(t,(3,3)),14)[px:2*px,px:2*px];t=np.clip(t/t.std(),-3,3);gr=np.tile(t,(H//px+2,W//px+2))[31:31+H,57:57+W]
    r=G(np.random.default_rng(803).standard_normal((H,W)).astype(f4),.75);r/=r.std();sd=np.minimum(np.sqrt(G(D*D,30)),14);o=B+(st*(1-ho)+D*ho+(gr*.7+r*.5)*sd*amt*(1-ho))[...,None];return np.clip(o*M[...,None]+m2*(1-M[...,None]),0,255).astype(np.uint8)
SOFT={'shutter':(.42,.15)}  # its slats are drawn from a scan already: sharper they had white lines beside black ones
CURLS={'beck':('concrete',600,.50),'water':('cast',519.8,.48,((672,699),(1324,1351)))}
if __name__=='__main__':
    go=model(*sys.argv[1:3]);Q=cv2.IMWRITE_WEBP_QUALITY
    for k in sys.argv[3:] or WALLS:
        o=old(k)[:,:,:3];r=mix(o,go(o),*SOFT.get(k,()))
        if k in CURLS:r=curls(k,r,*CURLS[k])
        H,W=r.shape[:2]
        if W>4096:r=cv2.resize(r,(4096,round(H*4096/W)),interpolation=cv2.INTER_AREA)
        cv2.imwrite(P+k+'.webp',r,[Q,84]);print(k,r.shape[1],r.shape[0],os.path.getsize(P+k+'.webp')//1024,'KB',flush=True)
        for p in PARTS.get(k,[]):
            o=old(p);r=mix(o[:,:,:3],go(o[:,:,:3]))
            if o.shape[2]==4:r=np.dstack([r,cv2.resize(o[:,:,3],r.shape[1::-1],interpolation=cv2.INTER_CUBIC)])
            cv2.imwrite(P+p+'.webp',r,[Q,90]);print(p,r.shape)
