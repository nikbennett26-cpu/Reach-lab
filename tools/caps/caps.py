"""Spray caps for the painting app. blender python: caps.py <out folder> [id ...] [--one]
Each cap has a body of its own, so they tell apart by shape as well as colour. Generic shapes: no maker's name, mark or copy.
<id>-NN.png: 24 turns (12 slot angles for the chisels), 220x264. pack.py makes the page's pictures."""
import sys,os;sys.path.insert(0,'/home/claude/reach-lab/tools/bottles')
from kit import *
import bpy
from mathutils import Vector
W,H=220,264;MM=33.5                      # the picture is 33.5 mm wide
def rgb(h):
    c=[int(h[i:i+2],16)/255 for i in(1,3,5)];return tuple(((v+.055)/1.055)**2.4 if v>.04 else v/12.92 for v in c)
def plastic(col,rough=.30,dust=(.02,.02,.022),nz=None,amt=1.):
    """moulded plastic that has been used: finger-dulled in patches, with dried paint round the nozzle"""
    m=mat('p',rgb(col),rough,coat=.45);t=m.node_tree;N=t.nodes.new;b=t.nodes['Principled BSDF'];tc=N('ShaderNodeTexCoord');L=t.links.new
    n=N('ShaderNodeTexNoise');n.inputs['Scale'].default_value=1.1;n.inputs['Detail'].default_value=6;L(tc.outputs['Object'],n.inputs['Vector'])
    r=N('ShaderNodeMapRange');r.inputs[1].default_value=.35;r.inputs[2].default_value=.7;r.inputs[3].default_value=rough-.07;r.inputs[4].default_value=rough+.22;L(n.outputs[0],r.inputs[0]);L(r.outputs[0],b.inputs['Roughness'])
    if nz is not None:
        d=N('ShaderNodeVectorMath');d.operation='DISTANCE';d.inputs[1].default_value=nz;L(tc.outputs['Object'],d.inputs[0])
        f=N('ShaderNodeTexNoise');f.inputs['Scale'].default_value=7;f.inputs['Detail'].default_value=8;L(tc.outputs['Object'],f.inputs['Vector'])
        a=N('ShaderNodeMath');a.operation='MULTIPLY_ADD';a.inputs[1].default_value=-1.55;a.inputs[2].default_value=.86+.12*amt;L(d.outputs['Value'],a.inputs[0])
        s=N('ShaderNodeMath');s.operation='ADD';L(a.outputs[0],s.inputs[0]);L(f.outputs[0],s.inputs[1])
        k=N('ShaderNodeMapRange');k.inputs[1].default_value=1.02;k.inputs[2].default_value=1.12;L(s.outputs[0],k.inputs[0])
        x=N('ShaderNodeMix');x.data_type='RGBA';x.inputs[6].default_value=(*rgb(col),1);x.inputs[7].default_value=(*dust,1);L(k.outputs[0],x.inputs[0]);L(x.outputs[2],b.inputs['Base Color'])
    return m
ROOT=None
def add(o):o.parent=ROOT;return o
def rad(P,z):
    for(a,p),(b,q)in zip(P,P[1:]):
        if a<=z<=b and b>a:return p+(q-p)*(z-a)/(b-a)
    return P[-1][1]
def body(P,m,pw=2.,ribs=0,rd=.35,rz=(0,99),rise=2.,scoop=1.4,fr=0.,seg=240,close=True):
    """P (z, radius) mm. pw: 2 round, 6 boxy. rise: how much higher the front of the finger rest is. scoop: how hollow it is"""
    z0,z1=P[0][0],P[-1][0];Q=[]
    for(a,p),(b,q)in zip(P,P[1:]):
        n=max(1,int(max(abs(b-a),abs(q-p))/.5));Q+=[(a+(b-a)*i/n,p+(q-p)*i/n,1.)for i in range(n)]
    Q.append((z1,P[-1][1],1.))
    if close:Q+=[(z1+.30*(1-(1-u)**2)*0,P[-1][1]*(1-u),1.) for u in np.linspace(.03,.985,26)]
    V=[];F=[];side=len(Q)-(26 if close else 0);R1=P[-1][1]
    for j,(z,r,_)in enumerate(Q):
        for i in range(seg):
            t=2*math.pi*i/seg;c,s=math.cos(t),math.sin(t);k=(abs(c)**pw+abs(s)**pw)**(-1/pw);rr=r*k
            if ribs and j<side and rz[0]<=z<=rz[1]:rr-=rd*(.5+.5*math.cos(ribs*t))**.6
            x,y=rr*c,rr*s;f=max(0,(z-(z1-6))/6);q=min(1.6,max(0,(-y/R1+1)/2));zz=z+f*(1.75*rise*q**1.6-.9*rise*math.exp(-((q-.38)/.26)**2))
            if j>=side:
                e=r/R1;zz-=.9*scoop*(1-e*e)*(1-.35*q)
            V.append((x/10,y/10,zz/10))
    for j in range(len(Q)-1):
        for i in range(seg):a=j*seg+i;b=j*seg+(i+1)%seg;F.append((a,b,b+seg,a+seg))
    F.append(tuple(range(seg))[::-1]);n=len(Q)-1;F.append(tuple(n*seg+i for i in range(seg)))
    me=bpy.data.meshes.new('b');me.from_pydata(V,[],F);me.validate();o=bpy.data.objects.new('b',me);bpy.context.scene.collection.objects.link(o);me.materials.append(m)
    for p in me.polygons:p.use_smooth=True
    bpy.context.view_layer.objects.active=o;md=o.modifiers.new('e','EDGE_SPLIT');md.split_angle=math.radians(34);return add(o)
def disc(P,m,y,z,spin=0,seg=96):   # a turned part facing the front
    o=lathe('d',P,m,seg);o.rotation_euler=(math.pi/2,0,0);o.location=(0,-y/10,z/10);return add(o)
def nozzle(col,y,z,r=2.5,sq=False,out=.5):
    m=mat('n',rgb(col),.38);k=mat('h',(.004,.004,.005),.6)
    disc([(-1.5,r),(out-.25,r),(out,r-.25),(out,r*.74),(out-.28,r*.70),(out-.28,r*.50),(out-.05,r*.46),(out-.05,.1)],m,y,z)
    disc([(0,r+.38),(.16,r+.38),(.17,r+.02)],mat('g',(.02,.02,.022),.6),y,z)
    if sq:
        bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.scale=(r*.062,.02,r*.062);o.location=(0,-(y+out)/10,z/10);o.data.materials.append(k);add(o)
    else:disc([(out-.2,r*.13),(out+.02,r*.13),(out+.03,.05)],k,y,z)
def dial(y,z,big):
    """the turning flat nozzle of a chisel; kept apart so it can be turned"""
    e=bpy.data.objects.new('dial',None);bpy.context.scene.collection.objects.link(e);e.location=(0,-y/10,z/10);e.parent=ROOT;s=1.25 if big else 1.
    m=mat('n',(.022,.023,.026),.36);w=mat('w',(.62,.62,.60),.5);k=mat('h',(.003,.003,.004),.7)
    def cube(sx,sy,sz,x,yy,zz,mm):
        bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.scale=(sx/10,sy/10,sz/10);o.location=(x/10,yy/10,zz/10);o.data.materials.append(mm);b=o.modifiers.new('b','BEVEL');b.width=.02;b.segments=3;o.parent=e
    o=lathe('d',[(-1.5,3.2*s),(1.5,3.2*s),(1.8,2.9*s),(1.81,.1)],m,96);o.rotation_euler=(math.pi/2,0,0);o.parent=e
    cube(9.6*s,1.4,2.0*s,0,-.9,0,m);cube(4.6*s,.3,1.0*s,0,-1.85,0,w);cube(3.8*s,.3,.42*s,0,-1.92,0,k);return e
def SK(R,h,r0,r1,b=6.):   # a stepped cap: collar R wide and b high, body r0 to r1
    return [(0,R-.8),(.5,R-.2),(1.2,R),(b-.7,R),(b-.2,R-.35),(b,R-.9),(b+.05,r0),(h-.7,r1+.1),(h-.2,r1-.15),(h,r1-.6)]
def step(col,dot,zn,R=12.2,h=15.2,r0=9.2,r1=8.5,b=5.6,nr=2.6,dust=(.02,.02,.022),amt=.7,**k):
    P=SK(R,h,r0,r1,b);y=rad(P,zn);body(P,plastic(col,dust=dust,nz=(0,-y/10,zn/10),amt=amt),**k)
    if dot:nozzle(dot,y,zn,nr)
    return y
PALE=(.42,.42,.40)
def cap(k):
    """returns the dial for a chisel. Colours and dots after the owner's chart; the bodies are our own plain ones"""
    if k=='super':step('#eceeee','#8b8f92',10.8,nr=2.1,rise=2.)
    elif k=='skinny':
        P=[(0,11.2),(.6,12.0),(1.6,12.3),(4,12.1),(6.5,11.0),(9,9.9),(12.6,9.2),(14.2,8.8),(14.8,8.0)];y=rad(P,10.2);body(P,plastic('#eadfae',nz=(0,-y/10,1.02),amt=.6),rise=1.5);nozzle('#17171a',y,10.2,2.4)
    elif k=='banana':step('#1c1d20','#f0d400',11.4,R=11.8,h=16.2,r0=10.4,r1=9.4,b=7.2,dust=PALE,amt=.4,rise=2.9,scoop=3.0,nr=2.9)
    elif k=='pro':
        P=SK(12.4,16.6,9.8,8.2,4.6);y=rad(P,11);body(P,plastic('#26282c',.42,dust=PALE,nz=(0,-y/10,1.1),amt=.3),ribs=5,rd=1.0,rz=(5.2,99),rise=3.2,scoop=2.2);nozzle('#0d0d0f',y,11,2.5)
    elif k=='stock':
        P=[(0,11.0),(.6,11.8),(1.4,12.0),(6.6,11.6),(7.4,11.1),(8.4,9.9),(14.2,9.0),(15.0,8.7),(15.3,8.0)];y=rad(P,10.9);body(P,plastic('#f3c81c',nz=(0,-y/10,1.09),amt=.6),rise=1.9);nozzle('#17171a',y,10.9,2.7)
    elif k=='pocket':step('#17181a','#f2f2f0',11.,R=12.4,h=16.2,r0=9.4,r1=8.7,b=5.2,dust=PALE,amt=1.2,rise=2.9,nr=2.8)
    elif k=='pocketfat':step('#8f9498','#efd21c',11.2,R=12.6,h=16.4,b=5.0,r0=9.8,r1=9.2,rise=2.9,nr=3.,amt=1.3)
    elif k=='mega':step('#ee6a2c','#121215',11.2,R=13.6,h=16.6,b=6.6,r0=10.8,r1=10.1,rise=2.3,nr=3.7,amt=1.4)
    elif k=='soft':step('#b9c1c4','#3d86d6',11.,R=12.2,h=15.8,b=5.4,r0=9.3,r1=8.9,rise=2.7,nr=2.8)
    elif k=='needle':
        y=step('#d8301f','#d8301f',10.6,h=15.6,r0=8.8,r1=8.2,b=6.2,nr=2.,rise=2.7,amt=.5)
        o=lathe('t',[(0,.85),(10.5,.85),(10.51,.5),(9.5,.5),(9.49,.05)],mat('s',(.86,.86,.84),.3),48);o.rotation_euler=(math.pi/2+.08,0,0);o.location=(0,-y/10,1.06);add(o)
    elif k in('orange','ny'):   # small ones on a thin stem
        R=6.4 if k=='ny' else 6.9;add(lathe('st',[(-9.4,1.15),(-9.2,1.35),(-3,1.45),(0,1.7),(.5,1.7)],mat('s',(.83,.83,.80),.32),64))
        P=[(0,R-.7),(.4,R-.1),(1,R),(11.4,R-.4),(12.1,R-.7),(12.3,R-1.2)];y=rad(P,7.4);body(P,plastic('#f0f0ec' if k=='ny' else '#e9e6db',nz=(0,-y/10,.74),amt=.7),pw=2 if k=='ny' else 3.4,rise=1.2,scoop=.9);nozzle('#15161b' if k=='ny' else '#ee7a22',y,7.4,2.3 if k=='ny' else 2.7)
    elif k=='slot':
        P=SK(12.4,16.0,9.6,8.8,5.6);body(P,plastic('#eeeeec',nz=(0,-.94,1.08),amt=.5),rise=3.);return dial(9.75,10.8,False)
    elif k=='fat':step('#f3f3f1','#ee7f8f',10.9,h=15.8,rise=2.2,nr=3.,amt=1.)
    elif k=='superfat':step('#a9b0c2','#101116',11.,R=12.8,h=16.2,b=6.4,r0=9.9,r1=9.4,rise=2.5,nr=3.1,amt=.9)
    elif k=='astro':step('#dfe1e0','#101113',10.7,R=13.2,h=15.4,b=4.6,r0=10.6,r1=9.8,rise=1.9,nr=3.3,amt=1.4)
IDS='super skinny banana pro stock pocket needle soft pocketfat orange slot fat ny superfat astro mega'.split()
def go(k,out,n):
    global ROOT
    s=reset(MM,MM*H/W,W/MM,0,36);s.render.resolution_x,s.render.resolution_y=W,H;s.cycles.max_bounces=6
    for o in list(bpy.data.objects):
        if o.type=='CAMERA':cam=o
    ROOT=bpy.data.objects.new('r',None);s.collection.objects.link(ROOT);d=cap(k);low=-9.4 if k in('ny','orange') else 0
    el=math.radians(13);mid=.5*MM*H/W-2.6+low;cam.data.ortho_scale=MM*H/W/10;c=Vector((0,0,mid/10));cam.location=c+Vector((0,-40*math.cos(el),40*math.sin(el)));cam.rotation_euler=(math.pi/2-el,0,0)
    area('key',(-10,-13,8),(2.2,9),1500,(0,0,.8),(1,.985,.96));area('fill',(9,-15,4),(9,9),330,(0,0,.8));area('edge',(11,-5,5),(1.2,9),520,(0,0,.9),(.95,.97,1));area('rim',(5,9,7),(6,4),700,(0,0,.9),(.93,.96,1));area('top',(-1,-3,14),(6,4),560,(0,0,.8))
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.17,.175,.19,1)
    for i in range(n if n==1 else 12 if d else 24):
        if d:ROOT.rotation_euler=(0,0,math.radians(28));d.rotation_euler=(0,-math.radians(15*i),0)
        else:ROOT.rotation_euler=(0,0,math.radians(28+15*i))
        shoot(f'{out}/{k}-{i:02d}.png')
a=sys.argv[1:];one='--one'in a;a=[x for x in a if x!='--one'];out=a[0]
for k in a[1:]or IDS:go(k,out,1 if one else 24)
