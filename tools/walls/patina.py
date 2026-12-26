"""What years of weather, birds and fly posting leave on a wall (7.99.757): water stains under sills, dried pigeon streaks, old poster glue, rust trails. Painted into the wall's own picture as COLOUR only: its light map is not touched, so nothing of it is shape, thin coats let it through and a solid coat hides it, and it costs the page nothing.
   python3 tools/walls/patina.py [wall ...]   reads each picture as it was before (BEFORE, out of git) so it can be run again, and writes docs/pieces/<wall>.webp
   Only walls where nothing green grows (30c-wild.js has the others). Every mark has a cause above it: a sill, a bolt, a lamp's end, a perch. All of it made here; no photo, no lettering on the scraps of paper. Measures are dots of the picture, about 5 to a centimetre."""
import cv2, numpy as np, subprocess, sys, os
BEFORE='1e6c9be'; R=os.path.dirname(os.path.abspath(__file__))+'/../../'
def noise(h,w,s,r,o=4):
    n=np.zeros((h,w),np.float32); a=1.
    for k in range(o): c=max(2.,s/2**k); g=r.random((int(h/c)+4,int(w/c)+4)).astype(np.float32); n+=a*(cv2.resize(g,(int((g.shape[1])*c),int((g.shape[0])*c)),interpolation=cv2.INTER_CUBIC)[int(c):int(c)+h,int(c):int(c)+w]-.5); a*=.5
    return n/n.std()*.25+.5
def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
class Wall:
    def __init__(s,n):
        g=lambda f:cv2.imdecode(np.frombuffer(subprocess.check_output(['git','-C',R,'show',f'{BEFORE}:docs/pieces/{f}']),np.uint8),-1)
        s.n=n; s.i=g(n+'.webp').astype(np.float32)/255; s.h,s.w=s.i.shape[:2]; m=g(n+'-map.webp'); s.m=cv2.GaussianBlur((m[:s.h,:s.w,2]>110).astype(np.float32),(0,0),.8); s.r=np.random.default_rng(sum(map(ord,n))*7)
        L=s.i@np.array([.114,.587,.299],np.float32); s.L=cv2.GaussianBlur(L,(0,0),26); s.flow=cv2.GaussianBlur(noise(s.h,s.w,70,s.r,3)-.5,(0,0),3)*2.4; s.g=noise(s.h,s.w,9,s.r,3)
    # water finds the same way down again and again: drops that start along a ledge and follow each other
    def runs(s,x0,x1,y,far,n,wide=1.1,stop=None):
        r=s.r; f=np.zeros((s.h+2,s.w+4),np.float32); c=r.uniform(x0,x1,max(2,int((x1-x0)/26)+1)); x=c[r.integers(len(c),size=n)]+r.normal(size=n)*min(9,(x1-x0)*.16+.6); x=np.clip(x,x0,x1); L=far*r.random(n)**1.9+4; a=r.uniform(.3,1,n)*(.35+.65*L/far); w=r.uniform(.45,1,n)*wide; y1=int(min(s.h-1,y+far,stop or 1e9))
        for v in range(int(y),y1):
            d=(v-y)/L; k=d<1
            if not k.any(): break
            x=np.clip(x+s.flow[v,np.clip(x,0,s.w-1).astype(int)]*.09+r.normal(size=n)*.08,1,s.w-2); q=a*np.clip(1-d,0,1)**.55*(1+.9*np.exp(-((d-.94)/.045)**2))*k
            for o in(-2,-1,0,1,2): j=np.floor(x).astype(int)+o; z=(j-x)/w; np.add.at(f[v],np.clip(j,0,s.w-1),q*np.exp(-z*z))
        return cv2.GaussianBlur(1-np.exp(-f[:s.h,:s.w]*.55),(0,0),.7)
    # a damp patch that dried: pale inside, its dirt pushed out to a darker rim
    def damp(s,x0,x1,y,deep,rings=2):
        X=np.arange(s.w); Y=np.arange(s.h)[:,None]; o=np.zeros((s.h,s.w),np.float32)
        for k in range(rings):
            e=(1-.32*k); p=np.clip((X-x0)/(x1-x0),0,1); d=np.sin(np.pi*p)**.55*(X>x0)*(X<x1); n=noise(1,s.w,60,s.r,4)[0]; b=y+deep*e*d*(.35+1.1*n)+14*(s.flow+0); q=(b-Y)/max(8.,deep*.16)
            o+=((Y>=y)*(.34*sm(0,1.2,q)+.62*np.exp(-((q-.18)/.20)**2)*(q>-.6)))*np.minimum(1,d*2.2)/rings*1.35
        return cv2.GaussianBlur(o*(.55+.9*s.g),(0,0),1.)
    def dirt(s,f,k,tint=(.42,.47,.50)): s.i*=1-(np.clip(f,0,1)*k*s.m)[...,None]*(1-np.array(tint,np.float32))
    def lay(s,f,k,col,lit=1.): c=np.array(col,np.float32)*np.clip(.30+s.L*lit,.12,1.05)[...,None]; a=(np.clip(f,0,1)*k*s.m)[...,None]; s.i=s.i*(1-a)+c*a
    def water(s,x0,x1,y,far,n=60,k=.5): k*=1.4; s.dirt(s.damp(x0,x1,y,far*.55),k*.62); s.dirt(s.runs(x0,x1,y,far,n,1.7),k)
    # rust: a dark core close under the bolt, paler and wider further down
    def rust(s,x,y,far,k=.6,w=3.):
        k=min(.9,k*1.35); w*=1.2; a=s.runs(x-w*.35,x+w*.35,y,far,int(5+w*2),1.0); b=cv2.GaussianBlur(s.runs(x-w*.8,x+w*.8,y+2,far*.8,int(5+w*2),1.8),(0,0),1.8); s.dirt(b,k*.75,(.30,.55,.86)); s.dirt(a,k,(.18,.42,.74)); yy,xx=np.mgrid[0:s.h,0:s.w]; d=np.hypot((xx-x)*1.,(yy-y-1)*1.2); s.dirt(np.exp(-(d/(w*.9))**2)*(.6+.8*s.g),k,(.12,.26,.52))
    # a perch: chalky white with a darker middle, thrown on the wall and run down, old and half washed off
    def pigeon(s,x,y,far,k=.6,n=5):   # ragged splats that ran, no two alike and never a neat round dot
        r=s.r; k=min(.95,k*1.5); f=np.zeros((s.h,s.w),np.float32); core=f.copy(); y0,x0=max(0,int(y-30)),max(0,int(x-90)); H,W=min(s.h-y0,int(far*1.6+70)),min(s.w-x0,180); Y,X=np.mgrid[0:H,0:W].astype(np.float32); X+=x0; Y+=y0
        for q in range(n):
            px=x+r.normal()*17; py=y+abs(r.normal())*far*.16; a=noise(H,W,11,r,4)-.5; c=noise(H,W,5,r,3)-.5; z=r.uniform(2.4,5.2)*(1 if q%2 else .7); ty=np.where(Y>py,r.uniform(1.7,3.4),.8); d=np.hypot((X-px)*r.uniform(.8,1.25)+(Y-py)*r.uniform(-.25,.25),(Y-py)/ty)/z
            e=sm(1.12,.78,d+a*1.9+c*.7)*(.55+.9*np.clip(c+.5,0,1)); f[y0:y0+H,x0:x0+W]=np.maximum(f[y0:y0+H,x0:x0+W],e); ox,oy=r.normal()*z*.35,z*r.uniform(.2,1.1); core[y0:y0+H,x0:x0+W]=np.maximum(core[y0:y0+H,x0:x0+W],e*sm(.62,.1,np.hypot(X-px-ox,(Y-py-oy)/1.7)/z+a*1.6)*r.uniform(.15,.8))
            for t in range(int(r.integers(1,4))): o=px+r.normal()*z*.45; f=np.maximum(f,s.runs(o-.8,o+.8,py+z*.4,far*r.uniform(.15,1),int(r.integers(3,8)),r.uniform(.9,2.1))*r.uniform(.6,1))
            for t in range(int(r.integers(2,7))): g=r.uniform(.5,1.5); u,v=int(px+r.normal()*11),int(py+abs(r.normal())*far*.25); cv2.line(f,(u*8,v*8),(int((u+r.normal()*.7)*8),int((v+g*r.uniform(1,5))*8)),float(r.uniform(.3,.8)),1,cv2.LINE_AA,3)
        old=.45+.85*sm(.30,.66,s.g); f=np.clip(f,0,1)*old; halo=np.clip(cv2.GaussianBlur(f,(0,0),2.4)*1.4-f,0,1); s.dirt(halo,k*.34,(.52,.60,.60)); s.lay(f,k,(.86,.93,.93)); s.dirt(core*old,k*.55,(.36,.46,.47))
    # where a bill was pasted up and torn off: the brushed glue gone yellow and holding dust, its edge, and a few scraps of the paper
    def poster(s,x,y,w,h,k=.5,tilt=0.,scraps=.5,paper=(.76,.83,.85)):
        r=s.r; p=26; H,W=h+2*p,w+2*p; Y,X=np.mgrid[0:H,0:W].astype(np.float32); X-=p; Y-=p; n1=noise(H,W,34,r,5); n2=noise(H,W,7,r,3); nb=noise(H,W,90,r,3)
        ed=np.minimum(np.minimum(X,w-X),np.minimum(Y,h-Y)); area=sm(-.7,.9,ed+(n2-.5)*2.2)
        br=np.zeros((H,W),np.float32)   # the broom: arcs of fine hair marks, over the edge here and there
        for q in range(7):
            cx,cy=r.uniform(-.3,1.3)*w,r.uniform(.5,1.6)*h; rd=np.hypot(X-cx,(Y-cy)); an=np.arctan2(Y-cy,X-cx); R0=r.uniform(.5,1.1)*h; bw=r.uniform(24,44); a0=-np.pi/2+r.uniform(-.5,.5); hair=np.interp((rd/1.15)%997,np.arange(998),r.random(998)); m=sm(bw,bw*.7,np.abs(rd-R0))*sm(.55,.35,np.abs(an-a0)); br=np.maximum(br,m*(.35+.65*hair))
        glue=area*(.42+.55*br)*sm(.18,.50,nb+.18)+.42*br*(1-area)*sm(0,-16,ed-2)*sm(-24,-8,ed); rim=np.exp(-((ed-1.2)/1.7)**2)*sm(.38,.62,n1+.06)
        keep=sm(.0,.035,n1-(1.03-scraps*.55)+.24*np.exp(-np.maximum(ed,0)/13)+(n2-.5)*.10)*area; tear=np.clip(cv2.GaussianBlur(keep,(0,0),2.2)-keep,0,1)*area*2
        M=cv2.getRotationMatrix2D((W/2,H/2),tilt,1); M[:,2]+=(x-p,y-p); put=lambda f:cv2.warpAffine(f.astype(np.float32),M,(s.w,s.h),flags=cv2.INTER_LINEAR)
        s.lay(put(glue),k*.55,(.60,.74,.79)); s.dirt(put(glue*(.3+.9*n2)),k*.34,(.50,.66,.74)); s.dirt(put(rim),k*.62,(.40,.48,.52)); s.dirt(put(tear),k*.8,(.45,.5,.55)); fade=.90+.22*(n1-.5); s.lay(put(keep*(.80+.3*n2)),min(.86,k*1.35),paper); s.dirt(put(keep*np.clip(1.06-fade,0,1)*2),.7)
    def save(s):
        o=np.clip(s.i*255+.5,0,255).astype(np.uint8); cv2.imwrite(R+f'docs/pieces/{s.n}.webp',o,[cv2.IMWRITE_WEBP_QUALITY,88]); print(s.n,os.path.getsize(R+f'docs/pieces/{s.n}.webp')); return o
def shutter():
    w=Wall('shutter')
    for x,n,f in((198,40,130),(400,26,80),(603,50,140),(806,22,70),(1003,34,110),(1208,18,60)): w.water(x-26,x+26,212,f,n,.42)
    w.water(250,350,212,70,30,.26); w.rust(101,309,70,.55,2.2); w.rust(158,309,52,.45,2.); w.rust(1298,327,60,.5,2.2); w.pigeon(1150,304,60,.62,5); w.rust(1246,352,40,.4,1.6)
    for x,f in((151,190),(470,120),(742,240),(1010,150)): w.dirt(w.runs(x-16,x+16,362,f,30,1.6,800),.52)
    w.rust(608,362,110,.34,2.2); w.poster(838,520,176,238,.40,-1.6,.36); w.poster(1196,508,104,150,.46,1.2,.44); w.pigeon(1050,366,170,.50,5)
    return w.save()
def warehouse():
    w=Wall('warehouse'); w.water(292,430,240,230,110,.50); w.water(860,1010,240,290,130,.52); w.water(1190,1270,240,150,50,.40)
    w.pigeon(604,250,190,.62,7); w.pigeon(1106,250,130,.52,4); w.rust(772,318,120,.5,2.6); w.rust(452,434,90,.45,2.2); w.rust(1068,415,110,.45,2.4); w.rust(200,430,80,.4,2.2)
    w.poster(1010,520,186,250,.46,-1.3,.46); w.poster(1118,560,150,205,.40,2.2,.30); w.poster(176,540,140,196,.36,1.0,.28)
    return w.save()
def carpark():
    w=Wall('carpark'); w.water(380,470,316,190,70,.46); w.water(890,960,316,240,70,.46); w.water(60,110,316,150,34,.36)
    f=w.runs(560,600,316,230,40,1.7); w.lay(f,.34,(.82,.86,.86)); f=w.runs(1118,1150,316,170,30,1.7); w.lay(f,.30,(.82,.86,.86))   # lime washed out of the concrete
    for x,f in((299,130),(629,84),(827,150),(1196,100)): w.rust(x,314,f,.55,2.6)
    w.pigeon(720,322,0+150,.36,3); w.poster(1010,432,170,226,.44,1.5,.42); w.poster(196,470,132,178,.36,-1.8,.30)
    return w.save()
def tunnel():   # the strip round the second light has a second picture (light off): nothing there
    w=Wall('tunnel'); w.rust(80,238,120,.42,2.2); w.rust(1012,238,170,.46,2.4); w.rust(1377,238,100,.42,2.2);
    w.water(1070,1130,242,260,70,.36); f=w.runs(18,46,242,300,40,1.6); w.lay(f,.30,(.84,.88,.86)); w.poster(820,470,178,240,.44,-1.2,.44); w.poster(1186,500,136,190,.40,1.6,.32); w.poster(96,520,140,196,.34,.8,.26)
    return w.save()
def culvert():
    w=Wall('culvert'); w.water(560,700,212,230,90,.40); w.water(1180,1290,212,260,80,.44)
    for x,y,f in((408,430,250),(1093,360,320),(588,588,120),(1326,398,150),(940,372,130)): w.rust(x+3,y,f,.52,3.)
    for x0,x1,f in((404,424,330),(1088,1110,260),(840,876,200)): w.lay(w.runs(x0,x1,214,f,44,1.8),.34,(.80,.86,.86))
    return w.save()
def hopper():
    w=Wall('hopper')
    for x,f in((386,150),(638,110),(870,160),(1142,120)): w.rust(x,540,f,.46,2.6)
    for x,f in((250,120),(505,150),(760,130),(1010,160),(1250,110)): w.dirt(w.runs(x-30,x+30,536,f,44,1.7,712),.50)
    w.rust(560,474,56,.4,2.); w.rust(1080,474,50,.4,2.); w.pigeon(930,476,120,.50,4)
    return w.save()
if __name__=='__main__':
    for n in sys.argv[1:] or ['shutter','warehouse','carpark','tunnel','culvert','hopper']: globals()[n]()
