"""The sounds of the Car park (7.99.839), all out of one real recording the owner picked on Pixabay, "car parking underground" (free, also in a paid app, no credit needed, not to be passed on by itself, so it is NOT in git).
usage: python3 tools/sounds/carpark.py <car parking underground.mp3>
writes docs/pieces/snd-carpark.mp3 (the place when nothing moves, exactly 10 s round, no seam) and snd-carpark-bits.mp3: at 0 s a car driving round, its tyres squealing at 2 s and again, louder, from 5.3 to 7.8 s; at 10 s and 14.5 s two squeals from further off; at 18 s a thud. From 40 s on the recording is wind on the microphone: not used."""
import os,sys,subprocess,numpy as np
from scipy.signal import butter,sosfiltfilt
P=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../docs/pieces/');SR=24000;N=lambda s:int(round(s*SR))
x=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',sys.argv[1],'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout,np.float32).astype(float)
x=sosfiltfilt(butter(3,130,'high',fs=SR,output='sos'),x);cut=lambda a,b:x[N(a):N(b)].copy()
def clicks(y,k0):   # single knocks far above what is round them are turned down to that
    e=np.convolve(abs(y),np.ones(36)/36,'same');k=N(.35);m=np.convolve(e,np.ones(k)/k,'same');return y*np.minimum(1,k0*m/(e+1e-9))
def ends(y,a,b):t=np.arange(len(y))/SR;return y*np.sin(np.clip(t/a,0,1)*np.pi/2)**2*np.sin(np.clip((len(y)/SR-t)/b,0,1)*np.pi/2)**2
def save(name,s,rate):subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ac',str(len(s)),'-ar',str(SR),'-i','-','-c:a','libmp3lame','-b:a',rate,'-map_metadata','-1',P+name+'.mp3'],input=s.T.astype(np.float32).tobytes(),check=True);print(name,s.shape[1]/SR,'s',os.path.getsize(P+name+'.mp3')//1024,'kB rms',round(20*np.log10(np.sqrt((s**2).mean())),1),'peak',round(abs(s).max(),2))
a=N(.7);w=np.linspace(0,1,a);join=lambda p,q:np.r_[p[:-a],p[-a:]*np.sqrt(1-w)+q[:a]*np.sqrt(w),q[a:]]
b=clicks(join(cut(26.1,35.2),cut(20.3,22.9)),2.4);n=N(10);r=b[:n].copy();r[:a]=b[:a]*np.sqrt(w)+b[n:n+a]*np.sqrt(1-w)
s=np.array([r,np.roll(r,n//2)]);s*=.13/s.std();save('snd-carpark',np.concatenate([s[:,-N(.4):],s,s[:,:N(.6)]],1),'64k')
out=np.zeros(N(19.2))
def put(at,y,top):i=N(at);out[i:i+len(y)]=y*top/np.percentile(abs(y),99.8)
put(0,ends(clicks(cut(6.7,16.2),2.6),1.2,1.5),.75);put(10,ends(clicks(cut(2.7,6.5),2.4),.8,1.),.5);put(14.5,ends(clicks(cut(23.9,26.8),2.4),.7,.9),.5);put(18,ends(cut(35.45,36.35),.02,.55),.6)
save('snd-carpark-bits',np.clip(out,-.98,.98)[None],'80k')
