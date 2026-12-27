"""The Luton van from the owner's own pictures (190293.png by day, 190301.png by night) and his clip Handstyle-Street.mp4 (7.99.792).
usage: python3 tools/walls/lutonvan.py <day.png> <night.png> <folder with the clip's frames, 724 wide, 001.png on> [preview folder]
Writes luton.webp, luton-map.webp, dark-luton.webp (through dusk.py), luton-road.webp (three pictures on top of each other: what is left when the street lamp is out, where a passing car's white lights catch, and its red ones; how much lighter, r, kept as r/(1+r)), and the button picture on the end of the strip.
The white side of the box takes paint, and since 7.99.793 the nose above the cab, the strip between them and the cab itself, at the owner's word: "Not glass". Glass and its rubber, mirror, handle, rubbing strip, lights, bumper, arch and tyres don't. Rust, scratches and dirt are colour, not shape. The curls in the tarmac and on the cab door, and the ghost of writing on that door, are taken out."""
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
def puddle_mask(H,W,s=0):
    a=np.zeros((H,W),np.uint8);P=np.float32([(1089,994.5),(1097,987),(1130,984.8),(1171,983),(1223,979.6),(1280,978),(1320,977.2),(1460,976.6),(1460,1001.4),(1394,1003),(1366,1005.6),(1320,1005.6),(1251,1007.6),(1186,1011.6),(1146,1012.4),(1114,1004)]);cv2.fillPoly(a,[np.int32(np.round(P*256))],255,cv2.LINE_AA,8);r=np.random.default_rng(9);f=lambda a,b:(lambda q:q/q.std())(cv2.GaussianBlur(r.standard_normal((H,W)).astype(np.float32),(0,0),sigmaX=a,sigmaY=b));yy,xx=np.mgrid[0:H,0:W].astype(np.float32);return cv2.remap(G(a,.6),xx,yy+1.0*f(9,3)+.7*f(2.2,1.2),cv2.INTER_LINEAR)/255   # tarmac has no ruled edge
def puddle(im,day,k):
    """The puddle by the front wheel. In his night picture two street lamps shone in it that are nowhere in the street ("The reflection from the puddle at night under the front wheel is wrong"). It is a mirror: a thing standing on the road shows as far below its foot as it stands above it. The tyre's foot is at 936.5; the shop front's is at 775, and it is only seen where the van isn't in the way, right of the tyre"""
    H,W=im.shape[:2];m=puddle_mask(H,W);yy,xx=np.mgrid[0:H,0:W].astype(np.float32);r=np.random.default_rng(5);w1=cv2.GaussianBlur(r.standard_normal((H,W)).astype(np.float32),(0,0),sigmaX=11,sigmaY=1.6);w1/=w1.std()
    f=G(im,1.);X=xx+.55*w1;near=cv2.remap(f,X,2*936.5-yy+.8*w1,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);far=cv2.remap(f,X,2*775-yy+.8*w1,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    d=2*936.5-yy;half=np.sqrt(np.clip(75.5**2-(d-861.5)**2,0,None));tyre=1/(1+np.exp(np.clip((np.abs(X-1254)-half)/.9,-30,30)))        # the wheel's own round
    see=1/(1+np.exp(np.clip(-(X-1338)/2.2,-30,30)))*(1-tyre);dark=np.float32([17,17,18] if k else [36,38,41])*(1+.05*w1+.22*np.clip((1175-xx)/90,0,1))[...,None]   # left of the tyre you look under the van
    ref=near*tyre[...,None]+far*.80*(see*(1-tyre))[...,None]+dark*((1-see)*(1-tyre))[...,None]
    ref=cv2.GaussianBlur(ref,(0,0),sigmaX=.8,sigmaY=1.9)*.78+np.float32([5,4.5,4] if k else [17,17,17])
    lit=np.clip((day.astype(np.float32).mean(2)-104)/30,0,1)*(xx<1385)*(((xx-1257)/11)**2+((yy-1005)/5)**2<1.4)+np.clip((day.astype(np.float32).mean(2)-100)/30,0,1)*((yy>1001)&(xx>1318)&(xx<1372));lit=G(np.clip(lit,0,1),.5)                 # paper and leaves in it stay
    keep=day.astype(np.float32)*(np.float32([.26,.25,.27]) if k else 1);ref=ref*(1-lit[...,None])+keep*lit[...,None]
    out=im.astype(np.float32)*(1-m[...,None])+ref*m[...,None]
    if k:   # their glow on the wet tarmac below it
        a=np.exp(-((xx-1262)/74)**2-((yy-1046)/40)**2)*np.clip((yy-1009)/5,0,1);g=out.mean(2,keepdims=True);out=out*(1-a[...,None])+np.minimum(out,g*np.float32([1.10,1.0,.93]))*a[...,None]
    return np.clip(out,0,255).astype(np.uint8)
raw=clean(cv2.imread(day)[:,:,:3]);H,W=raw.shape[:2];im=puddle(raw,raw,0)
# the white sheet, between its four strips
q=np.float32([(89.3,311.6),(1001.6,319.6),(1001.6,741.6),(89.3,741.2)]);m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[np.int32(np.round(q*256))],255,cv2.LINE_AA,8);m=m.astype(np.float32)/255
def poly(P,v=255):
    a=np.zeros((H,W),np.uint8);cv2.fillPoly(a,[np.int32(np.round(np.float32(P)*256))],v,cv2.LINE_AA,8);return a.astype(np.float32)/255
nose=poly([(1016.4,304.6),(1028,307),(1045,311.8),(1061.4,318),(1071.2,323),(1079.4,330.6),(1087.6,342.2),(1097.6,358),(1109.3,375.5),(1119.3,393),(1127.6,408),(1136,427),(1141,440.2),(1143,452),(1142.6,465),(1137.6,484),(1135,490.6),(1128.3,495.2),(1111.7,492.4),(1075,488),(1028,484.6),(1016.4,484)])
cab=poly([(1016.4,495.5),(1080,496.4),(1127,499.6),(1140,504),(1150.4,511.4),(1151.6,516.6),(1169,533.6),(1199,564.6),(1229,599.6),(1251,622.6),(1264.6,639.6),(1280,641),(1287,642.6),(1308,655),(1331.4,669.6),(1351.4,685.8),(1369.2,701.6),(1381,712.6),(1387.6,721.6),(1376,721),(1349,719.2),(1351,729),(1360,744),(1371,761.6),(1384,765.8),(1399,767),(1398.8,778.4),(1331.6,779.8),(1328,778.6),(1320.6,771.4),(1308.6,764.4),(1290.4,759.2),(1272,757.8),(1250,758.4),(1231.4,763),(1215,771.6),(1201,783.6),(1188.8,801),(1178.4,825),(1172,828),(1163.4,861),(1161.4,870.6),(1112,870.2),(1020,870.4),(1012.6,865.6),(1009,858.6),(1009,770),(1016.4,768)])
off=np.maximum.reduce([poly([(1040,524),(1042,515),(1050,510.8),(1084,511.8),(1112,515.4),(1132,519.2),(1142.6,523.8),(1161,541),(1185,567),(1207,592),(1217,595.6),(1225.6,598.6),(1230,607),(1231.6,621.6),(1239,629),(1245.4,639.4),(1250,645.6),(1252.8,658),(1249,665.2),(1176,664.8),(1167,660.2),(1161,652.2),(1155.4,648.4),(1146,649.2),(1068,646.2),(1059,641),(1054,630.6)]),   # glass, its rubber, the mirror and its foot
    poly([(1040.6,673),(1057,670.4),(1076,670.6),(1080.2,676),(1080.2,688),(1076,692.8),(1058,692.8),(1041,691.8)]),
    poly([(1022.6,785),(1177,785),(1173.4,794.6),(1166.4,798.4),(1025,799)]),poly([(1271,699.6),(1274,697.2),(1296,697.2),(1298.4,700.4),(1298.4,708.4),(1296,711.4),(1274,711.4),(1271,708.6)])])
strip=poly([(1001.6,318.6),(1016.4,318.6),(1016.4,768),(1001.6,768)]);box=m;more=np.maximum(np.maximum(nose,cab),strip)*(1-off)
l=im.astype(np.float32).mean(2);big=G(l*m,46)/np.maximum(G(m,46),.02);light=np.clip(big/np.percentile(big[m>.9],70),.80,1.05)
loc=G(l*m,16)/np.maximum(G(m,16),.02);hp=(l-G(l*m,5)/np.maximum(G(m,5),.02))/np.maximum(loc,40)*(cv2.erode(m,np.ones((3,3),np.uint8))>.95)
hole=np.clip(-G(hp,.7)*.7-.06,0,1);tip=np.clip(G(hp,.8)*.32-.05,0,.4);shade=light*np.clip(1+G(hp,.6)*.30,.7,1.2);reach=1-hole*.75;high=.5+tip*.4
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);r=np.hypot((xx-224)/13,(yy-658)/17);shade*=1-.10*np.exp(-((xx-219)/9)**2-((yy-654)/14)**2)+.05*np.exp(-((xx-230)/9)**2-((yy-664)/13)**2)   # the one dent
edge=cv2.distanceTransform((m>.5).astype(np.uint8),cv2.DIST_L2,5);shade*=1-.26*np.exp(-edge/3.2)*np.clip(1-(yy-330)/500,.45,1)
# nose and cab: bent sheet metal. Its own light and shade stay on the paint, the shut lines are grooves; road dirt is brown, and is colour, not shade
sat=np.clip((G(im[...,2].astype(np.float32)-im[...,0],2.5)-16)/16,0,1);w=np.maximum(nose,cab)*(1-off);l3=G(l*w,3)/np.maximum(G(w,3),.02)
ref=np.percentile(l3[(w>.9)&(sat<.1)],62);cl=np.clip(l3/ref,.62,1.07);cl=cl*(1-sat)+np.clip(.97-.10*np.clip((yy-800)/70,0,1),.8,1)*sat
nb=G(l*w,6)/np.maximum(G(w,6),.02);dk=np.clip((nb-G(l,.6))/np.maximum(nb,40)-.16,0,.6)/.6*(w>.5)
n_,lab,st,_=cv2.connectedComponentsWithStats((dk>.12).astype(np.uint8));lines=np.zeros(n_,np.float32);lines[1:]=(np.maximum(st[1:,2],st[1:,3])>=26);seam=G(dk*lines[lab],.6)   # long and thin: a shut line. Specks of dirt are not
hx=(l-G(l*w,5)/np.maximum(G(w,5),.02))/np.maximum(nb,40)*(cv2.erode(w,np.ones((3,3),np.uint8))>.95)*(1-sat)
e2=cv2.distanceTransform((w>.5).astype(np.uint8),cv2.DIST_L2,5)
s2=cl*np.clip(1+G(hx,.7)*.25,.8,1.15)*(1-.62*np.clip(seam*1.5,0,1))*(1-.16*np.exp(-e2/2.2));r2=1-.72*np.clip(seam*1.4,0,1);h2=.5-.30*np.clip(seam*1.3,0,1)
# the strip: worn aluminium with its row of rivets
ls=G(l,.7);ms=np.median(l[330:760,1003:1015]);s3=np.clip(.90+.55*(ls-ms)/ms,.45,1.12);hp3=np.clip((G(l,.8)-G(l,4))/ms,-1,1);r3=1-np.clip(-hp3*1.5,0,.6);h3=.5+np.clip(hp3,-.3,.3)
shade=shade*box+s2*w*(1-box)+s3*strip*(1-box)*(1-w)+(1-np.clip(box+w+strip,0,1));reach=reach*box+r2*w*(1-box)+r3*strip*(1-box)*(1-w)+(1-np.clip(box+w+strip,0,1));high=high*box+h2*w*(1-box)+h3*strip*(1-box)*(1-w)+.5*(1-np.clip(box+w+strip,0,1))
m=np.maximum(box,more)
z=np.clip(G(cv2.dilate((m>.02).astype(np.float32),np.ones((9,9),np.uint8)),1.5),0,1);shade=1+(shade-1)*z;reach=1+(reach-1)*z;high=.5+(high-.5)*z
cv2.imwrite(P+'luton.webp',im,[cv2.IMWRITE_WEBP_QUALITY,90]);cv2.imwrite(P+'luton-map.webp',np.vstack([g3(u8(a)) for a in (m,np.clip(shade*.5,0,1),np.clip(reach,.05,1),np.clip(high,0,1))]),[cv2.IMWRITE_WEBP_QUALITY,90])
n=puddle(clean(cv2.imread(night)[:,:,:3]),raw,1);cv2.imwrite('/tmp/luton-night.png',n)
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
pm=cv2.resize(cv2.dilate(puddle_mask(H,W),np.ones((5,5))),(still.shape[1],still.shape[0]),interpolation=cv2.INTER_AREA)[...,None]
def even(q):   # the stray lamps left holes in what the puddle catches: evened out along it
    a=pm[...,0];n_=cv2.GaussianBlur(np.median(q,2)*a,(0,0),sigmaX=34,sigmaY=3)/np.maximum(cv2.GaussianBlur(a,(0,0),sigmaX=34,sigmaY=3),.02);c=(q*pm).sum((0,1))/np.maximum(np.median(q,2)[...,None]*pm,0).sum();return q*(1-pm)+(np.minimum(n_,.9)[...,None]*c)*pm
wq=even(wq);rq=even(rq);car=np.vstack([pic(wq),pic(rq)]);cv2.imwrite(P+'luton-road.webp',np.vstack([lamp,car]),[cv2.IMWRITE_WEBP_QUALITY,90])
s=cv2.imread(P+'walls-24.webp')
if s is None:s=cv2.imread(P+'walls-24.webp')
cv2.imwrite(P+'walls-24.webp',np.hstack([s[:,:5520],cv2.resize(im[250:950,40:973],(240,180),interpolation=cv2.INTER_AREA)]),[cv2.IMWRITE_WEBP_QUALITY,86])
if pv:
    cv2.imwrite(pv+'/lu5.png',cv2.resize(np.vstack([im[800:1086,1000:],n[800:1086,1000:]]),None,fx=2.6,fy=2.6,interpolation=cv2.INTER_CUBIC))
    cv2.imwrite(pv+'/lu4.png',np.hstack([cv2.resize((im*(.25+.75*m[...,None])).astype(np.uint8)[285:885,990:1420],None,fx=2,fy=2),cv2.resize(g3(u8(np.clip(shade*.5,0,1)*m))[285:885,990:1420],None,fx=2,fy=2)]));cv2.imwrite(pv+'/lu1.png',np.vstack([im,t.astype(np.uint8)]));cv2.imwrite(pv+'/lu2.png',np.hstack([lamp,car[:h],car[h:]]));cv2.imwrite(pv+'/lu3.png',np.vstack([np.hstack([im[780:1080,300:820],n[780:1080,300:820]]),np.hstack([im[600:900,928:],n[600:900,928:]])]))
