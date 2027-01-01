"""The day's sunbeams out of the Underpass at night (7.99.902). His night picture still has the shaft of sun across the road and kerb at the left and a bright patch
beside the middle lettering, and no sun shines at night. Run it after under.py; it changes only dark-under.webp there, and reads it as it was in git.
usage: python3 tools/walls/under_beams.py [preview.png]"""
import os,subprocess,sys,cv2,numpy as np
H0=os.path.dirname(os.path.abspath(__file__));P=os.path.join(H0,'../../docs/pieces/');f4=np.float32;BEFORE='3a3aa85'
r=cv2.imdecode(np.frombuffer(subprocess.run(['git','show',BEFORE+':docs/pieces/dark-under.webp'],cwd=H0,capture_output=True,check=True).stdout,np.uint8),1);H,W=r.shape[:2];r=2*(r.astype(f4)/255)**2
d=cv2.resize(cv2.imread(P+'under.webp')[:,:,:3],(W,H),interpolation=cv2.INTER_AREA).astype(f4)/255;yy,xx=np.mgrid[0:H,0:W].astype(f4);u,v=xx/W*1200,yy/H*800
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def out(r,zone,x0,x1,q,s):
    n=cv2.GaussianBlur((d*r)@np.array([.11,.59,.30],f4),(0,0),s);a,b=int(x0/1200*W),int(x1/1200*W)
    base=np.percentile(n[:,a:b],q,axis=1);base=np.convolve(np.pad(base,4,'edge'),np.ones(9)/9,'valid')
    e=np.maximum(n/(base[:,None]*1.06+1e-4),1);return r/(1+(e-1)*zone)[...,None]
road=sm(606,614,v)*sm(40,90,u)*sm(520,300,u)*(1-sm(770,790,v))
road*=1-sm(372,382,u)*sm(446,436,u)*sm(688,694,v)*sm(718,712,v)   # the sheet of paper lying there
for s_,t in((5,1),(2.2,1),(1.2,.8)):r=out(r,road*t,60,470,38,s_)
patch=sm(246,256,v)*sm(352,338,v)*sm(572,584,u)*sm(668,656,u);
for s_ in(3.5,1.5):r=out(r,patch*(.7 if s_<2 else 1),520,680,40,s_)
# what is left of the patch is its colour: bring it to the colour of the wall on either side, row by row
n=cv2.GaussianBlur(d*r,(0,0),2);g=n@np.array([.11,.59,.30],f4);h=n/(g[...,None]+1e-4);a,b=int(520/1200*W),int(680/1200*W);w=cv2.GaussianBlur(np.median(h[:,a:b],axis=1).astype(f4),(1,31),0)
r=r*(1+(np.clip(w[:,None]/(h+1e-4),.6,1.6)-1)*patch[...,None])
w=sm(716,730,v)[...,None];r=r*(1-w)+cv2.GaussianBlur(r,(0,0),9,sigmaY=4)*w   # curly marks of the night picture in the tarmac; the day photo has real grain there
r=np.clip(r,0,2);cv2.imwrite(P+'dark-under.webp',np.round(np.sqrt(r/2)*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,92])
if sys.argv[1:]:cv2.imwrite(sys.argv[1],cv2.resize(np.clip(d*r*255,0,255).astype(np.uint8),(1200,800)))
