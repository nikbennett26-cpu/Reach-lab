"""The street light on Midnight Shutters (7.99.868).  python3 tools/walls/midnight_light.py docs/pieces
Writes midnight-glow.webp, half the map's size. Above the road: how much light of each colour falls on the shutters, measured
off the slats themselves in midnight.webp. Before, it fell by half from the lamp to the dark end where the photo falls seven
times, so paint looked laid on top of the picture. On the road, where nobody can paint, red says how much the wet tarmac
mirrors: more where the photo's own road is glossy. The lower half (alpha) is solid."""
import sys,numpy as np,cv2
D=sys.argv[1];W,H=1448,1086
P=cv2.resize(cv2.imread(D+'/midnight.webp'),(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)
x0,y0,x1,y1=328,446,1258,828;B=P[y0:y1,x0:x1].copy()
# the rail between the two shutters is no part of the light
rx0,rx1=780-x0,802-x0
for y in range(B.shape[0]):
    for c in range(3):B[y,rx0:rx1,c]=np.linspace(B[y,rx0-3,c],B[y,rx1+3,c],rx1-rx0)
# the lit face of each slat: the bright side of what lies within one slat's height
crest=np.stack([cv2.dilate(cv2.GaussianBlur(B[...,c],(0,0),1.2),np.ones((13,1))) for c in range(3)],-1)
crest=cv2.GaussianBlur(cv2.medianBlur(crest.clip(0,255).astype(np.uint8),5).astype(np.float32),(0,0),13,borderType=cv2.BORDER_REPLICATE)
g=crest[...,1];top=np.percentile(g,99.5);k=(g/top).clip(0,1)
F=(1.45*g+16)/245;F=np.where(F<.7,F,.7+.3*(1-np.exp(-(F-.7)/.3)))                   # white paint gives back nearly half as much again as the green steel beside it. By the steel's own fall alone a white fill was grey primer, hardly lighter than the shutter
hueR=np.interp(k,[.12,1],[.62,.85]);hueB=np.interp(k,[.12,1],[.71,.85])   # the lamp is green, and greener where only its spill gets
L=np.stack([F*hueB,F,F*hueR],-1)*255/1.16         # the page multiplies by 1.16
out=cv2.copyMakeBorder(L,y0,H-y1,x0,W-x1,cv2.BORDER_REPLICATE)
# wet road
r0=868;road=P[r0:].mean(-1);soft=cv2.GaussianBlur(road,(0,0),16);fine=(road/(cv2.GaussianBlur(road,(0,0),5)+3)).clip(.55,1.5)
gloss=np.interp(soft,[10,70],[.30,.62])*fine**.8
paint=cv2.dilate((road>115).astype(np.uint8),np.ones((5,5)));paint=cv2.GaussianBlur(paint.astype(np.float32),(0,0),2);gloss*=1-.72*paint  # white letters on the road are rough
hole=np.zeros_like(gloss);cv2.fillPoly(hole,[np.array([[170,1086-r0],[240,1008-r0],[424,1008-r0],[424,1040-r0],[395,1086-r0]])],1.);gloss*=1-.6*cv2.GaussianBlur(hole,(0,0),3)
yy=np.arange(H-r0)[:,None];gloss*=np.clip(yy/16,0,1)*np.interp(yy,[0,40,H-r0],[1,1,.62])
out[r0:]=np.dstack([out[r0:,:,0]*0,out[r0:,:,1]*0,gloss*255])
a=np.full((H,W,3),255,np.uint8)
cv2.imwrite(D+'/midnight-glow.webp',cv2.resize(np.vstack([out.clip(0,255).astype(np.uint8),a]),(W//2,H),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,90])
print('top',top,'F left/mid/right',[round(float(F[190,x]),2) for x in(80,300,450,600,800,900)])
