"""Roadside sound barrier for the painting app, from the owner's picture.
python3 tools/walls/panel.py <picture 1448x1086> docs/pieces
Writes panel.webp, panel-map.webp (paintable, light and shade, reach, height), panel-glow.webp (daylight behind) and adds the button picture to walls-26.webp.
Prints the joints, in picture pixels, for RIBS in docs/pieces/index.html."""
import sys
import cv2, numpy as np
src,out=sys.argv[1:3]
im=cv2.imread(src);H,W=im.shape[:2];l=im.astype(np.float32).mean(2)
TOP,FOOT=219,752
POSTS=[(355.5,372.5),(717.5,733.5),(1080.5,1097.5)]
def joints(y0,y1):
    c=l[y0:y1].mean(0);d=c-(np.roll(c,4)+np.roll(c,-4))/2
    return [x+float(np.dot([-1,0,1],np.maximum(d[x-1:x+2],0))/np.maximum(d[x-1:x+2],0).sum()) for x in range(4,W-4) if d[x]>14 and d[x]==d[x-4:x+5].max() and not any(a-8<x<b+4 for a,b in POSTS)]
up,dn=joints(240,400),joints(430,600)
R=[]
for a in up:
    b=min(dn,key=lambda v:abs(v-a))
    R.append((a,(b-a)/195. if abs(b-a)<3 else 0.))
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
jt=np.zeros((H,W),np.float32)
for a,k in R:
    x0=int(a)-6;s=slice(max(0,x0),x0+14);jt[:,s]=np.maximum(jt[:,s],np.exp(-((xx[:,s]-(a+k*(yy[:,s]-320)))/1.15)**2))
post=np.zeros((H,W),np.float32)
for a,b in POSTS: post=np.maximum(post,np.clip(xx-a+.5,0,1)*np.clip(b-xx+.5,0,1))
side=np.zeros((H,W),np.float32)
for a,b in POSTS: side=np.maximum(side,np.maximum(np.exp(-((xx-a+1.5)/1.8)**2),np.exp(-((xx-b-1.5)/1.8)**2)))
side*=1-post
# where the barrier's bright top edge starts, column by column
foot=np.array([FOOT-10+int(np.argmax(l[FOOT-10:FOOT+8,x]>150)) for x in range(W)],np.float32)
foot=cv2.medianBlur(foot.reshape(1,-1),5)[0]
top=np.where(post[300]>.5,211,TOP).astype(np.float32)
mask=np.clip(yy-top[None],0,1)*np.clip(foot[None]-yy,0,1)
shade=np.ones((H,W),np.float32)
shade+=jt*.10-np.roll(jt,2,1)*.13-side*.34          # a fine lip at each joint, shadow beside the uprights
pl=l/np.maximum(cv2.GaussianBlur(l,(0,0),9),1)
shade=shade*(1-post)+post*np.clip(1+(pl-1)*.8,.45,1.5)
shade*=1-.30*np.exp(-np.clip(yy-top[None],0,99)/2.2)  # under the top rail
reach=np.clip(1-jt*.52-side*.55,0,1)
high=.5-jt*.14+post*.5
u8=lambda a:np.clip(a*255+.5,0,255).astype(np.uint8)
g3=lambda a:cv2.merge([a]*3)
m=np.vstack([g3(u8(mask)),g3(u8(shade*.5)),g3(u8(reach)),g3(u8(high))])
cv2.imwrite(out+'/panel.webp',im,[cv2.IMWRITE_WEBP_QUALITY,88])
cv2.imwrite(out+'/panel-map.webp',m,[cv2.IMWRITE_WEBP_QUALITY,86])
# daylight behind: the leaves and sky softened, joints brighter because light runs along them
clean=im.copy();hide=u8(np.clip(jt*1.6+post+side,0,1)*mask);clean=cv2.inpaint(clean,(hide>60).astype(np.uint8),3,cv2.INPAINT_TELEA)
soft=cv2.GaussianBlur(clean,(0,0),5).astype(np.float32)
soft=soft*(1-.45*jt[...,None])+255*.45*jt[...,None]
ga=mask*(1-post)*(1-.6*side)
cv2.imwrite(out+'/panel-glow.webp',np.vstack([np.clip(soft,0,255).astype(np.uint8),g3(u8(ga))]),[cv2.IMWRITE_WEBP_QUALITY,82])
w=cv2.imread(out+'/walls-26.webp')
if w.shape[1]==1200:
    b=cv2.resize(im[90:810,:],(int(1448*180/720),180),interpolation=cv2.INTER_AREA);x=(b.shape[1]-240)//2
    cv2.imwrite(out+'/walls-26.webp',np.hstack([w,b[:,x:x+240]]),[cv2.IMWRITE_WEBP_QUALITY,84])
print(len(R),'['+','.join(f'{a:.1f}' for a,k in R)+']','lean',max(abs(k) for a,k in R)*530)
