"""Build continuous iPad wall photos using the original photos and their measured grout.
Requires Pillow and numpy. App builds use the checked-in JPEGs, not this script.
"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
ROOT = Path(__file__).resolve().parent.parent / 'src'
WING = 920
def read(name):
    return np.asarray(Image.open(ROOT/'assets'/name).convert('RGB'), dtype=np.float32)
def save(a,name):
    Image.fromarray(np.clip(a+.5,0,255).astype(np.uint8)).save(ROOT/'ipad'/'assets'/name,quality=80,optimize=True,progressive=True,subsampling=1)
def smooth(t):
    t = np.clip(t,0,1)
    return t*t*(3-2*t)
def join(a,left,right):
    return np.concatenate((left[:,::-1],a,right),axis=1)
def sample(a,x):
    x = np.clip(x,0,a.shape[1]-1)
    i = np.floor(x).astype(int)
    f = (x-i)[None,:,None]
    return a[:,i]*(1-f)+a[:,np.minimum(i+1,a.shape[1]-1)]*f

a=read('v175-night-hoarding.jpg')
h,w=a.shape[:2]; d=np.arange(1.,WING+1)
night=[]
for left in (True,False):
    edge=a if left else a[:,::-1]
    # Make the board faces continuous at the crop, without reflecting their
    # joints, screws, chips or lettering into another fake panel.
    y=np.arange(h)
    t=smooth((y-117)/11)*smooth((1528-y)/14)
    rail=sample(edge,d*.43)
    board=sample(edge,(140 if left else 255)+d*(.49 if left else .38))
    near=sample(edge,d)
    f=smooth((d-4)/65)[None,:,None]
    if not left:
        # Fade into the donor before the edge sample reaches the notice.
        sign_band=(smooth((y-126)/6)*smooth((257-y)/7))[:,None,None]
        near=near*(1-sign_band)+sample(edge,np.minimum(d,21))*sign_band
        f=f*(1-sign_band)+smooth((d-1)/25)[None,:,None]*sign_band
    # Match only the broad illumination, never stretch an individual scratch
    # or a one-pixel edge sample into a stripe across the new panel.
    luma=Image.fromarray(np.clip(np.repeat((near[:,:9].mean(1))[:,None,:],60,axis=1),0,255).astype('uint8'))
    base=Image.fromarray(np.clip(np.repeat((board[:,:12].mean(1))[:,None,:],60,axis=1),0,255).astype('uint8'))
    match=np.clip(np.asarray(luma.filter(ImageFilter.GaussianBlur(21)),dtype=float)[:,28:29]-np.asarray(base.filter(ImageFilter.GaussianBlur(21)),dtype=float)[:,28:29],-43,43)
    boards=(1-f)*near+f*(board+match*(1-smooth(d/510))[None,:,None])
    body=rail*(1-t[:,None,None])+boards*t[:,None,None]
    # Leave the original rail height untouched: a single horizontal rail runs
    # through the whole picture, with its reflection falling naturally away.
    shade=(1-(.20 if left else .13)*smooth((d-35)/900))[None,:,None]
    night.append(body*shade)
save(join(a,*night),'night-wide.jpg')

# [top, bottom, measured first/last grout, pitch, two clean grout-to-grout samples].
# Both wings use the same pitch as the original row. No tile starts at the photo edge.
rows=[
(0,139,87,967,293, (92,377),(665,953)),
(139,183,38,1044,168, (372,541),(541,709)),
(183,317,92,952,287, (377,665),(665,952)),
(317,451,234,808,287, (234,521),(521,808)),
(451,585,94,953,287, (379,666),(666,953)),
(585,719,236,809,287, (236,524),(524,809)),
(719,852,94,954,287, (381,668),(668,954)),
(852,985,236,810,287, (236,524),(524,810)),
(985,1120,95,955,287, (381,669),(669,955)),
(1120,1258,237,811,287, (237,525),(525,811)),
(1258,1364,220,886,222, (220,443),(443,664)),
(1364,1449,97,1004,227, (97,326),(552,779))]
a=read('v175-underground-tiles.jpg');h,w=a.shape[:2];d=np.arange(1.,WING+1)
tw=[]
for left in (True,False):
    out=np.zeros((h,WING,3),dtype=np.float32)
    for y0,y1,first,last,pitch,A,B in rows:
        anchor=first if left else last
        x=-d if left else w-1+d
        p=(x-anchor)/pitch
        u=p%1
        strip=a[y0:y1]
        donor=strip
        if y0==0: # no repeated sign: take glaze from the first complete row
            donor=strip.copy()
            donor[:,95:951]=np.asarray(Image.fromarray(a[183:317,95:951].astype('uint8')).resize((856,139)))
        cell=np.floor(p).astype(int)
        x1=np.where(cell%3==0,A[0]+u*(A[1]-A[0]),B[0]+u*(B[1]-B[0]))
        body=sample(donor,x1)
        # Blend within the cut tile's face, not across the next grout line.
        dist=min(pitch-(first if left else w-1-last),pitch)
        fade=smooth(d/max(8,min(110,dist*.66)))[None,:,None]
        # Exact neighbour at the cut; diffuse slight glaze/lighting differences.
        edge=strip[:,0 if left else -1,None]
        at=sample(donor,np.array([(((-anchor if left else w-1-anchor)/pitch)%1)*(B[1]-B[0])+B[0]]))
        correction=np.clip(np.mean(edge-at,axis=0,keepdims=True),-37,37)
        ref=sample(strip if left else strip[:,::-1],np.minimum(d*.54,max(2,(first if left else w-1-last)-4)))
        out[y0:y1]=(1-fade)*ref+fade*(body+correction*(1-smooth(d/290))[None,:,None])
    out[1449:]=sample(a[1449:] if left else a[1449:,::-1],d*.67)
    tw.append(out)

# The full iPad elevation uses a half-brick stagger. Register every source
# course to a single 286 px module. The app crops on module or half-module
# boundaries, so the first and last visible tile are never slivers.
wide=join(a,*tw)
grid=[(87,380,674,967),(38,205,372,541,709,876,1044),(92,377,665,952),
      (234,521,808),(94,379,666,953),(236,524,809),(94,381,668,954),
      (236,524,810),(95,381,669,955),(237,525,811),(220,443,664,886),(97,326,552,779,1004)]
phase=[143,0,143,0,143,0,143,0,143,0,143,0]
xp=np.arange(wide.shape[1],dtype=float)-WING
centre=(a.shape[1]-1)/2
for i,(y0,y1,first,last,pitch,_,_) in enumerate(rows):
    src=np.r_[np.arange(first-10*pitch,first,pitch),grid[i],last+pitch*np.arange(1,11)]
    p=143 if i==1 else 286
    origin=centre+phase[i]
    dest=origin+round((src[0]-origin)/p)*p+np.arange(len(src))*p
    # Locate the first genuine joint, not the far-off extrapolated knot.
    dest+=round((first-dest[10])/p)*p
    lookup=np.interp(xp,dest,src)+WING
    wide[y0:y1]=sample(wide[y0:y1],lookup)
save(wide,'passage-wide.jpg')
