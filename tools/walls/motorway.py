"""The motorway sign at night, from the owner's picture (190704.jpg) (7.99.829).
usage: python3 tools/walls/motorway.py <190704.jpg, cleaned> <the same at 4096x3072, from upscale.py> [preview folder]
Writes motorway.webp (3584 across, its map 1536), motorway-map.webp (paintable, light and shade, reach, height), motorway-glow.webp (green: how the two lamps at the foot light the paint) and the button picture.
Only the sign takes paint, the grey panels too; the lamps, gantry, speed signs, moor and road don't. Blue, white and the words are colour, never shade. What is shape: the joints between the panels and the rivets, both small."""
import sys,os,cv2,numpy as np
H0=os.path.dirname(os.path.abspath(__file__));P=os.path.join(H0,'../../docs/pieces/');f4=np.float32;Q=cv2.IMWRITE_WEBP_QUALITY
src,big=sys.argv[1:3];pv=sys.argv[3] if len(sys.argv)>3 else None
W,Y0,H=1536,105,1047;PW,PH=3584,2443;yy,xx=np.mgrid[0:H,0:W].astype(f4);G=lambda a,s,t=None:cv2.GaussianBlur(a.astype(f4),(0,0),s,sigmaY=t or s);cp=np.clip;u8=lambda a:cp(a*255+.5,0,255).astype(np.uint8);g3=lambda a:cv2.merge([u8(a)]*3);st=lambda v,a,c:(lambda t:t*t*(3-2*t))(cp((v-a)/(c-a),0,1))
def poly(p):q=np.zeros((H*2,W*2),np.uint8);cv2.fillPoly(q,[np.int32((f4(p)-[0,Y0])*32)],255,cv2.LINE_AA,4);return cv2.resize(q,(W,H),interpolation=cv2.INTER_AREA).astype(f4)/255
# ---- the picture: the enlarged one for the edges, his own for the grain
o=cv2.resize(cv2.imread(src),(4096,3072),interpolation=cv2.INTER_CUBIC);u=cv2.imread(big);fine=cv2.addWeighted(o,1,cv2.GaussianBlur(o,(0,0),1.6),-1,128);a=cv2.addWeighted(u,.8,o,.2,0);a=cv2.addWeighted(a,1,fine,.35,-.35*128);k=4096/W;a=a[int(Y0*k):];a=a[:int(H*k)];im2=cv2.resize(a,(PW,PH),interpolation=cv2.INTER_AREA);im=cv2.resize(im2,(W,H),interpolation=cv2.INTER_AREA);D=im.astype(f4)
cv2.imwrite(P+'motorway.webp',im2,[Q,86])
# ---- the sign, less the two lamps standing in front of it
sign=poly([[90.7,270.6],[1444,270],[1446.7,662],[90.2,662]]);lamp=np.maximum(poly([[465.3,663],[465.3,654],[467,647],[470,646],[518,646],[521,648],[522.3,655],[522.3,663]]),poly([[1040,663],[1040,654],[1042,647],[1045,646],[1093,646],[1096,648],[1097.6,655],[1097.6,663]]));m=sign*(1-lamp)
# ---- the light: how bright white is at every spot. Read off the white rims and words, and off the blue by how much light it takes to look like that
hs=cv2.cvtColor(im,cv2.COLOR_BGR2HSV).astype(f4);blue=(hs[...,1]>105)&(hs[...,0]>95)&(hs[...,0]<125);sm=D.sum(2)/3;er=cv2.erode((m>.97).astype(np.uint8),np.ones((3,3)))>0
plate=(xx>186)&(xx<294)&(yy>518-Y0)&(yy<606-Y0);isb=cv2.erode((blue&er&~plate).astype(np.uint8),np.ones((3,3)))>0;w0=(hs[...,1]<95)&er&~(cv2.dilate(blue.astype(np.uint8),np.ones((3,3)))>0);R1=lambda x0,y0,x1,y1:(xx>=x0)&(xx<=x1)&(yy>=y0-Y0)&(yy<=y1-Y0)
grey=w0&(R1(1196,272,1443,490)|R1(92,497,192,660)|R1(192,497,292,522)|R1(192,602,292,660)|R1(92,656.5,1446,661));white=w0&(R1(110,272,1180,279)|R1(110,484,1180,490)|R1(94,290,101,475)|R1(1184,290,1190,475)|R1(320,496,1425,501)|R1(320,645,1425,652)|R1(299,515,305,635)|R1(1437,515,1443,635)|(R1(125,295,1155,455)|R1(325,520,1420,632))&(sm>90))
loc=lambda q,s:(G(sm*q,s)/np.maximum(G(q.astype(f4),s),1e-4),G(q.astype(f4),s))
def fit(q):  # brightness of this colour against white close by
    b,nb=loc(q,5);w,nw=loc(white,5);ok=(nb>.08)&(nw>.05)&(w<246)&(m>.9);x,y=b[ok],w[ok];X,Y=[0.],[0.]
    for t in np.percentile(x,np.linspace(4,97,16)):
        s_=abs(x-t)<max(3,t*.06);X.append(float(t));Y.append(float(np.median(y[s_])))
    return np.array(X),np.maximum.accumulate(np.array(Y))
fb,fg=fit(isb),fit(grey);print('blue',np.round(fb).tolist(),'grey',np.round(fg).tolist())
up=lambda v,f:np.interp(v,np.append(f[0],255),np.append(f[1],max(255,f[1][-1])))
L=np.where(white,sm,0)+np.where(isb,up(sm,fb),0)+np.where(grey&~white,up(sm,fg),0);w=(white|isb|grey).astype(f4)
def run(s):return (G(L*w,s)+1e-3)/(G(w,s)+1e-3*1)
n6=G(w,11);lit=run(11);far=run(22);t=st(n6,.04,.3);lit=(lit*t+far*(1-t));lit=G(lit,5)/232
for x in(494,1068.5):lit+=.30*np.exp(-(((xx-x)/46)**2+((yy-(640-Y0))/34)**2))
near0=cp(lit,.2,1.0)*232;lit=cp(lit,.30,1.5);lit=np.where(lit<1,lit**.68,lit)  # fresh paint is a little cleaner than the old sign, and yellow must not go olive in the corners
lit=np.where(sign>.02,lit,np.clip(lit,.3,1))
# ---- shape: joints and rivets
s=np.ones((H,W),f4);j=np.zeros((H,W),f4)
for x0,yl,x1,yr,q in((91,329.4,1445,327.3,.42),(91,385.6,1445,383.6,.42),(91,440.8,1445,438.8,.42),(91,492.9,1445,492.3,.50),(91,568,1446,568.1,.40),(298,629.4,1446,629.1,.34)):Y=yl+(yr-yl)*(xx-x0)/(x1-x0)-Y0;j=np.maximum(j,q*np.exp(-((yy-Y)/.95)**2)*((xx>=x0)&(xx<=x1)))
for x,y0,y1 in((508.6,270,492),(859,270,492),(344.6,630,662),(690.8,493,662),(861.3,630,662)):j=np.maximum(j,.26*np.exp(-((xx-x)/.85)**2)*((yy>=y0-Y0)&(yy<=y1-Y0)))
big_=cv2.resize(a,(W*3,H*3),interpolation=cv2.INTER_AREA).astype(f4).mean(2);d=G(big_,.9)-cv2.medianBlur(cv2.resize(a,(W*3,H*3),interpolation=cv2.INTER_AREA),15).astype(f4).mean(2);seg=(abs(d)>7).astype(np.uint8);n,lab,S,C=cv2.connectedComponentsWithStats(seg);riv=np.zeros((H,W),f4);nr=0
edge=cv2.dilate(((cv2.morphologyEx(blue.astype(np.uint8),cv2.MORPH_GRADIENT,np.ones((3,3)))>0)).astype(np.uint8),np.ones((3,3)))>0
rows=[(329.4,327.3),(385.6,383.6),(440.8,438.8),(492.9,492.3),(568,568.1),(629.4,629.1),(271,270.5),(661,661)]
for i in range(1,n):
    x,y,w_,h_,ar=S[i];cx,cy=C[i]/3
    if not(3<=ar<=40 and w_<=9 and h_<=9):continue
    r=[ya+(yb-ya)*(cx-91)/1354 for ya,yb in rows]
    if min(abs(cy+Y0-v) for v in r)<7 and .5<m[min(H-1,int(cy)),min(W-1,int(cx))] and not edge[min(H-1,int(cy)),min(W-1,int(cx))]:nr+=1;cv2.circle(riv,(int(cx*16),int(cy*16)),int(1.0*16),1.,-1,cv2.LINE_AA,4)
rv=G(riv,.55);dome=cp(rv-np.roll(rv,(1,0),(0,1)),-1,1);s=(1-j)*(1+.30*dome);near=cp(G(cv2.dilate((m>.02).astype(f4),np.ones((7,7))),1.2),0,1);s=1+(s-1)*near
reach=cp(1-.62*(j/.5),.05,1);high=.5+near*(.10*rv-.36*(j/.5))
cv2.imwrite(P+'motorway-map.webp',np.vstack([g3(m),g3(cp(s*.5,0,1)),g3(reach),g3(cp(high,0,1))]),[Q,92])
cv2.imwrite(P+'motorway-glow.webp',np.vstack([cv2.merge([u8(lit*0),u8(lit*.5),u8(lit*0)]),np.full((H,W,3),255,np.uint8)]),[Q,94])
print('rivets',nr,'light',[round(float(lit[int(y-Y0),x]),2) for x,y in((130,400),(494,600),(780,600),(780,400),(1300,350),(1068,620),(1400,600))])
t0=cv2.imread(P+'walls-26.webp') if os.path.exists(P+'walls-26.webp') else None;t0=t0 if t0 is not None else cv2.imread(P+'walls-27.webp')[:,:6240];cv2.imwrite(P+'walls-27.webp',np.hstack([t0,cv2.resize(im[95:635,700:1420],(240,180),interpolation=cv2.INTER_AREA)]),[Q,88])
# ---- the reflective sheeting (830): the white letters, arrows, numbers and borders, for the flash of the photo studio
big2=cv2.resize(a,(2048,1396),interpolation=cv2.INTER_AREA).astype(f4);r2=lambda i:cv2.resize(i.astype(f4),(2048,1396));sm2=big2.mean(2);near2=r2(near0);sat2=(big2.max(2)-big2.min(2))/np.maximum(big2.max(2),1)
wh=np.clip((sm2/np.maximum(near2,1)-.70)/.14,0,1)*np.clip((.42-sat2)/.12,0,1)*r2(m);wh[:int((270-Y0)*2048/W)]=0;cv2.imwrite(P+'motorway-white.webp',u8(wh),[Q,92])
if pv:
    q=D.copy();q[...,1]*=.45+.55*m;q[...,2]=q[...,2]*m+255*(1-m);z=np.full((H,W,3),235,f4)*(s*cp(lit,0,1.08)*m)[...,None]+D*(1-m)[...,None];cv2.imwrite(pv+'/mwa.png',np.vstack([im[120:600],cp(z,0,255).astype(np.uint8)[120:600],cp(q,0,255).astype(np.uint8)[120:600]]))
