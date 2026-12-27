"""Purple whole car at night, from the owner's own picture (190279.png; 7.99.788).
usage: python3 dusk_train.py <night picture>   writes dark-longsprinter.webp (the light) and glass-longsprinter.webp (the bare train at night)

Like dusk.py, but the side of the train is many colours and his picture still has the company's logo and web address, so the light is
measured colour by colour (blue, purple, white, roof) and run together: neither the livery nor the lettering is printed on the paint.
The windows are lit in the day picture and dark in his. Darkening them by light alone would black out paint on the glass, so the bare
train has a picture of its own at night, with his glass in it."""
import sys,cv2,numpy as np,os
P=os.path.join(os.path.dirname(__file__),'../../docs/pieces/')
f32=np.float32;B=lambda i,q:cv2.GaussianBlur(i,(0,0),q)
D4=cv2.imread(P+'longsprinter.webp')[:,:,:3];H4,W4=D4.shape[:2];W,H=2172,517
D=cv2.resize(D4,(W,H),interpolation=cv2.INTER_AREA).astype(f32);N=cv2.imread(sys.argv[1])[112:112+H]
m=cv2.imread(P+'longsprinter-map.webp',0)[:H]>=110;yy,xx=np.mgrid[0:H,0:W]
# his night picture slowly runs away from the day one, by 11 dots at the right-hand end, so windows came out cut in two (794). Measured on rivets and frames, tile by tile, and laid back
def edges(i):
    q=B(np.log(cv2.cvtColor(np.clip(i,0,255).astype(np.uint8),cv2.COLOR_BGR2GRAY).astype(f32)+12),1.);return np.dstack([np.abs(cv2.Sobel(q,5,1,0)),np.abs(cv2.Sobel(q,5,0,1))])
def drift(d,n,x0,x1,y0,y1,p=16):
    a,b,c,e=max(0,x0-p),min(W,x1+p),max(0,y0-p),min(H,y1+p);q=cv2.matchTemplate(n[c:e,a:b],d[y0:y1,x0:x1],cv2.TM_CCOEFF_NORMED);_,v,_,(i,j)=cv2.minMaxLoc(q)
    f=lambda l,k,r:0 if l+r-2*k>=0 else .5*(l-r)/(l+r-2*k)
    u=f(q[j,i-1],q[j,i],q[j,i+1])if 0<i<q.shape[1]-1 else 0;w=f(q[j-1,i],q[j,i],q[j+1,i])if 0<j<q.shape[0]-1 else 0;return i+u-(x0-a),j+w-(y0-c),v
d_,n_=edges(D),edges(N);T=[]
for x in range(16,W-130,40):
    q=[drift(d_,n_,x,x+110,*y)for y in((60,115),(118,250),(250,350),(385,500))];q=[v for v in q if v[2]>.6 and abs(v[0])<15 and abs(v[1])<4]
    if q:T.append((x+55,np.median([v[0]for v in q])))
T=np.array(T);fit=np.polyfit(T[:,0]/W,T[:,1],5)
for _ in range(3):
    ok=abs(np.polyval(fit,T[:,0]/W)-T[:,1])<1.5;fit=np.polyfit(T[ok,0]/W,T[ok,1],5)
sx=np.polyval(fit,np.arange(W)/W);print('drift',np.round(sx[::300],1));N=cv2.remap(N,(xx+sx[None]).astype(f32),yy.astype(f32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype(f32)
b,g,r=[D[...,i] for i in range(3)];side=m&(yy>112)
R=lambda x0,y0,x1,y1:(xx>=x0)&(xx<x1)&(yy>=y0)&(yy<y1)
door=R(186,106,294,346)|R(1908,106,2010,346);words=R(940,270,1206,318)|R(1580,252,1828,330);wc=R(308,130,384,240)
blue=side&(b>75)&(r<60)&(g<75)&(b-r>55);purple=side&(r>120)&(g<95)&(b>105);white=side&(np.minimum(np.minimum(r,g),b)>195);roof=m&(yy>62)&(yy<100)
L=np.zeros((H,W),f32);A=np.zeros((H,W),f32)
for nm,q in(('blue',blue),('purple',purple),('white',white),('roof',roof)):
    q=cv2.erode((q&~door&~words&~wc).astype(np.uint8),np.ones((5,5)))>0
    v=N.sum(2)/(D.sum(2)+6);k=np.median(v[q]);print(nm,q.sum(),'night/day',round(float(k),2));L[q]=np.clip(v[q]/k,.35,4)**(.5 if nm=='blue' else .8)  # a lamp's glint on dark blue is far more than light on paint would be
    A[q]=1
light=.80*(B(L*A,15)+1e-3*B(L*A,60))/(B(A,15)+1e-3*B(A,60)+1e-9);light=np.clip(B(light,3),.3,1.45)
I=light[...,None]*np.array([1.06,1.,.965],f32)  # a trace of the lamps' cold white
# the glass: the big parts of the side that are none of its colours
sidec=cv2.morphologyEx((blue|purple|white).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((7,7)))
win=(side&(sidec==0)&(yy>125)&(yy<248)).astype(np.uint8);win=cv2.morphologyEx(cv2.morphologyEx(win,cv2.MORPH_CLOSE,np.ones((9,3))),cv2.MORPH_OPEN,np.ones((31,31)))
# every window whole, frame and all, as one shape with round corners, and his picture shifted a last bit so that frame lies on frame
n_=edges(N);k,_,st,_=cv2.connectedComponentsWithStats(win);win=np.zeros((H,W),f32);G=N.copy()
for x,y,w,h,n in[*st[1:],(308,130,76,110,0),(105,132,57,99,0),(2020,132,55,99,0)]:
    if w<50 or h<60:continue
    x0,x1,y0,y1=x-3,x+w+3,y-3,y+h+3;u,v,q=drift(d_,n_,max(0,x0-6),min(W,x1+6),y0-6,y1+6,5);print('window',x0,x1,y0,y1,round(float(u),1),round(float(v),1),round(float(q),2))
    if q<.4 or max(abs(u),abs(v))>4:u=v=0
    t=np.ones((y1-y0,x1-x0),np.uint8);c=cv2.warpAffine(N,np.float32([[1,0,-u],[0,1,-v]]),(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    t=np.zeros((H,W),np.uint8);R_=16;cv2.rectangle(t,(int(x0)+R_,int(y0)),(int(x1)-R_-1,int(y1)-1),1,-1);cv2.rectangle(t,(int(x0),int(y0)+R_),(int(x1)-1,int(y1)-R_-1),1,-1)
    for a in(x0+R_,x1-R_-1):
        for b_ in(y0+R_,y1-R_-1):cv2.circle(t,(int(a),int(b_)),R_,1,-1)
    G[t>0]=c[t>0];win=np.maximum(win,t)
win=(win>0)&~door
ex=np.clip((N+.6)/(D+2),0,2);x=B(cv2.erode(m.astype(f32),np.ones((3,3))),1.)[...,None]*m[...,None]
out=I*x+ex*(1-x);cv2.imwrite(P+'dark-longsprinter.webp',np.clip(np.sqrt(out/2)*255+.5,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,90])
up=lambda i,q=cv2.INTER_CUBIC:cv2.resize(i.astype(f32),(W4,H4),interpolation=q)
base=D4.astype(f32);w=up(B(win.astype(f32),1.),cv2.INTER_LINEAR)[...,None];base=base*(1-w)+up(np.clip(G/I,0,255))*w
base*=1-.62*up(B(door.astype(f32),1.2)*(yy<=342),cv2.INTER_LINEAR)[...,None]   # the lobby behind the doors is dark too
o=up((~m).astype(f32),cv2.INTER_LINEAR)[...,None];base+=o*up(np.maximum(0,N/2-D))   # lamps and lit windows brighter than twice the day
base=base.clip(0,255).astype(np.uint8);cv2.imwrite(P+'glass-longsprinter.webp',base,[cv2.IMWRITE_WEBP_QUALITY,84])
for q in('dark','glass'):print(q,os.path.getsize(P+q+'-longsprinter.webp')//1024,'KB')
if len(sys.argv)>2:cv2.imwrite(sys.argv[2],np.vstack([np.clip(cv2.resize(base,(W,H),interpolation=cv2.INTER_AREA)*out,0,255),np.dstack([light*150]*3)]))
