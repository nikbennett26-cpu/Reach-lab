# The ledge and the wall behind it, modelled: a folded black steel shelf, worn bright along its lip, bolted to a painted plaster/steel wall. Pictures repeat sideways.
import sys;sys.path.insert(0,'/home/claude/blender')
from kit import *;import cv2,json
# shelf picture: 2400 x 216 px = 300 x 27 mm. Seen from a little above, so the top shows
PW,PH=300,30;S=8;TOP=12.5   # mm of picture given to the top surface
def rnd(h,w,s,seed,t=None):
    r=np.random.default_rng(seed);t=t or s;p=int(t*4)+2;n=r.normal(size=(h,w)).astype(np.float32);n=np.hstack([n[:,-p:],n,n[:,:p]]);n=cv2.GaussianBlur(n,(0,0),sigmaX=t,sigmaY=s)[:,p:-p];return n/n.std()
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def skin(w_mm,h_mm,seed,kind):
    """black enamel over steel over rust, as pictures: colour, roughness, metal, height"""
    s=8;h,w=int(h_mm*s),int(w_mm*s);y=np.arange(h)[:,None]/s*np.ones((1,w));n1,n2,n3,n4=rnd(h,w,14,seed,30),rnd(h,w,4,seed+1),rnd(h,w,1.3,seed+2),rnd(h,w,1.0,seed+3,26)
    edge=np.minimum(y,h_mm-y);lip=(h_mm-y) if kind=='top' else y        # distance from the worn corner
    chip=ss(.0,.5,n2*.6+n3*.45+n1*.4+2.5*np.exp(-lip/ .9)*(.75+.35*n1.clip(-1.5,1.5))-(2.15 if kind=='top' else 2.25));rubbed=ss(-.4,1.6,n4+.6*n1-(1.25 if kind=='top' else 1.5))*(.8 if kind=='top' else .4)
    bare=np.clip(chip+.0*rubbed,0,1);core=ss(.25,.8,cv2.GaussianBlur(chip.astype(np.float32),(0,0),4)*1.2+.25*n2-.12)*chip*(lip>1.0);rust=np.clip(core*ss(-.3,.8,n1+.5*n2),0,1)
    sc=np.zeros((h,w),np.uint8);r=np.random.default_rng(seed+9)
    for i in range(46):
        x0,y0,l,a=r.uniform(0,w),r.uniform(0,h),r.gamma(2,70),r.normal(0,.07)
        for d in(-w,0,w):cv2.line(sc,(int(x0+d),int(y0)),(int(x0+d+l*np.cos(a)),int(y0+l*np.sin(a))),int(r.uniform(25,110)),1,cv2.LINE_AA)
    sc=sc/255.;c=np.zeros((h,w,3));c[:]=(.060,.061,.065) if kind=='top' else (.034,.035,.038);c*=(1+.16*n1*.5+.10*n2*.5)[...,None];c+=(rubbed*(.10 if kind=='top' else .025))[...,None];bt=np.array((.46,.455,.44));c=c*(1-bare[...,None])+bt*(1+.10*n4[...,None])*bare[...,None];rc=np.array((.24,.105,.045))*(1+.35*n3[...,None]);c=c*(1-rust[...,None])+rc*rust[...,None];c+=(sc*.14)[...,None]*(1-bare[...,None])
    du=ss(.2,1.8,n1+.4*n2)*.05*(kind=='top');c+=.55*du[...,None]*np.array((1,.94,.84))
    R=(.30 if kind=='top' else .36)+.06*n2+.05*n1-.06*rubbed;R=R*(1-bare)+(.50+.05*n4)*bare;R=R*(1-rust)+.9*rust;Mt=np.clip(bare-rust,0,1);hgt=.5-.22*chip+.05*n3*rust-.10*sc+.012*n2;return c.clip(0,1),R.clip(.08,1),Mt,hgt.clip(0,1)
def img(name,a):
    name='s2'+name
    a=np.asarray(a,np.float32);p=f'/home/claude/blender/out/{name}.png';cv2.imwrite(p,(a[...,::-1] if a.ndim==3 else a).clip(0,1)*255);return bpy.data.images.load(p)
def paint(name,sk,srgbc=True):
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree;b=n.nodes['Principled BSDF'];c,R,Mt,hg=sk
    for a,nm,inp in((np.where(c<=.0031,c*12.92,1.055*np.maximum(c,1e-6)**(1/2.4)-.055),'c','Base Color'),(R,'r','Roughness'),(Mt,'m','Metallic'),(hg,'h',None)):
        t=n.nodes.new('ShaderNodeTexImage');t.image=img(name+nm,a);t.image.colorspace_settings.name='sRGB' if nm=='c' else 'Non-Color'
        if inp:n.links.new(t.outputs[0],b.inputs[inp])
        else:q=n.nodes.new('ShaderNodeBump');q.inputs['Strength'].default_value=.55;q.inputs['Distance'].default_value=.03;n.links.new(t.outputs[0],q.inputs['Height']);n.links.new(q.outputs[0],b.inputs['Normal'])
    return m
def sheet(rows,m,x0,x1,name):   # rows: (y depth mm, z mm, v)
    nx=2;V=[];U=[];F=[]
    for y,z,v in rows:
        for x in(x0,x1):V.append((x/10,y/10,z/10));U.append(((x-0)/PW,v))
    for j in range(len(rows)-1):a=j*2;F.append((a,a+1,a+3,a+2))
    me=bpy.data.meshes.new(name);me.from_pydata(V,[],F);u=me.uv_layers.new()
    for f in me.polygons:
        for li,vi in zip(f.loop_indices,f.vertices):u.data[li].uv=U[vi]
    o=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(o);me.materials.append(m)
    for q in me.polygons:q.use_smooth=len(rows)>2
    return o
def drip(x,l,w,col,top,rb=1.5):   # paint that ran over the lip: a pool on top, over the bend, down the front, a bead at its end
    m=mat("dr",col,.20,coat=.4);q0=rb*math.pi/2;up=q0+3.4;L=l+up;P=[]
    for i in range(70):
        z=up-L*i/69;t=max(0,(up-z)/L);pool=1.5*math.exp(-((z-q0-1.2)/1.5)**2);k=(.95-.20*t+pool+.42*math.exp(-((z+l)/1.0)**2))*min(1,((up-z)/.9)**.5+.02);P.append((z-rb,w*k))
    P.append((-l-rb-w*1.2,w*.9));P.append((-l-rb-w*1.35,.02));P=sorted(set(P));o=lathe('dr',P,m,28,depth=lambda z,rr:(rr*.42,2),cap=False,ox=lambda z:x+.12*math.sin(z*.8+x))
    for v in o.data.vertices:
        e=v.co.z*10+rb;d=-v.co.y*10
        if e>0:
            if e<q0:a=e/rb;v.co.y=(rb-(rb+d)*math.cos(a))/10;v.co.z=(-rb+(rb+d)*math.sin(a))/10
            else:v.co.y=(rb+e-q0)/10;v.co.z=d/10
    o.location=(0,-.004,.002);return o
if __name__=='__main__':
    ang=math.radians(30);spp=int(sys.argv[1]) if len(sys.argv)>1 else 96
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=reset(PW,PH,S,0,spp);cam=s.camera;cam.data.ortho_scale=PW/10
    depth=TOP/math.sin(ang);front=(PH-TOP)/math.cos(ang)
    # aim: the lip sits TOP mm under the top edge of the picture
    from mathutils import Vector
    lip=Vector((PW/20,0,0));up=Vector((0,math.sin(ang),math.cos(ang)));ctr=lip-up*((PH/2-TOP)/10);d=Vector((0,-math.cos(ang),math.sin(ang)));cam.location=ctr+d*60;cam.rotation_euler=(math.pi/2-ang,0,0)
    A,B=paint('top',skin(PW,round(depth),41,'top')),paint('front',skin(PW,round(front)+1,77,'front'))
    rb=1.5;x0,x1=-PW,2*PW
    sheet([(depth+1,0,1),(rb,0,.094)],A,x0,x1,'t');sheet([(rb-rb*math.sin(t),-rb+rb*math.cos(t),.094*(1-q)) for q,t in [(i/14,i/14*math.pi/2) for i in range(15)]],A,x0,x1,'l');fb=front-2.6;sheet([(0,-rb,1),(0,-fb,.06)]+[(1.8*(1-math.cos(t)),-fb-1.8*math.sin(t),.06*(1-q)) for q,t in [(i/10,i/10*math.pi/2) for i in range(1,11)]],B,x0,x1,'f');bl=mat('void',(.004,.004,.004),1,spec=0);sheet([(6,-front-30,1),(6,-front+1.2,0)],bl,x0,x1,'v')
    # button-head bolts through the front into the uprights
    bm=mat('bolt',(.33,.33,.34),.34,1,wear=.12)
    for bx in (70,130,240):
        for q in (-PW,0,PW):
            o=lathe('bolt',[(0,2.5),(.35,2.5),(.9,2.2),(1.25,1.5),(1.3,1.15),(.75,1.05),(.7,.05)],bm,48);o.rotation_euler=(math.pi/2,0,0);o.location=((bx+q)/10,-.002,-front*.5/10)
    for x,l,w,c in[(22,3.4,.42,(.75,.74,.70)),(41,9.5,.62,(.075,.012,.30)),(45.5,4.6,.42,(.075,.012,.30)),(92,6.8,.52,(.70,.69,.64)),(112.5,10.6,.62,(.012,.012,.013)),(157.5,11.8,.68,(.42,.012,.010)),(161.2,5.6,.46,(.42,.012,.010)),(152,3.2,.4,(.42,.012,.010)),(203,4.4,.46,(.62,.36,.01)),(222,8.0,.58,(.012,.05,.36)),(277,8.8,.55,(.42,.43,.45))]:
        l*=1.12;w*=1.55
        for q in(-PW,0,PW):drip(x+q,l,w,c,0)
    # old bottle rings on the top
    for x,r_,c,a0,a1,y in[(32,14.5,(.075,.012,.30),-.3,5.2,10.5),(88,10.5,(.70,.69,.64),.6,3.6,8.5),(107,11.5,(.012,.012,.013),.2,5.4,9.5),(146,14,(.42,.012,.010),-.2,4.8,10),(196,12.5,(.62,.36,.01),.5,4.6,9.5),(216,10.5,(.012,.05,.36),1.2,4.2,8.0),(268,12.5,(.42,.43,.45),2.6,5.8,10)]:
        r=np.random.default_rng(int(x));mm=mat('ring',c,.40);n_=mm.node_tree;tc=n_.nodes.new('ShaderNodeTexCoord');nz=n_.nodes.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=7;nz.inputs['Detail'].default_value=8;nz.inputs['Roughness'].default_value=.7;n_.links.new(tc.outputs['Object'],nz.inputs['Vector']);rr=n_.nodes.new('ShaderNodeMapRange');rr.inputs[1].default_value=.40;rr.inputs[2].default_value=.56;rr.inputs[3].default_value=.0;rr.inputs[4].default_value=.88;n_.links.new(nz.outputs[0],rr.inputs[0]);n_.links.new(rr.outputs[0],n_.nodes['Principled BSDF'].inputs['Alpha'])
        for q in(-PW,0,PW):
            V=[];F=[];n=120;ts=np.linspace(a0,a1,n);wv=[max(0,(.50+.14*math.sin(t*2.3+x)+.12*math.sin(t*6.1+x*2)+.07*math.sin(t*17+x)))*min(1,(t-a0)*3,(a1-t)*3) for t in ts]
            for t,wd in zip(ts,wv):
                for k in(-1,1):V.append(((x+q+(r_+k*wd)*math.cos(t))/10,(y+(r_+k*wd)*math.sin(t)*.78)/10,.004))
            F=[(i*2,i*2+1,i*2+3,i*2+2) for i in range(n-1)];me=bpy.data.meshes.new('r');me.from_pydata(V,[],F);o=bpy.data.objects.new('r',me);s.collection.objects.link(o);me.materials.append(mm)
    area('key',(PW/20,-7,17),(PW/10*3,1.6),13000,(PW/20,0,0),(1,.97,.92));area('low',(PW/20,-24,-4),(PW/10*3,5),1500,(PW/20,0,-1),(.9,.95,1));area('back',(PW/20,5.5,7),(PW/10*3,1.0),1500,(PW/20,.6,0))
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.03,.031,.033,1);s.render.film_transparent=False
    shoot('/home/claude/blender/out/shelf2.png')
