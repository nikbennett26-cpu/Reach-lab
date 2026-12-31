"""What each spot of a wall is made of (7.99.900), for walls that are more than one material: rust and painted steel on the Freight Yard (hopper) and the
Old Quarter (gate); rust, iron, stone, painted boards and slats on the Old shops (shops).
usage: python3 tools/walls/materials.py [folder for a look at the masks]        after the wall's photo and map are done; it only reads them
Makes <id>-glow.webp, two halves as wallLoad reads it. Top half: red how raw a spot is (0 smooth paint, 1 bare rust or stone), blue how much of a coat it
drinks as it lands. The bottom half is not used here."""
import cv2,numpy as np,os,sys
P=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../docs/pieces/');W,H=1448,1086;f32=np.float32;B=lambda i,q:cv2.GaussianBlur(i.astype(f32),(0,0),q)
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));yy,xx=np.mgrid[0:H,0:W].astype(f32)
def box(x0,y0,x1,y1,e=2):return np.clip(np.minimum(np.minimum(xx-x0,x1-xx),np.minimum(yy-y0,y1-yy))/e,0,1)
def load(k):
    p=cv2.resize(cv2.imread(P+k+'.webp')[:,:,:3],(W,H),interpolation=cv2.INTER_AREA).astype(f32)/255;m=cv2.imread(P+k+'-map.webp',0)[:H].astype(f32)/255
    b,g,r=p[...,0],p[...,1],p[...,2];return r,g,b,r*.30+g*.59+b*.11,sm(.25,.5,m)
def save(k,raw,thirst,m):
    raw,thirst=[np.clip(B(q,.6)*m,0,1) for q in(raw,thirst)];o=np.dstack([thirst,raw*0,raw]);cv2.imwrite(P+k+'-glow.webp',(np.vstack([o,o*0])*255+.5).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,88])
    print(k,'raw %.1f%% of the part that takes paint'%(100*(raw>.4).sum()/(m>.5).sum()),os.path.getsize(P+k+'-glow.webp')//1024,'KB')
    if len(sys.argv)>1:
        i=cv2.resize(cv2.imread(P+k+'.webp')[:,:,:3],(W,H),interpolation=cv2.INTER_AREA);g=cv2.cvtColor(cv2.cvtColor(i,cv2.COLOR_BGR2GRAY),cv2.COLOR_GRAY2BGR)*.55;g[...,2]+=raw*140;g[...,0]+=thirst*90;cv2.imwrite(sys.argv[1]+'/mat_'+k+'.png',np.clip(g,0,255).astype(np.uint8))
# --- Old Quarter: yellow enamel; rust is darker and browner than the yellow round it
r,g,b,l,m=load('gate');d=np.median(l[500:850],0)[None]-l;d=np.where(yy>560,d,0);grey=(r-b<.07).astype(np.uint8)
q=sm(.10,.27,d);q*=1-B(cv2.dilate(cv2.morphologyEx(grey,cv2.MORPH_OPEN,np.ones((5,5),np.uint8)),np.ones((7,7),np.uint8)),1.5).clip(0,1)   # not the handles
for x in(475,931,1385):q*=1-box(x-16,576,x+16,642,1)                       # the pull handles are steel
save('gate',q,q*.45,m)
# --- Freight Yard: grey enamel; rust is the only thing there with any orange in it
r,g,b,l,m=load('hopper');near=lambda q,s:B(q*m,s)/(B(m,s)+1e-3);o=(r-b)-near(r-b,30);q=sm(.014,.065,o)*(yy>530)*(1-box(0,0,W,480,1));save('hopper',q,q*.45,m)
# --- Old shops
r,g,b,l,m=load('shops');sat=np.maximum(np.maximum(r,g),b)-np.minimum(np.minimum(r,g),b)
rust=sm(.03,.12,r-b)*sm(.0,.05,r-g)*sm(.50,.30,l)*sm(.42,.28,sat)*sm(-.02,.025,g-b)            # brown, never the pink or the turquoise
raw=rust*.9;th=rust*.45
def put(z,a,t):
    global raw,th
    raw=np.maximum(raw,z*a);th=np.maximum(th,z*t)
put(box(0,278,29,985),.85,.45)                                          # stone at the left edge
put(box(520,60,719,250),.85,.30)                                        # the rusted sheet beside the sign
put(box(60,17,520,250),.45,.28)                                         # the old sign, flaked paint on board
put(box(60,803,412,946),.50,.30);put(box(1072,803,1448,941),.62,.40)    # cast iron grilles
put(box(28,262,455,776),.24,.14)                                        # painted boards: dull, a little thirsty
save('shops',raw,th,m)
