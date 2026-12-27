# cuts the owner's own screen recording together with filmed extras: python3 mk3.py tall|wide|short
import sys,subprocess
src=open('/tmp/pl/mk2.py').read();exec(src[:src.index("S=[('h-drip")])
REC='/mnt/user-data/uploads/Screen_Recording_20261227_095633.mp4'
def rec(*parts):
    for a,b in parts:
        p=subprocess.Popen(['ffmpeg','-v','error','-ss',str(a),'-t',str(b-a),'-i',REC,'-vf','fps=30,crop=1080:1920:0:90','-f','rawvideo','-pix_fmt','bgr24','-'],stdout=subprocess.PIPE)
        while True:
            d=p.stdout.read(1080*1920*3)
            if len(d)<1080*1920*3: break
            yield np.frombuffer(d,np.uint8).reshape(1920,1080,3)
        p.wait()
def night():
    a,b=rd('k-tall.png'),rd('k-tall-night.png');yield from hold(a,20)
    for t in np.linspace(0,1,14)[1:]: yield cv2.addWeighted(a,1-t,b,t,0)
    yield from hold(b,48)
def age():
    I=[rd('a-tallA-%d.png'%k) for k in range(7)];yield from hold(I[0],16)
    for k in range(1,7):
        for t in np.linspace(0,1,9)[1:]: yield cv2.addWeighted(I[k-1],1-t,I[k],t,0)
        yield from hold(I[k],7 if k<6 else 40)
B=1590
ALL={'pick':(lambda:rec((10.2,12.35),(19.3,21.7)),'Pick a pen, fill it up',1470),
 'silver':(lambda:rec((27.9,36.2)),'Write it and it runs',1775),
 'tilt':(lambda:rec((55.35,60.3)),'Tilt your phone, the drips follow',B),
 'buff':(lambda:rec((62.0,65.2),(70.9,74.4)),'Buff it and it ghosts',B),
 'glass':(lambda:rec((100.8,107.6)),'On glass it runs right down',B),
 'dist':(lambda:cut('h-dist.mp4',.2),'Step back and the line turns to mist',1330),
 'spray':(lambda:rec((130.2,134.6)),'Spray it on glossy tiles',B),
 'roll':(lambda:rec((160.6,166.6)),'Rollers go dry, so load up again',B),
 'flare':(lambda:rec((177.1,182.3)),'Flick it and it flares',B),
 'blast':(lambda:cut('h-blast.mp4',.3,4.6),'Too close and the air blows it out',B),
 'shut':(lambda:rec((187.5,195.0)),'Lift the shutter, there is a shop inside',B),
 'window':(lambda:rec((196.1,198.9),(201.2,203.2)),'Paint the window too',B),
 'train':(lambda:rec((226.7,230.2),(231.4,234.7)),'Train doors take your paint with them',B),
 'night':(night,'Paint at night',1270),'age':(age,'See it five years on',1275)}
o1=['silver','pick','tilt','buff','glass','dist','spray','roll','flare','blast','shut','window','train','night','age']
sh=['silver','tilt','buff','glass','shut','flare','train','age']
m=sys.argv[1]
if m in('tall','short'):
    o=Out(f'out/handstyle-{"full" if m=="tall" else "short"}-tall.mp4',1080,1920)
    lim={'silver':150,'tilt':112,'buff':150,'glass':110,'shut':(75,205),'flare':96,'train':(70,204),'age':999}
    for k in (o1 if m=='tall' else sh):
        g,t,y=ALL[k];it=g()
        if m=='short':
            import itertools;l=lim[k];it=itertools.islice(it,*(l if isinstance(l,tuple) else (l,)))
        print(k,round(o.n/30,1));o.scene(it,pill(t,64,1080,y),6)
    o.scene(hold(logo(1080,1920,860,'handstylestudio.com',62),70),None,12);o.end()
else:
    o=Out('out/handstyle-full-wide.mp4',1920,1080);pw,ph=585,1040
    def words(t):
        c=Image.new('RGB',(1920,1080),(10,10,11));l=Image.open('/home/claude/reach-lab/docs/img/logo-tag.webp').convert('RGBA');l=l.resize((250,round(250*l.height/l.width)),Image.LANCZOS);c.paste(l,(150,70),l)
        d=ImageDraw.Draw(c);f=F(98);L=[];s=''
        for w in t.split():
            if d.textlength((s+' '+w).strip(),font=f)>820: L.append(s);s=w
            else: s=(s+' '+w).strip()
        L.append(s);y=560-len(L)*56
        for x in L: d.text((150,y),x,font=f,fill=W);y+=112
        return np.array(c)[:,:,::-1].copy()
    for k in o1:
        g,t,_=ALL[k];bg=words(t)
        def it():
            for fr in g(): c=bg.copy();c[20:1060,1920-pw-190:1920-190]=fit(fr,pw,ph);yield c
        print(k,round(o.n/30,1));o.scene(it(),None,6)
    o.scene(hold(logo(1920,1080,820,'The Art of Graffiti',54),70),None,12);o.end()
