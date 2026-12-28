"""Two old shops in a row, from the owner's picture (190045.png): painted boards, painted steel, two rolling shutters and a door, iron gratings and stone.
python3 -I tools/walls/shops.py <picture> docs/pieces
Writes shops.webp, shops-map.webp (paintable, light and shade, reach, height), scan-shops.webp (each material's own surface) and the button picture on the end of walls-26.webp.
Pink and turquoise are colour, never light: only real shadows, grooves and slats go into the light map, or a fill would come out striped.
scan-shops.webp covers the whole wall once instead of repeating: a wall has one close-up surface, and this one needs five. Steel, rust and stone are the measured ones already in docs/pieces; the boards' brush marks are made here."""
import sys
import cv2, numpy as np
src,out=sys.argv[1:3];f4=np.float32;im=cv2.imread(src);H,W=im.shape[:2];f=im.astype(f4);b,g,r=f[...,0],f[...,1],f[...,2];V=f.max(2);l=f.mean(2)
yy,xx=np.mgrid[0:H,0:W].astype(f4);cp=np.clip;K=lambda n:np.ones((n,n),np.uint8);S=8
G=lambda a,s,t=None:cv2.GaussianBlur(a.astype(f4),(0,0),s,sigmaY=t or s);st=lambda v,a,c:(lambda t:t*t*(3-2*t))(cp((v-a)/(c-a),0,1));u8=lambda a:cp(a*255+.5,0,255).astype(np.uint8);g3=lambda a:cv2.merge([u8(a)]*3)
def poly(P):q=np.zeros((H*2,W*2),np.uint8);cv2.fillPoly(q,[np.int32(f4(P)*2*S)],255,cv2.LINE_AA,3);return cv2.resize(q,(W,H),interpolation=cv2.INTER_AREA).astype(f4)/255
R=lambda a,c,d,e:poly([[a,c],[d,c],[d,e],[a,e]])
def line(P,w):q=np.zeros((H*2,W*2),np.uint8);cv2.polylines(q,[np.int32(f4(P)*2*S)],False,255,w,cv2.LINE_AA,3);return cv2.resize(q,(W,H),interpolation=cv2.INTER_AREA).astype(f4)/255
def med(a,k):return np.sort(np.stack([np.roll(a,i,1) for i in range(-(k//2),k//2+1)]),0)[k//2]      # along the row only: takes chips and drips out, keeps slats
# ---- the parts, in the picture's own pixels
SL=[(473,349,704,942),(807,350,1041,946),(1072,350,1448,774)]                                         # the slats
slat=np.maximum.reduce([R(*s) for s in SL])
grate=np.maximum(R(46,792,445,950),R(1070,800,1448,944));stone=np.maximum.reduce([R(0,278,27,990),R(0,800,46,990),R(45,950,1448,990),R(1058,800,1070,960)]);stone*=1-np.maximum(slat,grate)
sign=R(60,18,719,250);rust=R(523,60,717,249)
# ---- where paint lands: everything above the pavement but the holes, the wires and the weeds
m=poly([[0,0],[W,0],[W,967],[1080,968],[1030,970],[795,975],[720,978],[330,979],[45,983],[0,985]])
void=np.zeros((H,W),f4)
for q in((60,802,412,946),(1098,812,1448,940)):void=np.maximum(void,R(*q)*cp((50-G(l,.6))/14,0,1))      # you see right through a grating
void=np.maximum(void,G(R(736,792,773,944),.4));void=np.maximum(void,R(461,257,719,272)*cp((60-l)/20,0,1))
wire=np.maximum(line([[572,30],[600,72],[625,113],[660,176],[690,226],[704,250]],3),line([[226,12],[262,30],[288,43],[318,50],[345,50],[372,42],[400,26],[422,14]],3))
weed=cp(G(((g>r*1.10)&(g>b*1.45)&(yy>925)).astype(f4),1.0)*2.2,0,1);knob=line([[1050,691],[1050,701]],15)
m*=(1-void)*(1-wire*.95)*(1-weed)*(1-knob)
# ---- light and shade
def flat(ref,lo=.80):s=V/ref;return np.where(s>lo,1+(cp(s,0,1.04)-1)*.25*0,s/lo)                        # lighter or darker paint is colour; only what is clearly darker is shade
s=np.ones((H,W),f4);V1=cv2.medianBlur(im,3).max(2).astype(f4)
pink=R(28,258,472,792);pink=np.maximum(pink,R(455,272,722,349));pink=np.maximum(pink,np.maximum(R(458,345,473,958),R(704,345,720,958)))
teal=np.maximum.reduce([R(719,16,1448,349),R(719,16,795,776),R(792,345,807,960),R(1041,345,1072,960),R(1058,774,1448,800)])
blue=np.maximum(R(0,0,60,277),R(0,0,1448,17))
def shade_of(mask,ref,lo):
    v=V1/ref;t=cp(v/lo,0,1);t=t**.85;hue=im.astype(f4).max(2)-im.astype(f4).min(2);chip=(hue<38)&(V1>95);t=np.where(chip,1,t);return t
P=lambda a,b,c,d,p:np.percentile(V1[b:d,a:c],p)
s=np.where(pink>.5,shade_of(pink,P(60,290,440,760,50),.90),s)
tref=cv2.resize(np.array([[P(800,120,1440,260,50)]],f4),(W,H));tref[:]=P(800,120,1440,260,50);s=np.where(teal>.5,shade_of(teal,tref,.74),s);s=np.where(blue>.5,shade_of(blue,P(4,60,46,230,45),.70),s)
# the sign: its colours and the torn black boards are flat; a deep shadow under the cornice, the bars between the boards stand out
sg=np.ones((H,W),f4);sg*=1-.72*(1-st(yy,88,99))*(yy<100);sg*=1-.55*(1-st(yy,50,62))
for x in(249,429,456):sg*=1-.45*np.exp(-((xx-x-9)/4)**2)*(yy>18)
sg*=1-.5*np.exp(-cp(xx-60,0,999)/8);sg*=1-.25*np.exp(-cp(250-yy,0,999)/3);s=np.where(sign>.5,sg,s)
# slats: their own light, chips and dirt taken out along the row, and the shadow the box over them throws
M=med(V1,31)
for a,c,d,e in SL:
    q=M[c:e,a:d];lit=M[max(c,470):e-20,a:d];top=np.percentile(lit,88);t=cp(q/top,0,1.12);s[c:e,a:d]=t
hi=np.full((H,W),.575,f4);re=np.ones((H,W),f4)
for a,c,d,e in SL:
    q=M[c:e,a:d];mx=G(cv2.dilate(q,np.ones((17,1),np.uint8)),1,4);mn=G(cv2.erode(q,np.ones((17,1),np.uint8)),1,4);p=cp((q-mn)/np.maximum(mx-mn,12),0,1)
    hi[c:e,a:d]=.30+.44*p;re[c:e,a:d]=.34+.66*st(p,.05,.6)
# iron and stone: rough, against what is right round them
loc=G(l,7);sd=np.sqrt(G((l-loc)**2,22))+4;hp=cp((l-loc)/sd,-3,3)
ir=np.maximum(grate,rust*.8)*(1-slat);n=1+hp*.13;s=np.where(grate>.5,cp(.98*cp(G(l,.6)/105,.25,1.1)*(1+hp*.04),.2,1.15),s);s=np.where(rust>.5,n*sg,s);s=np.where(stone>.5,1+hp*.16,s)
hi+=np.where(np.maximum(grate,stone)>.5,hp*.07,0)*(1-slat);re*=1-np.where(np.maximum(grate,np.maximum(stone,rust))>.5,cp(-hp-.6,0,1.6)*.28,0)
# grooves in the boards hold less paint
gro=(np.maximum(pink,teal)>.5)&(s<.55)&(G(s,9)>.78);re*=1-.5*G(gro.astype(f4),.6)
# what stands out throws its shade on what is under it, softly, on top of what the photo has
near=cp(G(cv2.dilate((m>.02).astype(f4),K(9)),1.5),0,1);s=1+(s-1)*near;re=1+(re-1)*near;hi=.575+(hi-.575)*near
s=cp(s,.12,1.2);cv2.imwrite(out+'/shops.webp',im,[cv2.IMWRITE_WEBP_QUALITY,88])
cv2.imwrite(out+'/shops-map.webp',np.vstack([g3(m),g3(s*.5),g3(cp(re,.05,1)),g3(cp(hi,0,1))]),[cv2.IMWRITE_WEBP_QUALITY,84])
# ---- each material's own surface, once over the whole wall. N x N: catch on top, light below
N=2560;CM=460;up=lambda a:cv2.resize(a.astype(f4),(N,N),interpolation=cv2.INTER_LINEAR)
Y,X=np.mgrid[0:N,0:N].astype(f4);X*=CM/N;Y*=CM*H/W/N                                                   # centimetres
def tile(name,k=1.,dx=0,dy=0):
    t=cv2.imread(f'{out}/scan-{name}.webp',0).astype(f4)/255;n=t.shape[1];o=[]
    for a in(t[:n],t[n:]):o.append(cv2.remap(cv2.copyMakeBorder(a,0,2,0,2,cv2.BORDER_WRAP),((X/100*k+dx)%1*n).astype(f4),((Y/100*k+dy)%1*n).astype(f4),cv2.INTER_LINEAR))
    return o
rng=np.random.default_rng(766);nz=lambda a,c:(lambda q:q/q.std())(cv2.GaussianBlur(rng.standard_normal((N,N)).astype(f4),(0,0),a,sigmaY=c))
brush=nz(.9,46)*.6+nz(1.8,90)*.4;ripple=nz(9,26);wood=(.52+.04*brush+.02*nz(1,1),.5+.030*brush+.020*ripple)      # gloss paint brushed on upright, over boards
mats=dict(wood=wood,steel=tile('shutter'),plate=tile('metal',1,.3,.2),iron=tile('rust',1.4),stone=tile('stone',1,.1,.4))
wt={'steel':slat,'stone':stone,'iron':np.maximum(grate,rust),'plate':np.maximum.reduce([R(455,272,722,349),R(793,276,1448,346),R(458,345,473,958),R(704,345,720,958),R(792,345,807,960),R(1041,345,1072,960),R(1058,774,1448,800)])}
C,L=[a.copy() for a in wood];rest=np.ones((N,N),f4)
for k in('plate','stone','iron','steel'):
    w=cp(up(wt[k]),0,1);C=C*(1-w)+mats[k][0]*w;L=L*(1-w)+mats[k][1]*w
C+=.55-C.mean();L+=.5-L.mean();print('catch',C.mean(),C.std(),'light',L.mean(),L.std())
cv2.imwrite(out+'/scan-shops.webp',np.vstack([u8(C),u8(L)]),[cv2.IMWRITE_WEBP_QUALITY,46])
q=f.copy();q[...,1]=q[...,1]*(1-.45*(1-m))+0;q[...,2]=q[...,2]*(m)+255*(1-m)
cv2.imwrite('/tmp/tr/sh.png',np.vstack([np.hstack([q.astype(np.uint8),g3(s*.5)]),np.hstack([g3(re),g3(hi)])]))
t=cv2.imread(out+'/walls-26.webp')
if t.shape[1] in(4800,5040):t=t[:,:4800];cv2.imwrite(out+'/walls-26.webp',np.hstack([t,cv2.resize(im[0:1086],(240,180),interpolation=cv2.INTER_AREA)]),[cv2.IMWRITE_WEBP_QUALITY,88])
