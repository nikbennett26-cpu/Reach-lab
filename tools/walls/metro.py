"""The owner's metro car (190124.webp, 7520x2048): brushed steel, four pairs of doors, an orange cab.
python3 tools/walls/metro.py <picture.webp> docs/pieces
Writes metro.webp (doorways open), metro-map.webp (paintable, light and shade, reach, height), metro-doors.webp (its eight leaves side by side), metro-glow.webp (light behind the windows), night-metro.webp (what stays lit at night) and the button picture on the end of walls-24.webp.
The leaves slide apart along the OUTSIDE of the train (his photos of the real one: look only). What is behind them grows out of what his own picture shows through the glass, so with the doors shut it looks as he drew it."""
import sys,os,cv2,numpy as np
src,out=sys.argv[1:];W,H=2820,768
im=cv2.resize(cv2.imread(src),(W,H),interpolation=cv2.INTER_AREA).astype(np.float32);rng=np.random.default_rng(3)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);G=lambda a,s:cv2.GaussianBlur(a.astype(np.float32),(0,0),s);cp=np.clip
def box(a,b,c,d,e=1.,rad=0):
    qx=np.abs(xx-(a+c)/2)-(c-a)/2+rad;qy=np.abs(yy-(b+d)/2)-(d-b)/2+rad;t=np.hypot(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0)-rad;return cp(.5-t/e,0,1)
line=lambda a,c,w:np.exp(-((a-c)/w)**2)
# --- where the four doorways are: the first one, looked for again along the side
X0,X1,Y0,Y1=297,532,252,599;g=cv2.cvtColor(im.astype(np.uint8),cv2.COLOR_BGR2GRAY);t=g[244:606,286:544];OFF=[0]
for c in(941,1738,2265):
    r=cv2.matchTemplate(g[244:606,c-129-14:c+129+14],t,cv2.TM_CCOEFF_NORMED);OFF.append(int(np.argmax(r[0]))+c-129-14-286);print('door',OFF[-1],round(float(r.max()),3))
LW=(X1-X0)/2;WIN=[(int(a*1.0947),278,int(b*1.0947),459) for a,b in((53,248),(512,725),(992,1213),(1236,1457),(1719,1938))]
z=np.zeros((H,W),np.float32);glass=z.copy();seal=z.copy();pane=z.copy();door=z.copy();gap=z.copy()
for a,b,c,d in WIN:i=box(a+10,b+9,c-10,d-9,1.,22);glass=np.maximum(glass,i);seal=np.maximum(seal,box(a-1,b-1,c+1,d+1,1.,30)*(1-i))
i=box(2557,293,2592,452,1.,17);glass=np.maximum(glass,i);seal=np.maximum(seal,box(2549,284,2601,461,1.,25)*(1-i))
for o in OFF:
    D=box(X0+o,Y0,X1+o,Y1,1.);door=np.maximum(door,D);gap=np.maximum(gap,box(X0+o-5,Y0-5,X1+o+5,Y1+3,1.,1)*(1-D));gap=np.maximum(gap,box(409.5+o,Y0,419.5+o,Y1,1.))
    for a in(320,440):i=box(a+10+o,288,a+61+o,478,1.,17);pane=np.maximum(pane,i);seal=np.maximum(seal,box(a-1+o,277,a+71+o,487,1.,27)*(1-i))
# --- the doors, and the lobby behind them
Q=im.copy();lv=[]
for o in OFF:
    a0,a1=X0+o,X1+o;w,h=a1-a0,Y1-Y0;P=im[Y0:Y1,a0:a1].copy();gl=pane[Y0:Y1,a0:a1]
    row=np.zeros((h,3),np.float32);col=[37,38,39,40,41,77,78,79,80,155,156,157,158,159,196,197,198,199]
    for y in range(h):row[y]=np.median(P[cp(y,45,214),col],0)
    N=np.repeat(row[:,None],w,1);y=np.arange(h,dtype=np.float32)[:,None];x=np.arange(w,dtype=np.float32)[None]
    N*=np.where(y<45,(.40+.60*y/45),np.where(y>214,1-.34*(y-214)/98,1))[...,None]                       # ceiling above the glass, the foot of the wall below it
    lamp=((y>49)&(y<57))[:, :];N=np.where((lamp&((x<38)|(x>203)))[...,None],N*.62,N)                       # the strip light ends where it ends in his picture
    sm=np.exp(-((x-117.5)/2.2)**2)*(y>88)*(y<312);N*=(1-.88*sm)[...,None];e2=(np.exp(-((x-122.5)/1.)**2)+np.exp(-((x-112.5)/1.)**2))*(y>88)*(y<312);N*=(1+.22*e2)[...,None]    # the doors across from these, where they meet
    fl=cp((y-312)/2,0,1);floor=np.array([46,58,66],np.float32)*(1.05-.35*(y-312)/35)[...,None]*(1+.18*np.exp(-((np.mod(x,11.)-5.5)/1.1)**2))[...,None];N=N*(1-fl[...,None])+floor*fl[...,None];N*=(1-.5*np.exp(-((y-312)/2.)**2))[...,None]
    for c in(13.,221.):                                                                                      # a grab pole at each side
        N=N*(1-(np.abs(x-c)<3.1)*(y<316)*1.)[...,None]+((np.array([150,190,214],np.float32)*(.45+.75*np.exp(-((x-c+.9)/1.1)**2))[...,None])*((np.abs(x-c)<3.1)*(y<316))[...,None])
    N*=(1+G(rng.normal(0,1,(h,w)),1.1)*.05)[...,None];N=np.dstack([cv2.GaussianBlur(N[...,c],(0,0),.7) for c in range(3)])
    m=cv2.erode((gl>.5).astype(np.uint8),np.ones((9,9),np.uint8)).astype(np.float32);k=(G(m,3.)*cp(gl,0,1))[...,None]
    e=np.minimum(x,w-1-x);sh=(1-.62*np.exp(-(e/9.)**2))*(1-.5*np.exp(-y/9.))*(1-.35*np.exp(-(h-1-y)/3.));N=N*sh[...,None]
    N=N*(1-k)+P*k;Q[Y0:Y1,a0:a1]=N                                                                          # through the glass: his picture itself
    al=255*(1-.90*gl)
    for q in(0,1):
        u0=int(round(q*w/2));L=P[:,u0:u0+int(np.ceil(w/2))].copy();A=al[:,u0:u0+L.shape[1]].copy();mm=gl[:,u0:u0+L.shape[1],None];L=L*(1-mm)+np.array([40,36,30],np.float32)*mm;lv.append(np.dstack([L,A]))
cv2.imwrite(out+'/metro-doors.webp',np.hstack(lv).clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,93]);cv2.imwrite(out+'/metro.webp',Q.clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,89])
# --- what takes paint
b,gg,r=[G(im[...,c],1.) for c in range(3)];cab=((r>70)&(r>b*2.1)&(xx>2669)&(yy>205)&(yy<617)).astype(np.uint8);cab=cv2.morphologyEx(cab,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8));k=cv2.connectedComponentsWithStats(cab,8);cab=(k[1]==1+np.argmax(k[2][1:,4])).astype(np.float32);cab=cp(G(cab,1.)*1.6-.5,0,1)
m=np.maximum(np.maximum(box(-9,210.5,2667,614,1.),cab),box(2636,214,2690,300,1.)*(yy>212+cp(xx-2650,0,60)*.12));m*=1-box(-9,205,18,616,1.)*0
m*=1-np.maximum(box(2434,223,2476,247,1.),box(2603,420,2621,481,1.,7))                     # the box with the sign, the pull of the cab door
for o in OFF:
    for bx in(399.5,430.5):m*=1-cp(.5-(np.hypot(xx-bx-o,yy-450)-8),0,1)                                 # the green buttons
# --- its light and its shape. Brushed steel: the broad sheen stays, very quietly, the scratches hardly
l=im.mean(2);cl=np.where(xx>2668,2,np.where(yy>602,3,np.where(yy<246,1,0)));oth=cp(np.maximum((glass+seal+pane)*4,gap*4),0,1);n=np.ones_like(z);K=np.ones((5,5),np.uint8);low=np.ones_like(z)
for c in range(4):
    q=((cl==c)&(oth<.05)&(m>.5)).astype(np.float32);v=np.where(q>0,l,0);loc=G(v,6)/np.maximum(G(q,6),1e-3);wide=G(v,60)/np.maximum(G(q,60),1e-3);e=cv2.erode(q,K)>0;n[e]=(l/np.maximum(loc,9))[e];md=np.median(wide[e]);low=np.where(cl==c,cp(wide/md,.5,1.6),low)
hp=cp(n,.5,1.55)-1;hp=hp-G(hp,3.4);hp*=np.where(cl==3,.5,np.where(cl==1,.55,.95))
light=1.0*(1+.42*(cp(low,.6,1.5)-1))*np.where(yy<246,np.interp(yy,[209,214,222,232,246],[1.10,1.18,1.0,.98,.88]),1).astype(np.float32)*(1-.18*cp((yy-560)/50,0,1))
light*=np.where(xx>2700,1-.50*cp((xx-2715)/66,0,1)**2,1)                                                  # the nose turns away
shade=light*cp(1+hp,.5,1.35)*(1-.30*cp(seal,0,1))*(1-.55*cp(gap,0,1))
D0=door>.5;d=cv2.distanceTransform(D0.astype(np.uint8),cv2.DIST_L2,5);shade*=1-.26*np.where(D0,np.exp(-d/3.4),0);shade*=1-.14*line(yy,247.5,1.8)
rib=(line(yy,493.5,1.5)+line(yy,540.5,1.5))*(1-cp(door*2+gap*2,0,1))*(xx<2150);shade*=1-.25*(line(yy,497,1.6)+line(yy,544,1.6))*(1-cp(door*2+gap*2,0,1))*(xx<2150)
hole=cp(-G(hp,.5)*2.4-.14,0,1);tip=cp(G(hp,.5)*2.2-.10,0,.5);reach=(1-hole*.8)*(1-.60*cp(gap,0,1))
seam=np.maximum(line(xx,2668,2.2)*(yy>236),line(xx,18.5,1.8)*(yy>214));shade*=1-.45*seam;reach*=1-.5*seam
high=.5-G(hole,.6)*.30+tip*.4-.18*G(gap,.7)-.06*G(door,.9)+.10*G(seal,.6)-.10*G(np.maximum(glass,pane),.9)+.30*G(rib,.6)+.12*G(line(yy,247.5,2.),.6)
z1=cp(G(cv2.dilate((m>.02).astype(np.float32),np.ones((7,7),np.uint8)),.9),0,1);shade=1+(shade-1)*z1;reach=1+(reach-1)*z1;high=.5+(high-.5)*z1
U=lambda a:np.clip(a*255+.5,0,255).astype(np.uint8);g3=lambda a:cv2.merge([U(a)]*3)
cv2.imwrite(out+'/metro-map.webp',np.vstack([g3(m),g3(cp(shade*.5,0,1)),g3(cp(reach,.05,1)),g3(cp(high,0,1))]),[cv2.IMWRITE_WEBP_QUALITY,86])
# --- the lamps inside, behind painted windows
lp=np.maximum(glass,pane)      # the door panes too: his photo showed them dead beside the big windows (774)
w2,h2=W//2,H//2;ins=np.dstack([G(np.where(lp>.5,im[...,c],0),14) for c in range(3)])/np.maximum(G(lp,14),.05)[...,None]*1.05;al=np.maximum(lp,.24*np.exp(-cv2.distanceTransform((lp<.5).astype(np.uint8),cv2.DIST_L2,5)/6)*(m>.5));ins*=cp(al*3,0,1)[...,None];rs=lambda a:cv2.resize(a.astype(np.float32),(w2,h2),interpolation=cv2.INTER_AREA)
cv2.imwrite(out+'/metro-glow.webp',np.vstack([rs(ins),g3(rs(al))]).clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,86])
lit=np.maximum(glass,pane);lit=np.maximum(G(lit,.7),G(lit,9)*.14)*.92;cv2.imwrite(out+'/night-metro.webp',np.dstack([z,z,U(lit)]).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,88])
t=cv2.imread(out+'/walls-24.webp');t.shape[1]==5040 and cv2.imwrite(out+'/walls-24.webp',np.hstack([t,cv2.resize(im[150:690,2040:2760],(240,180),interpolation=cv2.INTER_AREA)]),[cv2.IMWRITE_WEBP_QUALITY,88])
print('OFF',OFF,'leaf',lv[0].shape,'windows',WIN);cv2.imwrite('/tmp/tr/me.png',np.vstack([Q,cv2.merge([U(m)]*3).astype(np.float32)*.5+im*.5,g3(cp(shade*.5,0,1)),g3(high)]).clip(0,255))
cv2.imwrite('/tmp/tr/med.png',cv2.resize(np.hstack([Q[235:625,280:550],np.hstack(lv)[...,:3][:, :236] if 0 else im[235:625,280:550],Q[235:625,1600:1870]]),None,fx=2.2,fy=2.2))
