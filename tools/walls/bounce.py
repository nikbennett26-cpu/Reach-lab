"""What the ground throws back onto the foot of each wall (7.99.888): the average colour of the strip in front of it, in the photo itself. Prints a line for BOUNCE in docs/pieces/index.html.
usage: python3 tools/walls/bounce.py
FOOT: where wall and ground meet, 0 to 1 of the picture's height; the strip below it is read. Only the COLOUR counts (how far each channel lies from the grey of the same lightness), worked out in light, not in picture numbers,
and a dark ground gives little. A grey floor comes out as nothing, as it should."""
import os,re,cv2,numpy as np
P=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../docs/pieces/')
WB={k:[float(v) for v in c.split(',')] for k,c in re.findall(r'(\w+):\[([\d.,]+)\]',open(P+'index.html').read().split('const WB={')[1].split('};')[0])}# the light itself: already in the paint, so it is taken out of the ground's colour. Red counts less: with all of it white went pink
FOOT=dict(brick=.857,shops=.905,shutter=.748,gate=.81,panel=.775,beck=.775,tracks=.835,warehouse=.775,luton=.90,under=.78,midnight=.765,subway=.715,carpark=.765,parking=.7215,water=.86,culvert=.83,hopper=.80,longsprinter=.925,longtrain=.90,metro=.88)
HANG={'luton','hopper','longsprinter','longtrain','metro'}# these stand on wheels: no shadow of the join, the foot is given as minus
for k,f in FOOT.items():
    a=cv2.imread(P+k+'.webp')[:,:,:3];a=cv2.resize(a,(600,int(600*a.shape[0]/a.shape[1])),interpolation=cv2.INTER_AREA)[...,::-1].astype(np.float32)/255;h=len(a)
    g=(a[int((f+.015)*h):int(min(1,f+(.07 if k=='panel' else .17))*h)]**2.2).reshape(-1,3).mean(0);w=np.array(WB.get(k,[1,1,1]))**2.2;g=g/w*(w@[.21,.72,.07]);y=g@[.21,.72,.07];d=(g-y)*np.array([.6,1,.75]);print(f"{k}:[{','.join('%.3f'%v for v in np.clip(d*1.15,-.07,.07))},{-f if k in HANG else f}],  light {y:.3f}")
