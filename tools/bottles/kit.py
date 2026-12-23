# Shared Blender kit: straight-on camera, one set of studio lights for every pen and bottle. 1 Blender unit = 10 mm.
import bpy,math,numpy as np
def reset(w_mm,h_mm,ppm,y0=0,samples=96):
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';c=s.cycles;c.device='CPU';c.samples=samples;c.use_denoising=True;c.max_bounces=14;c.transmission_bounces=12;c.transparent_max_bounces=12;c.glossy_bounces=6;c.caustics_refractive=True;c.sample_clamp_indirect=6
    s.render.threads_mode='FIXED';s.render.threads=2;s.render.film_transparent=True;s.render.resolution_x=round(w_mm*ppm);s.render.resolution_y=round(h_mm*ppm);s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.render.image_settings.color_depth='16';s.view_settings.view_transform='Standard'
    cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.ortho_scale=max(w_mm,h_mm)/10;o=bpy.data.objects.new('c',cam);o.location=(0,-60,(y0+h_mm/2)/10);o.rotation_euler=(math.pi/2,0,0);s.collection.objects.link(o);s.camera=o;return s
def area(name,loc,size,power,look,col=(1,1,1)):
    l=bpy.data.lights.new(name,'AREA');l.shape='RECTANGLE';l.size,l.size_y=size;l.energy=power;l.color=col;o=bpy.data.objects.new(name,l);o.location=loc;from mathutils import Vector
    o.rotation_euler=(Vector(look)-Vector(loc)).to_track_quat('-Z','Y').to_euler();bpy.context.scene.collection.objects.link(o);return o
def studio(h_mm,k=1.0,world=.06):
    H=h_mm/10;m=(0,0,H*.5)
    area('key',(-13,-13,H*.62),(3.4,H*1.25),1500*k,m,(1,.985,.96));area('soft',(3,-24,H*1.5),(14,9),900*k,m);area('rim',(15,-2,H*.6),(1.6,H*1.3),850*k,m,(.93,.96,1));area('top',(-2,-4,H+14),(9,6),700*k,(0,0,H))
    w=bpy.data.worlds.new('w');bpy.context.scene.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(world,world,world*1.05,1)
def mat(name,col=(.8,.8,.8),rough=.4,metal=0,trans=0,ior=1.5,coat=0,spec=.5,emit=0,wear=0,brushed=False):
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree;b=n.nodes['Principled BSDF'];I=b.inputs;I['Base Color'].default_value=(*col,1);I['Roughness'].default_value=rough;I['Metallic'].default_value=metal;I['Transmission Weight'].default_value=trans;I['IOR'].default_value=ior;I['Coat Weight'].default_value=coat;I['Coat Roughness'].default_value=.08;I['Specular IOR Level'].default_value=spec
    if emit:I['Emission Color'].default_value=(*col,1);I['Emission Strength'].default_value=emit
    if wear or brushed:
        tc=n.nodes.new('ShaderNodeTexCoord');nz=n.nodes.new('ShaderNodeTexNoise');mp=n.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1,1,14) if brushed else (1,1,1);nz.inputs['Scale'].default_value=9 if brushed else 7;nz.inputs['Detail'].default_value=9;n.links.new(tc.outputs['Object'],mp.inputs[0]);n.links.new(mp.outputs[0],nz.inputs['Vector'])
        r=n.nodes.new('ShaderNodeMapRange');r.inputs[1].default_value=.35;r.inputs[2].default_value=.72;r.inputs[3].default_value=max(.03,rough-(.10 if brushed else .04));r.inputs[4].default_value=min(1,rough+(.22 if brushed else .09));n.links.new(nz.outputs[0],r.inputs[0]);n.links.new(r.outputs[0],I['Roughness'])
        bp=n.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=(.10 if brushed else wear);bp.inputs['Distance'].default_value=.02;n.links.new(nz.outputs[0],bp.inputs['Height']);n.links.new(bp.outputs[0],I['Normal'])
    return m
def lathe(name,P,m,seg=128,depth=None,fn=None,smooth=True,cap=True,ox=None,uv=None):
    """P: (z mm, radius mm). depth(z,r)->(front radius, superellipse power). fn(z,theta)->radius factor"""
    V=[];F=[];n=len(P)
    for z,r in P:
        ry,p=(depth(z,r) if depth else (r,2));cx=ox(z) if ox else 0
        for i in range(seg):
            t=2*math.pi*i/seg;c,s=math.cos(t),math.sin(t);k=fn(z,t) if fn else 1;V.append(((cx+math.copysign(abs(c)**(2/p),c)*r*k)/10,math.copysign(abs(s)**(2/p),s)*ry*k/10,z/10))
    for j in range(n-1):
        for i in range(seg):a=j*seg+i;b=j*seg+(i+1)%seg;F.append((a,b,b+seg,a+seg))
    if cap:F.append(tuple(range(seg))[::-1]);F.append(tuple((n-1)*seg+i for i in range(seg)))
    me=bpy.data.meshes.new(name);me.from_pydata(V,[],F);me.validate();o=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(o);o.data.materials.append(m)
    if uv:   # uv=(z at the bottom of the picture, z at its top)
        ul=me.uv_layers.new();z0,z1=uv
        for f_ in me.polygons:
            j=f_.index//seg;i=f_.index%seg
            for li,vi in zip(f_.loop_indices,f_.vertices):
                c_=vi%seg;c_=seg if (i==seg-1 and c_==0) else c_;ul.data[li].uv=(c_/seg,(V[vi][2]*10-z0)/(z1-z0))
    if smooth:
        for q in me.polygons:q.use_smooth=len(q.vertices)==4
        me.update();bpy.context.view_layer.objects.active=o;md=o.modifiers.new('e','EDGE_SPLIT');md.split_angle=math.radians(38)
    return o
def ball(name,z,r,m,x=0,y=0):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=48,radius=r/10,location=(x/10,y/10,z/10));o=bpy.context.object;o.name=name;o.data.materials.append(m)
    for q in o.data.polygons:q.use_smooth=True
    return o
def shoot(path):bpy.context.scene.render.filepath=path;bpy.ops.render.render(write_still=True)
def arc(cx,cy,rx,ry,a0,a1,n=18):return [(cy+ry*math.sin(t),cx+rx*math.cos(t)) for t in np.linspace(a0,a1,n)]

def chrome(name,rough):
    "polished steel that has a room to reflect: pale ceiling, dark band at eye level, warm floor, brighter to the left"
    m=mat(name,(.80,.79,.77),rough,1);n=m.node_tree;b=n.nodes['Principled BSDF'];tc=n.nodes.new('ShaderNodeTexCoord');sp=n.nodes.new('ShaderNodeSeparateXYZ');n.links.new(tc.outputs['Reflection'],sp.inputs[0])
    def ramp(o,st):
        r=n.nodes.new('ShaderNodeValToRGB');a=n.nodes.new('ShaderNodeMath');a.operation='MULTIPLY_ADD';a.inputs[1].default_value=.5;a.inputs[2].default_value=.5;n.links.new(o,a.inputs[0]);n.links.new(a.outputs[0],r.inputs[0]);e=r.color_ramp.elements
        while len(e)<len(st):e.new(.5)
        for q,(p,c) in zip(e,st):q.position=p;q.color=(*c,1)
        return r.outputs[0]
    z=ramp(sp.outputs[2],[(.0,(.10,.085,.065)),(.40,(.16,.14,.11)),(.52,(.02,.02,.022)),(.62,(.05,.05,.055)),(.78,(.30,.31,.33)),(1.,(.42,.43,.45))]);x=ramp(sp.outputs[0],[(.0,(.25,)*3),(.16,(1.7,)*3),(.34,(1.5,)*3),(.46,(.35,)*3),(.70,(.22,)*3),(.84,(1.,)*3),(.93,(.2,)*3)])
    mx=n.nodes.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs[0].default_value=1;n.links.new(z,mx.inputs[6]);n.links.new(x,mx.inputs[7]);n.links.new(mx.outputs[2],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=1.25;return m
