#!/usr/bin/env python3
"""iPad blue roller shutter (7.99.473): replaces the old blue 'Industrial unit' wall on the iPad with Nik's shutter photo + mask
(src/ipad/assets/unit.jpg / unit-mask.png): slat gaps paint can't fill, runs kink at each gap, some get swallowed by the groove.
Usage: python3 tools/ipad-shutter.py ipad.html [...]  (iPad files only; safe to run twice)"""
import sys,re,base64,os
root=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
def b64(f):return base64.b64encode(open(os.path.join(root,'src/ipad/assets',f),'rb').read()).decode()
def swap(s,obj,key,mime,file):
    i=s.index(obj);end=s.index('};',i)
    pat=re.compile(r"([,{]\s*(?:/\*(?:[^*]|\*(?!/))*\*/\s*)?"+key+r":')data:[a-z]+/[a-z0-9+.-]+;base64,[A-Za-z0-9+/=]+'")
    seg=s[i:end];hits=[0]
    def f(m):
        hits[0]+=1;return m.group(1)+'data:'+mime+';base64,'+b64(file)+"'"
    seg2=pat.sub(f,seg);assert hits[0]==1,(obj,key,hits[0])
    return s[:i]+seg2+s[end:]
def rep(s,a,b):
    assert s.count(a)==1,('match',a[:70],s.count(a));return s.replace(a,b)
G=','.join('%d/1536'%(y) for y in [164,221,279,336,394,452,510,568,625,683,741,799,856,914,972,1030,1087,1145,1203,1261,1319,1377,1435])
for fn in sys.argv[1:]:
    s=open(fn,encoding='utf8').read()
    if 'gapZone' in s:print(fn,'already patched');continue
    for k in ['unit','unitL']:
        s=swap(s,'const PHSRC={',k,'image/jpeg','unit.jpg');s=swap(s,'const MSRC={',k,'image/png','unit-mask.png')
    s=rep(s,"{id:'unit',name:'Industrial unit',","{id:'unit',name:'Industrial unit',gapZone:[.025,.106,.974,.942],")
    s=rep(s,"if(id==='unit'&&W2>H2&&W2/H2>im.width/im.height)return{x:0,y:0,w:W2,h:H2,split:{t:64/1752,b:64/1752}};","")
    s=rep(s,'const LIPS={alley:[1662/2133],alleyL:[1254/1536]};',"const LIPS={alley:[1662/2133],alleyL:[1254/1536],unit:["+G+"],unitL:["+G+"]},LIPK={alley:1,alleyL:1,unit:.45,unitL:.45};")
    s=rep(s,'if(d.lipY<ly&&d.y>=ly){d.x+=(Math.random()<.5?-1:1)*(1.5+Math.random()*3)}',"if(d.lipY<ly&&d.y>=ly){d.x+=(Math.random()<.5?-1:1)*(1.5+Math.random()*3)*(LIPK[(bands[0]&&bands[0].s.id)+(PHI[bands[0].s.id+'L']&&W>H?'L':'')]??1);if(bands[0]&&bands[0].s.id==='unit'&&Math.random()<.35){d.dead=true;break}}")
    s=rep(s,'/* the nib steps sideways where it rides over a panel lip */const LY=lipYs();',"/* the nib steps sideways where it rides over a panel lip */const LY=cur&&cur.id==='alley'?lipYs():null;")
    s=rep(s,'function runOverHere(d){try{const b=bands[0],s=b.s,z=s.runOverZone;',"function runOverHere(d,zk){try{const b=bands[0],s=b.s,z=s[zk||'runOverZone'];")
    s=rep(s,'else if(coverOn&&coverHit(d.x,d.y)&&!seamHere(d.x,d.y)){d.dead=1;continue}',"else if(coverOn&&coverHit(d.x,d.y)&&!seamHere(d.x,d.y)&&!runOverHere(d,'gapZone')){d.dead=1;continue}")
    open(fn,'w',encoding='utf8').write(s);print(fn,'patched')
