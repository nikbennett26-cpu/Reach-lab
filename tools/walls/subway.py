"""An underground platform seen across the track, from the owner's picture (190324.png): cream wall tiles with a green band, two tube lights, green steel columns in front.
python3 -I tools/walls/subway.py <picture> docs/pieces
Writes subway.webp, subway-map.webp (paintable, light and shade, reach, height), subway-glow.webp (green: the light of the tubes along the wall), subway-off.webp (the strip round the left light, switched off), scan-subway.webp (the tiles close up, once over the whole wall) and the button picture on the end of walls-26.webp.
His picture is square and level already. Tiles and joints are traced from it; green band, rust and the dark plinth are colour, not shade. Close up each tile is one of the measured tiles of the old Tunnel (scan-tiles.webp, Poly Haven, CC0)."""
import sys
import cv2, numpy as np
src,out=sys.argv[1:3];f4=np.float32;im=cv2.imread(src);H,W=im.shape[:2];f=im.astype(f4);b,g,r=f[...,0],f[...,1],f[...,2];l=f.mean(2);yy,xx=np.mgrid[0:H,0:W].astype(f4);cp=np.clip
G=lambda a,s,t=None:cv2.GaussianBlur(a.astype(f4),(0,0),s,sigmaY=t or s);K=lambda w,h:np.ones((h,w),np.uint8);u8=lambda a:cp(a*255+.5,0,255).astype(np.uint8);g3=lambda a:cv2.merge([u8(a)]*3)
st=lambda v,a,c:(lambda t:t*t*(3-2*t))(cp((v-a)/(c-a),0,1))
def R(a,c,d,e,s=.6):return G(((xx+.5>a)&(xx+.5<d)&(yy+.5>c)&(yy+.5<e)).astype(f4),s)
# ---- the parts. Columns, lamps, pipes and floor stay clean
L,RR,TOP,FOOT,END=89.5,1359.5,177,778,803
lamps=np.maximum(R(116,173,456,207),R(988,174,1327,208));wall=R(L,TOP,RR,END)*(1-lamps);tiles=R(L,TOP,RR,FOOT);plinth=R(L,FOOT,RR,END);band=R(L,284,RR,326);box=R(702,TOP,767,222)
cream=(tiles>.5)&(band<.02)&(box<.02)&(cv2.dilate(lamps,K(9,9))<.02)
# ---- the courses, and the upright joints in each
hp=l-G(l,4);p=hp[:,100:1350].mean(1);near=lambda y:min(range(int(y)-3,int(y)+4),key=lambda k:p[k]+.1*abs(k-y))
Y=[177,195,213,230,248,266,284];Y=[near(y) for y in Y]+[near(326)]
while Y[-1]+17.4<FOOT-6:Y.append(near(Y[-1]+17.4))
Y.append(FOOT);print('courses',len(Y)-1,np.diff(Y))
bh=cv2.morphologyEx(l,cv2.MORPH_CLOSE,K(9,1))-l;up=np.zeros((H,W),f4);tid=np.zeros((H,W),np.int32);U=np.zeros((H,W),f4);Vv=np.zeros((H,W),f4);nt=1
for y0,y1 in zip(Y[:-1],Y[1:]):
    if y0>=283 and y1<=327:continue
    q=bh[y0+3:y1-2]/np.maximum(G(l,6)[y0+3:y1-2],25);c=np.median(q,0)*.6+q.mean(0)*.4;c=cv2.GaussianBlur(c.reshape(1,-1),(0,0),.7).ravel()
    ks=[x for x in range(92,1357) if c[x]==c[x-5:x+6].max() and c[x]>.035]                       # a joint is dark all the way down its course
    for x in ks:up[y0:y1,x-3:x+4]=np.maximum(up[y0:y1,x-3:x+4],np.exp(-((np.arange(-3,4))/1.05)**2)*cp(c[x]/.12,.35,1))
    e=[int(L)-9]+[x for x in ks if c[x]>.05]+[int(RR)+9]
    for a,d in zip(e[:-1],e[1:]):a_=max(a,int(L));tid[y0:y1,a_:min(d,int(RR)+1)]=nt;U[y0:y1,a_:d]=(xx[y0:y1,a_:d]+.5-a)/(d-a);Vv[y0:y1,a_:d]=(yy[y0:y1,a_:d]+.5-y0)/(y1-y0);nt+=1
print('tiles',nt-1)
hz=np.zeros((H,W),f4)
for y in Y:hz=np.maximum(hz,np.exp(-((yy-y)/1.05)**2))
gm=G((r<g*1.02).astype(f4),.8);edge=cp(np.hypot(cv2.Sobel(gm,5,1,0),cv2.Sobel(gm,5,0,1))/3.2,0,1)*band                                   # the green band: pieces of its own, set side by side
joint=np.maximum(hz*(1-(band>.5)),up)*tiles*(1-box);joint=np.maximum(joint,.7*edge);joint=np.maximum(joint,cp(np.maximum(np.abs(cv2.Sobel(box,5,1,0)),np.abs(cv2.Sobel(box,5,0,1)))/3,0,1)*.8)
rg=np.random.default_rng(324);wob=G(rg.standard_normal((H,W)),9);wob/=wob.std();joint*=cp(.86+.12*wob,.5,1)
chip=np.zeros((H,W),f4)
for a,c,d,e in((274,688,302,712),(856,720,890,779),(1126,764,1165,779)):q=((r-b>30)&(l<150))[c:e,a:d].astype(np.uint8);chip[c:e,a:d]=cv2.morphologyEx(q,cv2.MORPH_CLOSE,K(3,3))
chip=G(chip,.7)*tiles
# ---- light and shade: only shape
off=np.r_[0,cp(rg.standard_normal(nt),-1.8,1.8)][tid];tilt=(np.r_[0,rg.standard_normal(nt)][tid]*(U-.5)+np.r_[0,rg.standard_normal(nt)][tid]*(Vv-.5))   # no tile lies quite flat: a line jogs from one to the next
bev=lambda s:np.roll(joint,s,0)
s=(1-.31*joint)*(1+.05*cp(bev(2)-joint,0,1)-.03*cp(bev(-2)-joint,0,1))*(1+.012*off+.022*tilt)
re=1-.55*joint;hi=.55+.085*off+.10*tilt-.30*joint+.03*band
db=np.roll(chip,2,0)*0+cp(chip-np.roll(chip,3,0),0,1);s*=1-.13*chip-.38*db;re*=1-.30*chip;hi-=.24*chip
n_=cp(l/np.maximum(G(l,5),12)-1,-.4,.4);pj=cp((-n_-.10)/.18,0,1);s=np.where(plinth>.5,(1+.55*n_)*(1-.25*np.exp(-cp(END-yy,0,99)/5)),s);re=np.where(plinth>.5,1-.45*pj,re);hi=np.where(plinth>.5,.66+.35*n_,hi)
s*=1-.30*np.exp(-((yy-FOOT+1)/1.6)**2)*(yy<FOOT)*tiles
s=np.where(box>.5,(1+.4*n_)*(1-.4*joint),s);hi=np.where(box>.5,.62,hi)
for x,k in((L,1),(RR,-1)):s*=1-.30*np.exp(-cp((xx-x)*k,0,999)/7)*wall                                                  # the columns stand in front: a little shade beside them
nr=cp(G(cv2.dilate(wall,K(9,9)),1.5),0,1);s=1+(s-1)*nr;re=1+(re-1)*nr;hi=.5+(hi-.5)*nr
# ---- the light of the tubes along the wall, read off the plain tiles: no joints, no shine, no rust
ok=cream&(joint<.15)&(chip<.02)&(r-b<62);sp=l>G(np.where(ok,l,0),30)/np.maximum(G(ok,30),.02)*1.13;ok&=~(cv2.dilate(sp.astype(np.uint8),K(9,9))>0);w=ok.astype(f4)
lit=G(l*w,16)/np.maximum(G(w,16),1e-3);ref=np.percentile(lit[(tiles>.5)&(yy>420)],70);lit=lit/ref;lit=np.where(yy<TOP,lit[TOP+2][None],lit);lit=np.where(yy>FOOT-4,lit[FOOT-6][None]*(1-.22*st(yy,FOOT-4,END)),lit)
t=cp((yy-268)/74,0,1);lit=np.where((yy>268)&(yy<342),lit[268][None]*(1-t)+lit[342][None]*t,lit);lit=cp(G(lit,3),.25,1.12)**.92;lit=np.where((xx<L-3)|(xx>RR+3),1,lit);print('light',[round(float(lit[y,700]),2) for y in(182,240,305,360,500,700,790)],[round(float(lit[600,x]),2) for x in(95,300,700,1150,1350)])
m=wall
Q=cv2.IMWRITE_WEBP_QUALITY;cv2.imwrite(out+'/subway.webp',im,[Q,91]);cv2.imwrite(out+'/subway-map.webp',np.vstack([g3(m),g3(cp(s,.12,1.2)*.5),g3(cp(re,.05,1)),g3(cp(hi,0,1))]),[Q,88])
w2,h2=W//2,H//2;z=np.zeros_like(lit);cv2.imwrite(out+'/subway-glow.webp',np.vstack([cv2.resize(cv2.merge([u8(z),u8(lit*.5),u8(z)]),(w2,h2),interpolation=cv2.INTER_AREA),np.full((h2,w2,3),255,np.uint8)]),[Q,95])
# ---- the left light switched off: the page fades to this strip, and dims the wall round it itself (POOL)
X0,X1=40,480;o=f.copy();side=st(xx,X0,X0+30)*(1-st(xx,X1-75,X1));k3=lambda a:a[...,None]
base=np.stack([G(f[...,i]*w,16)/np.maximum(G(w,16),1e-3) for i in range(3)],2);loc=cv2.morphologyEx(l,cv2.MORPH_CLOSE,K(7,7));shine=G(cp((loc/np.maximum(base.mean(2),1)-1.06)/.10,0,1)*(tiles>.5),2.5)*side*(yy<470)      # its shine on the glaze
fl=base*(1-k3(joint)*np.array([.62,.46,.38],f4));o=o*(1-k3(shine))+fl*k3(shine)
steel=side*((yy<TOP)|(xx<L))*(yy<330);t=np.percentile(l[90:170,520:690],60);q=G(l,2);kk=np.minimum(1,(t*1.15)/np.maximum(q,1));o*=1+(k3(kk)-1)*k3(steel*(1-lamps))*.85                                                        # pipes and column lose what it threw on them
tb=R(116,173,456,207);lu=cp(l/255,0,1);dead=np.where(k3(lu>.45),k3(.13+.20*lu)*np.array([.86,.97,1],f4),f/255*.55)*255
for cx in(140,438):dead+=k3(np.exp(-((xx-cx)/9)**2-((yy-190)/7)**2)*(lu>.5))*np.array([22,62,120],f4)
o=o*(1-k3(tb))+G(dead,.6)*k3(tb);halo=G(tb,10)*(1-tb)*side;o*=1-.35*k3(halo);cv2.imwrite(out+'/subway-off.webp',cp(o[:,X0:X1],0,255).astype(np.uint8),[Q,90])
# ---- close up: catch on top, light below. Every tile a measured one, turned and picked at random
N=2560;sc=cv2.imread(out+'/scan-tiles.webp',0).astype(f4)/255;n=sc.shape[1];J=np.array([1,171,343,512,685,855,1024,1195,1367]);JY=np.array([7,175,345,516,687,857,1027,1196,1367])
im_=lambda a,i=cv2.INTER_LINEAR:cv2.resize(a.astype(f4),(N,N),interpolation=i);T=cv2.resize(tid.astype(f4),(N,N),interpolation=cv2.INTER_NEAREST).astype(np.int32);pick=rg.integers(0,8,(nt+1,2));flip=rg.integers(0,2,nt+1)
u,v=im_(U),im_(Vv);u=np.where(flip[T]>0,1-u,u);mx=J[pick[T,0]]+20+cp(u,0,1)*128;my=JY[pick[T,1]]+20+cp(v,0,1)*(64)+((T*7)%3)*28;C,Li=[cv2.remap(a,mx.astype(f4),my.astype(f4),cv2.INTER_LINEAR) for a in(sc[:n],sc[n:])]
inn=T>0;C=np.where(inn,.56+(C-C[inn].mean())*.8,.56);Li=np.where(inn,.5+(Li-Li[inn].mean())*.42,.5);J2=im_(joint,cv2.INTER_CUBIC);J2=cp(J2,0,1);d=np.zeros((N,N),f4);d[2:-2]=J2[4:]-J2[:-4]
Li=Li-.075*J2-.08*d;C=C-.14*J2                                                       # the lower lip of a joint faces the light
t=cv2.imread(out+'/scan-stone.webp',0).astype(f4)/255;q=t.shape[1];Xn,Yn=np.meshgrid(np.arange(N,dtype=f4),np.arange(N,dtype=f4));X=(Xn*266.7/N/100)%1*(q-1);Yc=(Yn*200/N/100)%1*(q-1);pw=im_(plinth)
C=C*(1-pw)+cv2.remap(t[:q],X,Yc,cv2.INTER_LINEAR)*pw;Li=Li*(1-pw)+cv2.remap(t[q:],X,Yc,cv2.INTER_LINEAR)*pw;print('light',Li[inn].mean(),Li[inn].std(),'catch',C[inn].mean(),C[inn].std())
cv2.imwrite(out+'/scan-subway.webp',np.vstack([u8(C),u8(Li)]),[Q,52])
w=cv2.imread(out+'/walls-26.webp')[:,:5760];cv2.imwrite(out+'/walls-26.webp',np.hstack([w,cv2.resize(im[170:890,250:1210],(240,180),interpolation=cv2.INTER_AREA)]),[Q,88])
if len(sys.argv)>3:
    P=sys.argv[3];q=im.copy();q[:,X0:X1]=cp(o[:,X0:X1],0,255).astype(np.uint8);cv2.imwrite(P+'/off.png',q[:560,:700]);cv2.imwrite(P+'/map.png',np.vstack([np.hstack([g3(cp(s,0,1.2)*.5)[150:820,60:760],g3(hi)[150:820,60:760]]),np.hstack([g3(lit*.8)[150:820,60:760],g3(m)[150:820,60:760]])]))
    cv2.imwrite(P+'/scan.png',np.hstack([u8(C[1000:1500,1000:1700]),u8(Li[1000:1500,1000:1700])]))
