# The walk itself, for walker.py: python gait.py prints WALK. Hip, knee and foot angles of a measured human walk, fitted to his own leg lengths
# fit stride, hip height, foot roll and swing path so hip, knee and foot angles match a measured human walk
import numpy as np
from scipy.optimize import least_squares
from scipy.interpolate import CubicSpline as CS
l1,l2=np.hypot(33,103),np.hypot(-8,92)
ank=np.array([693,838.]);heel=np.array([683,865.]);ball=np.array([726,866.]);tip=np.array([746,862.])
rot=lambda d:np.array([[np.cos(np.radians(d)),np.sin(np.radians(d))],[-np.sin(np.radians(d)),np.cos(np.radians(d))]])
T=np.linspace(0,1,21)
HIP=np.array([29,28,25,21,16,11,6,1,-4,-8,-11,-10,-4,5,14,22,28,31,32,31,29.])-4
KN=np.array([5,10,15,17,16,13,10,8,7,9,13,22,35,49,58,60,54,41,24,9,5.])
FT=np.array([21,8,1,0,0,0,0,-1,-4,-10,-19,-34,-52,-60,-50,-33,-17,-2,10,18,21.])# foot against the ground
FT=np.where(FT<-46,-46-(-46-FT)*.35,FT)
per=lambda y:CS(T,np.r_[y[:-1],y[0]],bc_type='periodic')
ON=.62;G=np.linspace(0,1,41)[:-1]
def unpack(v):
    S,x0,h0,ha,hp,pr=v[:6];pf=per(np.r_[v[6:26],v[6]]);sw=v[26:].reshape(3,2);return S,x0,h0,ha,hp,pr,pf,sw
def piv(a):
    if a>0:return heel
    k=min(1,-a/40)**1.3;return ball+(tip-ball)*k
def foot(t,u):
    S,x0,*_,pf,sw=u;t=t%1
    def st(t):a=float(pf(t));v=piv(a);d=rot(a)@(ank-v);return np.array([x0-S*t+(v-heel)[0]+d[0]-(ank-heel)[0],d[1]])
    if t<=ON:return st(t)
    e=1e-3;a=st(ON);b=st(0);va=(a-st(ON-e))/e;vb=(st(e)-b)/e;ts=[ON]+[ON+(1-ON)*q for q in(.25,.5,.75)]+[1];P=np.vstack([a,sw,b]);return np.array([float(CS(ts,P[:,i],bc_type=((1,va[i]),(1,vb[i])))(t)) for i in(0,1)])
def leg(t,u):
    S,x0,h0,ha,hp,pr,pf,sw=u;J=foot(t,u)+np.array([-pr*np.cos(2*np.pi*(t-.02)),h0-ha*np.cos(4*np.pi*(t-hp))]);D=np.hypot(*J);over=max(0,D-(l1+l2-.3));D=min(D,l1+l2-.3)
    a=np.degrees(np.arctan2(J[0],J[1]));A=np.degrees(np.arccos((l1*l1+D*D-l2*l2)/(2*l1*D)));B=np.degrees(np.arccos((l1*l1+l2*l2-D*D)/(2*l1*l2)));return a+A,180-B,over,J
def low(t,u):
    a=float(u[6](t));f=foot(t,u);return max((f+rot(a)@(p-ank))[1] for p in(heel,ball,tip))
hc,kc,fc=per(HIP),per(KN),per(FT)
def res(v):
    u=unpack(v);r=[]
    for t in G:
        h,k,o,_=leg(t,u);r+=[(h-hc(t))*.8,(k-kc(t))*1.0,(u[6](t)-fc(t))*.45,o*4]
        if t>ON+.02:c=-low(t,u);r.append(max(0,3.5-c)*2 if t<.97 else 0)
    return np.array(r+list((v[:6]-V0[:6])/np.array([40,12,8,3,.05,.4]))+list(np.diff(v[6:26],2)*.08))
def start():
    v=np.r_[320,80,218,6,.02,5,FT[:-1],np.zeros(6)];u=unpack(v)
    w=[]
    for q in(.25,.5,.75):
        t=ON+(1-ON)*q;th=np.radians(hc(t));s=np.radians(hc(t)-kc(t));w+=[l1*np.sin(th)+l2*np.sin(s),l1*np.cos(th)+l2*np.cos(s)-218]
    v[26:]=w;return v
V0=start();s=least_squares(res,V0,max_nfev=40);v=s.x;u=unpack(v)
print('S %.0f x0 %.0f hip %.1f bob %.1f phase %.3f pelvis %.1f'%tuple(v[:6]),'cost',round(s.cost))
for t in np.arange(0,1,.1):h,k,o,_=leg(t,u);print('%.1f hip %4.0f/%4.0f knee %3.0f/%3.0f foot %4.0f/%4.0f over %.1f low %.1f'%(t,h,hc(t),k,kc(t),u[6](t),fc(t),o,-low(t,u)))
print('WALK='+repr([round(float(x),3) for x in v]))
