"""Paint rollers for the painting app's cap shelf. blender python: roller.py <out folder>
roll|rollm - s (short, on the shelf, bare fleece) / w, k (long handle, white and black paint: the page mixes any colour from the two)."""
import sys,os;sys.path.insert(0,os.environ.get('KIT','/home/claude/reach-lab/tools/bottles'))
import kit;from kit import *
import bpy
def tube(L,r,m):
    cu=bpy.data.curves.new('t','CURVE');cu.dimensions='3D';cu.bevel_depth=r/10;cu.bevel_resolution=8;sp=cu.splines.new('BEZIER');sp.bezier_points.add(len(L)-1)
    for q,(x,z,y) in zip(sp.bezier_points,L):q.co=(x/10,y/10,z/10);q.handle_left_type=q.handle_right_type='AUTO'
    o=bpy.data.objects.new('t',cu);bpy.context.scene.collection.objects.link(o);cu.materials.append(m)
def lie(o,z,x0):   # a turned part laid on its side
    o.rotation_euler=(0,math.pi/2,0);o.location=(x0/10,0,z/10)
def fleece(col,rough,bump,sc):
    m=mat('f',col,rough);n=m.node_tree;b=n.nodes['Principled BSDF'];tc=n.nodes.new('ShaderNodeTexCoord');nz=n.nodes.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=sc;nz.inputs['Detail'].default_value=5
    bp=n.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=bump;bp.inputs['Distance'].default_value=.12;n.links.new(tc.outputs['Object'],nz.inputs['Vector']);n.links.new(nz.outputs[0],bp.inputs['Height']);n.links.new(bp.outputs[0],b.inputs['Normal']);return m
def go(k,v,out):
    std=k=='roll';L,R=(230,30) if std else (104,21);Wm=276 if std else 190;px=(330,396) if v=='s' else (330,560);H=Wm*px[1]/px[0]
    s=reset(Wm,H,px[0]/Wm,0,72);s.render.resolution_x,s.render.resolution_y=px;studio(330,.62)
    for o in bpy.data.objects:
        if o.type=='LIGHT':o.data.energy*=1.35;o.location.z+=(H-330)/10+(3 if std else 0);o.location.y-=5
    zc=H-R-6;wire=chrome('w',.22);grip=mat('g',(.50,.31,.15),.42,wear=.05)
    f=fleece((.80,.77,.70),.95,1.,2.2) if v=='s' else fleece((.86,)*3 if v=='w' else (.004,)*3,.20,.55,1.1)
    e=3.2;P=[(0,R*.80),(e*.5,R*.93),(e*1.4,R*.985),(e*3,R)]+[(z,R*(1+.006*math.sin(z*.21))) for z in np.linspace(e*4,L-e*4,60)]+[(L-e*3,R),(L-e*1.4,R*.985),(L-e*.5,R*.93),(L,R*.80)]
    x0=-L/2-(6 if std else 10);lie(lathe('sl',P,f,160),zc,x0)
    lie(lathe('cp',[(L-.5,R*.62),(L+2.5,R*.62),(L+3,R*.55),(L+3.01,.1)],mat('c',(.10,.10,.11),.5),96),zc,x0)
    xe=x0+L;d=9 if std else 8;gt=H*(.40 if v=='s' else .46);zb=zc-R-(18 if std else 16)
    r=4. if std else 3.2;tube([(xe,zc,0),(xe+d,zc,0),(xe+d+6,zc-8,0),(xe+d+6,zb+6,0),(xe+d-4,zb-4,0),(14,zb-16,0),(0,zb-32,0),(0,gt-10,0)],r,wire)
    g=14.5 if std else 11.5;lathe('gr',[(4,g*.70),(6,g*.86),(12,g),(gt*.35,g*1.04),(gt*.62,g*.88),(gt*.86,g*.98),(gt-6,g*.86),(gt,g*.52),(gt+.01,.1)],grip,128)
    lathe('fr',[(gt-3,g*.60),(gt+7,g*.50),(gt+7.01,.1)],mat('fe',(.62,.60,.57),.3),96)
    shoot(f'{out}/{k}-{v}.png')
for k in ('roll','rollm'):
    for v in 'swk':go(k,v,sys.argv[-1])
