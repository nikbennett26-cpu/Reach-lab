import sys;sys.path.insert(0,'/home/claude/blender/hi')
from kit import *;hp=math.pi/2;S=7.5;H=645
SH={'alcohol':(318,[(0,16.2),(.5,18.2),(1.6,19.4),(3.4,20.1),(7,20.5),(48,20.6)]+arc(8.4,48.5,12.2,17.4,0,hp*.93)+[(67.2,8.3),(72.6,8.3)],.62,3.0),
 'oil':(333,[(0,15.6),(.5,18.0),(1.8,20.0),(4,21.1),(7,21.4),(47,21.4)]+arc(9.2,48,12.2,17.6,0,hp*.94)+[(66.6,9.0),(67.4,9.9),(68.2,9.9),(68.8,8.9),(73,8.9)],1,2),
 'paint':(273,[(0, 12.0), (0.35, 13.4), (1.2, 14.9), (2.6, 16.05), (4.6, 16.85), (7.5, 17.15), (30, 17.2), (50.6, 17.2), (51.35, 17.151), (52.1, 17.025), (52.86, 16.849), (53.61, 16.652), (54.36, 16.458), (55.11, 16.254), (55.86, 16.032), (56.61, 15.787), (57.37, 15.515), (58.12, 15.213), (58.87, 14.875), (59.62, 14.505), (60.37, 14.105), (61.12, 13.675), (61.88, 13.218), (62.63, 12.735), (63.38, 12.225), (64.13, 11.658), (64.88, 11.053), (65.63, 10.451), (66.39, 9.895), (67.14, 9.4), (67.89, 8.937), (68.64, 8.523), (69.39, 8.175), (70.14, 7.884), (70.9, 7.688), (71.65, 7.608), (72.4, 7.55), (73.3, 7.6), (73.7, 8.15), (74.3, 8.4), (76.2, 8.4), (76.8, 8.1), (77.2, 7.9), (78.5, 7.9)],1,2),
 'tall':(210,[(0,9.8),(.4,11.2),(1.3,12.1),(2.8,12.5),(5,12.6),(56,12.6)]+arc(7.0,56.4,5.6,11.6,0,hp*.95)+[(69.4,7.0),(74,7.0)],1,2),
 'violet':(225,[(0, 11.8), (0.3, 12.7), (0.9, 13.5), (1.9, 14.05), (3.2, 14.3), (69.3, 14.3), (69.509, 14.285), (69.715, 14.242), (69.912, 14.17), (70.097, 14.071), (70.266, 13.947), (70.417, 13.801), (70.546, 13.636), (70.65, 13.454), (70.728, 13.259), (71.15, 11.8), (71.6, 10.2), (71.95, 8.8), (72.1, 7.3), (74.6, 7.2)],1,2)}
def cap(k):
    if k=='alcohol':
        y,r=72.2,9.3;m=mat('alu',(.78,.79,.80),.30,1,brushed=True)
        P=[(y-.2,r*1.02),(y+.15,r*1.075),(y+.55,r*1.09),(y+1.0,r*1.06),(y+1.4,r*.985)]+[(z,r*.985) for z in np.linspace(y+1.8,y+4.6,5)]+[(y+4.9,r*.965),(y+5.3,r*.955),(y+5.8,r*.985),(y+7.2,r*.99),(y+7.6,r*.965),(y+8.0,r*.99)]+[(z,r) for z in np.linspace(y+8.2,y+11.3,8)]+[(y+11.8,r*.985),(y+12.15,r*.95),(y+12.35,r*.88),(y+12.35,.1)]
        lathe('cap',P,m,720,fn=lambda z,t:1+(.022*max(0,math.sin(t*64))*min(1,max(0,(z-y-8.1)/.5),max(0,(y+11.6-z)/.5)) if y+8<z<y+11.6 else 0))
    elif k=='paint':   # plain short screw cap with fine grip lines
        y,h,r,n=77.6,7.1,9.25,60;m=mat('blk',(.016,.016,.017),.30,wear=.06);P=[(y,r*.95),(y+.2,r*.985),(y+.5,r)]+[(z,r) for z in np.linspace(y+.8,y+h-.9,6)]+[(y+h-.5,r*.99),(y+h-.18,r*.965),(y+h,r*.92),(y+h,.1)]
        lathe('cap',P,m,n*10,fn=lambda z,t:1-(.012*max(0,math.sin(t*n))**2 if y+.7<z<y+h-.7 else 0))
    else:
        y,h,r,n=dict(oil=(72,12.6,10.6,72),paint=(68.2,16.2,10.4,48),violet=(72.4,12.0,7.75,64),tall=(71.4,12.4,8.5,54))[k];m=mat('blk',(.018,.018,.019),.36,wear=.12)
        P=[(y,r*.98),(y+.25,r*1.04),(y+1.6,r*1.045),(y+1.95,r*1.0),(y+2.2,r*.985)]+[(z,r*.985) for z in np.linspace(y+2.6,y+h-1.5,6)]+[(y+h-1.0,r*.975),(y+h-.45,r*.94),(y+h-.12,r*.89),(y+h,r*.82),(y+h,.1)]
        lathe('cap',P,m,n*10,fn=lambda z,t:1+(.030*max(-.4,math.sin(t*n)) if y+2.4<z<y+h-1.2 else 0))
def run(k,only=None):
    W,P,fl,pw=SH[k];neck=8.9
    dep=(lambda z,r:(lambda q:(r*(fl+(1-fl)*q),pw+(2-pw)*q))(min(1,max(0,(z-50)/16))) ) if fl<1 else None
    z=[p[0] for p in P];r=[p[1] for p in P]
    def base(sm):
        s=reset(W/S,H/S,S,-.6,sm);studio(80,.62);bpy.data.objects['soft'].data.shape='ELLIPSE';bpy.data.objects['soft'].data.energy*=.6;return s
    def glass(full=None,film=None):
        g=mat('glass',(.985,.99,.99),.015,0,1,1.5);wl=1.15;top=max(z)
        # outside, then back down the inside: one closed skin with a thick, uneven base
        R=max(r)-wl;inn=[(a,max(b-wl,.6)) for a,b in P if a>=7][::-1]+[(z_,r_) for z_,r_ in [(2.6+4.4*(1-math.cos(t)),R-4.6*(1-math.sin(t))) for t in np.linspace(hp,0.02,12)]]+[(2.45,R*.4),(2.9,.1)]
        lathe('g',[(0.9,.1),(.5,r[0]*.55)]+P+[(top,r[-1]-wl)]+inn,g,192,dep,cap=False)
        if full:
            q=[(z_-.03,max(r_+.03,.1)) for z_,r_ in inn[::-1] if z_<71];lathe('l',q+[(q[-1][0]+.01,.1)],full,192,dep,cap=False)
    if k=='violet':   # frosted plastic, not glass: solid soft body, broad dull shine
        for n,c in(('P',.8),('K',0)):
            base(90);m=mat('fr',(c,c,c),.36,spec=.42,wear=.10);lathe('b',P+[(P[-1][0]+.01,.1)],m,256);shoot(f'out/{k}-{n}.png')
        base(140);cap(k);shoot(f'out/{k}-C.png');return
    if not only or 'P' in only:base(110);glass(mat('w',(.8,.8,.8),.6,spec=0));shoot(f'out/{k}-P.png')
    if not only or 'K' in only:base(110);glass(mat('k',(0,0,0),1,spec=0));shoot(f'out/{k}-K.png')
    if not only or 'T' in only:   # empty glass in front of a bright wall: where the glass is thick it goes dark
        s=base(110);[bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o.type=='LIGHT'];bpy.context.scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.02,.02,.02,1);glass();e=mat('e',(0,0,0),1,spec=0);n=e.node_tree;em=n.nodes.new('ShaderNodeEmission');em.inputs[0].default_value=(1,1,1,1);n.links.new(em.outputs[0],n.nodes['Material Output'].inputs[0]);bpy.ops.mesh.primitive_plane_add(size=1,location=(0,3.2,4),rotation=(hp,0,0));o=bpy.context.object;o.scale=(max(r)/10*2.05,8.8,1);o.data.materials.append(e);s.render.film_transparent=False;shoot(f'out/{k}-T.png')
    if not only or 'C' in only:base(140);cap(k);shoot(f'out/{k}-C.png')
if __name__=='__main__':
    a=sys.argv[1:];run(a[0],a[1] if len(a)>1 else None)
