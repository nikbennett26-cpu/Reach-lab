# The tiled tunnel wall, from the painting app's own photo: python3 tools/walls/tunnel.py docs/pieces/tunnel.webp src/assets
# The photo is only 1448 wide, so a phone would show it soft. The tiles are a perfect grid: each face is enlarged on its own and the joints
# are drawn again sharp, in the photo's own colours. Ceiling, lamps and floor are the photo, enlarged, with their grain put back.
# Only the green tiles and the blue course take ink. Prints the joints in photo pixels for TUNNEL652 (05c).
# Since 7.99.736 the tiles have a real surface: python3 -I tools/walls/tunnel.py docs/pieces/tunnel.webp src/assets <folder>/square_tiles_03
# (Poly Haven Square Tiles 03, CC0; needs pip install OpenEXR). Its bumps, tile edges and sunken grout are laid on ours tile by tile; the green, the lamps and the floor are the photo's.
# It also writes docs/pieces/scan-tiles.webp, the same surface for the painting app.
import sys,cv2,numpy as np,OpenEXR
src=cv2.imread(sys.argv[1]).astype(np.float32);out=sys.argv[2]
P=21.333;X0=.43;Y0=253.9;TOP,BLUE,FOOT=236.6,809.6,848.0;rng=np.random.default_rng(7)
def smooth(h,w,s):return cv2.resize(rng.standard_normal((max(2,int(h/s)+2),max(2,int(w/s)+2))).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC)
SC=sys.argv[3];S=4096;T=S/18;cp=np.clip
D=cv2.imread(SC+'_diff_4k.jpg').astype(np.float32).mean(2);Z=cv2.imread(SC+'_disp_4k.png',-1).astype(np.float32);Z=(Z if Z.ndim==2 else Z[...,0])/65535
c=OpenEXR.File(SC+'_nor_gl_4k.exr').channels();c=c['RGB'].pixels if 'RGB' in c else np.dstack([c[q].pixels for q in 'RGB']);c=c.astype(np.float32)*2-1
D,Z,L=[np.roll(a,(-225,-224),(0,1)) for a in(D,Z,c[...,1]*.9-c[...,0]*.45)]      # a joint lies on 0, 0
FACE=np.zeros((S,S),np.float32);DOT=np.ones((S,S),np.float32);lo=np.quantile(Z,.03)
for i in range(18):
    for j in range(18):      # tile by tile: some sit a hair lower, and each has its own colour
        a=slice(round(i*T),round(i*T+T));b=slice(round(j*T),round(j*T+T));q=Z[a,b];FACE[a,b]=cp((q-lo)/(np.quantile(q[40:-40,40:-40],.25)-lo),0,1);DOT[a,b]=D[a,b]/np.median(D[a,b][40:-40,40:-40])
e=np.abs((np.arange(S)/T+.5)%1-.5);e=np.minimum(e[:,None],e[None]);FACE=np.maximum(FACE,cp((e-.050)/.018,0,1)).astype(np.float32)      # grout only at the edges: a tilted tile's low corner is still glaze
def surface(X,Y,k):
    """the scan at these spots of the photo, a tile of ours for a tile of the scan. k: photo dots to one dot of the source"""
    q=T/(P*k);u=((X-X0)/P%18*T).astype(np.float32);v=((Y-Y0)/P%18*T).astype(np.float32)
    f=lambda a:cv2.remap(cv2.GaussianBlur(a,(0,0),max(.3,q*.42)),u,v,cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
    return f(L),f(FACE),f(DOT)
def make(name,cx,y0,w,h,W):
    k=W/w;H=round(h*k);x0=cx-w/2
    X,Y=np.meshgrid((np.arange(W,dtype=np.float32)+.5)/k+x0-.5,(np.arange(H,dtype=np.float32)+.5)/k+y0-.5)
    base=cv2.remap(src,X,Y,cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REFLECT)
    # grain for the rough parts, as strong as the photo is busy there
    g=cv2.cvtColor(base,cv2.COLOR_BGR2GRAY);busy=cv2.blur(np.abs(g-cv2.GaussianBlur(g,(0,0),k*1.2)),(0|int(k*8)|1,)*2)
    n=cv2.GaussianBlur(rng.standard_normal((H,W)).astype(np.float32),(0,0),.75)*1.9
    rough=base+(n*np.clip(busy*.55,.5,5))[...,None]
    # tile faces: each one stretched a little from its own middle, so none of the old soft joint is left in it
    def cell(v,o,p):
        i=np.floor((v-o)/p);return o+(i+.14+((v-o)/p-i)*.72)*p
    inb=Y>=BLUE
    U=cell(X,X0,P);V=np.where(inb,BLUE+4+(Y-BLUE)/(FOOT-BLUE)*(FOOT-BLUE-8),np.where(Y<Y0,TOP+4+(Y-TOP)/(Y0-TOP)*(Y0-TOP-7),cell(Y,Y0,P)))
    face=cv2.remap(src,U.astype(np.float32),V.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
    chips=cv2.remap(src,X,Y,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
    chip=np.clip((chips.min(2)-105)/40,0,1)*inb*(Y<FOOT-3);face=face*(1-chip[...,None])+rough*chip[...,None]
    face*=(1+.006*n)[...,None]
    # joints: how far each point is from the nearest one, with a hair of wander so they are not ruled lines
    wob=smooth(H,W,k*9)*.055
    dx=(X-X0)/P;dx=(dx-np.round(dx))*P+wob
    ry=(Y-Y0)/P;dy=np.where(inb|(Y<Y0-P/2),99,(ry-np.round(ry))*P)
    for c in (BLUE-.3,TOP):dy=np.where(np.abs(Y-c)<np.abs(dy),Y-c,dy)
    dy=dy+wob*(np.abs(dy)<9)
    d=np.minimum(np.abs(dx),np.abs(dy));half=.92+.10*smooth(H,W,k*14);aa=.62/k+.12
    joint=np.clip((half-d)/aa*.5+.5,0,1)
    lit=cv2.cvtColor(face,cv2.COLOR_BGR2GRAY)/165
    gcol=np.where(inb[...,None],np.array([92,96,70.])*.80,np.array([50,66,46.])*1.02)*(np.clip(lit,.45,1.15)*(1+.10*smooth(H,W,k*1.4)))[...,None]
    gcol=np.where(inb[...,None],gcol*1.9,gcol)
    # the glaze rolls over at each edge: bright on the side facing the lamps, darker on the other
    ex=lambda q,a:np.exp(-((q-a)/.62)**2)
    roll=.10*ex(dy,1.75)+.05*ex(dx,1.75)-.10*ex(-dy,1.7)-.05*ex(-dx,1.7)
    face=face*(1+roll*(~inb))[...,None]
    tiles=face*(1-joint[...,None])+gcol*joint[...,None]
    m=np.clip((Y-TOP+.4)/.8,0,1)*np.clip((FOOT-Y+.4)/.8,0,1)
    # under the lamps the wall is in the photo's own shadow: ease the drawn tiles into it
    # the real surface: the joint is the scan's, sunken and gritty with its own ragged edges, and the glaze has its bumps. Not on the blue course: its tiles are another size
    sl,sf,sd=surface(X,Y,k);grn=(1-inb.astype(np.float32))*(Y>TOP+1)
    hold=cp(sf*1.25-.12,0,1);g2=np.array([50,66,46.])*1.04*(cp(lit,.45,1.15)*cp(sd*1.35,.55,1.5))[...,None]
    bump=1+cp(sl,-.9,.9)*.42*cp(sf*1.4-.3,0,1)+cp(sl,-1,1)*.16*(1-sf);dots=cp(sd,.75,1.25)**.22
    real=(face*(bump*dots)[...,None])*hold[...,None]+g2*bump[...,None]*(1-hold[...,None])
    tiles=tiles*(1-grn[...,None])+real*grn[...,None]
    img=rough*(1-m[...,None])+tiles*m[...,None]
    img=np.clip(img,0,255).astype(np.uint8)
    cv2.imwrite(f'{out}/photo-{name}.webp',img,[cv2.IMWRITE_WEBP_QUALITY,88])
    a=np.round(255*(1-np.clip((Y-TOP-.6)*k+.5,0,1)*np.clip((FOOT-.6-Y)*k+.5,0,1))).astype(np.uint8);z=a*0
    q=min(1,1100/max(W,H));M=cv2.resize(np.dstack([z,z,z,a]),None,fx=q,fy=q,interpolation=cv2.INTER_AREA)
    cv2.imwrite(f'{out}/mask-{name}.png',M,[cv2.IMWRITE_PNG_COMPRESSION,9])
    t=lambda v:round(float((v-y0+.5)*k),1)
    print(name,W,H,dict(p=round(P*k,3),x=round(float(((X0-x0+.5)*k)%(P*k)),2),y=t(Y0),top=t(TOP),blue=t(BLUE),foot=t(FOOT)))
make('tunnel',543,100,380,824,996)
make('tunnel-l',724,118,1195,830,1864)

# the painting app's: nine tiles, lined up with the joints of its own picture (scan in WALLS)
C=1536;a=int(9*T);R=lambda q:cv2.resize(q[:a+1,:a+1],(C,C),interpolation=cv2.INTER_AREA);f,l=R(FACE),R(L);s=l/l.std();lit=cp(.5+np.tanh(s/2.6)*2.6*.10-.13*(1-f),0,1);lit+=.5-lit[f>.9].mean()
u8=lambda q:cp(q*255+.5,0,255).astype(np.uint8);cv2.imwrite('docs/pieces/scan-tiles.webp',np.vstack([u8(.25+.34*f+.0),u8(lit)]),[cv2.IMWRITE_WEBP_QUALITY,48])
