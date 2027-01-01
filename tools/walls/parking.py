"""The owner's new car park (191483.png, 1448x1086, 7.99.905): "Think I prefer this car park scene", "It may need upscaling, ai curls moving out when zoomed in and some texture preserved as you clean the artifacts".
usage: python3 tools/walls/parking.py <191483.png> <x4v3.pth> <wdn.pth> [preview folder]
1. twice as fine with the small Real-ESRGAN model (sharper.py), part of his own picture kept in it;
2. the plain concrete was full of faint short curls. Only those go; joints, upright water marks, bolt holes, pinholes, stains and the peeling paint along the foot stay his, a matt grain as strong as his picture is rough at
   each spot goes over the top. (The measured concrete was tried there: it looked like leather.) The floor gets the same, quieter;
3. parking.webp, parking-map.webp (paintable, light and shade, reach, height), parking-glow.webp (green: the light of the tube as it falls along the wall) and the button picture."""
import os,sys,cv2,numpy as np
H0=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H0);P=os.path.join(H0,'../../docs/pieces/');f4=np.float32
from sharper import model,mix
src,pa,pb=sys.argv[1:4];pv=sys.argv[4] if len(sys.argv)>4 else None;Q=cv2.IMWRITE_WEBP_QUALITY
G=lambda a,s,t=None:cv2.GaussianBlur(a,(0,0),s,sigmaY=t or s);ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
o=cv2.imread(src)[:,:,:3];h,w=o.shape[:2];big=pv and os.path.join(pv,'parking-big.png')
if big and os.path.exists(big):a=cv2.imread(big)
else:
    a=mix(o,model(pa,pb)(o))
    if big:cv2.imwrite(big,a)
H,W=a.shape[:2];yy,xx=np.mgrid[0:H,0:W].astype(f4);u,v=xx/2,yy/2;A=a.astype(f4)
def runmed(a,n,ax,k=3):return np.median(np.stack([np.roll(a,i,ax) for i in range(-n,n+1,k)]),0).astype(f4)
def calm(A,M,amt,up=30,seed=905):
    """M: where (0 to 1). Only thin bent marks go: a mark that is round (pinholes, bolt holes), long and straight (joints, water marks, cracks) or broad (stains) stays as it is. The grain is matt and fine: the scan's bumps looked like leather here"""
    B=cv2.bilateralFilter(cv2.medianBlur(np.clip(A,0,255).astype(np.uint8),15),9,15,4).astype(f4);D=A.mean(2)-B.mean(2);vv=G(runmed(D,up,0),.6);z=G(runmed(D,up,1),.6);st=np.where(np.abs(vv)>np.abs(z),vv,z);st*=ss(1.,3.2,np.abs(st))
    go=np.zeros((H,W),np.uint8)
    for S in(-1,1):
        for t in(5,9,15):
            m=(S*D>t).astype(np.uint8);n,l,s,_=cv2.connectedComponentsWithStats(m);w_,h_,ar=s[:,2].astype(f4),s[:,3].astype(f4),s[:,4].astype(f4);fill=ar/(w_*h_);lo=np.maximum(w_,h_);asp=np.minimum(w_,h_)/lo
            r=(ar>5)&(lo>6)&((fill<.50)|(asp<.5))&~((lo>70)&(asp<.16))
            if S>0:r|=(ar>7)                                                    # pale flecks are never holes
            r[0]=False;go|=r.astype(np.uint8)[l]
    go=G(cv2.dilate(go,np.ones((3,3))).astype(f4),.9);go=np.clip(go*1.25,0,1)*(1-ss(2.,5.,np.abs(st)))
    R=np.random.default_rng(seed);q=lambda s:(lambda n:n/n.std())(G(R.standard_normal((H,W)).astype(f4),s));sd=np.clip(np.sqrt(G(D*D*(1-go),30)),1.3,6.)
    g=np.clip(.62*q(.8)+.52*q(1.7)+.34*q(4.),-2.6,2.6);pit=q(1.15);pit=-ss(3.05,3.6,pit)*R.uniform(.5,1.)        # grit, and now and then a tiny pore
    return A+((-D*go+st*go)*.96+(g*sd*.62+G(pit*(1-go*0),.5)*17)*amt)[...,None]*M[...,None]
# the peeling line along the foot is found, not ruled: where his picture is rough in patches, it stays his
L=A.mean(2);ro=G((np.abs(L-G(L,9))>13).astype(f4),15);foot=ss(.05,.13,ro)*ss(640,700,v);foot=cv2.dilate(foot,np.ones((9,9)));foot=G(foot,5)
wall=ss(46.5,49.5,u)*ss(276,284,v)*ss(786,782,v)
lamp=ss(75,88,v)*0+1-(ss(97,101,u)*ss(138,134,u)*ss(272,276,v)*ss(308,304,v))
B=calm(A,wall*(1-.75*foot)*lamp,1.)
floor=ss(822,834,v);line=G(cv2.dilate((G(L,2)>G(L,30)+14).astype(np.uint8),np.ones((9,9))).astype(f4),3);wet=ss(210,120,u)*ss(1000,960,v);B=calm(B,floor*(1-np.clip(line,0,1))*(1-wet),.75,45,906)
# in the peeled patches the picture has a lattice of dots, like a net: run together, with grit in its place
D=B-cv2.medianBlur(np.clip(B,0,255).astype(np.uint8),9).astype(f4);n=ss(640,700,v)*wall*(1-ss(16,34,np.abs(D.mean(2))));n=G(n,1);B=B-D*(n*.62)[...,None]+(G(np.random.default_rng(907).standard_normal((H,W)).astype(f4),.8)*10*n*foot)[...,None]
B=np.clip(B,0,255).astype(np.uint8);cv2.imwrite(P+'parking.webp',B,[Q,86]);print('photo',os.path.getsize(P+'parking.webp')//1024,'KB')
if pv:
    def z(im,x,y,g,n=3):return np.clip(cv2.resize(im[y*2:y*2+150,x*2:x*2+240].astype(f4),None,fx=n,fy=n,interpolation=cv2.INTER_CUBIC)*g,0,255)
    R=[];
    for x,y,g in((560,420,1.5),(880,500,1.5),(130,690,1.6),(940,700,1.6),(640,930,2.3)):R.append(np.hstack([z(a,x,y,g),z(B,x,y,g)]))
    cv2.imwrite(pv+'/pk1.png',np.vstack(R).astype(np.uint8))
# ---- what takes paint, its shape and its light, at the size of his picture
im=cv2.resize(B,(w,h),interpolation=cv2.INTER_AREA);l=im.astype(f4).mean(2);Y,X=np.mgrid[0:h,0:w].astype(f4);u8=lambda a:np.clip(a*255+.5,0,255).astype(np.uint8);g3=lambda a:cv2.merge([a]*3)
def box(x0,y0,x1,y1,s=1.2):return np.clip((X-x0)/s+.5,0,1)*np.clip((x1-X)/s+.5,0,1)*np.clip((Y-y0)/s+.5,0,1)*np.clip((y1-Y)/s+.5,0,1)
m=box(47.5,270,w+9,1e4);ft=np.interp(X[0],[47,441,758,1123,1448],FOOT:=[781,782,783,783.5,784]);m*=np.clip((ft[None]-Y)/1.2+.5,0,1)
m*=1-np.maximum(box(103.2,278.5,134.4,302.6),box(112,262,120,281))                     # the green lamp and its pipe
for x0,x1 in((926,952),(1124,1166),(1402,1449)):m*=1-box(x0,262,x1,268)
loc=G(l,7);hp=(l-loc)/np.maximum(loc,24);hole=np.clip(-G(hp,.7)*2.3-.10,0,1);tip=np.clip(G(hp,.8)*1.84-.08,0,.5)
fine=np.clip(1+(G(l,.6)-G(l,5))/np.maximum(G(l,5),24)*.85,.45,1.45);reach=1-hole*.85;high=.5-G(hole,1)*.38+tip*.6
near=np.clip(G(cv2.dilate((m>.02).astype(f4),np.ones((9,9),np.uint8)),1.5),0,1);fine=1+(fine-1)*near;reach=1+(reach-1)*near;high=.5+(high-.5)*near
cv2.imwrite(P+'parking-map.webp',np.vstack([g3(u8(m)),g3(u8(np.clip(fine*.5,0,1))),g3(u8(np.clip(reach,.05,1))),g3(u8(np.clip(high,0,1)))]),[Q,82])
# the tube's light: how light the CLEAN concrete is at each spot (the bright part of a patch a hand or two across), so no stain counts as shade
S=24;c=np.zeros((h//S+1,w//S+1),f4)
for j in range(c.shape[0]):
    for i in range(c.shape[1]):
        q0=min(max(j*S+12,362),618);a0,a1=int(q0-42),int(q0+42);p=l[a0:a1,max(48,i*S-66):max(120,i*S+90)];c[j,i]=np.percentile(p,80)
c=np.maximum(c,G(c,2.6)*.97);c=cv2.resize(G(c,2.),((w//S+1)*S,(h//S+1)*S),interpolation=cv2.INTER_CUBIC)[:h,:w];top=np.percentile(c[300:760],97);k=c/top*(1-.10*ss(640,780,Y))
row=np.median(l[262:420],1)/np.median(l[330:420]);row=np.clip(G(row.reshape(-1,1),2.5)[:,0],.3,1);sh=np.ones(h,f4);sh[262:420]=np.minimum(1,row*1.02);sh[:262]=row[0];k=k*sh[:,None]   # the pipes and the duct keep the light off the top hand's breadth
print('light left/mid/right',[round(float(k[520,x]),2)for x in(70,300,600,900,1200,1430)],'top',round(float(k[285,700]),2),'foot',round(float(k[770,700]),2))
g=np.zeros((h,w,3),f4);g[...,1]=np.clip(k*.5*255,0,255);cv2.imwrite(P+'parking-glow.webp',cv2.resize(np.vstack([g.astype(np.uint8),np.full((h,w,3),255,np.uint8)]),(w//2,h),interpolation=cv2.INTER_AREA),[Q,92])
if pv:
    M=im.astype(f4);M=M*(1-.45*m[...,None])+np.array([200,60,230],f4)*.45*m[...,None];cv2.imwrite(pv+'/pk2.png',np.vstack([M,np.repeat((k*200)[...,None],3,2)]).clip(0,255).astype(np.uint8)[:, :])
    z=lambda x,y,n=5:cv2.resize(M[y:y+70,x:x+110].clip(0,255).astype(np.uint8),None,fx=n,fy=n,interpolation=cv2.INTER_NEAREST);cv2.imwrite(pv+'/pk3.png',np.vstack([np.hstack([z(60,255),z(900,240),z(1338,240)]),np.hstack([z(20,740),z(700,740),z(1338,740)])]))
cv2.imwrite(P+'parking-thumb.webp',np.clip(cv2.resize(im[230:890,430:1420],(480,320),interpolation=cv2.INTER_AREA).astype(f4)*1.28,0,255).astype(np.uint8),[Q,86])   # its button
