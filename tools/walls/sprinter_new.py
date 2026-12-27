# Run from sprinter.py: the owner's sharper picture of the same train, made clean. Numbers are in the first picture's dots; q turns them into this one's.
N_=cv2.imread(new).astype(np.float32);hh_,wh_=N_.shape[:2];q=wh_/W;Z=lambda a:int(round(a*q))
yh,xh=np.mgrid[0:hh_,0:wh_].astype(np.float32);yh/=q;xh/=q
# left over from the green screen it once stood on: only behind the glass of the two ends
for a0,a1 in((104,161),(200,272),(1920,1986),(2017,2072)):
    v=N_[Z(244):Z(347),Z(a0):Z(a1)];ex=v[...,1]-np.maximum(v[...,0],v[...,2]);k=np.clip(ex/6,0,1)[...,None];v[:]=v*(1-k)+(v.mean(2,keepdims=True)*.80+np.array([2,5,3],np.float32))*k
# the purple left of 937 was a shade lighter than right of it, in one straight line: brought together over a few panels
pu=(N_[...,2]>90)&(N_[...,0]>90)&(N_[...,1]<70);pu&=(yh>220)&(yh<455);med=lambda a,b:np.median(N_[pu&(xh>a)&(xh<b)&(yh>352)],0)
gl_,gr_=med(912,933),med(943,960);mid=np.sqrt(gl_*gr_);print('purple',gl_,gr_);k=np.where(xh<936.6,np.clip((xh-560)/376,0,1),np.clip((1390-xh)/450,0,1))
f=np.where((xh<936.6)[...,None],mid/gl_,mid/gr_)**k[...,None];w_=cv2.GaussianBlur(pu.astype(np.float32),(0,0),1.)[...,None];N_*=1+(f-1)*w_
# --- the web address: plain panel from just above it, rivets and all
z=q/3.947;zx=lambda a:880*q+a*z;zy=lambda a:340*q+a*z                       # read off a picture of 880..1260, 340..460
t=np.zeros((hh_,wh_),np.uint8);b_=(slice(int(zy(203)),int(zy(332))),slice(int(zx(262)),int(zx(1236))));sub=N_[b_]
t[b_]=((sub[...,1]>105)).astype(np.uint8);kk,ll,st_,_=cv2.connectedComponentsWithStats(t,8);t=np.isin(ll,[i for i in range(1,kk) if st_[i,4]>70]).astype(np.uint8)
t=cv2.dilate(t,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(13,13)));E=N_.copy()
def frm(y0,y1,dy,dx=0):
    a,b=int(zy(y0)),int(zy(y1));d=int(round(dy*z));e=int(round(dx*z));E[a:b,b_[1]]=N_[a-d:b-d,b_[1].start-e:b_[1].stop-e]
frm(213,268,82);frm(268,319,120.5)
def row(y0,y1,p):                                                          # a row of rivets the letters touch: the same row a few rivets along
    a,b=int(zy(y0)),int(zy(y1));bad=t[a:b].max(0)>0;p*=z
    for n in(1,-1,2,-2,3,-3,4,-4,5,-5):
        sh=int(round(n*p));xs=np.where(bad)[0];ok=xs[(~(t[a:b].max(0)>0))[xs-sh]];E[a:b,ok]=N_[a:b,ok-sh];bad[ok]=False
row(194,213,40.6);row(319,333,40.6)
lo=lambda a:cv2.GaussianBlur(a,(0,0),22);kn=lo((1-t).astype(np.float32));base=lo(N_*(1-t[...,None]))/np.maximum(kn,.02)[...,None];S_=cv2.GaussianBlur(t.astype(np.float32),(0,0),1.6)[...,None]
E=E-lo(E)+base;N_=N_*(1-S_)+E*S_
# --- the logo and the words beside it: the same panel one and two bays along
def off(x):                                                                  # how far apart two bays' rivets are
    s_=N_[Z(350):Z(365)].mean(2);s_=s_-cv2.GaussianBlur(s_,(0,0),14);A_=s_[:,Z(x)-16:Z(x)+40];best=max(range(Z(108),Z(126)),key=lambda d:float((A_*s_[:,Z(x)-16-d:Z(x)+40-d]).sum()));return best
c1=1671.5;o1=off(c1);o2=off(1790);print('bays',o1/q,o2/q)
bay=N_.copy();r_=slice(Z(364),Z(446));a=Z(1574);bay[r_,a:a+o1]=N_[r_,a-o1:a];m_=a+o1;n_=min(o2,Z(1822)-m_);bay[r_,m_:m_+n_]=bay[r_,m_-o2:m_-o2+n_]
a_=np.clip(np.minimum(np.minimum(xh-1574.5,min(1816,(m_+n_)/q-1)-xh)/2.5,np.minimum(yh-367.5,443-yh)/1.5),0,1)[...,None];N_=N_*(1-a_)+bay*a_
T=cv2.resize(N_,(W,H),interpolation=cv2.INTER_AREA);C=np.where(al[...,None]>.9,T,C)     # the train going by gets the new colours, cut out as before
# both doorways as wide as each other, as below
mh=xh.copy()
for a0,a1,b0,b1,pad in((191,289,193,287,9),(1910.5,1995.5,1906,2000,9)):
    s_=(xh>=b0-pad)&(xh<=b1+pad)&(yh>=219)&(yh<456);mh[s_]=np.interp(xh[s_],[b0-pad,b0,b1,b1+pad],[b0-pad,a0,a1,b1+pad])
HI=cv2.remap(N_,(mh*q).astype(np.float32),(yh*q).astype(np.float32),cv2.INTER_CUBIC)
