import sys;sys.path.insert(0,'/home/claude/blender')
import bot;from bot import *
# Generic refill shapes seen on the owner's shop photos: jug with a handle, square dye bottle, round paint tin, squeezy bottle with a twist nozzle. No names or logos.
def rcap(y,h,r,n,m,g=.030):
    lathe('cap',[(y,r*.98),(y+.25,r*1.04),(y+1.6,r*1.045),(y+1.95,r),(y+2.2,r*.985)]+[(z,r*.985) for z in np.linspace(y+2.6,y+h-1.5,6)]+[(y+h-1.0,r*.975),(y+h-.45,r*.94),(y+h-.12,r*.89),(y+h,r*.82),(y+h,.1)],m,n*10,ox=OX,fn=lambda z,t:1+(g*max(-.4,math.sin(t*n)) if y+2.4<z<y+h-1.2 else 0))
OX=None
W={'tin':214,'squeeze':160,'square':186,'jug':308}
TIN=[(0,18.6),(.15,19.4),(.7,19.9),(1.3,19.7),(1.7,19.2),(2.2,19.15),(59.0,19.15),(59.5,19.2),(59.9,19.8),(60.6,20.0),(61.1,19.6),(61.2,18.6),(60.7,18.2),(60.9,16),(61.6,12.0),(62.4,10.4),(64.0,9.6),(70.0,9.6)]
SQZ=[(0,11.2),(.3,12.6),(.9,13.7),(2.0,14.5),(3.6,14.8),(40,14.8)]+arc(7.4,40.4,7.4,13.0,0,hp*.95)+[(54.0,7.2),(55.5,7.2)]
SQR=[(0,14.6),(.3,15.6),(.9,16.5),(2.0,17.2),(3.6,17.5),(55,17.5)]+arc(9.6,55.4,7.9,11.0,0,hp*.94)+[(67.2,8.6),(70.4,8.6)]
SQRD=lambda z,r:(lambda q:(r*(.86+.14*q),4.6-(2.6)*q))(min(1,max(0,(z-54)/11)))
def fine(P,d=.8):
    o=[]
    for (a,ra),(b,rb) in zip(P,P[1:]):
        m=max(1,int(abs(b-a)/d));o+=[(a+(b-a)*i/m,ra+(rb-ra)*i/m) for i in range(m)]
    return o+[P[-1]]
def dents(z,t):
    d=0
    for zz,tt,a,sz,st in ((49,-hp-.70,.034,4.6,.24),(9,-hp+.62,.036,3.8,.26),(52,-hp+.35,.018,2.6,.16)):
        u=(t-tt+math.pi)%(2*math.pi)-math.pi;d+=a*math.exp(-((z-zz)/sz)**2-(u/st)**2)
    return 1-d
def rnd(pts,rad,n=9):   # polygon with rounded corners
    o=[];N=len(pts)
    for i,p in enumerate(pts):
        a,b=np.array(pts[i-1],float),np.array(pts[(i+1)%N],float);p=np.array(p,float);r=rad[i];u=(a-p)/np.linalg.norm(a-p);v=(b-p)/np.linalg.norm(b-p);r=min(r,np.linalg.norm(a-p)*.49,np.linalg.norm(b-p)*.49)
        for t in np.linspace(0,1,n):o.append(tuple((1-t)**2*(p+u*r)+2*t*(1-t)*p+t*t*(p+v*r)))
    return o
def jug(m):
    BV=3.0   # the bevel grows the outline by this much, so everything is drawn that much inside
    out=rnd([(-28.6+BV,BV),(28.6-BV,BV),(28.6-BV,60),(24.6-BV,80-BV),(4,80-BV),(-4,62-BV),(-28.6+BV,62-BV)],[5,5,14,7,8,7,7]);hole=rnd([(5.2-BV,57.6-BV*0),(22.6+BV*0,57.6),(20.6,75.6),(7.6,75.6)],[4,4,5,5])
    hx=np.mean([p[0] for p in hole]);hz=np.mean([p[1] for p in hole]);hole=[(hx+(x-hx)*1.46,hz-.4+(z-hz)*1.50) for x,z in rnd([(6.8,61.2),(20.8,61.2),(19.2,72.2),(8.8,72.2)],[4,4,4,4])]
    cu=bpy.data.curves.new('j','CURVE');cu.dimensions='2D';cu.fill_mode='BOTH';cu.extrude=.95;cu.bevel_depth=BV/10;cu.bevel_resolution=8
    for L in (out,hole):
        sp=cu.splines.new('POLY');sp.points.add(len(L)-1);sp.use_cyclic_u=True
        for q,(x,z) in zip(sp.points,L):q.co=(x/10,z/10,0,1)
    o=bpy.data.objects.new('j',cu);bpy.context.scene.collection.objects.link(o);o.rotation_euler=(hp,0,0);cu.materials.append(m);bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.convert(target='MESH')
    for f in bpy.context.object.data.polygons:f.use_smooth=True
    lathe('n',[(58,9.4),(63,9.4),(66,9.0),(70,9.0),(70,.1)],m,160,ox=lambda z:-16.4)
def go(k):
    global OX
    def base(sm):
        s=reset(W[k]/S,H/S,S,-3/S,sm);studio(80,.62);o=bpy.data.objects['soft'].data;o.shape='ELLIPSE';o.energy*=.6;return s
    def body(m):
        if k=='tin':lathe('b',fine(TIN)+[(70.01,.1)],m,256,fn=dents)
        elif k=='squeeze':lathe('b',SQZ+[(55.51,.1)],m,256)
        elif k=='square':lathe('b',SQR+[(70.41,.1)],m,256,SQRD)
        else:jug(m)
    base(80);body(mat('w',(.8,.8,.8),.7,spec=0) if k=='tin' else mat('fr',(.8,.8,.8),.34,spec=.45,wear=.10));shoot(f'out/{k}-P.png')
    base(110);body(mat('al',(.80,.80,.79),.30,1,brushed=True) if k=='tin' else mat('fr',(0,0,0),.24 if k=='squeeze' else .36,spec=.5,wear=.10));shoot(f'out/{k}-K.png')
    base(120);blk=lambda:mat('blk',(.018,.018,.019),.36,wear=.12);OX=None
    if k=='tin':
        m=mat('alu',(.78,.79,.80),.30,1,brushed=True);y,r=65.4,10.6
        lathe('c',[(y,r*1.03),(y+.5,r*1.07),(y+1.1,r*1.03),(y+1.5,r*.98),(y+3.4,r*.98),(y+3.9,r*1.01),(y+4.4,r*.98)]+[(z,r) for z in np.linspace(y+5,y+15.2,12)]+[(y+15.9,r*.985),(y+16.4,r*.95),(y+16.6,r*.88),(y+16.6,.1)],m,720,fn=lambda z,t:1+(.020*max(0,math.sin(t*64)) if y+5.4<z<y+15 else 0))
    elif k=='square':rcap(69.6,12.6,10.4,48,blk())
    elif k=='jug':OX=lambda z:-16.4;rcap(68.4,13.6,10.6,54,mat('wh',(.80,.80,.78),.42,spec=.4,wear=.10),.022)
    else:
        y,r,n=54.4,9.3,60;m=blk()
        lathe('c',[(y,r*.97),(y+.3,r)]+[(z,r) for z in np.linspace(y+.7,y+8.0,6)]+[(y+8.5,r*.97),(y+8.9,r*.86),(y+9.0,6.0),(y+9.6,5.4)]+[(y+9.9+i*.25,4.7+.35*math.cos(i*1.6)) for i in range(17)]+[(y+14.4,3.5),(y+15.0,3.2),(y+26.6,1.75),(y+27.4,1.6),(y+27.5,.9),(y+26.5,.8),(y+26.4,.05)],m,n*10,fn=lambda z,t:1-(.022*max(0,math.sin(t*n))**2 if y+.6<z<y+8.1 else 0))
    shoot(f'out/{k}-C.png')
if __name__=='__main__':
    for k in sys.argv[1:]:go(k);print('DONE',k,flush=True)
