# Every pen modelled from its measurements. y is mm down from the tip, like the pictures. Modes: A finished, D matt white (how light falls), G wet black (where it shines)
import sys;sys.path.insert(0,'/home/claude/blender')
from kit import *
import cv2
SIZE=dict(eptneedle1=(12.2,134.0,6.1),eptbullet3=(14.6,141.0,7.3),otr4001e=(23.4,103.8,11.7),eptchisel8=(19.4,118.4,9.7),bpm85=(22.4,142.1,11.15),tippex=(27.6,117.6,13.85),otr8001=(31.4,75.8,15.7),eptm05=(25.6,107.4,12.8),white56=(21.6,67.6,10.8),stick13=(21.6,125.2,10.8),stickcap=(21.6,125.2,10.8))
MODE='A';H=0;OX=0
def M(kind):
    if MODE=='D':return mat('d',(.8,.8,.8),.9,spec=0)
    if MODE=='G':return mat('g',(0,0,0),.16,spec=.6)
    return dict(black=lambda:mat('black',(.019,.019,.021),.24,coat=.2,wear=.05),satin=lambda:mat('satin',(.021,.021,.022),.40,wear=.07),alu=lambda:metal('alu',(.62,.60,.57),14),alu2=lambda:metal('alu2',(.60,.61,.62),3),
      white=lambda:mat('white',(.80,.80,.79),.26,coat=.2,wear=.03),cream=lambda:mat('cream',(.72,.67,.58),.42,wear=.08),milk=lambda:mat('milk',(.70,.69,.64),.30,coat=.15,wear=.06),blue=lambda:mat('blue',(.004,.042,.44),.26,coat=.3,wear=.06),steel=lambda:chrome('steel',.12),felt=lambda:mat('felt',(.02,.02,.02),.95,spec=.1),line=lambda:mat('line',(.62,.62,.60),.5))[kind]()
def metal(name,col,grain):
    "satin aluminium: a soft pale room to each side, darker straight ahead; grain runs round the barrel"
    m=mat(name,col,.36,1);n=m.node_tree;b=n.nodes['Principled BSDF'];g=n.nodes.new('ShaderNodeNewGeometry');sp=n.nodes.new('ShaderNodeSeparateXYZ');n.links.new(g.outputs['Normal'],sp.inputs[0]);a=n.nodes.new('ShaderNodeMath');a.operation='MULTIPLY_ADD';a.inputs[1].default_value=.5;a.inputs[2].default_value=.5;n.links.new(sp.outputs[0],a.inputs[0]);r=n.nodes.new('ShaderNodeValToRGB');r.color_ramp.interpolation='B_SPLINE';e=r.color_ramp.elements
    st=[(0,.05),(.08,.13),(.20,.30),(.33,.46),(.48,.27),(.62,.17),(.76,.24),(.88,.30),(.95,.10),(1,.04)]
    while len(e)<len(st):e.new(.5)
    for q,(p,c) in zip(e,st):q.position=p;q.color=(c*1.35*col[0],c*1.35*col[1],c*1.35*col[2],1)
    n.links.new(a.outputs[0],r.inputs[0]);tc=n.nodes.new('ShaderNodeTexCoord');mp=n.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1.2,1.2,grain);nz=n.nodes.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=2.4;nz.inputs['Detail'].default_value=8;nz.inputs['Roughness'].default_value=.62;n.links.new(tc.outputs['Object'],mp.inputs[0]);n.links.new(mp.outputs[0],nz.inputs['Vector']);k=n.nodes.new('ShaderNodeMapRange');k.inputs[1].default_value=.3;k.inputs[2].default_value=.7;k.inputs[3].default_value=.78;k.inputs[4].default_value=1.22;n.links.new(nz.outputs[0],k.inputs[0]);mx=n.nodes.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs[0].default_value=1;n.links.new(r.outputs[0],mx.inputs[6]);cb=n.nodes.new('ShaderNodeCombineColor');[n.links.new(k.outputs[0],cb.inputs[i]) for i in range(3)];n.links.new(cb.outputs[0],mx.inputs[7]);n.links.new(mx.outputs[2],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=1;b.inputs['Base Color'].default_value=(col[0]*.45,col[1]*.45,col[2]*.45,1)
    q=n.nodes.new('ShaderNodeMapRange');q.inputs[3].default_value=.28;q.inputs[4].default_value=.48;n.links.new(nz.outputs[0],q.inputs[0]);n.links.new(q.outputs[0],b.inputs['Roughness']);return m
def front(img,rough,coat=.15,wear=.04,met=0):   # a picture laid on from straight ahead; W x H of the pen, 20 px to the mm
    if MODE!='A':return M('x')
    W_=SIZE[K][0];m=mat('front',rough=rough,coat=coat,wear=wear,metal=met);n=m.node_tree;tc=n.nodes.new('ShaderNodeTexCoord');sp=n.nodes.new('ShaderNodeSeparateXYZ');n.links.new(tc.outputs['Object'],sp.inputs[0]);cb=n.nodes.new('ShaderNodeCombineXYZ')
    for i,(o,mul,add) in enumerate(((0,10/W_,.5),(2,10/H,0))):q=n.nodes.new('ShaderNodeMath');q.operation='MULTIPLY_ADD';q.inputs[1].default_value=mul;q.inputs[2].default_value=add;n.links.new(sp.outputs[o],q.inputs[0]);n.links.new(q.outputs[0],cb.inputs[i])
    p=f'/home/claude/blender/out/tex-front-{K}.png';cv2.imwrite(p,img.clip(0,255).astype(np.uint8)[...,::-1]);t=n.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(p);n.links.new(cb.outputs[0],t.inputs[0]);n.links.new(t.outputs[0],n.nodes['Principled BSDF'].inputs['Base Color']);return m
def foil():   # mirror foil wrapped round the barrel: the bands of a room, read off the photo
    if MODE!='A':return M('x')
    m=mat('foil',(.10,.10,.105),.16,1);n=m.node_tree;b=n.nodes['Principled BSDF'];g=n.nodes.new('ShaderNodeNewGeometry');sp=n.nodes.new('ShaderNodeSeparateXYZ');n.links.new(g.outputs['Normal'],sp.inputs[0]);tc=n.nodes.new('ShaderNodeTexCoord');mp=n.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1,1,.22);nz=n.nodes.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=2.2;nz.inputs['Detail'].default_value=3;n.links.new(tc.outputs['Object'],mp.inputs[0]);n.links.new(mp.outputs[0],nz.inputs['Vector'])
    w=n.nodes.new('ShaderNodeMath');w.operation='MULTIPLY_ADD';w.inputs[1].default_value=.05;w.inputs[2].default_value=.475;n.links.new(nz.outputs[0],w.inputs[0]);a=n.nodes.new('ShaderNodeMath');a.operation='MULTIPLY_ADD';a.inputs[1].default_value=.5;n.links.new(sp.outputs[0],a.inputs[0]);n.links.new(w.outputs[0],a.inputs[2]);r=n.nodes.new('ShaderNodeValToRGB');e=r.color_ramp.elements
    st=[(0,40),(.05,95),(.12,150),(.19,120),(.25,72),(.30,120),(.35,214),(.41,188),(.455,120),(.48,52),(.52,56),(.56,140),(.66,158),(.73,112),(.775,58),(.815,120),(.87,182),(.92,120),(.96,70),(1,36)]
    while len(e)<len(st):e.new(.5)
    for q,(p,c) in zip(e,st):v=((c/255+.055)/1.055)**2.4;q.position=p;q.color=(v*.985,v,v*1.02,1)
    n.links.new(a.outputs[0],r.inputs[0]);n.links.new(r.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=1.05;return m
def tex(img,rough=.4,wear=.06):
    if MODE!='A':return M('x')
    m=mat('tex',rough=rough,wear=wear);n=m.node_tree;p=f'/home/claude/blender/out/tex-{K}.png';cv2.imwrite(p,img[::1,:,::-1]);t=n.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(p);n.links.new(t.outputs[0],n.nodes['Principled BSDF'].inputs['Base Color']);return m
def L(P,m,seg=192,**k):   # profile given from the tip down
    q=[(H-y,r) for y,r in P][::-1];q=[(q[0][0],.05)]+q+[(q[-1][0],.05)];return lathe('p',q,m,seg,ox=lambda z:OX,**k)
def tube(y0,y1,r0,r1,b=.3,n=5,mid=1):   # a turned part with softened ends
    t=np.linspace(0,hp,n);return [(y0+b*(1-math.cos(v)),r0-b+b*math.sin(v)) for v in t]+[(y0+(y1-y0)*q,r0+(r1-r0)*q) for q in np.linspace(0,1,mid+2)[1:-1]]+[(y1-b*(1-math.cos(v)),r1-b+b*math.sin(v)) for v in t[::-1]]
hp=math.pi/2
def dome(r,y0,y1,n=14):return [(y0+r*(1-math.cos(v)),r*math.sin(v)) for v in np.linspace(.06,hp,n)]+[(y1,r)]
NIBS=dict(eptchisel8=[(5.25,7.9),(5.15,.75),(5.3,.42),(5.6,.30),(13.8,.10),(14.1,.2),(14.22,.5),(14.25,7.9)],bpm85=[(7.35,12.5),(7.35,2.35),(7.5,2.0),(7.85,1.8),(14.3,.62),(14.7,.62),(14.92,.82),(14.98,1.2),(14.98,12.5)])
def wedge(k,y1,thick):
    o=prism([(x-SIZE[k][2],H-y) for x,y in NIBS[k]][::-1],-thick/2,thick/2,M('felt'),.07,5);return o
def foot(y1,r,b,n=10,sq=1.0):   # a turned bottom with a true round corner
    return [(y1-b*sq+b*sq*math.sin(v),r-b+b*math.cos(v)) for v in np.linspace(0,hp*.97,n)]
def prism(shape,y0,y1,m,bev=.04,seg=4,x=0):   # outline in x,z (mm) pushed from depth y0 to y1
    n=len(shape);V=[((x+a+OX)/10,y0/10,b/10) for a,b in shape]+[((x+a+OX)/10,y1/10,b/10) for a,b in shape];F=[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)];me=bpy.data.meshes.new('q');me.from_pydata(V,[],F);o=bpy.data.objects.new('q',me);bpy.context.scene.collection.objects.link(o);me.materials.append(m);bpy.context.view_layer.objects.active=o;bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT')
    for q in me.polygons:q.use_smooth=True
    if bev:b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=seg;b.limit_method='ANGLE';b.angle_limit=math.radians(50);o.modifiers.new('w','WEIGHTED_NORMAL')
    return o
def rrect(w,z0,z1,r,n=8):
    o=[]
    for cx,cz,a in((w-r,z1-r,0),(-w+r,z1-r,hp),(-w+r,z0+r,2*hp),(w-r,z0+r,3*hp)):o+=[(cx+r*math.cos(a+t),cz+r*math.sin(a+t)) for t in np.linspace(0,hp,n)]
    return o
def cut(o,tool):
    m=o.modifiers.new('c','BOOLEAN');m.object=tool;m.operation='DIFFERENCE';m.solver='EXACT';tool.hide_render=True;o.modifiers.move(len(o.modifiers)-1,0)
rib=lambda n,d,y0,y1:(lambda z,t:1-(d*max(0,math.sin(t*n))**.7*min(1,max(0,(H-z-y0)/.5),max(0,(y1-(H-z))/.5)) if y0<H-z<y1 else 0))
def noisy(h,w,s,seed):
    r=np.random.default_rng(seed);p=min(int(s*4)+2,w);n=r.normal(size=(h,w)).astype(np.float32);n=np.hstack([n[:,-p:],n,n[:,:p]]);n=cv2.GaussianBlur(n,(0,0),s)[:,p:-p];return n/n.std()
def label(h_mm,rad,base,under,seed,edge=1.0):   # printed or painted sleeve: chipped along its ends and where it is held
    s=14;h,w=int(h_mm*s),int(2*math.pi*rad*s);img=np.ones((h,w,3),np.float32)*np.array(base,np.float32)*255;y=np.arange(h)[:,None]/s*np.ones((1,w));d=np.minimum(y,h_mm-y);n=noisy(h,w,5,seed)+.7*noisy(h,w,1.6,seed+1)+.8*noisy(h,w,16,seed+2);ch=np.clip((n-2.0-d*.55/edge)*3,0,1)+np.clip((n-4.6)*3,0,1);return img,ch.clip(0,1)[...,None],y,(np.arange(w)[None]/w)*np.ones((h,1))
def build():
    k=K;W_=SIZE[k][0]
    if k=='eptneedle1':   # measured off Nik's side-on photo, 5.4 px to the mm: fibre point in a steel sleeve, long black nose in two steps, satin silver barrel
        L(dome(.46,.2,1.9),M('felt'));L([(1.55,.52),(1.65,.70),(1.8,.76),(4.6,.80),(5.2,.90),(5.8,1.15),(6.2,1.45),(6.7,1.55)],M('steel'),96)
        L([(6.2,1.7),(6.3,2.25),(6.55,2.42)]+[(6.9+13.1*q,2.46+1.32*q) for q in np.linspace(0,1,8)]+[(20.2,3.7)],M('black'));L(tube(19.9,26.9,4.28,4.62,.45),M('black'));L([(26.5,4.6),(26.6,5.05),(26.9,5.36),(27.4,5.46)]+[(37.9,5.5),(38.2,5.44)],M('black'));L(tube(38.25,130.6,5.5,5.5,.1),M('alu2'));L([(130.5,5.3),(130.7,5.42)]+foot(133.7,5.44,1.5),M('white'))
    if k=='eptbullet3':   # an empty: clear hard barrel, black neck and end, the valve showing inside
        L(dome(2.02,0,8.4),M('felt'));L(tube(7.7,17.2,3.55,3.80,.35),M('black'));L([(16.9,3.8),(17.6,4.3),(18.4,4.8),(19.4,5.15),(20.2,5.28)]+tube(20.2,25.9,5.30,5.45,.02),M('black'));L(tube(25.8,30.2,6.88,6.88,.35),M('black'))
        if MODE!='A':L(tube(30.1,132.6,6.88,6.88,.05),M('x'))
        else:
            g=mat('clear',(.98,.985,.99),.03,0,1,1.46);g.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=1;bpy.context.scene.cycles.film_transparent_glass=True;bpy.context.scene.cycles.film_transparent_roughness=.2
            lathe('shell',[(H-y,r) for y,r in [(30.1,5.95),(30.1,6.86),(80,6.88),(129.2,6.88),(129.2,5.95),(80,5.95),(30.1,5.95)]],g,192,cap=False,ox=lambda z:OX)
            L(tube(30.0,34.6,4.4,4.4,.3),M('black'));L(tube(34.5,42.4,3.1,3.1,.3),M('milk'));L(tube(42.3,45.4,1.5,1.4,.2),M('black'))
        L(tube(128.7,132.6,6.90,6.86,.45),M('black'));L([(132.4,6.0),(133.1,6.18),(133.9,5.98),(134.8,5.75),(136.0,5.60),(137.4,5.54)]+foot(140.5,5.52,1.9),M('black'))
    if k=='otr4001e':   # measured off Nik's straight-on photo, 13.6 px to the mm: white collar, dome, facetted cap, black label, round foot
        L(dome(3.75,0,9.2),M('felt'));L(tube(8.45,15.7,5.05,5.10,.45),M('white'))
        L([(15.3,4.9)]+[(15.4+.12*q,5.0+.5*q) for q in(0,1)]+[(24.2-8.6*math.sin(v),9.78*math.cos(v)**.86) for v in np.linspace(1.33,0,22)]+[(24.6,9.78)],M('white'),256)
        def fac(z,t):   # sixteen shallow flutes with a fine raised edge between them
            y=H-z;e=min(1,max(0,(y-24.2)/.35),max(0,(37.3-y)/.3));f=((t/(2*math.pi)*16+.25)%1);d=min(f,1-f);return 1+e*(-.012*math.cos(math.pi*(f-.5))**2+.012*math.exp(-(d/.045)**2))
        L([(24.0,9.6),(24.05,10.9),(24.2,11.12),(24.5,11.2)]+[(y,11.2) for y in np.linspace(24.8,36.9,8)]+[(37.15,11.15),(37.25,10.95)],M('white'),960,fn=fac)
        bb,ch,y,u=label(55.6,11.0,(.075,.075,.08),0,5,.55);th=((u-.75)*2*math.pi+math.pi)%(2*math.pi)-math.pi;xs=11*th;aa=lambda v:np.clip(v*14+.5,0,1)[...,None]
        def box(x0,x1,y0,y1,r):qx,qy=np.abs(xs-(x0+x1)/2)-(x1-x0)/2+r,np.abs(y-(y0+y1)/2)-(y1-y0)/2+r;return aa(r-np.hypot(np.maximum(qx,0),np.maximum(qy,0))-np.minimum(np.maximum(qx,qy),0))
        bb=bb*(1-ch)+np.array([205,204,200.])*ch;L(tube(37.1,92.7,11.02,11.02,.04),tex(bb.clip(0,255).astype(np.uint8),.30),uv=(H-92.7,H-37.1));L([(92.6,10.8),(92.7,10.98)]+[(92.9+10.4*math.sin(v),10.98*math.cos(v)) for v in np.linspace(0,hp*.985,26)],M('white'),256)
    if k=='eptchisel8':   # measured off Nik's photo, 6.5 px to the mm: square white felt, three frosted steps you can half see into, mirror foil barrel, grey ends
        wedge(k,7.4,4.4);s_=20;hh,ww=int(H*s_),int(W_*s_);X=(np.arange(ww)[None]+.5)/s_-W_/2+np.zeros((hh,1));Y=(np.arange(hh)[:,None]+.5)/s_+np.zeros((1,ww));sm=lambda v:np.clip(v*4+.5,0,1);ax=np.abs(X);v=np.full((hh,ww),186.)
        a1=(Y>=7)*(Y<15.6);v+=a1*(18*sm(3.7-ax)-10*sm(ax-4.6));sl=sm(.55-np.abs(ax-2.1))*sm(Y-9.9);v+=a1*(26*sl-34*sm(.12-np.abs(np.abs(ax-2.1)-.62))*sm(Y-9.7))
        a2=(Y>=15.6)*(Y<25.1);hw=4.3-2.3*np.clip((Y-16)/9,0,1);v+=a2*(26*sm(hw-ax)-14*sm(ax-hw)-14*sm(.8-ax)*sm(Y-20))
        a3=(Y>=25.1)*(Y<39.3);v+=a3*(20*sm(4.2-ax)*sm(ax-1.3)-16*sm(ax-6)-6*sm(1.2-ax))
        for q in(30.0,31.5,33.3,35.1):yc=q-.35*(ax/9.4)**2*-1;v+=a3*(38*np.exp(-((Y-yc)/.13)**2)-26*np.exp(-((Y-yc-.35)/.22)**2))
        for q in(-7.3,-3.4,3.4,7.3):v+=a3*34*sm(1.5-np.abs(X-q))*sm(Y-37.9)
        fr=cv2.GaussianBlur(np.dstack([v*.985,v,v*1.012]).astype(np.float32),(0,0),1.6);fm=front(fr,.42)
        L(tube(7.25,15.8,6.12,6.30,.55),fm,256);L(tube(15.45,25.3,7.42,7.68,1.1,n=8),fm,256);L(tube(25.0,39.2,9.20,9.42,.55),fm,256)
        gr=mat('grey',(.085,.09,.098),.45,wear=.05) if MODE=='A' else M('x');gr2=mat('grey2',(.20,.215,.23),.42,wear=.04) if MODE=='A' else M('x');L(tube(39.05,42.3,9.42,9.50,.9,n=8),gr2);L(tube(42.0,114.6,9.55,9.55,.03),foil(),256);L([(114.4,9.45),(114.5,9.52)]+foot(118.2,9.5,1.9,12),gr)
    if k=='bpm85':
        # from Nik's photo: square felt nib, three smooth white steps, plain satin barrel with a rolled shoulder
        wedge(k,12.0,5.4);L(tube(11.3,21.6,5.62,5.80,.45),M('white'),256);L(tube(21.2,31.8,8.95,9.08,.55),M('white'),256);L(tube(31.4,46.4,10.45,10.55,.6),M('white'),256);L([(45.9,9.6)]+[(46.0+1.5*(1-math.cos(v)),9.32+1.5*math.sin(v)) for v in np.linspace(.1,hp,10)]+[(90,10.82),(136,10.82)]+foot(141.5,10.82,1.7,10),M('alu'))
    if k=='tippex':   # from Nik's photo: stepped steel needle, white nozzle flaring into an oval shoulder, soft oval blue body, sunk pill label half silver half sky blue
        # nozzle measured off the straight-on photo, 37 px to the mm
        L([(.5,.10),(.55,.28),(.72,.40),(.95,.42),(1.05,.62),(1.2,.76),(5.6,.76),(6.0,.95),(6.35,1.3),(6.6,1.55),(7.0,1.6)],M('steel'),96)
        ov=lambda ry,p:(lambda z,r:(lambda q:(r+(ry*r/13.3-r)*q,2+(p-2)*q))(min(1,max(0,(H-z-18.4)/6))))
        sm=lambda P,n=5:[(np.interp(t,range(len(P)),[q[0] for q in P]),np.interp(t,range(len(P)),[q[1] for q in P])) for t in np.linspace(0,len(P)-1,(len(P)-1)*n+1)]
        from numpy.polynomial import Polynomial
        def curve(Y,R,n=26):
            Y,R=np.array(Y,float),np.array(R,float);m=np.gradient(R,Y);o=[]
            for y in np.linspace(Y[0],Y[-1],n):
                i=min(np.searchsorted(Y,y,'right')-1,len(Y)-2);h=Y[i+1]-Y[i];t=(y-Y[i])/h;o.append((y,(2*t**3-3*t*t+1)*R[i]+(t**3-2*t*t+t)*h*m[i]+(3*t*t-2*t**3)*R[i+1]+(t**3-t*t)*h*m[i+1]))
            return o
        L(tube(6.5,10.75,2.50,2.48,.3),M('white'));L([(10.65,2.35),(10.72,2.5)]+curve([10.9,12.2,13.6,15.2,16.4,16.75],[2.52,2.62,2.95,3.65,4.28,4.42])+[(16.95,4.38),(17.05,4.25)],M('white'));L([(16.95,4.2),(17.05,4.42),(17.25,4.5),(18.3,4.5),(18.5,4.4)],M('white'))
        L([(18.35,4.4),(18.4,5.05)]+curve([18.5,19.5,21.1,22.9,23.75],[5.25,6.2,7.45,8.95,9.85])+[(23.9,9.95),(24.0,10.3)]+[(24.15+1.25*(1-math.cos(v)),10.65+1.25*math.sin(v)) for v in np.linspace(.1,hp,8)]+[(31.4,11.88)],M('white'),256,depth=ov(8.0,2.5))
        s_=20;hh,ww=int(H*s_),int(W_*s_);X=(np.arange(ww)[None]+.5)/s_-OX-W_/2;Y=(np.arange(hh)[:,None]+.5)/s_;R=7.9;c0,c1=35.3+R,100.6-R;d=np.hypot(X,np.maximum(np.maximum(c0-Y,Y-c1),0))-R;aa=lambda v:np.clip(v*s_+.5,0,1)[...,None];inl=aa(-d-.25)
        blu,sil,sky=np.array([12,58,178.]),np.array([205,207,210.]),np.array([20,116,196.]);im=np.ones((hh,ww,3))*blu;lab=np.where((Y+X*.0<70.5)[...,None]*np.ones((1,ww,1)),sil,sky);im=im*(1-inl)+lab*inl;gap=np.exp(-((d+.05)/.28)**2)[...,None];im=im*(1-gap*.45)
        hg=np.clip(.5+np.clip(d/.7,-.5,.5),0,1);hg=np.clip(hg+inl[...,0]*(Y<70.5)*.03*noisy(hh,ww,34,8),0,1);wv=(.88+.16*np.exp(-((X+2.6+.03*(Y-50))/2.6)**2)+.07*np.exp(-((X-4.8+.05*(Y-50))/1.1)**2)+.03*noisy(hh,ww,30,8))[...,None];im=np.where((inl>.5)&(Y[...,None]<70.5),(im*wv).clip(0,255),im);met=(inl[...,0]*(np.ones((hh,ww))*(Y<70.5)))
        def bm():
            if MODE!='A':return M('x')
            m=mat('body',rough=.20,coat=.3);n=m.node_tree;bs=n.nodes['Principled BSDF'];tc=n.nodes.new('ShaderNodeTexCoord');sp=n.nodes.new('ShaderNodeSeparateXYZ');n.links.new(tc.outputs['Object'],sp.inputs[0]);cb=n.nodes.new('ShaderNodeCombineXYZ')
            for i,(o,mul,add) in enumerate(((0,10/W_,.5),(2,10/H,0))):q=n.nodes.new('ShaderNodeMath');q.operation='MULTIPLY_ADD';q.inputs[1].default_value=mul;q.inputs[2].default_value=add;n.links.new(sp.outputs[o],q.inputs[0]);n.links.new(q.outputs[0],cb.inputs[i])
            for nm,arr,inp in(('c',im,'Base Color'),('m',met*255*.25,'Metallic'),('h',hg*255,None)):
                p=f'/home/claude/blender/out/tex-tip{nm}.png';cv2.imwrite(p,(arr[...,::-1] if arr.ndim==3 else arr).clip(0,255).astype(np.uint8));t=n.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(p);t.image.colorspace_settings.name='sRGB' if nm=='c' else 'Non-Color';n.links.new(cb.outputs[0],t.inputs[0])
                if inp:n.links.new(t.outputs[0],bs.inputs[inp])
                else:bp=n.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.8;bp.inputs['Distance'].default_value=.05;n.links.new(t.outputs[0],bp.inputs['Height']);n.links.new(bp.outputs[0],bs.inputs['Normal'])
            return m
        dp=lambda z,r:(r*8.2/13.3,2.7);L([(30.7+1.4*(1-math.cos(v)),11.95+1.4*math.sin(v)) for v in np.linspace(.05,hp,10)]+[(70,13.35)]+[(105.4-.7+.7*math.sin(v),12.6+.7*math.cos(v)) for v in np.linspace(0,hp,8)],bm(),320,depth=dp);L([(105.2,11.6),(105.4,12.2)]+[(105.6+7*q,12.25-.35*q*q) for q in np.linspace(0,1,6)]+foot(117.1,11.9,4.2,14),M('blue'),320,depth=dp)
    if k=='otr8001':
        L(dome(.92,.4,5.4),M('steel'));L([(4.8,1.25),(5.0,1.42),(12.2,2.35),(12.9,2.7),(13.4,3.3),(13.7,4.6)],M('black'));L(tube(13.6,19.3,6.05,6.15,.5,mid=5),M('black'),512,fn=rib(30,.05,14.3,18.9))
        th=[(y,6.55+.55*(.5-.5*math.cos((y-19.1)/2.35*2*math.pi))**.8) for y in np.linspace(19.1,26.2,60)];L(th,M('cream'));L(tube(26.1,28.7,7.55,7.55,.5),M('cream'));L(tube(28.6,32.4,8.5,8.6,.55),M('cream'))
        B=[(32.2+5*(1-math.cos(v)),8.55+6.75*math.sin(v)) for v in np.linspace(.03,hp,18)]+[(60,15.3)]+foot(75.4,15.3,3.6,14);L(B,M('milk'));b,ch,y,u=label(31.6,15.35,(.10,.10,.105),0,3,3.2);b=b*(1-ch)+np.array([196,186,168.])*ch;L(tube(39.2,70.8,15.41,15.41,.04),tex(b.clip(0,255).astype(np.uint8),.30),uv=(H-70.8,H-39.2))
    if k=='eptm05':   # measured off Nik's straight-on photo, 26.9 px to the mm
        L([(.15+2.5*(1-math.cos(v)),3.45*math.sin(v)) for v in np.linspace(.08,hp,14)]+[(3.2,3.45)],M('felt'));L(tube(2.2,6.4,4.45,4.45,.45,n=8),M('white'))
        def thr(z,t):   # a real screw thread: one ridge winding round the neck
            y=H-z
            if not 6.9<y<12.6:return 1
            f=((y-7.3)/2.0+t/(2*math.pi))%1;e=min(1,max(0,(y-6.9)/.7),max(0,(12.6-y)/.7));return 1+.125*e*max(0,math.cos((f-.5)*2*math.pi)*1.5-.35)
        L([(6.1,4.55),(6.25,4.75),(6.5,4.85),(6.8,5.1),(7.0,5.3)]+[(y,5.33) for y in np.linspace(7.05,12.8,110)]+[(14.7,5.38),(14.9,5.38)],M('milk'),256,fn=thr);L([(14.8,5.45),(15.0,5.7),(15.3,5.85),(16.9,6.35),(17.5,6.5)],M('milk'))
        S=[(17.3,6.4),(17.38,7.45),(17.5,7.68),(17.75,7.8),(18.7,7.78),(19.3,7.88),(20.2,8.25),(21.6,9.0),(23.5,10.15),(25.4,11.3),(26.7,12.05),(27.3,12.28),(28.1,12.38),(28.32,12.32),(28.5,12.38),(31,12.42),(33.0,12.36),(34.0,12.18),(35.2,11.85),(36.8,11.35),(38.4,10.82),(39.9,10.38),(41.3,10.14),(42.5,10.08),(43.9,10.08)];L(S,M('milk'),256);L([(43.75,9.9),(43.85,10.12),(60,10.14),(72.1,10.14),(72.3,9.9)],M('black'))
        def lo(y):
            if y<104:q=(y-96.7)/7.3;return 10.2+2.2*(q*q*(3-2*q))
            return 12.42
        S=[(y,lo(y)) for y in np.linspace(96.7,111.0,18)];rg=lambda y:12.2-1.05*(.5+.5*math.cos((y-111.9)/2.85*2*math.pi))**1.3;S+=[(y,rg(y)) for y in np.linspace(111.2,120.9,60)]+[(121.6,12.3),(125,12.3)]+foot(131.4,12.3,2.6,12);L([(y-24.5,r) for y,r in S],M('milk'))
    if k=='white56':   # measured off Nik's photo, 21.8 px to the mm: round felt, two-step white collar, white shoulder, rolled aluminium neck with a groove, white painted barrel
        L(dome(2.8,0,7.2),M('felt'))
        L(tube(6.4,8.3,4.28,4.32,.28),M('white'),256);L(tube(8.05,13.9,4.70,4.78,.30)+[(14.1,4.95),(14.3,5.3)],M('white'),256)
        L([(13.9,5.0)]+[(14.0+1.0*(1-math.cos(v)),6.45+1.05*math.sin(v)) for v in np.linspace(.05,hp,10)]+[(17,7.6),(19.9,7.75)],M('white'),256)
        # the can: its rim is rolled over, then pinched in once to hold the valve
        N=[(19.75,9.2),(19.62,9.7)]+[(19.6+.85*(1-math.cos(v)),9.75+.85*math.sin(v)) for v in np.linspace(.15,hp,10)]+[(21.5,10.6),(23.3,10.6)]+[(y,10.6-.62*math.sin(math.pi*(y-23.3)/3.5)**1.6) for y in np.linspace(23.4,26.8,22)]+[(27.1,10.6)];L(N,M('alu2'),256)
        bb,ch,y,u=label(37.6,10.63,(.86,.86,.845),0,11,.8);al=np.array([150,150,150.]);ring=lambda y0,w:np.clip((w/2-np.abs(y-y0))*14+.5,0,1)[...,None]
        for q in(1.6,2.35,35.2):bb=bb*(1-ring(q,.28))+np.array([70,74,80.])*ring(q,.28)
        bb=bb*(1-ch)+al*ch;L(tube(27.0,64.6,10.63,10.63,.05),tex(bb.clip(0,255).astype(np.uint8),.24,.03),256,uv=(H-64.6,H-27.0))
        L([(64.5,10.5),(64.55,10.62)]+foot(67.4,10.62,2.0,14),M('white'),256)
    if k in('stick13','stickcap'):   # measured off Nik's photo, 12 px to the mm: a bullet of solid paint in a pale collar, printed paper barrel, eight-sided twist end
        cap=k=='stickcap'
        if not cap:
            t=[(12.9*q**1.75*(1-.10*math.sin(math.pi*q)),6.7*q) for q in np.linspace(.03,1,40)];L([(y+.05,r) for y,r in t]+[(14.5,6.72)],M('felt'),256)
            L([(12.75,6.75),(12.7,7.4),(12.72,8.1),(12.95,8.42)]+[(25.6,8.5)]+[(25.8,8.3)],M('white'),256)
        else:   # the lid: ribbed fingers at the top, a wider skirt below a step
            r_=lambda z,t:1-(.016*max(0,math.cos(t*36))*min(1,max(0,(H-z-2)/1.),max(0,(16.5-(H-z))/1.)))
            L([(.05,5.5),(.02,7.2),(.25,7.75)]+[(y,7.8+.4*(y-.5)/17) for y in np.linspace(.6,17.4,40)]+[(17.6,8.3)],M('white'),576,fn=r_);L(tube(17.5,30.6,8.75,9.05,.5),M('white'),256)
        bb,ch,y,u=label(84.6,8.72,(.41,.32,.80),0,21,.7);ring=lambda y0,w:np.clip((w/2-np.abs(y-y0))*14+.5,0,1)[...,None]
        for q,w_,col in((3.0,1.1,(28,22,60)),(5.0,.35,(28,22,60)),(80.4,1.1,(28,22,60)),(78.4,.35,(28,22,60))):bb=bb*(1-ring(q,w_))+np.array(col,float)*ring(q,w_)
        bb=bb*(1-ch)+np.array([222,216,205.])*ch;L(tube(25.7,110.3,8.62,8.78,.05),tex(bb.clip(0,255).astype(np.uint8),.30,.04),256,uv=(H-110.3,H-25.7))
        def oct_(z,t):   # flat sides with softened corners
            a=(t+math.pi/8)%(math.pi/4)-math.pi/8;return min(1,.955/math.cos(a))
        L([(110.1,8.9),(110.2,9.5),(110.6,9.75)]+[(y,9.8+.55*(y-111)/12) for y in np.linspace(111,122.6,8)]+[(124.4,9.9),(125.0,9.2)],M('milk'),256,fn=oct_)
def go(k,modes='ADG',smp=(int(__import__('os').environ.get('SMP','96')),48,64)):
    global K,H,OX,MODE;K=k;W,H,c=SIZE[k];OX=c-W/2
    for m in modes:
        MODE=m;reset(W,H,10,0,dict(A=smp[0],D=smp[1],G=smp[2])[m]);studio(H,1.15,.016);tz=(H-7)/10;area('tipL',(-9,-12,tz+13),(5,9),900,(0,0,tz));area('tipR',(12,-9,tz+12),(2.2,9),420,(0,0,tz),(.92,.96,1))
        area('fill',(-15,-34,H/10+16),(24,24),5200,(0,0,H/20))
        for n in('fill','soft','tipL','tipR'):bpy.data.objects[n].data.shape='ELLIPSE'
        bpy.data.objects['soft'].data.energy*=.35;bpy.context.scene.cycles.max_bounces=6;build();shoot(f'/home/claude/blender/out/n-{k}-{m}.png')
if __name__=='__main__':
    for k in(sys.argv[2:] or SIZE):go(k,sys.argv[1]);print('ok',k,flush=True)
