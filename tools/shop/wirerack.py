# The paint rack as in the owner's photo of a real shop (189919, "I want them like this"): black cans and gold cans with the paint's colour on the shoulder, three deep,
# on white shelves with wire slots, seen from above. One slot is one colour. No names, no writing: the real ones carry a maker's name. Blender (bpy):
#   python wirerack.py <pass> out.png [samples] [dots to a unit]
# pass: w, k, m (white, black, bare metal shoulders), t + those (the front can of each slot gone, the next one pulled forward so its colour still shows), or e (nothing on the shelves)
# Six slots across: three with black cans, three with gold. One slot is C wide and P high in the picture. rackmix.py dyes the shoulders.
import bpy,sys,math,random
what,out=sys.argv[1],sys.argv[2];N=int(sys.argv[3]) if len(sys.argv)>3 else 48;PX=int(sys.argv[4]) if len(sys.argv)>4 else 200
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;random.seed(5)
sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=N;sc.cycles.use_denoising=True;sc.cycles.max_bounces=4;sc.cycles.caustics_reflective=False;sc.view_settings.view_transform='Standard'
sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_depth='16'
def mat(n,c,r=.5,m=0):
    x=bpy.data.materials.new(n);x.use_nodes=True;b=x.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m;return x
def cube(x0,y0,z0,x1,y1,z1,m,bev=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=((x0+x1)/2,(y0+y1)/2,(z0+z1)/2));o=bpy.context.object;o.scale=(x1-x0,y1-y0,z1-z0);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(m)
    if bev:b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=2
def wire(a,b,r=.016):
    d=[q-p for p,q in zip(a,b)];L=math.sqrt(sum(v*v for v in d));bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=L,location=[(p+q)/2 for p,q in zip(a,b)],vertices=10);o=bpy.context.object;o.rotation_euler=(0,math.acos(d[2]/L),math.atan2(d[1],d[0]));o.data.materials.append(white)
def area(x,y,z,w,h,p,rot,c):
    l=bpy.data.lights.new('a','AREA');l.shape='RECTANGLE';l.size=w;l.size_y=h;l.energy=p;l.color=c;o=bpy.data.objects.new('a',l);o.location=(x,y,z);o.rotation_euler=rot;sc.collection.objects.link(o)
C,P,TILT,n,ROWS=1.03,1.66,33,6,8;t=math.radians(TILT);Hc=P/math.cos(t);taken=what[0]=='t';k=what[-1];W=n*C;TOP=ROWS*Hc;R=.398
tone={'w':((.90,)*3,.24,0),'k':((0,0,0),.24,0),'m':((.93,)*3,.24,1),'e':((0,0,0),.3,0)}[k];sh=mat('sh',*tone)
tin=mat('tin',(.78,.78,.79),.22,1);white=mat('white',(.86,.87,.88),.42);deck=mat('deck',(.05,.05,.053),.6);bk=mat('bk',(.006,.0065,.007),.8)
bodies=(mat('black',(.012,.012,.013),.30),mat('gold',(.62,.44,.20),.36,.85));noz=(mat('nk',(.015,.015,.016),.35),mat('ng',(.55,.37,.13),.38,.6))
Y0=-.52;DY=.80;cube(-3,2.05,-2,W+3,2.15,TOP+3,bk)
for r in range(ROWS+1):
    z=r*Hc;cube(-3,Y0+.03,z-.05,W+3,2.05,z,deck);cube(-3,Y0,z-.12,W+3,Y0+.04,z+.035,white,.008)
    if r==ROWS:break
    top=z+.40;wire((-3,Y0+.02,top),(W+3,Y0+.02,top))
    for i in range(-2,n+3):x=i*C;wire((x,Y0+.02,z),(x,Y0+.02,top));wire((x,Y0+.02,top),(x,2.0,top),.013);wire((x,.75,z),(x,.75,top),.012)
def lathe(prof,mats,seg=56):
    v,f,mi=[],[],[]
    for r,z,_ in prof:
        for i in range(seg):a=i/seg*6.28318;v.append((r*math.cos(a),r*math.sin(a),z))
    for j in range(len(prof)-1):
        for i in range(seg):f.append((j*seg+i,j*seg+(i+1)%seg,(j+1)*seg+(i+1)%seg,(j+1)*seg+i));mi.append(prof[j+1][2])
    me=bpy.data.meshes.new('l');me.from_pydata(v,[],f);me.update()
    for m in mats:me.materials.append(m)
    for p,q in zip(me.polygons,mi):p.material_index=q;p.use_smooth=True
    return me
H=1.03
if k!='e':
    # body, silver seam, coloured shoulder, silver cup, the button on top
    prof=[(0,.004,1),(R*.95,.004,1),(R*.99,.014,1),(R*.99,.034,1),(R*.96,.040,1),(R*.985,.052,0),(R*.985,H-.03,0),(R*.965,H-.012,0),(R*1.01,H-.008,1),(R*1.02,H+.006,1),(R*1.005,H+.020,1),(R*.955,H+.022,1),(R*.945,H+.030,2),(R*.90,H+.062,2),(R*.82,H+.095,2),(R*.70,H+.128,2),(R*.56,H+.156,2),(R*.46,H+.170,2),(R*.45,H+.171,1),(R*.45,H+.192,1),(R*.41,H+.200,1),(R*.33,H+.190,1),(R*.26,H+.190,3),(R*.25,H+.30,3),(R*.21,H+.322,3),(0,H+.324,3)]
    cans=[lathe(prof,[bodies[g],tin,sh,noz[g]]) for g in(0,1)]
    for r in range(ROWS):
        for i in range(-2,n+2):
            for j in range(3):
                if taken and j==0:continue
                o=bpy.data.objects.new('c',cans[1 if i>=3 else 0]);o.location=((i+.5)*C+random.uniform(-.03,.03),(.40+(j-1)*DY if taken else j*DY)+random.uniform(-.03,.02),r*Hc);o.rotation_euler=(0,0,random.uniform(0,6));sc.collection.objects.link(o)
# the strip light above and in front, as in the shop, and the light that comes in through the big window: that one reaches the lower shelves too
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.95,.98,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=.16
area(W/2,-4.2,TOP+2.6,44,.5,2300,(math.radians(36),0,0),(1,.985,.95));area(W/2,-9,TOP*.55+3,40,9,2600,(math.radians(74),0,0),(.97,.985,1))
c=bpy.data.cameras.new('c');c.type='ORTHO';o=bpy.data.objects.new('c',c);sc.collection.objects.link(o);sc.camera=o
# from under the lowest lip to one shelf above the top one. Heights in the picture are those of the plane of the lips
HH=(ROWS+1)*P;zc=-.12+HH/2/math.cos(t);o.location=(W/2,Y0-24*math.cos(t),zc+24*math.sin(t));o.rotation_euler=(math.pi/2-t,0,0);sc.render.resolution_x=round(W*PX);sc.render.resolution_y=round(HH*PX);c.sensor_fit='HORIZONTAL';c.ortho_scale=W;c.clip_end=100
sc.render.filepath=out;bpy.ops.render.render(write_still=True)
