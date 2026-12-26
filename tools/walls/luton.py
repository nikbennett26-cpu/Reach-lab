"""The Luton van for the painting app, from the two photos the tagging app uses. python3 tools/walls/luton.py docs/pieces
van.webp is its side (wide pieces), van-tall.webp its back shutter (tall pieces). Only the white sheet and the shutter take paint, as in the tagging app."""
import sys
import cv2, numpy as np
out=sys.argv[1]
G=lambda a,s:cv2.GaussianBlur(a.astype(np.float32),(0,0),s)
u8=lambda a:np.clip(a*255+.5,0,255).astype(np.uint8)
g3=lambda a:cv2.merge([a]*3)
def cut(src,id,slats):
    im=cv2.imread(f'src/assets/photo-{src}.jpg');H,W=im.shape[:2];m=1-cv2.imread(f'src/assets/mask-{src}.png',-1)[...,3].astype(np.float32)/255
    assert m.shape==(H,W)
    l=im.astype(np.float32).mean(2);w=G(m,16);loc=G(l*m,16)/np.maximum(w,.02)                              # light, kept off the dark frame
    big=G(l*m,46)/np.maximum(G(m,46),.02);light=np.clip(big/np.percentile(big[m>.9],70),.6,1.08)
    hp=(l-G(l*m,5)/np.maximum(G(m,5),.02))/np.maximum(loc,40)*(cv2.erode(m,np.ones((3,3),np.uint8))>.95)
    line=np.zeros((H,W),np.float32)
    if slats:                                                                                             # joints between the slats: thin dark lines right across
        r=-cv2.blur(hp,(61,1));line=np.clip((r-.045)/.10,0,1)*m
    dirt=.35                                                                                              # stains are colour: only a trace of them is shape
    hole=np.clip(np.clip(-G(hp,.7)*2.0*dirt-.06,0,1)+line*.8,0,1);tip=np.clip(G(hp,.8)*.9*dirt-.05,0,.4)
    shade=light*np.clip(1+G(hp,.6)*.35,.6,1.25)*(1-.45*line);reach=1-hole*.75
    high=.5-.22*G(line,1.)+tip*.4
    if slats: high+=.10*G(np.roll(line,3,0),1.4)                                                            # each slat starts a little proud under its joint
    edge=cv2.distanceTransform((m>.5).astype(np.uint8),cv2.DIST_L2,5);shade*=1-.30*np.exp(-edge/4)         # the frame's shadow
    z=np.clip(G(cv2.dilate((m>.02).astype(np.float32),np.ones((9,9),np.uint8)),1.5),0,1)
    shade=1+(shade-1)*z;reach=1+(reach-1)*z;high=.5+(high-.5)*z
    cv2.imwrite(f'{out}/{id}.webp',im,[cv2.IMWRITE_WEBP_QUALITY,88])
    cv2.imwrite(f'{out}/{id}-map.webp',np.vstack([g3(u8(a)) for a in (m,np.clip(shade*.5,0,1),np.clip(reach,.05,1),np.clip(high,0,1))]),[cv2.IMWRITE_WEBP_QUALITY,82]);return im
s=cut('van-l','van',False);cut('van','van-tall',True)
w=cv2.imread(out+'/walls-23.webp')
if w.shape[1]==2400: cv2.imwrite(out+'/walls-23.webp',np.hstack([w,cv2.resize(s[60:1046,66:1380],(240,180),interpolation=cv2.INTER_AREA)]),[cv2.IMWRITE_WEBP_QUALITY,86])
