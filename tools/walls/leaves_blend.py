"""The plants for the wild walls, modelled and lit in Blender (7.99.753). Everything is made here, no photo and nobody's model.
   python3.11 tools/walls/leaves_blend.py out.png [samples] [dots to a unit]   then   python3 tools/walls/leaves.py out.png
   One unit is 128 dots of the finished sheet (1024 x 768): a row of 8 ivy leaves, a row of 8 creeper leaves (five leaflets, hanging), a row of 8 tree leaves, a row of 8 weeds 3 units tall. Stalks at 64,12 of a cell, roots at 64,380."""
import bpy, sys, math, numpy as np
out=sys.argv[1]; N=int(sys.argv[2]) if len(sys.argv)>2 else 48; DOT=int(sys.argv[3]) if len(sys.argv)>3 else 256
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=N; sc.cycles.use_denoising=True; sc.cycles.max_bounces=6; sc.cycles.transmission_bounces=4; sc.view_settings.view_transform='Standard'
sc.render.film_transparent=True; sc.render.resolution_x=8*DOT; sc.render.resolution_y=6*DOT; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'; sc.render.image_settings.color_depth='16'
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c')); cam.data.type='ORTHO'; cam.data.ortho_scale=8; cam.location=(4,-3,20); sc.collection.objects.link(cam); sc.camera=cam
def lamp(kind,loc,rot,e,col,size=1):
    l=bpy.data.lights.new('l',kind); l.energy=e; l.color=col
    if kind=='SUN': l.angle=math.radians(size)
    o=bpy.data.objects.new('l',l); o.location=loc; o.rotation_euler=rot; sc.collection.objects.link(o)
lamp('SUN',(0,0,10),(math.radians(-38),math.radians(-30),0),3.3,(1,.95,.86),6); lamp('SUN',(0,0,-10),(math.radians(150),math.radians(18),0),1.5,(1,.97,.80),30)   # and a little from behind, through the leaves
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.62,.74,.86,1); w.node_tree.nodes['Background'].inputs[1].default_value=.62
def mat(name,rough,thru,bump=0,bs=60,spec=.5):
    m=bpy.data.materials.new(name); m.use_nodes=True; t=m.node_tree; n=t.nodes; b=n['Principled BSDF']; o=n['Material Output']; a=n.new('ShaderNodeVertexColor'); a.layer_name='Col'
    t.links.new(a.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=rough; b.inputs['Specular IOR Level'].default_value=spec
    tr=n.new('ShaderNodeBsdfTranslucent'); mx=n.new('ShaderNodeMixShader'); mx.inputs[0].default_value=thru; g=n.new('ShaderNodeMixRGB'); g.blend_type='MULTIPLY'; g.inputs[0].default_value=1; g.inputs[2].default_value=(1.5,1.55,.55,1); t.links.new(a.outputs[0],g.inputs[1]); t.links.new(g.outputs[0],tr.inputs[0]); t.links.new(b.outputs[0],mx.inputs[1]); t.links.new(tr.outputs[0],mx.inputs[2]); t.links.new(mx.outputs[0],o.inputs[0])
    if bump: z=n.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value=bs; z.inputs['Detail'].default_value=5; q=n.new('ShaderNodeBump'); q.inputs['Strength'].default_value=bump; q.inputs['Distance'].default_value=.02; t.links.new(z.outputs[0],q.inputs['Height']); t.links.new(q.outputs[0],b.inputs['Normal'])
    return m
IVY=mat('ivy',.56,.24,.18,55,.30); LEAF=mat('leaf',.50,.36,.30,70,.35); GRASS=mat('grass',.48,.34,.12,40,.35); STEM=mat('stem',.7,0,.6,45,.2)
def lin(c): c=np.asarray(c,float)/255; return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def mesh(V,F,C,m,smooth=True):
    me=bpy.data.meshes.new('m'); me.from_pydata([tuple(v) for v in V],[],[tuple(int(i) for i in f) for f in F]); me.update(); at=me.color_attributes.new('Col','FLOAT_COLOR','POINT'); at.data.foreach_set('color',np.concatenate([C,np.ones((len(C),1))],1).astype(np.float32).ravel())
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    me.materials.append(m); o=bpy.data.objects.new('o',me); sc.collection.objects.link(o)
def rot(ax,a): c,s=math.cos(a),math.sin(a); return np.array({'x':[[1,0,0],[0,c,-s],[0,s,c]],'y':[[c,0,s],[0,1,0],[-s,0,c]],'z':[[c,-s,0],[s,c,0],[0,0,1]]}[ax])
def segd(x,y,ax,ay,bx,by): dx,dy=bx-ax,by-ay; t=np.clip(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy),0,1); return np.hypot(x-ax-t*dx,y-ay-t*dy),t
def wob(x,y,s,r): p=r.uniform(0,6.28,6); return (np.sin(x*s+p[0]+1.7*np.sin(y*s*.7+p[1]))+np.sin(y*s*1.3+p[2]+1.3*np.sin(x*s*.9+p[3]))+.5*np.sin((x+y)*s*2.3+p[4]))/2.5
def disc(e,c,rings=46,n=220):  # points inside an outline given as a radius for every angle
    th=np.linspace(0,2*np.pi,n,endpoint=False); R=e(th); t=(np.arange(1,rings+1)/rings); X=np.concatenate([[c[0]],(c[0]+np.sin(th)[None]*R[None]*t[:,None]).ravel()]); Y=np.concatenate([[c[1]],(c[1]+np.cos(th)[None]*R[None]*t[:,None]).ravel()]); q=np.concatenate([[0],np.repeat(t,n)]); F=[(0,1+j,1+(j+1)%n) for j in range(n)]
    for i in range(rings-1):
        for j in range(n): a=1+i*n+j; b=1+i*n+(j+1)%n; F.append((a,a+n,b+n,b))
    return X,Y,q,F
def ivy(seed,young=False,red=False):   # tip along +Y (turned down when it is placed), stalk at 0,0, a leaf about 1 long
    r=np.random.default_rng(seed); s=r.uniform(.88,1.1); L=[(0,.74),(1.05*s,.60*r.uniform(.9,1.1)),(-1.05*s,.60*r.uniform(.9,1.1)),(2.10,.42*r.uniform(.9,1.15)),(-2.10,.42*r.uniform(.9,1.15))]; c=(0,.24)
    def e(th):
        a=(th+np.pi)%(2*np.pi)-np.pi; E=np.full_like(a,.25)
        for k,(t,l) in enumerate(L): d=np.abs((a-t+np.pi)%(2*np.pi)-np.pi); E=np.maximum(E,.24+(l-.24)*np.clip(1-d/(.86 if k==0 else .74),0,1)**.98)
        E-=.10*np.exp(-((np.pi-np.abs(a))/.42)**2); k=np.array([1,4,7,4,1.]); k/=k.sum(); 
        for _ in range(2): E=np.convolve(np.concatenate([E[-2:],E,E[:2]]),k,'same')[2:-2]
        return E*(1+.03*np.sin(a*9+seed))
    X,Y,q,F=disc(e,c); vein=np.zeros_like(X); near=np.full_like(X,9.)
    for t,l in L:
        ex,ey=math.sin(t)*l,c[1]+math.cos(t)*l; d,u=segd(X,Y,0,.02,ex,ey); vein=np.maximum(vein,np.exp(-(d/(.0125*(1.15-.75*u)))**2)); near=np.minimum(near,d/(.4+.6*u*0+.6))
        for k in np.linspace(.28,.82,5):
            for sg in(-1,1): bx,by=ex*k,.02+(ey-.02)*k; a=math.atan2(ex,ey-.02)+sg*.80; d2,u2=segd(X,Y,bx,by,bx+math.sin(a)*.24*l*(1.2-k),by+math.cos(a)*.24*l*(1.2-k)); vein=np.maximum(vein,.55*np.exp(-(d2/(.0060*(1.1-.7*u2)))**2))
    Z=.085*np.sin(np.clip(near/.16,0,1)*np.pi*.62)-.012*vein+.020*wob(X,Y,9,r)-r.uniform(.05,.24)*np.hypot(X,(Y-.3)*.7)**2+r.uniform(-.06,.05)*X
    Z-=.05*q**6*r.uniform(.2,1)
    b=np.array([[(52,92,38),(60,102,42),(46,82,36),(68,110,44)][seed%4],[(86,128,42),(98,136,50),(80,118,40),(92,130,46)][seed%4],[(92,60,34),(84,66,34),(98,52,36),(74,70,36)][seed%4]][2 if red else 1 if young else 0]); C=lin(b)[None]*(1+.24*wob(X,Y,14,r)+.14*wob(X,Y,31,r))[:,None]; pale=lin((156,172,112) if not young else (186,198,120)); v=np.clip(vein,0,1)[:,None]*.62; C=C*(1-v)+pale*v; C*=(1-.20*q[:,None]**8)
    return np.stack([X,Y,Z],1),F,np.clip(C,.002,1),IVY
def broad(seed,wide=.27,teeth=22,deep=.05,green=None):
    r=np.random.default_rng(seed); n=70; m=30; t=np.linspace(0,1,n); W=wide*np.sin(np.pi*np.clip(t,0,1)**.78)**.82*(1-.22*t)+.004; W=W*(1+deep*(((t*teeth)%1)-.5)*np.minimum(1,t*8)*np.minimum(1,(1-t)*8)); u=np.linspace(-1,1,m); X=(W[:,None]*u[None]); Y=(t[:,None]*np.ones(m)[None])-.012*np.abs(u)[None]; f=((Y-np.abs(X)*.72)*9.5); fr=f-np.floor(f); rid=np.abs(np.sin(np.pi*fr))
    Z=.022*rid*np.abs(u)**.4+r.uniform(.10,.42)*np.abs(X)-r.uniform(.02,.26)*t[:,None]**2+.016*wob(X,Y,8,r)+r.uniform(-.10,.10)*X*t[:,None]*2
    vein=np.maximum(np.exp(-(X/(.012*(1.1-.8*t[:,None])))**2),.55*np.exp(-(np.minimum(fr,1-fr)/.055)**2)); b=np.array(green or [(66,104,34),(78,118,38),(56,92,32),(88,126,42),(70,108,36),(98,120,40),(60,98,36),(82,114,34)][seed%8]); C=lin(b)*(1+.20*wob(X,Y,11,r)+.12*wob(X,Y,27,r))[...,None]; v=vein[...,None]*.42; C=C*(1-v)+lin((168,184,108))*v
    F=[(i*m+j,i*m+j+1,(i+1)*m+j+1,(i+1)*m+j) for i in range(n-1) for j in range(m-1)]; return np.stack([X,Y,Z],-1).reshape(-1,3),F,np.clip(C.reshape(-1,3),.002,1),LEAF
def put(g,at,s,M): V,F,C,m=g; mesh((V*s)@M.T+np.array(at),F,C,m)
def tube(P,R,col,m=STEM,k=8):
    P=np.array(P,float); T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]+1e-9; A=np.cross(T,[0,0,1.]); A/=np.linalg.norm(A,axis=1)[:,None]+1e-9; B=np.cross(T,A); th=np.arange(k)/k*2*np.pi; V=(P[:,None]+R[:,None,None]*(np.cos(th)[None,:,None]*A[:,None]+np.sin(th)[None,:,None]*B[:,None])).reshape(-1,3); n=len(P)
    F=[(i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j) for i in range(n-1) for j in range(k)]; mesh(V,F,np.repeat(lin(col)[None],len(V),0)*np.random.default_rng(3).uniform(.8,1.2,(len(V),1)),m)
def blade(root,h,az,arch,w,col,r,dry=0):
    n=34; t=np.linspace(0,1,n); d=np.array([math.cos(az),0,math.sin(az)]); up=h*(t-.42*arch*t**2.6); ot=h*arch*.62*t**2.1; P=np.array(root)+ot[:,None]*d+up[:,None]*np.array([0,1,0]); T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; tw=az+math.pi/2+r.uniform(-.7,.7)+t*r.uniform(-1.4,1.4); S=np.stack([np.cos(tw),0*t,np.sin(tw)],1); S-=(S*T).sum(1)[:,None]*T; S/=np.linalg.norm(S,axis=1)[:,None]; Nn=np.cross(S,T); W=w*(np.minimum(1,t*5)*.5+.5)*(1-t**2.4)+.0012
    V=np.concatenate([P-S*W[:,None]+Nn*W[:,None]*.45,P,P+S*W[:,None]+Nn*W[:,None]*.45]); F=[(k*n+i,k*n+i+1,(k+1)*n+i+1,(k+1)*n+i) for k in range(2) for i in range(n-1)]; c=lin(col)[None]*(1-.0*t)[:,None]; tip=lin((176,156,92)); q=np.clip((t-(.86-.75*dry))/.22,0,1)[:,None]; c=c*(1-q)+tip*q; c=c*(.55+.45*np.minimum(1,t*3.2))[:,None]; mesh(V,F,np.concatenate([c,c*1.35,c]),GRASS); return P
def cone(P,k,rad,col,m=LEAF,r=None,sz=.012):   # many small scales round a stalk: a seed head or a flower
    V=[];F=[];C=[]
    for i in range(k):
        u=i/k; p=np.array(P[int(u*(len(P)-1))]); a=i*2.4; R=rad*(1-u)**.7+.004; o=np.array([math.cos(a)*R,r.uniform(-.01,.01),math.sin(a)*R]); q=p+o; z=sz*r.uniform(.7,1.3); d=o/np.linalg.norm(o); up=np.array([0,1,0])*z*1.9; sd=np.cross(d,[0,1,0])*z; b=len(V); V+=[q-sd*.8,q+up*.4+d*z*.8,q+sd*.8,q+up]; F+=[(b,b+1,b+3),(b+1,b+2,b+3)]; C+=[lin(col)*r.uniform(.6,1.35)]*4
    mesh(np.array(V),F,np.clip(np.array(C),0,1),m,False)
def cell(i,row): return np.array([i%8+.5,-(row+.094),0.])
DOWN=rot('z',math.pi)
for i in range(8):
    r=np.random.default_rng(60+i); M=rot('z',r.uniform(-.16,.16))@rot('x',r.uniform(-.75,.45))@rot('y',r.uniform(-.75,.75))@DOWN; g=ivy(200+i,i>5); p=cell(i,0); put(g,p,.75,M); tube([p+[0,-.01,0],p+[.004,.03,-.03],p+[.01,.07,-.07]],np.array([.010,.008,.007]),(112,104,62))
CR=[(74,122,44),(88,138,50),(62,106,42),(80,130,46),(70,116,42),(98,148,56),(122,164,66),(176,166,66)]   # the last two: a young one and a yellowing one
for i in range(8):   # creeper: five toothed leaflets from one point, hanging like a hand
    r=np.random.default_rng(700+i); p=cell(i,1); c=p+np.array([r.uniform(-.02,.02),-.13,0]); tube([p+[0,.06,-.04],p+[.005,-.03,0],c],np.array([.008,.009,.010]),(134,110,66))
    for k,(t,l) in enumerate([(0,.68),(.58,.60),(-.58,.60),(1.18,.44),(-1.18,.44)]):
        t+=r.uniform(-.13,.13); g=broad(int(r.integers(1e6))*8,r.uniform(.21,.25),11,.10,tuple(np.array(CR[i])*r.uniform(.88,1.10))); put(g,c+np.array([math.sin(t)*.02,-math.cos(t)*.02,-.012*k+.03]),l*r.uniform(.92,1.06),rot('z',t)@rot('x',r.uniform(-.75,.25))@rot('y',r.uniform(-.55,.55))@DOWN)
for i in range(8):
    r=np.random.default_rng(90+i); M=rot('z',r.uniform(-.14,.14))@rot('x',r.uniform(-.5,.35))@rot('y',r.uniform(-.7,.7))@DOWN; p=cell(i,2); put(broad(300+i,r.uniform(.24,.31)),p,.82,M); tube([p+[0,-.02,0],p+[.0,.03,-.01],p+[.01,.075,-.03]],np.array([.011,.009,.008]),(110,112,58))
G=[(74,112,40),(88,124,46),(62,98,38),(102,130,52),(80,108,36)]
def stalk(P,r,big,wide,teeth,deep,cols,step,first=.08,w=.014,col=(104,112,62),tilt=.8):   # a stem with leaves in pairs, turned every way, so it reads as a bush and not as a drawing of one
    n=len(P); t=np.linspace(0,1,n); tube(P,w*(1-.65*t),col); L=np.linalg.norm(np.diff(P,axis=0),axis=1).sum(); k=max(3,int(L/step)); T=np.gradient(P,axis=0)
    for j in range(k):
        u=first+(1-first)*(j+r.uniform(0,.6))/k; q=min(n-1,int(u*(n-1))); a=math.atan2(T[q][1],T[q][0]); z=big*(1.05-.62*u)*min(1,.55+u*3)
        for sg in(-1,1):
            if r.random()<.08: continue
            t2=a-math.pi/2+sg*(1.05+r.uniform(-.35,.75)-.45*u); c=tuple(np.array(cols[int(r.integers(len(cols)))])*(1+.22*(u-.5))*r.uniform(.85,1.12)); put(broad(int(r.integers(1e6))*8,wide*r.uniform(.85,1.12),teeth,deep,c),P[q]+np.array([0,0,r.uniform(-.05,.09)]),z*r.uniform(.78,1.12),rot('z',t2)@rot('x',r.uniform(-tilt,tilt*.5))@rot('y',r.uniform(-tilt,tilt)))
    put(broad(int(r.integers(1e6))*8,wide,teeth,deep,cols[-1]),P[-1],big*.42,rot('z',r.uniform(-.4,.4))@rot('x',r.uniform(-.5,.3)))
def arch(X,Y,h,lean,z,r,n=26): t=np.linspace(0,1,n); return np.array([X+lean*.18,Y,z])+np.stack([lean*t**1.5+.014*np.sin(t*8+h*9),h*(t-.10*abs(lean)*t**3),.06*np.sin(t*4+h)],1)
for i in range(8):
    r=np.random.default_rng(500+i); X=i+.5; Y=-(3+2.969); root=lambda s=.05:(X+r.normal()*s,Y,r.normal()*s)
    if i in(0,1):
        tall=[2.35,1.45][i]
        for k in range([46,70][i]): h=tall*r.uniform(.35,1); az=r.uniform(0,2*math.pi); room=.40/abs(math.cos(az)+1e-3)/h/.62; blade(root(.07),h*1.12,az,min(r.uniform(.15,1.0),room),r.uniform(.008,.017),G[r.integers(5)],r,1.0 if r.random()<.20 else r.uniform(0,.35))
    elif i==2:
        for k in range(40): h=1.30*r.uniform(.4,1); az=r.uniform(0,6.28); blade(root(.07),h,az,min(r.uniform(.2,1.),.40/abs(math.cos(az)+1e-3)/h/.62),r.uniform(.008,.015),G[r.integers(5)],r,r.uniform(0,.6))
        for k in range(13): h=2.72*r.uniform(.60,1); az=r.uniform(0,6.28); a=min(r.uniform(.04,.34),.36/abs(math.cos(az)+1e-3)/h/.62); P=blade(root(.06),h,az,a,.0048,(158,146,92),r,.6); cone(P[int(len(P)*.82):],90,.026,(178,156,108),r=r,sz=.010)
    elif i==3:   # sow thistle: ragged leaves at the foot, forked stalks, small yellow heads and a few gone to seed
        for k in range(16): t2=r.uniform(-1.5,1.5); put(broad(int(r.integers(1e6))*8,.17,6,1.1,[(92,128,62),(80,116,56),(104,138,70)][k%3]),(X+t2*.06,Y+r.uniform(0,.28),r.uniform(-.1,.15)),min(.80,.46/abs(math.sin(t2)+1e-3))*r.uniform(.7,1),rot('z',-t2)@rot('x',r.uniform(-.6,.5))@rot('y',r.uniform(-.5,.5)))
        for k in range(5):
            h=2.45*r.uniform(.60,1); P=arch(X,Y,h,(-.30,.24,-.10,.32,.06)[k],r.uniform(-.1,.1),r); stalk(P[:int(26*.8)],r,.34,.15,5,1.0,[(96,130,64),(84,118,58)],.30,.12,.013,(112,126,76))
            for j in range(5):
                q0=P[int(25*r.uniform(.72,.98))]; q=q0+np.array([r.uniform(-.15,.15),r.uniform(.05,.20),r.uniform(-.05,.05)]); q[0]=np.clip(q[0],X-.44,X+.44); tube([q0,(q0+q)/2+[0,.01,0],q],np.array([.006,.005,.005]),(112,126,76)); cone([q+np.array([0,.03*v,0]) for v in np.linspace(0,1,5)],26,.022,(92,112,62),r=r,sz=.010)
                if j<3: cone([q+np.array([0,.03+.012*v,0]) for v in np.linspace(0,1,4)],60,.036,(232,196,44) if j<2 else (226,224,212),r=r,sz=.009)
    elif i in(4,6):   # nettles, a whole patch
        for k in range([12,14][i==6]): h=[1.85,1.25][i==6]*r.uniform(.5,1); stalk(arch(X+r.uniform(-.12,.12),Y,h,r.uniform(-.34,.34),r.uniform(-.35,.25),r),r,.30,.29,12,.45,[(66,106,42),(58,96,40),(78,118,48),(94,134,56)],.155,.06,.011)
    else:        # two leafy bushes: a round one, and a buddleia with grey green leaves and a few faded heads
        for k in range([16,14][i==7]):
            h=[1.35,1.95][i==7]*r.uniform(.4,1); l=r.uniform(-.42,.42); P=arch(X,Y,h,l,r.uniform(-.35,.25),r); stalk(P,r,[.23,.30][i==7],[.32,.14][i==7],[16,26][i==7],[.05,.08][i==7],[[(74,114,42),(88,130,50),(64,102,40),(110,150,62)],[(92,118,72),(80,106,64),(104,130,80)]][i==7],[.115,.15][i==7],.10,.012,(116,98,72))
            if i==7 and k%3==0: tip=P[-1]; cone([tip+np.array([l*.2*v,.30*v,0]) for v in np.linspace(0,1,8)],150,.030,(128,92,140) if k%2 else (126,100,84),r=r,sz=.010)
sc.render.filepath=out; bpy.ops.render.render(write_still=True); print('done')
