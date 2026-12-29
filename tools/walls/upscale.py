"""Makes a picture four times as big with the small Real-ESRGAN model (realesr-general-x4v3 and its -wdn- twin, BSD licence), then 3072x2048. Needs torch and the two .pth files.
usage: python3 tools/walls/upscale.py <in> <out.png> <how much noise it takes out, 0 to 1; .5 was used> <x4v3.pth> <wdn.pth> [4096x3072]
It makes edges, lettering and rubbish crisp but smooths concrete: under.py puts the grain back from the picture itself."""
import torch,torch.nn as nn,cv2,numpy as np,sys,time
class S(nn.Module):
    def __init__(s,nf=64,nc=32,up=4):
        super().__init__();s.up=up;b=[nn.Conv2d(3,nf,3,1,1),nn.PReLU(nf)]
        for _ in range(nc):b+=[nn.Conv2d(nf,nf,3,1,1),nn.PReLU(nf)]
        b+=[nn.Conv2d(nf,3*up*up,3,1,1)];s.body=nn.ModuleList(b);s.ps=nn.PixelShuffle(up)
    def forward(s,x):
        o=x
        for l in s.body:o=l(o)
        return s.ps(o)+nn.functional.interpolate(x,scale_factor=s.up,mode='nearest')
A=torch.load(sys.argv[4],weights_only=True,map_location='cpu')['params'];B=torch.load(sys.argv[5],weights_only=True,map_location='cpu')['params'];d=float(sys.argv[3])
m=S();m.load_state_dict({k:A[k]*d+B[k]*(1-d) for k in A});m.eval();torch.set_num_threads(2)
im=cv2.imread(sys.argv[1]);H,W=im.shape[:2];big=np.zeros((H*4,W*4,3),np.uint8);T=416;P=12;t=time.time()
with torch.inference_mode():
    for y in range(0,H,T):
        for x in range(0,W,T):
            y0,x0=max(0,y-P),max(0,x-P);c=im[y0:min(H,y+T+P),x0:min(W,x+T+P),::-1].astype(np.float32)/255
            o=m(torch.from_numpy(c.transpose(2,0,1)[None].copy()))[0].clamp(0,1).numpy().transpose(1,2,0)[...,::-1];h,w=min(T,H-y),min(T,W-x);a=(y-y0)*4;b=(x-x0)*4;big[y*4:(y+h)*4,x*4:(x+w)*4]=(o[a:a+h*4,b:b+w*4]*255+.5).astype(np.uint8)
print('s',round(time.time()-t));cv2.imwrite(sys.argv[2],cv2.resize(big,tuple(map(int,sys.argv[6].split("x"))) if len(sys.argv)>6 else (3072,2048),interpolation=cv2.INTER_AREA))
