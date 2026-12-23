import numpy as np,sys,glob
from PIL import Image
def load(f):
    b=open(f,'rb');nx,ny=np.fromfile(b,np.int32,2);a=np.fromfile(b,np.float32,2*nx*ny).reshape(2,ny,nx);return np.maximum(a[0]-.02,0),np.maximum(a[1]-.02*.35,0)
def shade(h,s,col,k,dye):
    gy,gx=np.gradient(h,.2);nz=1/np.sqrt(1+gx**2+gy**2);l=(-gx*-.45+-gy*-.6*-1*-1+1)*nz  # light from the upper left
    lam=np.clip((gx*.45+gy*.6+1)/np.sqrt(1+gx**2+gy**2)/1.25,0,1.4);T=np.exp(-k*s[...,None]*(1-np.array(col)/255.)) if dye else None
    wall=np.array([232,232,228.]);a=np.clip(s/.012,0,1)[...,None]
    rgb=wall*T if dye else wall*(1-a)+np.array(col)*a
    vis=(h>.03)[...,None];sp=np.clip(lam-1.02,0,1)[...,None]*260;return np.clip(rgb*(np.where(vis,.55+.5*lam[...,None],1))+vis*sp,0,255)
if __name__=='__main__':
    P=[];
    for n,c,k,d in(('dye',(170,6,6),16,1),('paint',(255,204,0),0,0),('oil',(191,23,16),0,0)):
        for V in(6,12,24):
            f=f'o/{n}-{V}-end.bin';g=sorted(glob.glob(f'o/{n}-{V}-[0-9]*.bin'))
            import os
            f=f if os.path.exists(f) else (g[-1] if g else None)
            if not f:continue
            h,s=load(f);im=shade(h,s,c,k,d)[:,:].astype(np.uint8);P.append(Image.fromarray(im).resize((im.shape[1]*2,im.shape[0]),Image.LANCZOS) if 0 else Image.fromarray(im))
    W=sum(p.width+4 for p in P);o=Image.new('RGB',(W,max(p.height for p in P)),(232,232,228));x=0
    for p in P:o.paste(p,(x,0));x+=p.width+4
    o=o.resize((int(o.width*1.6),int(o.height*1.6)),Image.LANCZOS);o.save('/tmp/v.jpg',quality=93);print(o.size)
