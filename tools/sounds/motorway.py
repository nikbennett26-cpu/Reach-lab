"""The sounds of the Motorway sign (7.99.838), all out of one real recording the owner picked on Pixabay, "cars passing on wet road" (free, also in a paid app, no credit needed, not to be passed on by itself, so it is NOT in git).
usage: python3 tools/sounds/motorway.py <cars passing on wet road.mp3>
writes docs/pieces/snd-motorway.mp3 (the road further off, exactly 24 s round, no seam) and snd-motorway-car.mp3 (tyres on the wet road, one even loudness, exactly 6 s round: the page makes every vehicle of the picture out of it, louder, brighter and from the right side as it goes by)."""
import os,sys,subprocess,numpy as np
from scipy.signal import butter,sosfilt,sosfiltfilt
P=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../docs/pieces/');SR=24000;N=lambda s:int(round(s*SR))
x=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',sys.argv[1],'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout,np.float32).astype(float)
x=sosfiltfilt(butter(2,110,'high',fs=SR,output='sos'),x)
def level(y,s):   # the same loudness all along, looked at over s seconds
    k=N(s);p=np.pad(y**2,k,mode='reflect');c=np.cumsum(np.r_[0,p]);v=np.sqrt((c[2*k:]-c[:-2*k])[:len(y)]/(2*k));return y/(v+1e-6)
def clicks(y):   # a knock on the microphone is far above what is round it: turned down to that
    e=np.convolve(abs(y),np.ones(48)/48,'same');k=N(.4);m=np.convolve(e,np.ones(k)/k,'same');return y*np.minimum(1,2.2*m/(e+1e-9))
def ring(y,L,f=1.):   # exactly L seconds that go round: the end is faded into the start
    n=N(L);a=N(f);z=y[:n+a];w=np.linspace(0,1,a);o=z[:n].copy();o[:a]=z[:a]*np.sqrt(w)+z[n:n+a]*np.sqrt(1-w);return o
def save(name,s,rate):
    s=np.concatenate([s[:,-N(.4):],s,s[:,:N(.6)]],1);subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ac',str(len(s)),'-ar',str(SR),'-i','-','-c:a','libmp3lame','-b:a',rate,'-map_metadata','-1',P+name+'.mp3'],input=s.T.astype(np.float32).tobytes(),check=True);print(name,s.shape[1]/SR,'s',os.path.getsize(P+name+'.mp3')//1024,'kB rms',round(20*np.log10(np.sqrt((s**2).mean())),1),'peak',round(abs(s).max(),2))
near=level(clicks(x[N(8.9):N(16.4)]),.25);c=ring(near,6);save('snd-motorway-car',(c*.13)[None],'80k')
parts=[clicks(x[N(a):N(b)]) for a,b in((8.6,16.8),(22.6,26.6),(2.6,8.2),(28.6,33.8))]
def chain(order):
    out=level(parts[order[0]],.8);a=N(.9);w=np.linspace(0,1,a)
    for i in order[1:]:
        q=level(parts[i],.8);out[-a:]=out[-a:]*np.sqrt(1-w)+q[:a]*np.sqrt(w);out=np.r_[out,q[a:]]
    return out
L=24;T=np.arange(N(L))/SR;st=[]
for o,p in(((0,1,2,3,0),.3),((2,3,0,1,2),2.4)):   # the two ears hear different moments, so it stands wide
    y=ring(chain(o),L,.9);y=sosfilt(butter(1,2600,'low',fs=SR,output='sos'),np.r_[y,y])[N(L):]
    y*=1+.30*np.sin(2*np.pi*T/L+p)+.20*np.sin(2*np.pi*3*T/L+2*p)+.10*np.sin(2*np.pi*5*T/L);st.append(y/y.std())
save('snd-motorway',np.array(st)*.13,'64k')
