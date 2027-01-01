"""Where a train is bare metal and not painted steel (7.99.910): the aluminium rims and bars of the Cake Tin's windows (longsprinter), the thin rims on Tunnelbana
(longtrain), and the whole brushed side of the Brussels metro. Written into the lower half of <id>-glow.webp as a middle grey (.45): white there is glass, black is
painted steel (`bare` in the layer shader of docs/pieces/index.html). Run it LAST for these walls, after wholecar.py, metro.py and sprinter_glass.py. It reads the
glow pictures as they were in git at BEFORE, so it can be run again.
usage: python3 tools/walls/bare_metal.py [look.png]"""
import cv2,numpy as np,os,subprocess,sys
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../');P=R+'docs/pieces/';BIG=[(566,671),(699,805),(832,930),(957,1059),(1087,1184),(1212,1307),(1334,1430),(1453,1544),(1570,1660),(1687,1779),(1804,1890)];BEFORE='36a494d';LV=.45;out=[]
old=lambda n:cv2.imdecode(np.frombuffer(subprocess.run(['git','-C',R,'show',f'{BEFORE}:docs/pieces/{n}'],capture_output=True,check=True).stdout,np.uint8),-1)
el=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1));B=lambda a,s:cv2.GaussianBlur(a.astype(np.float32),(0,0),s)
for n in('longsprinter','longtrain','metro'):
    g=old(n+'-glow.webp')[:,:,:3];h=g.shape[0]//2;w=g.shape[1];rgb,a=g[:h],g[h:,:,1]/255.
    # the bar across a window, measured in the photo. On the Cake Tin it lay 4 dots too low in sprinter_glass.py: glass goes back in there first
    bar=np.zeros_like(a);f=h/(517. if n=='longsprinter' else 768.)
    if n=='longsprinter':
        for x0,x1 in BIG:a[172:183,x0+1:x1-1]=1;bar[170:176,x0:x1]=[[.35],[1],[1],[1],[1],[.45]]
    if n=='metro':
        q=(a>.5).astype(np.uint8);y0,y1=int(round(336.5*f)),int(round(344*f));bar[y0:y1]=q[y0:y1]&q[y0-6:y1-6]&q[y0+6:y1+6];bar=cv2.morphologyEx(bar.astype(np.float32),cv2.MORPH_OPEN,np.ones((1,25)))
    a=a*(1-bar)
    m=cv2.imread(P+n+'-map.webp',-1);H,W=m.shape[0]//4 if n!='longsprinter' else m.shape[0]//4,m.shape[1]
    Z=2;ph=cv2.resize(cv2.imread(P+n+'.webp')[:,:,:3],(w*Z,h*Z),interpolation=cv2.INTER_AREA).astype(np.float32);A=cv2.resize(a.astype(np.float32),(w*Z,h*Z),interpolation=cv2.INTER_LINEAR)
    hi,lo=ph.max(2),ph.min(2);grey=(hi-lo)<(26 if n!='metro' else 46);glass=(A>.5).astype(np.uint8)
    k=w*Z/2172.
    if n=='metro':# the whole side: brushed steel, a little blue. Yellow and brown doors, rubber and lettering are not
        z=grey&(hi>62)&(A<.3)&(ph[:,:,2]<=ph[:,:,0]+10);z=cv2.morphologyEx(z.astype(np.uint8),cv2.MORPH_OPEN,el(1));z=cv2.morphologyEx(z,cv2.MORPH_CLOSE,el(2))
    else:
        near=cv2.dilate(glass,el(int(round((8 if n=='longsprinter' else 7)*k))));
        z=near&(A<.5)&grey&(hi>(92 if n=='longsprinter' else 120))&(hi<(188 if n=='longsprinter' else 999))
        z=z.astype(np.uint8)
    z=cv2.resize(B(z,.7*Z/2),(w,h),interpolation=cv2.INTER_AREA);z=np.clip(z*1.25,0,1)*(1-np.clip(a*2,0,1))*(1-bar)+bar
    v=np.maximum(a,LV*z);print(n,'bare %.1f%%'%(100*(z>.5).mean()),'glass %.1f%%'%(100*(a>.5).mean()))
    cv2.imwrite(P+n+'-glow.webp',np.vstack([rgb,np.dstack([v*255]*3)]).clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,90])
    o=cv2.resize(ph,(w,h),interpolation=cv2.INTER_AREA);o[...,1]=o[...,1]*(1-z)+255*z;o[...,2]*=1-z;o[...,0]*=1-z
    x0,x1={'longsprinter':(.24,.56),'longtrain':(.08,.40),'metro':(0,.5)}[n];c=np.hstack([cv2.resize(ph,(w,h),interpolation=cv2.INTER_AREA),o])
    q=[i[int(h*.12):int(h*.85),int(x0*w):int(x1*w)] for i in(c[:,:w],c[:,w:])];out+=[cv2.resize(i,(1500,int(1500*i.shape[0]/i.shape[1]))) for i in q]
if sys.argv[1:]:cv2.imwrite(sys.argv[1],np.vstack(out).clip(0,255).astype(np.uint8))
