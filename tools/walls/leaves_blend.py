"""The plants for the wild walls, modelled and lit in Blender (7.99.753). Everything is made here, no photo and nobody's model.
   python3.11 tools/walls/leaves_blend.py out.png [samples] [dots to a unit]   then   python3 tools/walls/leaves.py out.png
   One unit is 128 dots of the finished sheet (1024 x 768): two rows of 8 ivy leaves, a row of 8 tree leaves, a row of 8 weeds 3 units tall. Stalks at 64,12 of a cell, roots at 64,380."""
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
IVY=mat('ivy',.34,.16,.25,55,.55); LEAF=mat('leaf',.50,.36,.30,70,.35); GRASS=mat('grass',.48,.34,.12,40,.35); STEM=mat('stem',.7,0,.6,45,.2)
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
    b=np.array([[(28,58,24),(33,64,28),(26,50,26),(38,70,30)][seed%4],[(86,128,42),(98,136,50),(80,118,40),(92,130,46)][seed%4],[(92,60,34),(84,66,34),(98,52,36),(74,70,36)][seed%4]][2 if red else 1 if young else 0]); C=lin(b)[None]*(1+.24*wob(X,Y,14,r)+.14*wob(X,Y,31,r))[:,None]; pale=lin((156,172,112) if not young else (186,198,120)); v=np.clip(vein,0,1)[:,None]*.62; C=C*(1-v)+pale*v; C*=(1-.20*q[:,None]**8)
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
for i in range(16):
    r=np.random.default_rng(60+i); M=rot('z',r.uniform(-.16,.16))@rot('x',r.uniform(-.55,.40))@rot('y',r.uniform(-.55,.55))@DOWN; g=ivy(200+i,i in(12,13,15),i==14); p=cell(i,i//8); put(g,p,.75,M); tube([p+[0,-.01,0],p+[.004,.03,-.03],p+[.01,.07,-.07]],np.array([.010,.008,.007]),(112,104,62))
for i in range(8):
    r=np.random.default_rng(90+i); M=rot('z',r.uniform(-.14,.14))@rot('x',r.uniform(-.5,.35))@rot('y',r.uniform(-.7,.7))@DOWN; p=cell(i,2); put(broad(300+i,r.uniform(.24,.31)),p,.82,M); tube([p+[0,-.02,0],p+[.0,.03,-.01],p+[.01,.075,-.03]],np.array([.011,.009,.008]),(110,112,58))
G=[(74,112,40),(88,124,46),(62,98,38),(102,130,52),(80,108,36)]
def nettle(root,h,r,s=1.,lean=0,green=(54,92,34)):
    n=30; t=np.linspace(0,1,n); P=np.array(root)+np.stack([lean*t**1.8+.012*np.sin(t*9+s*7),h*t,.05*np.sin(t*4)],1); tube(P,.017*s*(1-.7*t),(92,106,54)); k=int(h/.235)
    for j in range(k+1):
        u=.10+.90*j/k; p=P[int(u*(n-1))]; big=s*(.44*(1-u)**.6*min(1,.55+u*2.2)+.11); base=j*math.pi/2+r.uniform(-.3,.3)
        for e in (0,math.pi):
            az=base+e; droop=.55+.35*r.random()-.7*u; g=broad(int(r.integers(1e6))*8,.30,13,.42,green if u<.85 else (88,122,46)); M=rot('y',-az)@rot('z',-math.pi/2-droop*.9)@rot('y',r.uniform(-.3,.3)); put(g,p+np.array([math.cos(az),0,math.sin(az)])*.03*s,big,M)
        if u>.45 and j<k: 
            for e in(.8,3.9): az=base+e; Q=[p+np.array([math.cos(az)*.10*v,-.06*v*v,math.sin(az)*.10*v]) for v in np.linspace(0,1,5)]; cone(Q,16,.012*s,(128,142,80),r=r,sz=.009)
for i in range(8):
    r=np.random.default_rng(500+i); X=i+.5; Y=-(3+2.969); root=lambda s=.05:(X+r.normal()*s,Y,r.normal()*s)
    if i in(0,1,3):
        tall={0:2.55,1:1.75,3:2.35}[i]
        for k in range({0:34,1:44,3:38}[i]): h=tall*r.uniform(.45,1)**.8; az=r.uniform(0,2*math.pi); room=.40/abs(math.cos(az)+1e-3)/h/.62; blade(root(),h*1.12,az,min(r.uniform(.05,.75),room),r.uniform(.011,.022),G[r.integers(5)],r,1.0 if r.random()<(.32 if i==3 else .10) else r.uniform(0,.25))
    elif i==2:
        for k in range(26): h=1.55*r.uniform(.4,1); az=r.uniform(0,6.28); blade(root(),h,az,min(r.uniform(.1,.8),.40/abs(math.cos(az)+1e-3)/h/.62),r.uniform(.011,.019),G[r.integers(5)],r,r.uniform(0,.5))
        for k in range(9): h=2.72*r.uniform(.70,1); az=r.uniform(0,6.28); a=min(r.uniform(.02,.20),.36/abs(math.cos(az)+1e-3)/h/.62); P=blade(root(),h,az,a,.0055,(150,140,82),r,.5); cone(P[int(len(P)*.80):],70,.030,(176,150,96),r=r,sz=.013)
    elif i==4: nettle((X,Y,0),2.50,r,1.,.10)
    elif i==5:   # cow parsley: ferny at the foot, flat white heads on forked stalks
        for k in range(22): h=.95*r.uniform(.4,1); az=r.uniform(0,6.28); P=blade(root(.03),h,az,min(.8,.42/abs(math.cos(az)+1e-3)/h/.62),.004,(76,112,42),r); 
        for k in range(16):
            az=r.uniform(0,6.28); h=r.uniform(.25,1.0); q=np.array([X+math.cos(az)*r.uniform(.08,.30),Y+h,math.sin(az)*.25]); 
            for j in range(9): v=j/9; sg=1 if j%2 else -1; put(broad(int(r.integers(1e6))*8+1,.20,9,.5,(74,112,44)),q+np.array([math.cos(az)*v*.16,-.05*v,0]),.13*(1.1-v),rot('z',sg*(-1.2)+r.uniform(-.3,.3)-math.pi/2*0)@rot('x',r.uniform(-.6,.6)))
        for k in range(5):
            top=np.array([X+[-.30,-.12,.06,.22,.36][k]+r.uniform(-.03,.03),Y+[1.95,2.55,2.30,2.72,2.10][k],r.uniform(-.1,.1)]); P=[np.array([X,Y,0])*(1-v)**1+top*v+np.array([0,.10*math.sin(math.pi*v),0])-np.array([(top[0]-X)*.45*math.sin(math.pi*v),0,0]) for v in np.linspace(0,1,16)]; tube(P,np.linspace(.015,.006,16),(110,124,64))
            for j in range(11):
                a=j/11*6.28; R=.105 if j else 0; q=top+np.array([math.cos(a)*R,.075+.012*math.cos(a*2),math.sin(a)*R]); tube([top,(top+q)/2+[0,.004,0],q],np.array([.004,.003,.0025]),(120,134,72))
                V=[];F=[];C=[]
                for f in range(26): u=r.uniform(0,6.28); d=.034*math.sqrt(r.random()); c0=q+np.array([math.cos(u)*d,r.uniform(-.004,.010),math.sin(u)*d]); z=.0065; b=len(V); V+=[c0+[-z,0,0],c0+[0,z*.4,z],c0+[z,0,0],c0+[0,z*1.1,-z*.4]]; F+=[(b,b+1,b+2,b+3)]; C+=[lin((236,236,222))*r.uniform(.75,1)]*4
                mesh(np.array(V),F,np.array(C),LEAF,False)
    elif i==6:
        for k,(dx,h,l) in enumerate([(-.10,1.95,-.16),(.02,2.35,.03),(.12,1.65,.20)]): nettle((X+dx,Y,-.12*k),h,r,.86,l,[(60,98,36),(52,88,34),(70,106,40)][k])
    else:        # buddleia: thin arching woody stems, long grey-green leaves in pairs, purple cones at the ends
        for k in range(6):
            tx=[-.36,-.20,-.05,.12,.27,.38][k]; h=[1.75,2.25,2.62,2.45,2.05,1.55][k]; n=26; t=np.linspace(0,1,n); P=np.array([X,Y,0])+np.stack([tx*t**1.5,h*(t-.10*t**4),r.uniform(-.2,.2)*t],1); tube(P,.016*(1-.65*t),(118,98,70))
            for j in range(9):
                u=.16+.78*j/8; p=P[int(u*(n-1))]
                for e in(0,math.pi): az=j*1.57+e+r.uniform(-.3,.3); put(broad(int(r.integers(1e6))*8,.13,30,.08,(82,106,66)),p,.38*(1.12-.55*u),rot('y',-az)@rot('z',-math.pi/2-.10+.55*u-r.uniform(0,.5)))
            tip=P[-1]; Q=[tip+np.array([tx*.20*v,.34*v-.10*v*v,0]) for v in np.linspace(0,1,8)]; cone(Q,150,.036,(134,92,158) if k%3 else (120,84,96),r=r,sz=.012)
sc.render.filepath=out; bpy.ops.render.render(write_still=True); print('done')
