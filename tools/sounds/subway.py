"""The sounds of the Subway (7.99.836). Of 835, all made from numbers, the owner said the train did not sound real, and sent two real recordings (Pixabay licence: free, also in a paid app, no credit needed, not to be passed on by themselves, so they are NOT in git):
  "subway passing": a train through a station, 12 s of it, with its coming and its echo down the tunnel
  "subway station chime": two notes, "A random subway sound play now and then"
  "subway amb 09": "Some ambience for subway too": a quiet platform where a train on another line comes in, stands and leaves
  "metro": a steady roar close by. "This sound might better for subway whizzing passed"
usage: python3 tools/sounds/subway.py <subway passing.mp3> <metro.mp3> <subway station chime.mp3> <subway amb 09.mp3> [folder for .wav copies]   writes docs/pieces/snd-subway.mp3 (the station by itself: the pitch of a quiet stretch of the first one, exactly 16 s, then it starts again without a seam), snd-subway-train.mp3 (a train from left to right: it is in view from 4.0 s to 5.9 s, the lead in HEAR in the page) and snd-subway-amb.mp3 (his ambience: exactly 72 s round, its quiet parts lifted) and snd-subway-bits.mp3 (six small things made here, one every 3 s: two drips, a far clank, a creak, two ticks of a tube; and from 18 s his chime, out of the loudspeakers down the platform)."""
import os,sys,subprocess,numpy as np
from scipy.signal import fftconvolve,butter,sosfilt,sosfiltfilt
from scipy.io import wavfile
H0=os.path.dirname(os.path.abspath(__file__));P=os.path.join(H0,'../../docs/pieces/');SR=44100;rng=np.random.default_rng(835);N=lambda s:int(round(s*SR))
wavs=sys.argv[5] if len(sys.argv)>5 else '/tmp'
def rec(f):return np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).T.astype(float)
R1,R2,R3,R4=[rec(f) for f in sys.argv[1:5]]
def band(x,lo,hi,o=2):
    if lo and hi:s=butter(o,[lo,hi],'band',fs=SR,output='sos')
    elif lo:s=butter(o,lo,'high',fs=SR,output='sos')
    else:s=butter(o,hi,'low',fs=SR,output='sos')
    return sosfilt(s,x)
def smooth(n,hz):   # a slow wandering line round 0, about 1 high
    k=max(4,int(n/SR*hz)+3);p=rng.standard_normal(k);x=np.interp(np.linspace(0,k-1,n),np.arange(k),p);w=max(3,int(SR/hz/2));h=np.hanning(w);x=fftconvolve(x,h/h.sum(),'same');return x/(x.std()+1e-9)
# ---- the room: tiles and concrete, long and dark, the two ears not alike
def room(rt=(2.6,2.1,1.5,.8),t=3.0,seed=1):
    r=np.random.default_rng(seed);n=N(t);T=np.arange(n)/SR;out=[]
    for ch in range(2):
        y=np.zeros(n)
        for (lo,hi),d,g in zip(((40,250),(250,1000),(1000,3500),(3500,9000)),rt,(1.,.85,.55,.28)):
            s=butter(2,[lo,hi],'band',fs=SR,output='sos');b=sosfilt(s,r.standard_normal(n));y+=b/b.std()*g*10**(-3*T/d)
        y*=np.clip(T/.018,0,1)
        for k in range(9):   # the first walls, one by one
            i=N(.009+.011*k+r.uniform(0,.008));y[i:i+30]+=r.choice([-1,1])*2.6*.8**k*np.hanning(30)
        out.append(y)
    o=np.array(out);return o/np.sqrt((o**2).sum(1).mean())
IR=room()
def wet(x,dry=.7,w=.5):   # x: 2 x n
    return np.array([dry*x[c]+w*fftconvolve(x[c]*.8+x[1-c]*.2,IR[c])[:x.shape[1]] for c in(0,1)])
def pan(m,p):p=np.clip(p,-1,1);a=(p+1)*np.pi/4;return np.array([m*np.cos(a),m*np.sin(a)])*1.2
# ---- 1. the station: made out of waves that all fit the 16 s exactly, so it has no seam
L=16;n=N(L);f=np.fft.rfftfreq(n,1/SR);bump=lambda c,w:np.exp(-(np.log2(np.maximum(f,1)/c)/w)**2)
q=np.concatenate([R1[:,N(33.):N(33.9)],R1[:,N(41.):N(41.9)]],1);nw=8192;W=np.hanning(nw);psd=np.mean([abs(np.fft.rfft(q[c,i:i+nw]*W))**2 for c in(0,1) for i in range(0,q.shape[1]-nw,nw//4)],0);fq=np.fft.rfftfreq(nw,1/SR)
lf=np.log2(np.maximum(fq,8));gr=np.linspace(np.log2(25),np.log2(11000),70);sm=np.array([np.average(np.log(psd+1e-12),weights=np.exp(-((lf-x)/.10)**2)*(fq>10)/np.maximum(fq,10)) for x in gr]);mag=np.exp(.5*np.interp(np.log2(np.maximum(f,1)),gr,sm));mag[(f<28)|(f>11000)]=0   # a phone cannot play the lowest, so a little is moved up
mag*=10**(np.interp(np.log2(np.maximum(f,20)),np.log2([20,80,200,500,2000,11000]),[-6,-4,0,3,4,4])/20)
st=[]
common=rng.uniform(0,2*np.pi,len(f))
for c in range(2):
    ph=rng.uniform(0,2*np.pi,len(f));mix=np.where(f<160,common+.5*np.sin(ph),ph);x=np.fft.irfft(mag*np.exp(1j*mix),n);st.append(x/x.std())
st=np.array(st);T=np.arange(n)/SR;per=lambda k,p:np.sin(2*np.pi*k*T/L+p)
st*=1+.16*per(1,.4)+.10*per(3,2.1)+.06*per(5,1.)        # the air never stands quite still
fan=np.zeros(n)
for h,g in((87*16/16,.5),(174,.3),(261,.12)):fan+=g*np.sin(2*np.pi*round(h*L)/L*T+.15*per(2,h))
hum=sum(g*np.sin(2*np.pi*k*T+p) for k,g,p in((120,.5,0),(240,.34,1),(360,.20,2),(600,.10,.5),(840,.05,3)))
st=st*.8+.05*fan+.05*hum*np.array([[1.],[.8]])
st/=abs(st).max();st*=.7
def tone(x,pts):   # louder or quieter by pitch: (Hz, dB) points
    F=np.fft.rfft(x);q=np.fft.rfftfreq(x.shape[1],1/SR);g=np.interp(np.log2(np.maximum(q,20)),[np.log2(a) for a,_ in pts],[b for _,b in pts]);return np.fft.irfft(F*10**(g/20),x.shape[1])
# ---- 2. the train, out of the two recordings
D=12.4;n=N(D);T=np.arange(n)/SR;ta,tb=4.0,5.9;tm=(ta+tb)/2;v=36.
xf=N(.16);best=None;env=lambda x:np.convolve(x.mean(0)**2,np.ones(441)/441,'same')[::220]**.25
c1=N(4.95)          # its real front, then its real end, joined where the knocking of the wheels falls in step
for d in np.arange(-.45,.451,.01):
    u=R1[:,c1-N(.5):c1+N(.5)];w=R1[:,N(14.75+d)-N(.5):N(14.75+d)+N(.5)];k=np.corrcoef(env(u),env(w))[0,1]
    if best is None or k>best[0]:best=(k,d)
c2=N(14.75+best[1]);print('joined at',c2/SR,'in step',round(best[0],2));h=np.sin(np.linspace(0,np.pi/2,xf))
end=N(15.75)-c2;front=R1[:,:c1+xf].copy()*1.35;tail=R1[:,c2:c2+n].copy();front[:,-xf:]*=h[::-1];tail[:,:xf]*=h
far=np.zeros((2,n));far[:,:c1+xf]+=front;m=min(n-c1,tail.shape[1]);far[:,c1:c1+m]+=tail[:,:m]
# the roar right in front of you: loud and bright only while the cars are there, a touch higher coming than going
x0=v*(T-tm);half=v*(tb-ta)/2;out=np.maximum(abs(x0)-half,0);g=1/(1+(out/7.)**1.5)
rate=1+.055*np.tanh(-(T-tm)/.75);pos=(3.2+np.cumsum(rate)/SR)*SR;near=np.array([np.interp(pos,np.arange(R2.shape[1]),R2[c],right=0) for c in(0,1)])
near*=np.clip((R2.shape[1]/SR-1.6-pos/SR)/.5,0,1)
dull=np.array([sosfilt(butter(2,900,'low',fs=SR,output='sos'),near[c]) for c in(0,1)]);br=np.clip(1-out/16,0,1)**1.4;near=(near*br+dull*(1-br))*g
near*=.98/np.sqrt((near[:,N(4.3):N(5.6)]**2).mean())*np.sqrt((far[:,N(4.3):N(5.6)]**2).mean())
tr=far*(1-.42*np.clip(g*1.05-.05,0,1))+near
pa=np.tanh((T-tm)/1.1)*.36;bal=np.array([np.cos((pa+1)*np.pi/4),np.sin((pa+1)*np.pi/4)])*np.sqrt(2)
mid=tr.mean(0);side=(tr[0]-tr[1])/2;tr=np.array([mid+side*1.5,mid-side*1.5])*bal
tr*=np.clip(T/.35,0,1)*np.clip((D-T)/4.6,0,1)**1.3
tr=np.tanh(tr/np.percentile(abs(tr),99.7)*.80);tr*=.93/abs(tr).max()
# ---- 3. the small things
B=3.;bits=[]
def place(m,p,dry,w,top):
    y=np.zeros(N(B));y[:len(m)]=m;s=wet(pan(y,np.full(len(y),p)),dry,w);e=np.clip((B-.02-np.arange(len(y))/SR)/.5,0,1);s*=e;return s/abs(s).max()*top
def drip(f0,d=.045):
    k=N(.22);t=np.arange(k)/SR;fr=f0*(1+.55*(1-np.exp(-t/.018)));y=np.sin(2*np.pi*np.cumsum(fr)/SR)*np.exp(-t/d)*np.clip(t/.002,0,1);y[:60]+=rng.standard_normal(60)*.25*np.hanning(60);return y
bits.append(place(drip(920),-.5,.35,.85,.6));z=drip(1240,.03);z=np.r_[z,np.zeros(N(.11))];z[N(.15):N(.15)+N(.17)]+=.4*drip(1500,.02)[:N(.17)];bits.append(place(z,.6,.35,.85,.55))
k=N(.7);t=np.arange(k)/SR;y=sum(g*np.sin(2*np.pi*fr*t+p)*np.exp(-t/d) for fr,g,d,p in((188,.9,.16,0),(431,.7,.12,1),(702,.5,.09,2),(1163,.3,.05,0),(1890,.12,.03,1)));bits.append(place(band(y,None,1500),.75,.12,1.,.5))
k=N(1.3);t=np.arange(k)/SR;fr=310+60*np.sin(2*np.pi*.6*t)+smooth(k,8)*9;ph=np.cumsum(fr)/SR;y=np.sign(np.sin(2*np.pi*ph))*np.clip(np.sin(np.pi*t/1.3),0,1)**2*(1+.5*smooth(k,24));bits.append(place(band(y,250,1400),-.8,.08,1.,.35))
for a in(1.,.7):   # a tube striking: a small hard tick and the ting of the glass
    k=N(.16);t=np.arange(k)/SR;y=rng.standard_normal(k)*np.exp(-t/.0016)*.8+sum(g*np.sin(2*np.pi*f_*a**.2*t)*np.exp(-t/d) for f_,g,d in((2870,.5,.022),(4310,.32,.014),(6150,.14,.008),(640,.35,.012)));bits.append(place(y,-.6,.75,.22,.6*a))
B=4.6;c=R3.mean(0);c=c*np.clip((len(c)/SR-np.arange(len(c))/SR)/.25,0,1);c=band(c,300,3600);bits.append(place(c,.45,.30,.62,.5))
bits=np.concatenate(bits,1)
# ---- 4. his ambience: 72 s that go round, faded into itself where it is quiet at both ends; the far too quiet parts lifted, never by more than 17 dB
LA=72;na=N(LA);xa=N(4.5);z=band(R4,45,None,2)[:,N(1.):N(1.)+na+xa];w=np.linspace(0,1,xa);am=z[:,:na].copy();am[:,:xa]=z[:,:xa]*np.sqrt(w)+z[:,na:na+xa]*np.sqrt(1-w)
p2=(am**2).mean(0);k=N(1.6);cs=np.cumsum(np.r_[p2[-k:],p2,p2[:k]]);lv=np.sqrt(np.maximum((cs[2*k:]-cs[:-2*k])[:na]/(2*k),1e-9));top=np.percentile(lv,97);am*=np.minimum((top/lv)**.75,7.);am*=.8/abs(am).max()
def save(name,x,rate,loop=0,sr=SR):
    if loop:x=np.concatenate([x[:,-N(.4):],x,x[:,:N(.6)]],1)   # a bit more at both ends: the page goes round a stretch of exactly 16 s anywhere inside
    w=os.path.join(wavs,name+'.wav');wavfile.write(w,SR,(np.clip(x,-1,1).T*32767).astype(np.int16));subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w,'-c:a','libmp3lame','-b:a',rate,'-ar',str(sr),'-map_metadata','-1',P+name+'.mp3'],check=True);print(name,x.shape[1]/SR,'s',os.path.getsize(P+name+'.mp3')//1024,'kB rms',round(20*np.log10(np.sqrt((x**2).mean())),1))
save('snd-subway',st,'80k',1);save('snd-subway-train',tr,'112k');save('snd-subway-bits',bits,'64k');save('snd-subway-amb',am,'56k',1,24000)
