import sys,json,math,numpy as np,cv2
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
word,font,out=sys.argv[1:4]
f=TTFont(font);gs=f.getGlyphSet();cm=f.getBestCmap();U=f['head'].unitsPerEm
def glyph(ch):
    p=DecomposingRecordingPen(gs);gs[cm[ord(ch)]].draw(p);C=[];c=[]
    for op,a in p.value:
        if op=='moveTo': c=[a[0]]
        elif op=='lineTo': c.append(a[0])
        elif op=='qCurveTo':
            pts=list(a);cur=c[-1]
            for i in range(len(pts)-1):
                q=pts[i];e=pts[i+1] if i==len(pts)-2 else ((pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2)
                for t in np.linspace(0,1,9)[1:]: c.append(((1-t)**2*cur[0]+2*t*(1-t)*q[0]+t*t*e[0],(1-t)**2*cur[1]+2*t*(1-t)*q[1]+t*t*e[1]))
                cur=e
        elif op=='curveTo':
            cur=c[-1];q,r,e=a
            for t in np.linspace(0,1,13)[1:]: c.append(tuple((1-t)**3*np.array(cur)+3*t*(1-t)**2*np.array(q)+3*t*t*(1-t)*np.array(r)+t**3*np.array(e)))
        elif op in('closePath','endPath'): C.append(np.array(c,float)/U)
    return C
H,W=1000,2400
rot=[-7,5,-4,7,-6,6];dy=[10,-26,16,-18,12,-10];sc=[1.06,.98,1.04,.97,1.08,1]
def smooth(m,k): return (cv2.GaussianBlur(m,(0,0),k)>127).astype(np.uint8)*255
L=[];x=0;S=760
for i,ch in enumerate(word):
    C=glyph(ch);A=np.vstack(C);w=A[:,0].max()-A[:,0].min();x0=A[:,0].min();cy=(A[:,1].max()+A[:,1].min())/2
    a=math.radians(rot[i%6]);s=S*sc[i%6];m=np.zeros((H,W),np.uint8);P=[]
    for c in C:
        X=(c[:,0]-x0-w/2)*s;Y=-(c[:,1]-cy)*s*1.12;X=X+Y*-.10
        P.append(np.int32(np.stack([X*math.cos(a)-Y*math.sin(a)+x+w*s/2+200,X*math.sin(a)+Y*math.cos(a)+470+dy[i%6]],1)))
    cv2.fillPoly(m,P,255);m=smooth(cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(17,17))),9);L.append(m);x+=w*s*.90
# first letter on top
top=np.zeros((H,W),np.uint8);vis=[]
for m in L:
    v=cv2.bitwise_and(m,255-top);vis.append(v);top|=m
body=top.copy()
sh=np.zeros_like(top)
for k in range(0,54,3): sh|=np.roll(np.roll(top,k,0),-k,1)   # block shadow down and to the left
ys,xs=np.where(sh>0);X0,X1,Y0,Y1=xs.min(),xs.max(),ys.min(),ys.max();sw=X1-X0
def N(p): return [round((float(p[0])-X0)/sw,5),round((float(p[1])-Y0)/sw,5)]
def res(p,step):
    p=np.array(p,float);d=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];n=max(2,int(d[-1]/step));q=np.linspace(0,d[-1],n+1);return np.stack([np.interp(q,d,p[:,0]),np.interp(q,d,p[:,1])],1)
def fillruns(m,inset,gap):
    e=cv2.erode(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*inset+1,2*inset+1)));lab,n=[],0;rows=[]
    act=[];done=[]
    for r,y in enumerate(range(Y0,Y1,gap)):
        d=np.diff(np.r_[0,(e[y]>0).astype(int),0]);runs=list(zip(np.where(d==1)[0],np.where(d==-1)[0]-1));na=[]
        for a in act:
            ov=[u for u in runs if u[0]<=a[-1][2] and u[1]>=a[-1][1]]
            if len(ov)==1: u=ov[0];runs.remove(u);a.append((y,u[0],u[1]));na.append(a)
            else: done.append(a)
        for u in runs: na.append([(y,u[0],u[1])])
        act=na
    done+=act;o=[]
    for a in done:
        if len(a)==1 and a[0][2]-a[0][1]<10: continue
        p=[]
        for i,(y,l,r) in enumerate(a): p+= [(l,y),(r,y)] if i%2==0 else [(r,y),(l,y)]
        o.append(p)
    return o
def contours(m,sig,mn=60):
    m=(cv2.GaussianBlur(m,(0,0),sig)>127).astype(np.uint8);o=[]
    for c in cv2.findContours(m,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)[0]:
        if cv2.arcLength(c,True)<mn: continue
        c=c[:,0,:].astype(float);n=len(c);k=9;c=sum(np.roll(c,j,0) for j in range(-k,k+1))/(2*k+1);c=np.vstack([c,c[:14]]);o.append(c)
    return o
fill=[p for v in vis for p in fillruns(v,20,26)]
out_=[]
for i,v in enumerate(vis):
    hidden=np.zeros_like(top)
    for m in L[:i]: hidden|=m
    hd=cv2.dilate(hidden,np.ones((3,3)))
    for c in contours(L[i],3):                       # whole letter edge, cut where a letter in front covers it
        ok=[hd[int(np.clip(q[1],0,H-1)),int(np.clip(q[0],0,W-1))]==0 for q in c]
        if all(ok): out_.append(c);continue
        k=ok.index(False);c2=np.roll(c[:-14],-k,0);ok=[hd[int(q[1]),int(q[0])]==0 for q in c2];run=[]
        for q,g in list(zip(c2,ok))+[(None,False)]:
            if g: run.append(q)
            else:
                if len(run)>25: out_.append(np.array(run))
                run=[]
shadow=[p for p in fillruns(cv2.bitwise_and(sh,255-cv2.dilate(body,np.ones((5,5)))),7,13)]
key=contours(cv2.dilate(sh,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(41,41))),6,900);key=[max(key,key=len)]
hi=[]
for v in vis:                                       # shine: short arcs just inside the upper right of each letter
    e=cv2.erode(v,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(47,47)))
    cs=contours(e,3,80)
    if not cs: continue
    c=max(cs,key=len);yx=c[:,0]*.75-c[:,1];k=int(np.argmax(yx));n=len(c);r=int(min(75,n*.13));a=np.array([c[(k+j)%n] for j in range(-r,r)]);hi.append(a);b=c[(k+r+34)%n];hi.append(np.array([b,b+[2,2]]))
J={'ar':(Y1-Y0)/sw}
for n,v,st in(('fill',fill,14),('shadow',shadow,10),('outline',out_,9),('key',key,12),('hi',hi,8)): J[n]=[[N(q) for q in res(p,st)] for p in v]
# lower part of the letters, for a second colour
fade=[p for v in vis for p in fillruns(cv2.bitwise_and(v,np.where(np.arange(H)[:,None]>560,255,0).astype(np.uint8)*np.ones((1,W),np.uint8)),24,30)]
J['fade']=[[N(q) for q in res(p,14)] for p in fade]
json.dump(J,open(out,'w'));print({k:len(v) if isinstance(v,list) else v for k,v in J.items()})
pv=np.full((700,1300,3),(190,200,205),np.uint8)
def dr(v,c,t):
    for p in v: cv2.polylines(pv,[np.int32(np.array(p)*1160+[70,70])],False,c,t,cv2.LINE_AA)
dr(J['fill'],(150,90,240),26);dr(J['fade'],(60,150,250),24);dr(J['shadow'],(20,20,20),12);dr(J['outline'],(15,15,15),9);dr(J['key'],(250,250,250),7);dr(J['hi'],(255,255,255),7)
cv2.imwrite(out.replace('.json','.png'),pv)
