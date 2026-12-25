# The painting app's paint rack, made to look like the owner's graffiti shop: cans standing on black shelves. Blender (bpy):
#   python rack.py <pass> out.png [samples]     pass: w, k, m (white, black, bare metal cans) or t + those (one can of each pair taken), or counter
# Since 7.99.691 only the counter still comes from here: the cans are rendered as one whole rack under a strip light in racklight.py.
# rackmix.py dyes the cans and lays the shelves. One cell is 1.03 x 1.495. The cans are plain colour from top to bottom: the owner hated drawings and labels on them.
import bpy,sys,math,random
what,out=sys.argv[1],sys.argv[2];N=int(sys.argv[3]) if len(sys.argv)>3 else 64
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;random.seed(3)
sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=N;sc.cycles.use_denoising=True;sc.cycles.max_bounces=5;sc.view_settings.view_transform='Standard'
sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_depth='16'
def mat(n,c,r=.5,m=0):
    x=bpy.data.materials.new(n);x.use_nodes=True;b=x.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m;return x
def cube(x0,y0,z0,x1,y1,z1,m,bev=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=((x0+x1)/2,(y0+y1)/2,(z0+z1)/2));o=bpy.context.object;o.scale=(x1-x0,y1-y0,z1-z0);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(m)
    if bev:b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=3
    return o
def area(x,y,z,w,h,p,rot,c=(1,.90,.76)):
    l=bpy.data.lights.new('a','AREA');l.shape='RECTANGLE';l.size=w;l.size_y=h;l.energy=p;l.color=c;o=bpy.data.objects.new('a',l);o.location=(x,y,z);o.rotation_euler=rot;sc.collection.objects.link(o)
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(1,.95,.88,1);w.node_tree.nodes['Background'].inputs[1].default_value=.30
def cam(cx,cz,W,H,tilt,px):
    c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=max(W,H);o=bpy.data.objects.new('c',c);sc.collection.objects.link(o);sc.camera=o;t=math.radians(tilt);o.location=(cx,-9*math.cos(t),cz+9*math.sin(t));o.rotation_euler=(math.pi/2-t,0,0);sc.render.resolution_x=round(W*px);sc.render.resolution_y=round(H*px)
if what=='counter':
    # a worn wooden counter: the top the cans stand on, its front edge, and planks below
    def wood(n,a,b,sc1,rough,off):
        x=mat(n,a,rough);nt=x.node_tree;p=nt.nodes['Principled BSDF'];tc=nt.nodes.new('ShaderNodeTexCoord');mp=nt.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=sc1;mp.inputs['Location'].default_value=off;nz=nt.nodes.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=1;nz.inputs['Detail'].default_value=9;nz.inputs['Roughness'].default_value=.62;nz.inputs['Distortion'].default_value=.6
        r=nt.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.32;r.color_ramp.elements[1].position=.70;r.color_ramp.elements[0].color=(*a,1);r.color_ramp.elements[1].color=(*b,1);bp=nt.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.35;bp.inputs['Distance'].default_value=.012
        l=nt.links.new;l(tc.outputs['Object'],mp.inputs[0]);l(mp.outputs[0],nz.inputs['Vector']);l(nz.outputs[0],r.inputs[0]);l(r.outputs[0],p.inputs['Base Color']);l(nz.outputs[0],bp.inputs['Height']);l(bp.outputs[0],p.inputs['Normal']);return x
    A,B=(.055,.026,.011),(.23,.115,.048);top=wood('top',(.10,.05,.02),(.34,.185,.085),(1.1,14,14),.38,(0,0,0));cube(-1,-.05,-.13,13,1.6,0,top,.02);dark=mat('d',(.01,.008,.006),.8);cube(-1,.10,-3,13,.2,-.1,dark)
    for i in range(16):x=-1+i*.86;cube(x+.012,.02,-3,x+.848,.12,-.13,wood('p'+str(i),A,B,(11,11,.75),.55,(i*3.7,i*1.3,i*2.1)),.012)
    area(5,-2.4,3.6,11,1.4,420,(math.radians(34),0,0));cam(5.5,-.62,10,2.4,24,160)
else:
    taken=what[0]=='t';k=what[-1];C,Hc=1.03,1.495;n=6
    body={'w':mat('b',(.92,.92,.92),.24),'k':mat('b',(0,0,0),.24),'m':mat('b',(.93,.93,.93),.24,1)}[k];tin=mat('tin',(.72,.72,.73),.25,1);lab=mat('lab',(.70,.66,.58),.5);inkm=mat('ink',(.018,.018,.022),.45);noz=mat('noz',(.80,.76,.68),.45);blk=mat('blk',(.016,.017,.019),.42,.3);bk=mat('bk',(.010,.011,.013),.8);tag=mat('tag',(.72,.66,.54),.6)
    cube(-2,.62,-1,n*C+2,.7,3,bk);cube(-2,-.26,-.03,n*C+2,.62,0,blk);cube(-2,-.29,-.105,n*C+2,-.26,.012,blk,.006);cube(-2,-.29,Hc-.105,n*C+2,.62,Hc,blk)
    R=.228
    def lathe(prof,mats,seg=48):
        v,f,mi=[],[],[]
        for r,z,_ in prof:
            for i in range(seg):a=i/seg*6.28318;v.append((r*math.cos(a),r*math.sin(a),z))
        for j in range(len(prof)-1):
            for i in range(seg):f.append((j*seg+i,j*seg+(i+1)%seg,(j+1)*seg+(i+1)%seg,(j+1)*seg+i));mi.append(prof[j+1][2])
        me=bpy.data.meshes.new('l');me.from_pydata(v,[],f);me.update()
        for m in mats:me.materials.append(m)
        for p,q in zip(me.polygons,mi):p.material_index=q;p.use_smooth=True
        return me
    can=lathe([(0,.004,1),(R*.93,.004,1),(R*.985,.012,1),(R*.985,.030,1),(R*.965,.038,1),(R,.046,0),(R,.86,0),(R*.985,.90,0),(R*.93,.94,0),(R*.80,.978,0),(R*.66,1.0,0),(R*.62,1.004,1),(R*.62,1.022,1),(R*.56,1.026,1),(R*.40,1.018,1),(R*.30,1.03,1),(R*.30,1.045,3),(R*.33,1.047,3),(R*.33,1.125,3),(R*.29,1.137,3),(0,1.137,3)],[body,tin,lab,noz])
    for i in range(-1,n+1):
        for j in(0,1):
            if taken and j==(1 if i%2 else 0):continue
            x=(i+.5)*C+(-.245 if j==0 else .245)+random.uniform(-.006,.006);y=random.uniform(-.012,.02);o=bpy.data.objects.new('c',can);o.location=(x,y,0);sc.collection.objects.link(o)
            q=bpy.data.objects.new('c',can);q.location=(x,.475,0);sc.collection.objects.link(q) if not taken else None
        cube((i+.5)*C-.10,-.297,-.085,(i+.5)*C+.10,-.289,-.02,tag,.002)
    area(n*C/2,-2.6,3.4,n*C+3,1.2,175,(math.radians(40),0,0));area(n*C/2,-4,1.0,n*C+3,1.6,52,(math.radians(82),0,0))
    # the picture is exactly one row: from under this shelf's lip to under the next one's
    t=math.radians(5);cam(n*C/2,(-.105*math.cos(t)-0+ (Hc-.105)*math.cos(t))/2/math.cos(t)+.29*math.tan(t)-.062,n*C,Hc*math.cos(t),5,200)
    sc.render.resolution_x=round(n*C*200);sc.render.resolution_y=299;sc.camera.data.sensor_fit='HORIZONTAL';sc.camera.data.ortho_scale=n*C
sc.render.filepath=out;bpy.ops.render.render(write_still=True)
