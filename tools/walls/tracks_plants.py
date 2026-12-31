"""The weeds on Tracks, leaf by leaf (7.99.896). The owner, of his own piece there: "Clean the Plants": the cut-out round them was fat and blocky, so a rim of bare concrete stood between
the leaves and the paint. How much of every dot is plant is worked out from the full photo (2304 across): leaves by their green, the dry stalks by brown and by thin dark stems.
usage: python3 tools/walls/tracks_plants.py      LAST for this wall's day map (after tracks_day.py). Only tracks-map.webp changes, and only round the plants"""
import os,sys,cv2,numpy as np
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..');P=R+'/docs/pieces/';G=lambda a,s:cv2.GaussianBlur(a,(0,0),s);sm=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
AREAS=((30,214,785,0),(222,240,846,1),(268,294,850,0),(424,500,806,0),(528,592,766,1),(868,892,848,0),(1168,1222,842,0),(1314,1370,812,1))   # where plants stand, in dots of the map: left, right, top, and 1 for a dry one
im=cv2.imread(P+'tracks.webp');H,W=im.shape[:2];f=im.astype(np.float32);b,g,r=cv2.split(f);l=f.mean(2);k=W/1448
gr=g-np.maximum(r*.96,b);ye=np.maximum(r,g)-b;wl=cv2.medianBlur(np.clip(ye,0,255).astype(np.uint8),61).astype(np.float32);base=G(cv2.medianBlur(l.astype(np.uint8),51).astype(np.float32),6)
# colour in a photo is softer than light and dark: green runs a few dots out over the pale concrete between the leaves. So a pale dot has to be much greener than a dark one to count
pale=sm(l/np.maximum(base,30),.62,1.0);leaf=sm(G(gr,.4)-pale*17,3,13);dry=sm(G(ye-wl,.5)-pale*15,10,24);thin=l-cv2.morphologyEx(l,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8));dark=sm(-thin,34,62)*sm(ye-wl,-2,8)
zone=np.zeros((H,W),np.float32);al=np.zeros((H,W),np.float32)
for x0,x1,y0,d in AREAS:
    s=np.s_[int(y0*k):int(866*k),max(0,int(x0*k)):int(x1*k)];zone[s]=1;a=np.maximum(np.maximum(leaf[s],dry[s]*(1 if d else .8)),dark[s])
    # pits and moss are dark or greenish as well: a crumb only counts if there is real plant in it (seed) and enough of it, and dark dots only where they touch plant
    seed=((G(gr,.8)[s]>13)|(G(ye-wl,.9)[s]>26)&(d>0)).astype(np.uint8);seed=cv2.morphologyEx(seed,cv2.MORPH_OPEN,np.ones((2,2),np.uint8));a=a*np.maximum(cv2.dilate(seed,np.ones((9,9),np.uint8)),(dry[s]>.5)*(d>0))
    n,lab,st,_=cv2.connectedComponentsWithStats(cv2.dilate((a>.38).astype(np.uint8),np.ones((5,5),np.uint8)));ok=np.zeros(n,np.float32)
    for c in range(1,n):ok[c]=st[c,4]>(150 if d else 110) and seed[lab==c].sum()>(14 if d else 22)
    al[s]=np.maximum(al[s],a*ok[lab])
# the dry stalk is as brown as the wall in places, so its stems are traced by hand (dots of the photo, and how far to each side to look)
PATHS=[([(888, 1249), (895, 1288), (896, 1309), (899, 1336), (897, 1356), (899, 1377)], 7), ([(862, 1322), (866, 1338), (883, 1353), (890, 1377)], 6), ([(900, 1338), (906, 1364), (912, 1377)], 5), ([(899, 1335), (912, 1344)], 6), ([(889, 1310), (891, 1327)], 5), ([(886, 1256), (891, 1264)], 7), ([(887, 1299), (895, 1287), (902, 1287)], 6), ([(231, 1274), (234, 1312)], 4)]
for q,w in PATHS:
    c=np.zeros((H,W),np.uint8);cv2.polylines(c,[np.int32(q)],False,1,1);near=1-sm(cv2.distanceTransform(1-c,cv2.DIST_L2,5),w*.7,w);zone[near>0]=1
    al=np.maximum(al,near*np.maximum(np.maximum(leaf,dry),np.maximum(dark,sm(base-l,34,62))))
al=np.clip(al*1.12,0,1);small=cv2.resize(al,(1448,1086),interpolation=cv2.INTER_AREA)
# the wall behind the leaves, so that no green or dark of a leaf gets into the light map beside it
bare=cv2.inpaint(im,cv2.dilate((al>.12).astype(np.uint8),np.ones((5,5),np.uint8)),5,cv2.INPAINT_TELEA);src=open(R+'/tools/walls/photo3.py').read().split('ims=[')[0].replace('QUALITY,86','QUALITY,60').replace('QUALITY,80','QUALITY,100')
T='/tmp/tracks_plants';os.makedirs(T,exist_ok=True);a=sys.argv;sys.argv=['photo3',T];ns={};exec(src,ns);sys.argv=a;ns['tracks'](cv2.resize(bare,(1448,1086),interpolation=cv2.INTER_AREA))
new=cv2.imread(T+'/tracks-map.webp').astype(np.float32);old=cv2.imread(P+'tracks-map.webp').astype(np.float32);h=1086
z=G(cv2.resize(zone,(1448,h)),3)[...,None];z[866:]=0
yy,xx=np.mgrid[0:h,0:1448].astype(np.float32);box=np.clip((864-yy)/1.5+.5,0,1);out=old.copy()
for i in range(4):
    n=new[i*h:(i+1)*h] if i else np.repeat((255*box*(1-small))[...,None],3,2);out[i*h:(i+1)*h]=old[i*h:(i+1)*h]*(1-z)+n*z
cv2.imwrite(P+'tracks-map.webp',np.clip(out+.5,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,95])
if len(sys.argv)>1:cv2.imwrite(sys.argv[1],(al*255).astype(np.uint8))
