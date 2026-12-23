import sys;sys.path.insert(0,'/home/claude/blender')
import shelf2;from shelf2 import *
import bmesh
W_,H_,S_=12.0,60.0,10      # mm of picture; a slot every 20 mm, so it repeats
if __name__=='__main__':
    s=reset(W_,H_,S_,0,96);s.camera.data.ortho_scale=H_/10;s.camera.location=(0,-60,H_/20)
    sk=tuple(a[:,:96] for a in skin(60,60,133,'front'));m=paint('up',sk)
    # front flange: a plate with rounded slots, 1.6 mm steel, its inner edge folded back towards the wall
    cu=bpy.data.curves.new('p','CURVE');cu.dimensions='2D';cu.fill_mode='BOTH';cu.extrude=.07;cu.bevel_depth=.03;cu.bevel_resolution=4
    def loop(L):
        sp=cu.splines.new('POLY');sp.points.add(len(L)-1);sp.use_cyclic_u=True
        for q,(x,z) in zip(sp.points,L):q.co=(x/10,z/10,0,1)
    loop([(-8,-40),(3.6,-40),(3.6,100),(-8,100)])
    for z in range(-30,100,20):loop([(-1.2+1.7*math.cos(t),z+(4.2 if math.sin(t)>0 else -4.2)+1.7*math.sin(t)) for t in np.linspace(0,2*math.pi,41)[:-1]])
    o=bpy.data.objects.new('p',cu);s.collection.objects.link(o);o.rotation_euler=(hp_:=math.pi/2,0,0);bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.convert(target='MESH');o=bpy.context.object;me=o.data
    ul=me.uv_layers.new() if not me.uv_layers else me.uv_layers[0]
    for f in me.polygons:
        for li,vi in zip(f.loop_indices,f.vertices):v=me.vertices[vi].co;ul.data[li].uv=((v.x*10+6)/12,(v.y*10%60)/60 if False else v.y*10/60)
    me.materials.clear();me.materials.append(m)
    # the fold going back, and the dark behind the slots
    def quad(a,b,mm):
        q=bpy.data.meshes.new('q');q.from_pydata([(a[0]/10,a[1]/10,-4),(b[0]/10,b[1]/10,-4),(b[0]/10,b[1]/10,10),(a[0]/10,a[1]/10,10)],[],[(0,1,2,3)]);k=bpy.data.objects.new('q',q);s.collection.objects.link(k);q.materials.append(mm)
    quad((-8,9),(3.4,9),mat('dk',(.006,.006,.007),.9,spec=.1))
    area('key',(-4,-9,3),(2.2,16),420,(0,0,3),(1,.97,.92));area('rim',(5,-5,3),(.8,16),240,(0,0,3),(.92,.96,1))
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.03,.031,.033,1)
    shoot('/home/claude/blender/out/upright.png')
