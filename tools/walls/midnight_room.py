"""The lit window over the Midnight Shutters (7.99.873). Reads midnight.webp and the walker's sheets.
midnight-room.webp: above, the curtain as a television lights it (blue, see-through where the bars are);
below, where a shadow can fall on it. midnight-who.webp: somebody walking, from the hips up, as a soft shadow."""
import numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage as N
P='docs/pieces/';B=(.3385,.2320,.5335,.3440)
m=Image.open(P+'midnight.webp').convert('RGB');W,H=m.size
c=m.crop((round(B[0]*W),round(B[1]*H),round(B[2]*W),round(B[3]*H)));w=760;h=round(w*c.height/c.width);a=np.asarray(c.resize((w,h),Image.LANCZOS)).astype(float)/255
L=a@[.3,.55,.15];top=N.gaussian_filter(N.maximum_filter(L,(45,31)),14);r=L/np.maximum(top,.02)
k=np.clip((r-.30)/.38,0,1);k=k*k*(3-2*k)
# only the two panes: the frame and what is round it stay as they are
y,x=np.mgrid[0:h,0:w];X=B[0]+(x+.5)/w*(B[2]-B[0]);Y=B[1]+(y+.5)/h*(B[3]-B[1])
s=lambda a,b,v:np.clip((v-a)/(b-a),0,1)
def pane(l,q):return s(l,l+.002,X)*s(q,q-.002,X)*s(.2375,.2405,Y)*s(.3420,.3395,Y)
k*=np.maximum(pane(.3400,.4335),pane(.4395,.5310))
k=N.gaussian_filter(k,.7)
fold=np.clip(r,0,1)**1.3
fall=.30+.70*np.exp(-(((X-.492)/.062)**2+((Y-.325)/.060)**2))# the set stands low on the right
col=np.stack([.14+.22*fold,.42+.30*fold,.97+.03*fold],2)
tv=np.dstack([col*255,k*fold*fall*255]);sh=np.dstack([np.zeros((h,w,3)),k*255])
Image.fromarray(np.vstack([tv,sh]).clip(0,255).astype(np.uint8),'RGBA').save(P+'midnight-room.webp',quality=82,alpha_quality=88,method=6)
C=80;n=64;out=Image.new('L',(8*C,8*C))
for i in range(n):
    f=170+i*2;sheet=Image.open(f'{P}walk-a{f//24}.webp').getchannel('A');q=f%24;o=sheet.crop((q%8*256,q//8*404,q%8*256+256,q//8*404+404))
    o=o.crop((28,0,228,200));e=np.asarray(o).astype(float);e*=np.clip((198-np.mgrid[0:200,0:200][0])/40,0,1);o=Image.fromarray(e.astype(np.uint8)).filter(ImageFilter.GaussianBlur(3.2)).resize((C,C),Image.LANCZOS)
    out.paste(o,(i%8*C,i//8*C))
z=np.zeros((8*C,8*C,4),np.uint8);z[...,3]=np.asarray(out);Image.fromarray(z,'RGBA').save(P+'midnight-who.webp',quality=60,alpha_quality=80,method=6)
import os;print(w,h,[os.path.getsize(P+f) for f in('midnight-room.webp','midnight-who.webp')])
bg=a.copy();q=np.asarray(Image.open(P+'midnight-room.webp')).astype(float)/255;t=q[:h];v=bg*(1-t[...,3:]*.8)+t[...,:3]*t[...,3:]*.8
Image.fromarray((np.vstack([bg,v])*255).astype(np.uint8)).save('/tmp/mm/room.png')
