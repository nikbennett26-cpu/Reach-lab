"""The sounds of the Subway (7.99.835), all made here from numbers: no recording, nobody's rights. The owner: "I think it might add to the immersion".
usage: python3 tools/sounds/subway.py [folder for .wav copies]   writes docs/pieces/snd-subway.mp3 (the station by itself: exactly 16 s, then it starts again without a seam), snd-subway-train.mp3 (a train from left to right: it is in view from 4.0 s to 5.9 s, the lead in HEAR in the page) and snd-subway-bits.mp3 (six small things, one every 3 s: two drips, a far clank, a creak, two ticks of a tube).
If he ever records a real station or train, put it in the place of these under the same names and times."""
import os,sys,subprocess,numpy as np
from scipy.signal import fftconvolve,butter,sosfilt,sosfiltfilt
from scipy.io import wavfile
H0=os.path.dirname(os.path.abspath(__file__));P=os.path.join(H0,'../../docs/pieces/');SR=44100;rng=np.random.default_rng(835);N=lambda s:int(round(s*SR))
wavs=sys.argv[1] if len(sys.argv)>1 else '/tmp'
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
mag=.95*bump(58,.8)+.62*bump(125,.8)+.40*bump(290,1.0)+.20*bump(700,1.1)+.062*bump(1900,1.1)+.018*bump(4500,.9);mag[f<24]=0;mag/=np.sqrt(np.maximum(f,20)/100)
st=[]
common=rng.uniform(0,2*np.pi,len(f))
for c in range(2):
    ph=rng.uniform(0,2*np.pi,len(f));mix=np.where(f<160,common+.5*np.sin(ph),ph);x=np.fft.irfft(mag*np.exp(1j*mix),n);st.append(x/x.std())
st=np.array(st);T=np.arange(n)/SR;per=lambda k,p:np.sin(2*np.pi*k*T/L+p)
st*=1+.16*per(1,.4)+.10*per(3,2.1)+.06*per(5,1.)        # the air never stands quite still
fan=np.zeros(n)
for h,g in((87*16/16,.5),(174,.3),(261,.12)):fan+=g*np.sin(2*np.pi*round(h*L)/L*T+.15*per(2,h))
hum=sum(g*np.sin(2*np.pi*k*T+p) for k,g,p in((120,.5,0),(240,.34,1),(360,.20,2),(600,.10,.5),(840,.05,3)))
st=st*.8+.16*fan+.10*hum*np.array([[1.],[.8]])
st/=abs(st).max();st*=.7
def tone(x,pts):   # louder or quieter by pitch: (Hz, dB) points
    F=np.fft.rfft(x);q=np.fft.rfftfreq(x.shape[1],1/SR);g=np.interp(np.log2(np.maximum(q,20)),[np.log2(a) for a,_ in pts],[b for _,b in pts]);return np.fft.irfft(F*10**(g/20),x.shape[1])
# ---- 2. the train: four cars at about 36 m a second, past a listener 4 m from it
D=11.;n=N(D);T=np.arange(n)/SR;ta,tb=4.0,5.9;v=36.;tm=(ta+tb)/2;car=v*(tb-ta)/4*.92;x0=v*(T-tm)   # where the middle of the train is
nz=lambda lo,hi,o=2:(lambda b:b/b.std())(band(rng.standard_normal(n),lo,hi,o))
def past(x,d0=4.,far=46.):return 1/np.sqrt(1+(x/d0/1.6)**2)*.72+.28*np.exp(-abs(x)/far)
tr=np.zeros((2,n))
body=nz(45,130)*1.0+nz(130,420)*.95+nz(420,1100)*.75+nz(1100,2600)*.34+nz(2600,7000)*.12
for k in range(4):
    x=x0-(k-1.5)*-car
    for q in(-.36,.36):   # the noise comes from the wheels, not from the middle of a car
        g=past(x+q*car)*(1+.12*smooth(n,6));m=np.roll(body,rng.integers(0,n))*g*.42;tr+=pan(m,(x+q*car)/14)
wind=nz(160,800)*np.interp(T,[0,2.2,3.7,4.2,5.9,6.6,8.4,D],[0,.05,.38,.62,.66,.36,.08,0]);tr+=.55*np.array([wind,np.roll(wind,N(.011))])
deep=nz(28,75)*np.interp(T,[0,1.4,3.6,4.3,5.9,7.2,9.6,D],[0,.18,.8,1.25,1.2,.6,.12,0]);tr+=.75*np.array([deep,deep])
# the rails sing before it is there and after it has gone
sing=nz(3000,6500,3)*np.interp(T,[0,.6,3.3,4.1,5.7,6.6,8.0,D],[0,.03,.34,.5,.5,.22,.02,0]);tr+=.16*np.array([sing,np.roll(sing,N(.007))])
for f0,g in((412,.10),(618,.07),(1236,.035)):   # its motors, a little higher coming than going
    x=x0;dop=1/(1+v*(x/np.sqrt(x*x+16))/343);tr+=g*np.sin(2*np.pi*np.cumsum(f0*dop*(1+.004*smooth(n,3)))/SR)*past(x,5,36)*1.5*np.array([[.8],[.8]])
def knock(big):
    k=N(.34);t=np.arange(k)/SR;y=np.zeros(k)
    for fr,g,d in((78,1.,.075),(165,.9,.055),(338,.62,.035),(760,.34,.018),(1730,.20,.010),(3100,.10,.006)):y+=g*np.sin(2*np.pi*fr*rng.uniform(.97,1.03)*t+rng.uniform(0,1))*np.exp(-t/d)
    y+=band(rng.standard_normal(k),900,5200)*np.exp(-t/.007)*.34;return y*np.clip(t/.0007,0,1)*big
clack=np.zeros((2,n))
for j,(place,amp) in enumerate(((0,1.),(-13,.42),(13,.42),(-27,.2),(27,.2))):   # joints in the rail: one right here, others further off
    for k in range(4):
        for q in(-.36,.36):
            for ax in(-1.05,1.05):
                t=tm+(place+(1.5-k)*car+q*car+ax)/v;i=N(t+rng.normal(0,.0015));y=knock(amp*rng.uniform(.8,1.1));clack[:,i:i+len(y)]+=pan(y,np.full(len(y),place/16.))
tr+=clack*4.2
sq=np.zeros(n)
for f0,g in((2350,.5),(3140,.35),(4480,.18)):sq+=g*np.sin(2*np.pi*np.cumsum(f0*(1+.006*smooth(n,9)))/SR)*np.clip(smooth(n,7)-.35,0,2)
tr+=.05*sq*np.interp(T,[0,3.6,4.4,5.6,6.4,D],[0,0,1,.8,0,0])
tr=wet(tr,.92,.42);tr=tone(tr,((20,-9),(55,-7),(130,-3),(300,0),(700,4),(1500,10),(3000,11),(6000,8),(12000,0)))   # as a train measures on a platform: nearly level up to a thousand, and a phone can't play what is under 200
tr*=np.clip(T/.5,0,1)*np.clip((D-T)/2.2,0,1)**1.4
tr=np.tanh(tr/np.percentile(abs(tr),99.6)*.85);tr/=abs(tr).max();tr*=.93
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
bits=np.concatenate(bits,1)
def save(name,x,rate,loop=0):
    if loop:x=np.concatenate([x[:,-N(.4):],x,x[:,:N(.6)]],1)   # a bit more at both ends: the page goes round a stretch of exactly 16 s anywhere inside
    w=os.path.join(wavs,name+'.wav');wavfile.write(w,SR,(np.clip(x,-1,1).T*32767).astype(np.int16));subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w,'-c:a','libmp3lame','-b:a',rate,'-map_metadata','-1',P+name+'.mp3'],check=True);print(name,x.shape[1]/SR,'s',os.path.getsize(P+name+'.mp3')//1024,'kB rms',round(20*np.log10(np.sqrt((x**2).mean())),1))
save('snd-subway',st,'80k',1);save('snd-subway-train',tr,'112k');save('snd-subway-bits',bits,'72k')
