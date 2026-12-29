"""The underpass, from the owner's second set of pictures (190408 by day, 190407 by night) (7.99.802).
usage: python3 tools/walls/under.py <day.jpg> <night.jpg> <day.jpg at 3072x2048 from tools/walls/upscale.py> [preview folder]
Writes under.webp (3072 across: twice as fine as its map), under-map.webp (paintable, light and shade, reach, height), under-glow.webp (green: the light that lies over the paint: the shafts of sun between the beams, and how dark it is up under the deck and at the left), dark-under.webp (the light of his night picture), under-road.webp (the cool lamp out, a passing car's lights) and the button picture.
Stains, the pale paint along the foot and the lettering are colour, never shade. His own picture gives the grain, the enlarged one the edges."""
import sys,os,cv2,numpy as np
H0=os.path.dirname(os.path.abspath(__file__));P=os.path.join(H0,'../../docs/pieces/');f4=np.float32;Q=cv2.IMWRITE_WEBP_QUALITY
day,night,big=sys.argv[1:4];pv=sys.argv[4] if len(sys.argv)>4 else None
W,H=1536,1024;yy,xx=np.mgrid[0:H,0:W].astype(f4);G=lambda a,s,t=None:cv2.GaussianBlur(a.astype(f4),(0,0),s,sigmaY=t or s);cp=np.clip;u8=lambda a:cp(a*255+.5,0,255).astype(np.uint8);g3=lambda a:cv2.merge([u8(a)]*3);small=lambda i:cv2.resize(i,(W,H),interpolation=cv2.INTER_AREA)
st=lambda v,a,c:(lambda t:t*t*(3-2*t))(cp((v-a)/(c-a),0,1));mx=lambda *a:np.maximum.reduce(a)
def poly(p):q=np.zeros((H*2,W*2),np.uint8);cv2.fillPoly(q,[np.int32(f4(p)*32)],255,cv2.LINE_AA,4);return cv2.resize(q,(W,H),interpolation=cv2.INTER_AREA).astype(f4)/255
o=cv2.resize(cv2.imread(day),(W*2,H*2),interpolation=cv2.INTER_CUBIC);u=cv2.imread(big);fine=cv2.addWeighted(o,1,cv2.GaussianBlur(o,(0,0),1.5),-1,128)  # the grain of the concrete, which enlarging had smoothed away
im2=cv2.addWeighted(u,.72,o,.28,0);im2=cv2.addWeighted(im2,1,fine,.42,-.42*128);im=small(im2);D=im.astype(f4);N=small(cv2.imread(night)).astype(f4)
# ---- the faces, from left to right
F=[poly([[0,252.5],[184,252.5],[178.5,760],[0,760]]),poly([[184.5,241],[403,239],[398.5,761.5],[178.5,761.5]]),poly([[403,239],[411,245],[409,762],[398.5,761.5]]),poly([[411,247],[653,246],[651,761],[409,761]]),poly([[654,241],[873,241],[874,762],[651.5,762]]),poly([[873,241],[874.5,247],[877.5,759],[874,762]]),poly([[874.5,247.5],[1123,243.5],[1129,759],[877.5,759]]),poly([[1123,243],[1127,239],[1138,759],[1129,759]]),poly([[1127,239],[1350,239],[1359.5,759],[1138,759]]),poly([[1351,240],[1392,238.5],[W,238.5],[W,760],[1360,760]])]
wall=cp(sum(F),0,1)
heap=[[[317,775],[318,757],[320,751],[329,744],[346,745],[352,745],[361,739],[371,745],[380,747],[387,739],[396,746],[402,744],[406,745],[404,712],[410,708],[414,705],[450,696],[459,694],[470,718],[474,727],[486,702],[518,716],[511,734],[528,732],[534,734],[538,726],[550,719],[558,721],[568,729],[590,729],[597,734],[603,732],[612,737],[622,732],[626,723],[634,720],[644,721],[650,726],[654,730],[654,758],[670,757],[670,775]],[[915,761],[930,759.5],[975,759.5],[981,756.5],[990,755],[1000,756],[1003,762],[1003,775],[915,775]],[[1075,775],[1075,748.5],[1080,747],[1086,747],[1099,749],[1100,775]],[[1114,775],[1115,751],[1117,735],[1135,726.5],[1150,721.5],[1166,720],[1183,727],[1201,751],[1209,763],[1214,759],[1222,756],[1230,756],[1231,763],[1240,762],[1262,746],[1290,766],[1290,775]],[[1294,775],[1294,763],[1301,756],[1317,755],[1319,740],[1326,730],[1330,731],[1339,740],[1350,736.5],[1366,739],[1381,748],[1384,742],[1389,740],[1392,744],[1404,742],[1411,744],[1410.5,726],[1451,726],[1462,732.5],[1462,755],[1475,748],[1485,746],[1495,747],[1504,755],[1504,748],[1520,744],[1536,742],[1536,775]]]
pile=mx(*[poly(p) for p in heap]);gc=np.full((H,W),cv2.GC_BGD,np.uint8);gc[cv2.dilate((pile>.5).astype(np.uint8),np.ones((5,5)))>0]=cv2.GC_PR_BGD;gc[pile>.5]=cv2.GC_PR_FGD;gc[cv2.erode((pile>.5).astype(np.uint8),np.ones((7,7)))>0]=cv2.GC_FGD
for a,b in((300,690),(900,1110),(1100,1300),(1280,W)):
    s=np.s_[690:776,a:b];q=gc[s].copy();cv2.grabCut(im[s].copy(),q,None,np.zeros((1,65)),np.zeros((1,65)),3,cv2.GC_INIT_WITH_MASK);t=((q==1)|(q==3));t|=cv2.erode((pile[s]>.5).astype(np.uint8),np.ones((3,3)))>0;pile[s]=np.maximum(pile[s]*0,t)
pile=cp(G(pile,.8)*1.5,0,1);lamp=G(poly([[737,249],[788,249],[788,281],[737,281]]),.8);m=wall*(1-np.maximum(pile,lamp))
# ---- light. The level of each face is read off its pale lower half, where the concrete is one colour; up under the deck it is darker, but much of what looks dark there is dirt
l=G(D.mean(2),1.);lit=np.zeros((H,W),f4);R=l.copy()
for i,f in enumerate(F):
    q=f>.5;x=np.where(q.any(0))[0];a=np.where(q&(m>.6)&(yy>520)&(yy<690),l,np.nan)[:,x]
    with np.errstate(all='ignore'):
        import warnings;warnings.simplefilter('ignore');c=np.nanpercentile(a,34,0);r=np.nanpercentile(np.where(q&(m>.6),l,np.nan)[:,x],30,1)
    k=~np.isnan(c);c=np.interp(np.arange(len(x)),np.where(k)[0],c[k]);z=min(30,max(2,len(x)/7));c=cv2.GaussianBlur(cv2.copyMakeBorder(c[None].astype(f4),0,0,120,120,cv2.BORDER_REPLICATE),(0,0),z)[0,120:-120]
    k=~np.isnan(r);r=np.interp(np.arange(H),np.where(k)[0],r[k]);r=cv2.GaussianBlur(r[:,None].astype(f4),(0,0),2.5)[:,0]
    base=cp((np.minimum(c,192)/178)**.85,.40,1.06)[None]*(.70+.30*st(yy[:,x],245,500));lit[:,x]=np.where(f[:,x]>0,lit[:,x]+f[:,x]*base,lit[:,x]);R[:,x]=np.where(q[:,x],np.maximum(r[:,None]*(c/np.median(c))[None],12),R[:,x])
lit=np.where(wall>.02,lit/np.maximum(sum(F),1e-3),1)
# the shafts: everything run together along the way the sun comes down, which leaves them and evens out the stains
th=np.arctan2(.765,-.645);k=np.zeros((121,121),f4)
for t in np.linspace(-58,58,467):
    cx,cy=60+t*np.cos(th),60+t*np.sin(th);k[int(round(cy)),int(round(cx))]+=np.exp(-(t/30)**2)
k/=k.sum();ok=(m>.6).astype(f4);ra=cp(l/R,.4,3.2)*ok;al=cv2.filter2D(ra,-1,k)/np.maximum(cv2.filter2D(ok,-1,k),.05)
def zone(p,s=5):return G(poly(p),s)
Z=mx(zone([[842,322],[800,322],[640,500],[640,600],[668,580],[842,350]]),zone([[588,585],[440,735],[440,775],[560,775],[588,680]]),zone([[1062,610],[925,765],[1062,775]]),zone([[1350,280],[1122,540],[1122,775],[1290,775],[1350,690]]),zone([[1410,226],[1352,270],[1346,560],[1536,420],[1536,226]]))
sh=st(al,1.05,1.30)*Z;lit=lit*(1+sh*cp((al-1)*1.12,0,.95));lit=cp(np.where(wall>.02,lit,1),.36,1.6);lit=G(lit,.8)
# ---- shape: bolt holes, joints, the thick rough patches, all quiet
B2=G(D.mean(2),6);bh=cv2.morphologyEx(l,cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(11,11)))-l;c=((bh>.17*l)&(m>.9)).astype(np.uint8);n,lab,s_,cen=cv2.connectedComponentsWithStats(c);hole=np.zeros((H,W),f4);nh=0
for i in range(1,n):
    x,y,w,h,a=s_[i]
    if 8<=a<=70 and max(w,h)<=11 and min(w,h)/max(w,h)>.6 and any(abs(cen[i][1]-v)<6 for v in((468,506,578,653,724)+((284,353) if cen[i][0]>1365 else ()))) and not(655<cen[i][0]<800 and y>690):nh+=1;cv2.circle(hole,(int(round(cen[i][0]*16)),int(round(cen[i][1]*16))),int(2.7*16),1.,-1,cv2.LINE_AA,4)
hs=G(hole,.8);word=mx(*[zone(p_,2.5) for p_ in([[262,368],[323,368],[323,421],[262,421]],[[733,366],[795,366],[795,419],[733,419]],[[1210,358],[1272,358],[1272,411],[1210,411]])]);vg=cp((l-B2)/np.maximum(B2,20)/.10,-1,1)*(1-.8*sh)*(1-word);s=1+.045*vg;s*=1-.42*hs
for a,b,q in(([64,252],[66,760],.12),([531,500],[533,760],.10),([1003,500],[1005,760],.08),([1477,480],[1483,760],.16),([1350.5,240],[1359.5,759],.42),([182,252],[178.5,760],.34),([652.5,246],[651,761],.30),([1123,243],[1131,759],.34)):
    X=a[0]+(yy-a[1])*(b[0]-a[0])/(b[1]-a[1]);s*=1-q*np.exp(-((xx-X)/(1.5 if q>.2 else .9))**2)*((yy>a[1])&(yy<b[1]))
for y,x0,x1 in((502,411,1130),(440,184,398),(434,654,873),(490,1130,1536)):s*=1-.07*np.exp(-((yy-y)/1.)**2)*((xx>x0)&(xx<x1))
reach=cp(1-.40*hs-.14*cp(-vg,0,1),.05,1);high=.5+.07*vg-.2*hs+.05*mx(F[1],F[4],F[8]);near=cp(G(cv2.dilate((m>.02).astype(f4),np.ones((9,9))),1.5),0,1);s=1+(s-1)*near;high=.5+(high-.5)*near
cv2.imwrite(P+'under.webp',im2,[Q,84]);cv2.imwrite(P+'under-map.webp',np.vstack([g3(m),g3(cp(s*.5,0,1)),g3(reach),g3(cp(high,0,1))]),[Q,88])
cv2.imwrite(P+'under-glow.webp',np.vstack([cv2.merge([u8(lit*0),u8(lit*.5),u8(lit*0)]),np.full((H,W,3),255,np.uint8)]),[Q,94]);g=cv2.imread(P+'under-glow.webp')[:H,:,1].astype(f4)/127.5
# ---- the night: how much light is left of each colour. On the wall it is run together over a few dots, with the sun taken out first and put back after, so the page's own sunlight goes away exactly and none of the picture's marks lie on the paint
E=(N+.6)/(D+2);ex=E/np.maximum(E.max(2,keepdims=True)/2,1);w=(m>.45).astype(f4)*(1-cp(hs*2,0,1));L=g[...,None];q=5
run=np.dstack([(G(N[...,i]*w,q)+1e-3)/(G(D[...,i]/g*w,q)+1e-3) for i in range(3)]);lum=((G(N.sum(2)*w,q)+1e-3)/(G(D.sum(2)/g*w,q)+1e-3))[...,None];dk=(1-st(G(D.mean(2),9),14,60))[...,None];run=cp(run,.42*lum,1.6*lum);run=run*(1-dk)+lum*np.array([.72,.98,1.12],f4)*dk;t=run.max(2,keepdims=True);run=run*np.where(t>1.15,1.15+.62*np.tanh((t-1.15)/.62),t)/np.maximum(t,1e-3)/L
a=G(cv2.erode((m>.45).astype(f4),np.ones((3,3))),.9)[...,None];r=cp(run*a+ex*(1-a),0,2);cv2.imwrite(P+'dark-under.webp',np.round(np.sqrt(r/2)*255).astype(np.uint8),[Q,92]);r=(cv2.imread(P+'dark-under.webp').astype(f4)/255)**2*2;t=cp(D*r,0,255);print('holes',nh,'night off by',round(float(np.abs(t-N).mean()),1),'of 255')
# ---- the lamp out: every spot is amber street light plus cool lamp light, in shares that give its colour
g0=lambda x0,y0,x1,y1:np.median((N/(D/L+4))[y0:y1,x0:x1].reshape(-1,3),0);am=g0(1180,540,1330,640);co=g0(690,300,850,360)-.10*am;e=G(N/(D/L+4)*1.,3);M=np.linalg.pinv(np.stack([am,co],1));ab=cp(np.einsum('ij,hwj->hwi',M.astype(f4),e),0,None);A_=ab[...,:1]*am.astype(f4);C_=ab[...,1:]*co.astype(f4);out=(A_+.012)/(A_+C_+.012);out=np.maximum(out,.07);far=st(np.hypot(xx-762,(yy-300)*.8),520,900)[...,None];out=out*(1-far)+far
print('amber',np.round(am,3),'lamp',np.round(co,3))
# a car behind you: its lights on the road, the pavement and the foot of the wall, dying away upwards. Nothing on the ceiling
road=cp(1-(yy-760)/240,.25,1)*(yy>=760)+(yy<760)*np.exp(-((760-yy)/170)**2)*.85;side=1+.55*(F[5]+F[7])-.30*F[2];car=.46*road*side*st(yy,250,420);car=(np.array([.86,.96,1.],f4)*car[...,None])/(E*.75+.10)
rs=lambda a:cv2.resize(G(a,2),(384,256),interpolation=cv2.INTER_AREA);car=cp(rs(car),0,2.6);cv2.imwrite(P+'under-road.webp',np.vstack([u8(rs(out)),u8(car/(1+car)),np.zeros((256,384,3),np.uint8)]),[Q,90])
t0=cv2.imread(P+'walls-25.webp');t0=t0 if t0 is not None else cv2.imread(P+'walls-27.webp')[:,:6000];cv2.imwrite(P+'walls-27.webp',np.hstack([t0,cv2.resize(im[215:875,560:1440],(240,180),interpolation=cv2.INTER_AREA)]),[Q,88])
if pv:
    q=D.copy();q[...,1]*=.45+.55*m;q[...,2]=q[...,2]*m+255*(1-m);cv2.imwrite(pv+'/m.png',q);white=np.full((H,W,3),225,f4)*(s*g*m)[...,None]+D*(1-m)[...,None]
    cv2.imwrite(pv+'/map.png',np.vstack([np.hstack([im,cp(white,0,255).astype(np.uint8)]),np.hstack([t.astype(np.uint8),cp(white*r,0,255).astype(np.uint8)])]));cv2.imwrite(pv+'/road.png',np.hstack([cv2.resize(cv2.resize(out,(W,H))*t,(768,512)),cv2.resize(cp(t*(1+cv2.resize(car,(W,H))),0,255),(768,512))]))
