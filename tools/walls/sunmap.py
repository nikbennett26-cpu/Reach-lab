"""How a day photo looks when the sun goes in (7.99.916). Writes docs/pieces/sun-<id>.webp: for every spot and colour how much light is left, 128 meaning no change (so a spot in hard shadow can also get a little lighter).
usage: python3 tools/walls/sunmap.py [preview folder]
Each beam is measured against the same surface right beside it, along the way the sun comes down: that leaves stains, joints and grain where they are. Run again if under.webp or brick.webp changes."""
import sys,os,cv2,numpy as np
P=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../docs/pieces/');pv=sys.argv[1] if len(sys.argv)>1 else None;f4=np.float32
G=lambda a,s:cv2.GaussianBlur(a.astype(f4),(0,0),s);cp=np.clip;st=lambda v,a,b:(lambda t:t*t*(3-2*t))(cp((v-a)/(b-a),0,1))
def fill(q,m):
    """carry what lies round the marked spots into them, like a skin stretched over the hole (coarse to fine)"""
    k=(m<.02).astype(f4);lv=[(q,k)]
    while min(lv[-1][0].shape)>12:
        a,b=lv[-1];h,w=a.shape[0]//2,a.shape[1]//2;A=cv2.resize(a*b,(w,h),interpolation=cv2.INTER_AREA);B=cv2.resize(b,(w,h),interpolation=cv2.INTER_AREA);lv.append((A/np.maximum(B,1e-3),(B>.45).astype(f4)))
    a,b=lv[-1];o=np.where(b>0,a,(a*b).sum()/max(b.sum(),1));K=np.array([[0,1,0],[1,0,1],[0,1,0]],f4)/4
    for a,b in lv[::-1]:
        o=cv2.resize(o.astype(f4),a.shape[::-1],interpolation=cv2.INTER_LINEAR)
        for _ in range(160):o=np.where(b>0,a,cv2.filter2D(o,-1,K,borderType=cv2.BORDER_REPLICATE)).astype(f4)
    return o
def along(a,m,dx,dy,sg):
    """run together along one direction, only inside m"""
    n=int(sg*2.5)|1;K=np.zeros((2*n+1,2*n+1),f4)
    for t in np.linspace(-n,n,8*n+1):
        x,y=n+t*dx,n+t*dy;K[int(round(y)),int(round(x))]+=np.exp(-.5*(t/sg)**2)
    K/=K.sum();w=cv2.filter2D(m,-1,K,borderType=cv2.BORDER_CONSTANT);w=np.maximum(w,1e-3)
    return np.dstack([cv2.filter2D(a[...,c]*m,-1,K,borderType=cv2.BORDER_CONSTANT)/w for c in range(3)]) if a.ndim>2 else cv2.filter2D(a*m,-1,K)/w
def poly(p,w,h,k):q=np.zeros((h,w),np.uint8);cv2.fillPoly(q,[np.int32(np.array(p,f4)*k*16)],255,cv2.LINE_AA,4);return q.astype(f4)/255
def save(id,g,d,fx,col,hole):
    # colour: only part of it, or white paint under a cloud goes blue where the wall goes from warm to plain
    y=(g*np.array([.11,.59,.30],f4)).sum(2);g=(y[...,None]*(1-col)+g*col).astype(f4)
    cv2.imwrite(P+'sun-'+id+'.webp',cv2.resize(np.round(cp(g*127.5,0,255)).astype(np.uint8),None,fx=fx,fy=fx,interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,92])
    # the light that lies over the paint (<id>-glow.webp, green, as it was in git): the same beams with the same strength, so nothing stays behind on paint when they go
    import subprocess;o=cv2.imdecode(np.frombuffer(subprocess.check_output(['git','-C',P,'show',BEFORE+':docs/pieces/'+id+'-glow.webp']),np.uint8),cv2.IMREAD_COLOR);H=o.shape[0]//2;e=o[:H,:,1].astype(f4)/127.5;n=lambda a:cv2.resize(a.astype(f4),(o.shape[1],H),interpolation=cv2.INTER_AREA)
    q=n(hole);m=(cv2.dilate(q,np.ones((5,5)))>.02).astype(f4);b=fill(e,m);t=np.clip(G(q,1.5)*1.6,0,1);o[:H,:,1]=np.round(cp((e*(1-t)+b/np.maximum(n(y),.4)*t)*127.5,0,255)).astype(np.uint8);cv2.imwrite(P+id+'-glow.webp',o,[cv2.IMWRITE_WEBP_QUALITY,94])
    if pv:b=cv2.resize(cv2.imread(P+'sun-'+id+'.webp'),d.shape[1::-1]).astype(f4)/127.5;cv2.imwrite(pv+'/c-'+id+'.png',np.hstack([cp(d,0,255),cp(d*b,0,255)]).astype(np.uint8))
BEFORE='c990a03'
def photo(id,w):d=cv2.imread(P+id+'.webp');return cv2.resize(d,(w,round(w*d.shape[0]/d.shape[1])),interpolation=cv2.INTER_AREA).astype(f4)
def under():
    d=photo('under',1536);h,w=d.shape[:2];k=w/900;g=np.ones_like(d);hole=np.zeros((h,w),f4);L=np.log(G(np.maximum(d,2),.7)+2)
    # region (the one surface the beam lies on), the beam with a little room round it, the way it runs, how far to run together
    for R,B,(dx,dy),sg in((((385,142),(513,142),(513,444),(385,444)),((500,182),(445,190),(385,262),(385,350),(410,334),(498,212)),(-.60,.80),16),
        (((241,148),(382,148),(382,425),(241,425)),((350,338),(322,355),(262,425),(312,425),(350,388)),(-.60,.80),12),
        (((515,146),(660,146),(660,444),(515,444)),((624,358),(604,372),(548,444),(624,444)),(-.60,.80),10),
        (((665,138),(791,138),(791,444),(665,444)),((791,150),(770,160),(665,290),(665,430),(700,430),(791,330)),(-.64,.77),26),
        (((795,142),(900,142),(900,444),(795,444)),((900,142),(840,142),(795,200),(795,330),(900,205)),(-.64,.77),22),
        (((0,448),(545,448),(545,600),(0,600)),((318,448),(212,448),(95,520),(0,578),(0,600),(178,600),(250,518)),(-.84,.54),12)):
        m=poly(R,w,h,k);q=poly(B,w,h,k)*m;a=along(L,m,dx,dy,sg)
        for c in range(3):
            o=fill(a[...,c],np.maximum((m<.5).astype(f4),cv2.dilate(q,np.ones((5,5)))));x=(a[...,c]-o)*q;x=x*st(x,.02,.14);g[...,c]*=np.exp(-G(x,.8)*(m>.5))
        if R[0][1]<400:hole=np.maximum(hole,q)
    # the far right of the road and the heap lie in full sun: no shade of their own to compare with, so the road on the left stands in
    e=poly([(606,531),(900,531),(900,600),(698,600)],w,h,k);a=np.log(G(d,5)+2);r=np.exp(-(np.median(a[int(560*k):int(595*k),int(720*k):int(880*k)],(0,1))-np.median(a[int(560*k):int(595*k),int(300*k):int(520*k)],(0,1))))
    e=G(poly([(590,531),(900,531),(900,600),(648,600)],w,h,k),3);sh=np.median(d[int(560*k):int(595*k),int(480*k):int(600*k)],(0,1));g*=1+(cp(sh/np.maximum(np.dstack([G(d[...,c],2.5) for c in range(3)]),9),r,1)-1)*e[...,None]
    e=poly([(656,432),(668,426),(690,427),(706,444),(726,446),(742,439),(772,447),(786,432),(806,434),(826,447),(900,446),(900,532),(600,532),(560,505),(600,470)],w,h,k);b=st(G(d.mean(2),2.5),95,190);g*=1-(1-r**.62)*(G(e,1.5)*b)[...,None]
    e=poly([(534,446),(634,446),(618,464),(556,476)],w,h,k);b=st(G(d.mean(2),1.5),112,160);g*=1-.42*(G(e,1.5)*b)[...,None]
    e=np.maximum(poly([(352,128),(385,92),(400,118),(385,142)],w,h,k),poly([(742,122),(776,84),(790,100),(776,134)],w,h,k));b=st(G(d.mean(2),1.5),105,160);g*=1-.40*(G(e,1.5)*b)[...,None]
    save('under',g,d,.5,.7,hole)
def brick():
    d=photo('brick',1672);h,w=d.shape[:2];k=w/900;g=np.ones_like(d);Y=d.mean(2);S=np.dstack([G(d[...,c],2.2) for c in range(3)])
    wall=poly([(97,150),(545,146),(868,141),(868,388),(97,388)],w,h,k);ref=np.median(d[int(250*k):int(360*k),int(200*k):int(500*k)],(0,1));print('brick, no sun on it',ref)
    z=np.maximum(G(poly([(552,139),(868,139),(868,388),(790,388),(640,290),(545,190)],w,h,k),10),G(poly([(130,160),(215,160),(215,215),(150,205)],w,h,k),7))*G(wall,1)
    br=cv2.morphologyEx(S.mean(2),cv2.MORPH_CLOSE,np.ones((9,9)));ok=st(br,80,108)*st(-np.abs(S[...,2]-S[...,0]),-125,-95);t=np.exp(G(np.log(ref/np.maximum(S,20)),.1)) if False else ref*.985/np.maximum(np.dstack([G(d[...,c],1.5) for c in range(3)]),20)
    g*=1+(cp(t,.66,1.5)-1)*(z*ok)[...,None]
    for p_,ref2,lo in(([(55,0),(137,0),(137,150),(60,150)],(146,149,154),160),([(220,0),(350,0),(350,140),(220,140)],(146,149,154),160),([(137,90),(545,90),(545,150),(137,150)],(146,149,154),160),([(435,0),(545,0),(545,95),(435,95)],(146,149,154),160),([(0,30),(105,30),(105,205),(0,205)],(150,150,150),165),([(0,436),(250,436),(250,506),(0,506)],(112,117,122),138)):
        q=G(poly(p_,w,h,k),3);s_=np.dstack([cv2.GaussianBlur(d[...,c],(0,0),5,sigmaY=1.2) for c in range(3)]);x=st(s_[...,2],lo,lo+22)*q;g*=1+(cp(np.array(ref2,f4)*1.13/np.maximum(s_,40),.70,1)-1)*x[...,None]
    save('brick',g,d,1,.45,np.maximum(z>.05,0)*(wall>.5))
if __name__=='__main__':under();brick()
