"""The curly and scribbled marks an AI picture has in grass, hedges, concrete, water and paving, taken out of the walls that still had them (7.99.850). The owner: "go through all the wall photos and clean them up": yes.
usage: python3 tools/walls/scribbles.py [preview folder] [wall ...]     reads the pictures as they were in git (BEFORE), so it can be run again. Run it last, after ground_clean.py.
Colour, light, stains, joints and holes stay the photo's. What a short bent line was is laid again as the thing it should have been: blades of grass, twigs, grit, domes of the yellow strip, ripples. Nothing moves and no map changes, so paint lands as before."""
import os,sys,subprocess,cv2,numpy as np
H0=os.path.dirname(os.path.abspath(__file__));P=os.path.join(H0,'../../docs/pieces/');BEFORE='4a56b7d';f4=np.float32
pv=sys.argv[1] if len(sys.argv)>1 and sys.argv[1]!='-' else None;only=sys.argv[2:]
rng=np.random.default_rng(850);G=lambda a,s,t=None:cv2.GaussianBlur(np.asarray(a,f4),(0,0),s,sigmaY=t or s)
def old(f,fl=cv2.IMREAD_COLOR):return cv2.imdecode(np.frombuffer(subprocess.run(['git','show',f'{BEFORE}:docs/pieces/{f}'],cwd=H0,capture_output=True,check=True).stdout,np.uint8),fl)
def noise(h,w,s=0,t=None):
    n=rng.standard_normal((h,w)).astype(f4);n=G(n,s,t) if s else n;return n/n.std()
def mix(a,b,m):m=np.asarray(m,f4);m=m[...,None] if m.ndim==2 else m;return a*(1-m)+b*m
def poly(h,w,p,s=2.5):
    m=np.zeros((h,w),np.uint8);cv2.fillPoly(m,[np.int32(q) for q in p],255);return G(m,s)/255
def long_lines(d,n=121,lim=16):
    o=np.zeros_like(d);q=np.clip(d,-lim,lim);q=q-G(q,5);c=n//2
    for a in np.arange(0,180,1.5):
        k=np.zeros((n,n),np.uint8);x,y=np.cos(np.radians(a))*(c-1)*16,np.sin(np.radians(a))*(c-1)*16;cv2.line(k,(int(c*16-x),int(c*16-y)),(int(c*16+x),int(c*16+y)),255,1,cv2.LINE_AA,4);k=k.astype(f4);o=np.maximum(o,abs(cv2.filter2D(q,-1,k/k.sum())))
    return o
def smooth(A,q=21,L=4.,t=9,holes=True,grain=1.,st=None):
    """bent marks out; long joints, round holes and everything big stay"""
    u=np.clip(A,0,255).astype(np.uint8);med=cv2.medianBlur(cv2.medianBlur(u,q),q);b=G(med,1.6);g=A.mean(2);d=g-b.mean(2)
    keep=(long_lines(G(d,.6))>L).astype(f4)
    if holes:
        e=((G(d,.8)<-t)).astype(np.uint8);n,lab,S,_=cv2.connectedComponentsWithStats(e);w_,h_,a_=S[:,2],S[:,3],S[:,4];ok=(a_>14)&(a_<900)&(np.maximum(w_,h_)<2.1*np.minimum(w_,h_))&(a_>.56*w_*h_);ok[0]=False;keep=np.maximum(keep,cv2.dilate(ok[lab].astype(np.uint8),np.ones((3,3))).astype(f4))
    keep=np.clip(G(cv2.dilate(keep,np.ones((3,3))),1.)*1.2,0,1);s=np.minimum(np.sqrt(G(np.clip(d,-18,18)**2,30)),7) if st is None else st
    z=(.62*noise(*g.shape,.7)+.5*noise(*g.shape,1.6)+.42*noise(*g.shape,4.5)+.4*noise(*g.shape,14))*s*.5*grain
    return mix(b+z[...,None],A,keep)
def strokes(out,ref,pts,ln,wd,lean,bend,up,var,tone,seed):
    """thin tapering strokes, each its own shade of what lies there; out is changed. pts from the back to the front"""
    r=np.random.default_rng(seed);h,w=out.shape[:2];SH=4
    for x,y in pts:
        X,Y=int(np.clip(x,0,w-1)),int(np.clip(y,0,h-1));c=ref[Y,X]*(tone+r.normal(0,var))+r.normal(0,3,3);L=ln*r.lognormal(0,.32);a=up+r.normal(0,lean);k=r.normal(0,bend);w0=wd*r.uniform(.7,1.3)
        t=np.linspace(0,1,7);an=a+k*t;px=x+np.cumsum(np.r_[0,np.cos(an[1:])])*L/6;py=y+np.cumsum(np.r_[0,np.sin(an[1:])])*L/6;nx,ny=-np.sin(an),np.cos(an);hw=w0/2*(1-t**1.6)+.12
        q=np.r_[np.stack([px+nx*hw,py+ny*hw],1),np.stack([px-nx*hw,py-ny*hw],1)[::-1]];cv2.fillPoly(out,[np.int32(q*16)],np.clip(c,0,255).tolist(),cv2.LINE_AA,SH)
    return out
def grass(A,ln,wd,den,seed,var=.24,lean=.34,bend=.42,q=31):
    """A patch of grass laid again blade by blade over its own soft colours"""
    h,w=A.shape[:2];ref=G(cv2.medianBlur(np.clip(A,0,255).astype(np.uint8),q),5);out=np.ascontiguousarray((ref*.62).astype(f4));r=np.random.default_rng(seed);n=int(h*w*den);y=np.sort(r.uniform(0,h+ln*.8,n));tuft=r.integers(0,max(2,w//26),n);x=np.where(r.random(n)<.6,(tuft+.5)*26+r.normal(0,9,n),r.uniform(-10,w+10,n))
    strokes(out,np.clip(ref*1.0,0,255),zip(x,y),ln,wd,lean,bend,-np.pi/2,var,1.05,seed+1);return G(out,.6)+1.6*noise(h,w)[...,None]
def dark(k,R,B,a,o):
    """the night picture says how much of the day's light is left at each spot, so it goes soft in step with the day (B), and calm where the day was laid again (R)"""
    f=P+f'dark-{k}.webp'
    if not os.path.exists(f):return
    d=old(f'dark-{k}.webp').astype(f4);h,w=d.shape[:2];sm=lambda q:cv2.resize(q.astype(f4),(w,h),interpolation=cv2.INTER_AREA);a1,o1=sm(a)+2,sm(o)+2;B=sm(B);out=d.copy()
    if B.max()>0:
        s=.9;w1=(sm(B)>.97).astype(f4)[...,None];n=G(d*a1*w1,s)/np.maximum(G(a1*w1,s),1e-2)*1.;ok=(w1>0);out=np.where(ok,np.clip(n*np.clip(G(a1*w1,s)/np.maximum(o1*np.maximum(G(np.repeat(w1,3,2),s),1e-3),1),.7,1.4),0,255),out)
    r=sm(R)[...,None];lum=G(a1,2.5);b=G(d*a1,2.5)/lum;out=out*(1-r)+b*r;cv2.imwrite(f,np.clip(out+.5,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,90])
def hopper(a):
    h,w=a.shape[:2];A=a.astype(f4);O=A.copy();body=poly(h,w,[[[258,934],[2640,934],[2700,985],[2738,1070],[2862,1440],[2896,1440],[2896,2172],[0,2172],[0,1440],[34,1440],[172,1070],[205,985]]],1.4);bg=1-body
    g=A.mean(2);near=np.clip((np.arange(h)-770)/90,0,1)[:,None]*np.ones((1,w),f4)
    # far off: a touch out of focus, as behind anything a lens is set on
    far=G(A,1.35)+1.3*noise(h,w,.6)[...,None]
    # the hedge stands well behind the wagon: out of focus, with the wagon's own colours kept out of it
    w1=(bg>.98).astype(f4);hd=G(A*w1[...,None],2.4)/np.maximum(G(w1,2.4),1e-3)[...,None];hd=np.where((G(w1,2.4)>.03)[...,None],hd,A);O=mix(O,mix(far,hd*.97+1.7*noise(h,w,.6)[...,None],near),bg)
    # the grass this side of the track, and the strip behind the rail
    y=1960;S=A[y:];hh=h-y;gr=grass(S,40,1.9,.050,7,var=.15,lean=.46,bend=.5,q=15);gr=G(gr,.55)*.62+G(S,2.0)*.38+1.4*noise(hh,w)[...,None];sm=G(cv2.medianBlur(a[y:],15),6);straw=np.clip((np.maximum(sm[...,1]-sm[...,0]-13,sm[...,2]-sm[...,0]-19))/9,0,1);yy=np.arange(hh)[:,None]
    top=np.clip(G((straw>.4).astype(f4),7,9)*1.5-.2,0,1);top=np.maximum(top,np.clip((yy-105)/30,0,1));blades=np.random.default_rng(8).random((hh,w)).astype(f4);edge=np.clip(top+(G(blades,1.2,11)-.5)*3.2*(top>.03)*(top<.97),0,1);O[y:]=mix(O[y:],gr,G(edge,.8))
    y0,y1=1716,1774;s=A[y0:y1];sm=G(cv2.medianBlur(a[y0:y1],11),4);green=np.clip((sm[...,1]-sm[...,0]-14)/8,0,1)*np.clip((sm.mean(2)-52)/18,0,1)*np.clip((60-(sm[...,2]-sm[...,0]))/15,0,1);O[y0:y1]=mix(O[y0:y1],G(s,1.5)*.5+.5*grass(s,24,1.7,.05,9,var=.14,q=15),G(green,1.6))
    R=np.zeros((h,w),f4);R[1960:]=edge;return O,R,bg*(np.arange(h)<1700)[:,None]
def panel(a):
    h,w=a.shape[:2];A=a.astype(f4);O=A.copy();yy=np.arange(h)[:,None]*np.ones((1,w),f4)
    top=np.clip((434-yy)/3,0,1);post=poly(h,w,[[[708,415],[746,415],[746,440],[708,440]],[[1432,415],[1472,415],[1472,440],[1432,440]],[[2160,415],[2196,415],[2196,440],[2160,440]]],1);O=mix(O,G(A,1.1)+1.5*noise(h,w,.6)[...,None],top*(1-post))
    v=cv2.sepFilter2D(cv2.medianBlur(a,3).astype(f4),-1,cv2.getGaussianKernel(7,.9),cv2.getGaussianKernel(61,9.));R=np.clip((yy-760)/260,0,1)*np.clip((1503-yy)/6,0,1);O=mix(O,v+1.2*noise(h,w,.6)[...,None],R*.9)
    # tufts on the verge
    y0,y1=1640,1826;s=A[y0:y1];sm=G(cv2.medianBlur(a[y0:y1],9),4);green=np.clip((sm[...,1]-sm[...,2]-12)/16,0,1)*np.clip((yy[y0:y1]-1652)/5,0,1)*np.clip((1816-yy[y0:y1])/8,0,1);O[y0:y1]=mix(O[y0:y1],grass(s,40,2.8,.040,11,var=.30,lean=.42,q=15),np.clip(G(green,2.)*1.15,0,1));return O,np.zeros((h,w),f4),top*(1-post)
def beck(a):
    h,w=a.shape[:2];A=a.astype(f4);O=A.copy();yy=np.arange(h)[:,None]*np.ones((1,w),f4);top=np.clip((536-yy)/3,0,1);O=mix(O,G(A,1.05)+1.4*noise(h,w,.6)[...,None],top)
    y0,y1=528,590;s=a[y0:y1];b=G(cv2.medianBlur(s,17),5,3);hh=y1-y0;n=(.55*noise(hh,w,1.)+.75*noise(hh,w,2.4,2.)+.6*noise(hh,w,6,4))*15;pale=(noise(hh,w,3.4,2.6)>1.35).astype(f4);z=b+n[...,None]+G(pale,.9)[...,None]*np.array([20,30,34],f4)
    m=np.clip((yy[y0:y1]-537)/3,0,1)*np.clip((583-yy[y0:y1])/3,0,1);O[y0:y1]=mix(O[y0:y1],z,m*.92);R=np.zeros((h,w),f4);R[y0:y1]=m;return O,R,top
def carpark(a):
    h,w=a.shape[:2];A=a.astype(f4);O=A.copy();T=600;s=smooth(A[:T],q=17,L=3.6,t=99,holes=False,grain=1.1);lum=G(A[:T].mean(2),3);red=G(((A[:T,:,2]-A[:T,:,1])>26).astype(f4),4);m=np.clip((170-lum)/40,0,1)*np.clip(1-red*4,0,1)
    fit=cv2.dilate((cv2.morphologyEx(np.clip(A[:T].mean(2),0,255).astype(np.uint8),cv2.MORPH_GRADIENT,np.ones((5,5)))>70).astype(np.uint8),np.ones((25,25)));m*=1-G(fit,5);O[:T]=mix(A[:T],s,m);R=np.zeros((h,w),f4);R[:T]=m;return O,R,R*0
def culvert(a):
    h,w=a.shape[:2];A=a.astype(f4);O=A.copy();y0,y1=386,1642;s=smooth(A[y0:y1],q=19,L=3.5,t=8,grain=1.25);yy=np.arange(h)[:,None]*np.ones((1,w),f4);m=np.clip((yy-398)/4,0,1)*np.clip((1632-yy)/4,0,1)
    O[y0:y1]=mix(A[y0:y1],s,m[y0:y1])
    k=np.zeros((h,w),np.uint8)                                        # the bolt holes and the two loose stones stay as they are: the map has their shape
    for x,y_,r in((1175,1165,26),(1241,1522,20),(1677,1079,30),(1878,730,26),(2659,783,26),(2883,1051,22),(1407,814,20),(836,1803,26),(1022,1862,34)):cv2.circle(k,(x,y_),r,1,-1)
    k=G(k.astype(f4),4)
    # the floor: grit and small stones, wet where the photo shines
    y=1650;F=a[y:];hh=h-y;b=G(cv2.medianBlur(F,9),.9);d=F.astype(f4).mean(2)-b.mean(2);st=np.clip(np.sqrt(G(np.clip(d,-60,60)**2,14)),1.2,11)
    z=.7*noise(hh,w,.9,.7)+.6*noise(hh,w,2,1.1);fl=b+(z*st*.6)[...,None]*np.array([.94,.98,1.],f4);shine=np.clip((G(F.astype(f4).mean(2),7)-88)/50,0,1);fl+=(shine*np.clip(noise(hh,w,1.3,.8)-1.1,0,1.6)*80)[...,None]
    t=np.clip((yy[y:]-1660)/8,0,1);O[y:]=mix(O[y:],fl,t);O=mix(O,A,k);R=m.copy();R[y:]=t;return O,R,R*0
def water(a):
    h,w=a.shape[:2];A=a.astype(f4);O=A.copy();yy,xx=np.mgrid[0:h,0:w].astype(f4);iv=np.clip((175-xx)/25,0,1)
    s=smooth(A[:260],q=17,L=3.2,t=99,holes=False,grain=1.5);m=np.clip((232-yy[:260])/4,0,1)*(1-iv[:260]);dk=G((A[:260].mean(2)<42).astype(f4),5);m*=np.clip(1-dk*3,0,1);O[:260]=mix(A[:260],s,m*.95)
    # the rubber seals and the thorns along them
    for x0 in(1372,2670):
        X0,X1=x0-120,x0+120;y0,y1=230,1282;p=O[y0:y1,X0:X1];lum=G(p.mean(2),1.2,9);c=np.array([np.average(np.arange(240),weights=np.clip(60-r,0,60)**2+1e-6) for r in lum]);c=G(c[:,None],1,40)[:,0];u=np.arange(240)[None]-c[:,None];v=cv2.sepFilter2D(p.astype(f4),-1,np.ones((1,1),np.float64),cv2.getGaussianKernel(121,24.));core=np.clip((13.5-abs(u))/2,0,1);side=np.clip((34-abs(u))/7,0,1)*(1-core)
        PL,PR=O[y0:y1,X0-62:X1-62],O[y0:y1,X0+62:X1+62];sd=np.where((u<0)[...,None],PL,PR);sd=sd*(1-.20*np.exp(-np.clip(abs(u)-13,0,99)/5))[...,None];f=np.clip((yy[y0:y1,X0:X1]-y0)/14,0,1)*np.clip((y1-yy[y0:y1,X0:X1])/8,0,1);q=mix(mix(p,sd,side*f),v+1.4*noise(y1-y0,240,.7)[...,None],core*f);O[y0:y1,X0:X1]=q
    # water: ripples lie level and are longer than high
    y=1392;hh=h-y;wa=G(cv2.medianBlur(a[y:],5),5.,.9);wa=wa+(wa-G(wa,14,4))*.55;wa=wa*(1+.07*noise(hh,w,11,1.4))[...,None]+1.6*noise(hh,w,.7)[...,None];t=np.clip((yy[y:]-1412)/16,0,1);O[y:]=mix(O[y:],wa,t*.93)
    O=mix(O,G(A,1.15),iv*(yy<1400));return O,np.zeros((h,w),f4),np.zeros((h,w),f4)
def subway(a):
    """the yellow strip along the edge: ten rows of low round domes, drawn in the perspective of the platform's own joints"""
    h,w=a.shape[:2];A=a.astype(f4);O=A.copy();vx,vy=1477.,1175.;y0,y1=1738,1826;ya,yb=1743.,1815.;K=4;hh=y1-y0;yy,xx=np.mgrid[0:hh*K,0:w*K].astype(f4);yy=yy/K+y0;xx=xx/K
    Z=1/(yy-vy);za,zb=1/(ya-vy),1/(yb-vy);v=(Z-zb)/(za-zb)*10;u=((xx-vx)/(yy-vy)*642/24.-8.43)/1.0256;U=u-np.floor(u)-.5;V=v-np.floor(v)-.5;r2=(U/.30)**2+(V/.30)**2;dome=np.clip(1.25-r2,0,1);dome=np.minimum(dome*2.2,1);top=np.exp(-((U+.05)/.20)**2-((V-.10)/.18)**2);shade=np.exp(-((U-.07)/.34)**2-((V+.36)/.20)**2)
    f=1+.26*top*dome-.40*shade*(1-dome*.6)-.05*(1-dome);tile=np.exp(-((u/10-np.round(u/10))*10/.10)**2);f*=1-.45*tile;f=cv2.resize(f,(w,hh),interpolation=cv2.INTER_AREA)
    lo=G(cv2.medianBlur(a[y0:y1],31),24,4);dirt=1-.05*np.clip(noise(hh,w,26,5),0,2)-.05*noise(hh,w,1.2);n=lo*1.06*(f*dirt)[...,None]+1.5*noise(hh,w,.7)[...,None];sm=G(A[y0:y1],2.5);yel=np.clip((sm[...,2]-sm[...,0]-38)/22,0,1);yn=np.arange(hh)[:,None]+y0;m=np.clip((yn-ya)/2,0,1)*np.clip((yb-yn)/2,0,1)*np.maximum(yel,(np.abs(np.arange(w)[None]-w/2)<w/2-190)*1.)
    O[y0:y1]=mix(O[y0:y1],n,G(m,.6));return O,np.zeros((h,w),f4),np.zeros((h,w),f4)
Q=dict(hopper=86,panel=88,beck=88,carpark=88,culvert=88,water=88,subway=88)
if __name__=='__main__':
    for k in Q:
        if only and k not in only:continue
        a=old(k+'.webp');rng=np.random.default_rng(850);o,R,B=globals()[k](a);o=np.clip(o+.5,0,255).astype(np.uint8);cv2.imwrite(P+k+'.webp',o,[cv2.IMWRITE_WEBP_QUALITY,Q[k]]);dark(k,R,B,a,o);print(k,round(float((abs(o.astype(f4)-a).mean(2)>4).mean()*100),1),'% changed',flush=True)
        if k=='subway':                                              # the same strip with the left light off lies 80 dots in: its new domes, its own light
            f=old('subway-off.webp').astype(f4);w=f.shape[1];y0,y1=1730,1835;q=lambda z:z[y0:y1,80:80+w].astype(f4);F=f[y0:y1];rt=np.clip(G(F,14,3)/np.maximum(G(q(a),14,3),4),0,1.3);m=G((abs(q(o)-q(a)).max(2)>3).astype(f4),1.6);m=np.clip(m*1.6,0,1);f[y0:y1]=mix(F,q(o)*rt,m);cv2.imwrite(P+'subway-off.webp',np.clip(f+.5,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,88])
        if pv:cv2.imwrite(f'{pv}/new-{k}.png',o);cv2.imwrite(f'{pv}/old-{k}.png',a)
