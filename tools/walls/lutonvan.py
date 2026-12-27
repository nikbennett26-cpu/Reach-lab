"""The Luton van from the owner's own pictures (190293.png by day, 190301.png by night) and his clip Handstyle-Street.mp4 (7.99.792).
usage: python3 tools/walls/lutonvan.py <day.png> <night.png> <folder with the clip's frames, 724 wide, 001.png on> [preview folder]
Writes luton.webp, luton-map.webp, dark-luton.webp (through dusk.py), luton-road.webp (three pictures on top of each other: what is left when the street lamp is out, where a passing car's white lights catch, and its red ones; how much lighter, r, kept as r/(1+r)), and the button picture on the end of the strip.
Only the white side of the box takes paint, as on the van before it. Rust, scratches and dirt are colour, not shape. The curls in the tarmac and on the cab door, and the ghost of writing on that door, are taken out."""
import sys,os,glob,cv2,numpy as np
H0=os.path.dirname(os.path.abspath(__file__));P=os.path.join(H0,'../../docs/pieces/');day,night,fr=sys.argv[1:4];pv=sys.argv[4] if len(sys.argv)>4 else None
G=lambda a,s:cv2.GaussianBlur(a.astype(np.float32),(0,0),s)
u8=lambda a:np.clip(a*255+.5,0,255).astype(np.uint8);g3=lambda a:cv2.merge([a]*3)
def clean(im,seed=792):
    H,W=im.shape[:2];f=im.astype(np.float32);r=np.random.default_rng(seed);n=G(r.standard_normal((H,W)),.7);n/=n.std()
    road=np.zeros((H,W),np.uint8);road[952:]=1;cv2.ellipse(road,(409,868),(82,82),0,0,360,0,-1);cv2.ellipse(road,(1254,862),(82,82),0,0,360,0,-1);road=G(road,2)
    door=np.zeros((H,W),np.uint8);cv2.fillPoly(door,[np.int32([(1050,726),(1240,726),(1176,772),(1160,785),(1050,785)])],1);cv2.fillPoly(door,[np.int32([(1050,801),(1168,801),(1160,852),(1050,852)])],1);door=G(door,1.2)
    out=f
    for m,k,s,keep,gr in((road,9,1.2,26,.055),(door,13,1.6,60,.016)):
        md=G(cv2.medianBlur(im,k),s);d=np.abs(f-md).mean(2);kp=np.clip((G(d,1.4)-keep*.5)/(keep*.5),0,1)*(1 if k==9 else 0)      # litter, the yellow lines and the puddle's lights stay sharp
        a=(m*(1-kp))[...,None];out=out*(1-a)+(md*(1+gr*n[...,None]))*a
    return np.clip(out,0,255).astype(np.uint8)
im=clean(cv2.imread(day)[:,:,:3]);H,W=im.shape[:2]
# the white sheet, between its four strips
q=np.float32([(89.3,311.6),(1001.6,319.6),(1001.6,741.6),(89.3,741.2)]);m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[np.int32(np.round(q*256))],255,cv2.LINE_AA,8);m=m.astype(np.float32)/255
l=im.astype(np.float32).mean(2);big=G(l*m,46)/np.maximum(G(m,46),.02);light=np.clip(big/np.percentile(big[m>.9],70),.80,1.05)
loc=G(l*m,16)/np.maximum(G(m,16),.02);hp=(l-G(l*m,5)/np.maximum(G(m,5),.02))/np.maximum(loc,40)*(cv2.erode(m,np.ones((3,3),np.uint8))>.95)
hole=np.clip(-G(hp,.7)*.7-.06,0,1);tip=np.clip(G(hp,.8)*.32-.05,0,.4);shade=light*np.clip(1+G(hp,.6)*.30,.7,1.2);reach=1-hole*.75;high=.5+tip*.4
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);r=np.hypot((xx-224)/13,(yy-658)/17);shade*=1-.10*np.exp(-((xx-219)/9)**2-((yy-654)/14)**2)+.05*np.exp(-((xx-230)/9)**2-((yy-664)/13)**2)   # the one dent
edge=cv2.distanceTransform((m>.5).astype(np.uint8),cv2.DIST_L2,5);shade*=1-.26*np.exp(-edge/3.2)*np.clip(1-(yy-330)/500,.45,1)
z=np.clip(G(cv2.dilate((m>.02).astype(np.float32),np.ones((9,9),np.uint8)),1.5),0,1);shade=1+(shade-1)*z;reach=1+(reach-1)*z;high=.5+(high-.5)*z
cv2.imwrite(P+'luton.webp',im,[cv2.IMWRITE_WEBP_QUALITY,90]);cv2.imwrite(P+'luton-map.webp',np.vstack([g3(u8(a)) for a in (m,np.clip(shade*.5,0,1),np.clip(reach,.05,1),np.clip(high,0,1))]),[cv2.IMWRITE_WEBP_QUALITY,90])
n=clean(cv2.imread(night)[:,:,:3]);cv2.imwrite('/tmp/luton-night.png',n)
sys.path.insert(0,H0);import dusk;t=dusk.main('luton','/tmp/luton-night.png')
# the clip: a still camera, so every change is light
S=lambda i:cv2.imread(f'{fr}/{i:03d}.png').astype(np.float32)
still=np.median(np.stack([S(i) for i in range(216,248,3)]),0)
w,h=362,272;sm=lambda a:cv2.resize(G(a,1.6),(w,h),interpolation=cv2.INTER_AREA)
low=np.mean([S(i) for i in(270,271,272)],0);r=np.clip(G(low,2.5)+.8,0,None)/(G(still,2.5)+.8);top=r[:100,:100].mean((0,1));share=np.clip((1-r)/.36,0,1);share[...,0]=np.minimum(share[...,0],share[...,1]);lamp=1-sm(share)
lamp=np.clip(lamp*255+.5,0,255).astype(np.uint8)
wb=np.zeros(still.shape[:2],np.float32);wh=np.zeros_like(still);rb=wb.copy();rd=np.zeros_like(still);D=G(still,1.6)+7
for i in range(84,172):
    d=G(S(i),1.6)-(D-7);b=d[...,0];k=b>wb;wb[k]=b[k];wh[k]=d[k]
    e=d[...,2]-1.3*np.maximum(b,0);k=e>rb;rb[k]=e[k];rd[k]=d[k]
rho=lambda a:np.clip(a-1.2,0,None)/D
wq=rho(wh)*np.clip((G(wb,1.5)-3)/5,0,1)[...,None];rq=rho(rd);rq[...,0]=0;rq[...,1]*=.7
pic=lambda q:np.clip(sm(q/(1+q))*255+.5,0,255).astype(np.uint8)
car=np.vstack([pic(wq),pic(rq)]);cv2.imwrite(P+'luton-road.webp',np.vstack([lamp,car]),[cv2.IMWRITE_WEBP_QUALITY,90])
s=cv2.imread(P+'walls-24.webp')
if s is None:s=cv2.imread(P+'walls-24.webp')
cv2.imwrite(P+'walls-24.webp',np.hstack([s[:,:5520],cv2.resize(im[250:950,40:973],(240,180),interpolation=cv2.INTER_AREA)]),[cv2.IMWRITE_WEBP_QUALITY,86])
if pv:
    cv2.imwrite(pv+'/lu1.png',np.vstack([im,t.astype(np.uint8)]));cv2.imwrite(pv+'/lu2.png',np.hstack([lamp,car[:h],car[h:]]));cv2.imwrite(pv+'/lu3.png',np.vstack([np.hstack([im[780:1080,300:820],n[780:1080,300:820]]),np.hstack([im[600:900,928:],n[600:900,928:]])]))
