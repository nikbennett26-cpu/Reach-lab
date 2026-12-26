# The whole rack, nine shelves high, under one long strip light that hangs in front of it near the ceiling. Blender (bpy):
#   python racklight.py <pass> out.png [samples]     pass: w, k, m (white, black, bare metal cans), t + those (one can of each pair taken), or e (nothing on the shelves)
# The owner: "change the pendants for a strip and further away from it is darker and the light should react with the tins on the racks". So the light is a real one: the shoulders
# of the cans catch it, every shelf throws its shadow on the cans under it, longer the lower you go, and it falls away towards the floor.
# Since 7.99.746 this one is only for the shop window (../walls/shopcans.py); the paint screen has wirerack.py.
# Six cells across, one is 1.03 x 1.495, seen five degrees from above, 120 dots to a unit. rackmix.py and ../walls/shopcans.py dye the cans and choose how much the lower shelves are helped.
import bpy,sys,math,random
what,out=sys.argv[1],sys.argv[2];N=int(sys.argv[3]) if len(sys.argv)>3 else 64;PX=int(sys.argv[4]) if len(sys.argv)>4 else 120
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;random.seed(3)
sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=N;sc.cycles.use_denoising=True;sc.cycles.max_bounces=4;sc.cycles.caustics_reflective=False;sc.view_settings.view_transform='Standard'
sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_depth='16'
def mat(n,c,r=.5,m=0):
    x=bpy.data.materials.new(n);x.use_nodes=True;b=x.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m;return x
def cube(x0,y0,z0,x1,y1,z1,m,bev=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=((x0+x1)/2,(y0+y1)/2,(z0+z1)/2));o=bpy.context.object;o.scale=(x1-x0,y1-y0,z1-z0);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(m)
    if bev:b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=2
def area(x,y,z,w,h,p,rot,c):
    l=bpy.data.lights.new('a','AREA');l.shape='RECTANGLE';l.size=w;l.size_y=h;l.energy=p;l.color=c;o=bpy.data.objects.new('a',l);o.location=(x,y,z);o.rotation_euler=rot;sc.collection.objects.link(o)
C,Hc,n,ROWS=1.03,1.495,6,8;taken=what[0]=='t';k=what[-1];W=n*C;TOP=ROWS*Hc
body={'w':mat('b',(.90,.90,.90),.27),'k':mat('b',(0,0,0),.27),'m':mat('b',(.93,.93,.93),.26,1),'e':None}[k];tin=mat('tin',(.72,.72,.73),.25,1);lab=mat('lab',(.70,.66,.58),.5);noz=mat('noz',(.80,.76,.68),.45);blk=mat('blk',(.05,.05,.053),.6);wht=mat('wht',(.86,.87,.88),.42);bk=mat('bk',(.013,.014,.016),.75)
cube(-3,.62,-1,W+3,.7,TOP+2.6,bk)
for r in range(ROWS+1):
    z=r*Hc;cube(-3,-.26,z-.03,W+3,.62,z,blk);cube(-3,-.29,z-.105,W+3,-.26,z+.012,wht,.006)
R=.228
def lathe(prof,mats,seg=40):
    v,f,mi=[],[],[]
    for r,z,_ in prof:
        for i in range(seg):a=i/seg*6.28318;v.append((r*math.cos(a),r*math.sin(a),z))
    for j in range(len(prof)-1):
        for i in range(seg):f.append((j*seg+i,j*seg+(i+1)%seg,(j+1)*seg+(i+1)%seg,(j+1)*seg+i));mi.append(prof[j+1][2])
    me=bpy.data.meshes.new('l');me.from_pydata(v,[],f);me.update()
    for m in mats:me.materials.append(m)
    for p,q in zip(me.polygons,mi):p.material_index=q;p.use_smooth=True
    return me
if k!='e':
    # the shoulder is taller than on the rack, or the colours are lost from across the street
    # as on the rack since 7.99.746 (wirerack.py): the body black in the first three cells and gold in the others, the paint's colour on the shoulder only
    prof=[(0,.004,1),(R*.93,.004,1),(R*.985,.012,1),(R*.985,.030,1),(R*.965,.038,1),(R*.985,.046,0),(R*.985,.70,0),(R*1.02,.705,1),(R*1.02,.722,1),(R*.96,.728,1),(R*.95,.77,2),(R*.90,.84,2),(R*.79,.92,2),(R*.62,1.0,2),(R*.60,1.004,1),(R*.60,1.022,1),(R*.54,1.026,1),(R*.40,1.018,1),(R*.30,1.03,1),(R*.30,1.045,3),(R*.33,1.047,3),(R*.33,1.125,3),(R*.29,1.137,3),(0,1.137,3)]
    bl,go=mat('black',(.014,.014,.015),.30),mat('gold',(.62,.44,.20),.36,.85);cans=[lathe(prof,[bl,tin,body,mat('nk',(.015,.015,.016),.35)]),lathe(prof,[go,tin,body,mat('ng',(.55,.37,.13),.38,.6)])]
    for r in range(ROWS):
        for i in range(-2,n+2):
            for j in(0,1):
                x=(i+.5)*C+(-.245 if j==0 else .245);y=random.uniform(-.012,.02)
                can=cans[1 if i>=3 else 0]
                if not(taken and j==0):o=bpy.data.objects.new('c',can);o.location=(x,y,r*Hc);sc.collection.objects.link(o)
                if not taken:q=bpy.data.objects.new('c',can);q.location=(x,.475,r*Hc);sc.collection.objects.link(q)
# the strip: long, thin, a hand's width of white plastic. Everything else is only what bounces about the room and a little dusk through the window
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.93,.97,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=.075
area(W/2,-3.3,TOP+2.1,44,.40,1500,(math.radians(38),0,0),(1,.975,.93))
# the light that comes in through the window, as in wirerack.py: gold needs something to shine in
area(W/2,-9,TOP*.55+2,40,9,2300,(math.radians(78),0,0),(.97,.985,1))
t=math.radians(5);c=bpy.data.cameras.new('c');c.type='ORTHO';o=bpy.data.objects.new('c',c);sc.collection.objects.link(o);sc.camera=o
# the picture runs from under the lowest shelf's lip to one shelf height above the top one
z0=-.105;H=(ROWS+1)*Hc;cz=z0+H/2;o.location=(W/2,-20*math.cos(t),cz+20*math.sin(t)+.29*math.tan(t));o.rotation_euler=(math.pi/2-t,0,0);sc.render.resolution_x=round(W*PX);sc.render.resolution_y=round(H*math.cos(t)*PX);c.sensor_fit='HORIZONTAL';c.ortho_scale=W
sc.render.filepath=out;bpy.ops.render.render(write_still=True)
