import re
src=open('/tmp/pl/mk.py').read()
a=src.index("rd=lambda f");b=src.index("from itertools import chain")
head=src[:src.index("def cap(")]
exec(head+src[a:b])
def cut(f,s=0,e=None):
    for i,x in enumerate(frames(f)):
        if i<s*30: continue
        if e and i>=e*30: return
        yield x
S=[('h-drip.mp4',.3,7.4,'Load it up and it runs'),('h-dist.mp4',.2,None,'Step back and the line turns to mist'),('h-run.mp4',.5,6.8,'Hold still and it drips'),('h-blast.mp4',.3,4.6,'Too close and the air blows it out'),('h-slats.mp4',.2,6.2,'Paint breaks over every slat'),('h-flare.mp4',.2,None,'Flick it and it flares'),('h-buff.mp4',.3,7.2,'Buff it and it ghosts'),('h-fade.mp4',3.6,None,'Wet colours blend')]
import sys
def tall():
    o=Out('out/physics-tall.mp4',1080,1920)
    for f,s,e,t in S: o.scene(cut(f,s,e),pill(t,64,1080,1500 if f in('h-drip.mp4','h-buff.mp4','h-run.mp4','h-blast.mp4','h-slats.mp4','h-flare.mp4') else 1330 if f=='h-dist.mp4' else 1330),7)
    o.scene(hold(logo(1080,1920,860,'handstylestudio.com',62),75),None,12);o.end()
def wide():
    # three phones side by side, each doing one thing
    import itertools
    o=Out('out/physics-wide.mp4',1920,1080);G=[S[0],S[1],S[4]],[S[2],S[3],S[5]],[S[6],S[7],('h-shake.mp4',.3,None,'Shake it before you start')]
    for g in G:
        g=[x for x in g if x];n=len(g);w=585;gap=(1920-n*w)//(n+1);A=[list(fit(i,w,1040) for i in cut(*x[:3])) for x in g];P=[pill(x[3],34,w,755 if x[0] in('h-dist.mp4','h-fade.mp4') else 790 if x[0]=='h-buff.mp4' else 930) for x in g];N=max(map(len,A))
        def it():
            for i in range(N):
                c=np.full((1080,1920,3),(11,10,10),np.uint8)
                for j,a in enumerate(A):
                    q=a[min(i,len(a)-1)].copy();lay(q,P[j],min(1,i/8));x=gap+j*(w+gap);c[20:1060,x:x+w]=q
                yield c
        o.scene(it(),None,9)
    o.scene(hold(logo(1920,1080,820,'The Art of Graffiti',54),75),None,12);o.end()
{'tall':tall,'wide':wide}[sys.argv[1]]()
