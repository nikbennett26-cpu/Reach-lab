# The light behind the shop window, for paint on the glass: python3 tools/walls/shopglow.py docs/pieces
# Top half: the lit shop, blurred, because paint spreads the light. Bottom half: white where there is glass, so the frame, the door and the tiles stay solid.
import sys,cv2,numpy as np
d=sys.argv[1];im=cv2.imread(d+'/shutter-doors.webp').astype(np.float32);im=im[:im.shape[0]//2]
W,H=526,228;s=im.shape[1]/1052;lin=(im/255)**2.2
lum=lin.max(2,keepdims=True);hot=lin*np.clip((lum-.62)/.3,0,1)           # the lamps and the neon carry further than the shelves
b=lambda m,r:cv2.GaussianBlur(m,(0,0),r*s)
g=.40*b(lin,7)+.60*b(lin,22)+.75*b(hot,8)+1.3*b(hot,26)
g=np.clip(g*1.55,0,1)**(1/2.2)
m=np.zeros(im.shape[:2],np.float32)
for x0,y0,x1,y1 in((205,43,602,364),(615,43,1014,364),(40,109,170,430),(31,51,181,70)):m[round(y0*s):round(y1*s),round(x0*s):round(x1*s)]=1
r=lambda q:cv2.resize(q,(W,H),interpolation=cv2.INTER_AREA)
o=np.vstack([r(g),r(m)[...,None].repeat(3,2)])*255
cv2.imwrite(d+'/shutter-glow.webp',o.round().astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,88])
