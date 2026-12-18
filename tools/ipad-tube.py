#!/usr/bin/env python3
"""Swap the iPad 'Tube carriage' wall for the realistic carriage photo (src/ipad/assets/tube.jpg + tube-mask.png).
Usage: python3 tools/ipad-tube.py ipad.html [docs/app/ipad.html ...]      (edits in place, safe to run twice)
What it sets up:
  - MASK (paint can't go there, runs stop at it): the vent band, hand strap, stainless steel pole (traced tight), right wall (edge follows the curved rail) and seats. Paintable:
    the car-number panel and both windows.
  - KINKS (not flat): the steel rail across the wall, the car-number plate, the No Smoking sticker, the window frames and the vent slots
    make runs jog sideways as they cross; the pen line itself bumps over the steel rail and the upright steel strip (TSTRIP);
    the upright steel strip on the left is a groove paint can't bridge (seam), and runs can't slip across it.
  - material: satin laminate, doesn't soak ink; a little less glossy than before.
"""
import re, sys, base64, os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
A = lambda f: base64.b64encode(open(os.path.join(ROOT, 'src/ipad/assets', f), 'rb').read()).decode()

def swap(s, obj, key, mime, f):
    i = s.index(obj); e = s.index('};', i)
    pat = re.compile(r"([,{]\s*(?:/\*(?:[^*]|\*(?!/))*\*/\s*)?%s:')data:[a-z]+/[a-z0-9+.-]+;base64,[A-Za-z0-9+/=]+'" % key)
    seg = s[i:e]; seg2, n = pat.subn(lambda m: "%sdata:%s;base64,%s'" % (m.group(1), mime, A(f)), seg)
    assert n == 1, (obj, key, n)
    return s[:i] + seg2 + s[e:]

def rep(s, old, new):
    assert s.count(old) == 1, ('expected one match', old[:70], s.count(old))
    return s.replace(old, new)

def patch(s):
    if 'rl-tube2' in s: return s
    s = swap(s, 'const PHSRC={', 'tube', 'image/jpeg', 'tube.jpg')
    s = swap(s, 'const MSRC={', 'tube', 'image/png', 'tube-mask.png')
    s = rep(s, "{id:'tube',name:'Tube carriage',absorb:0,rough:.02,repel:.72,flex:.1,gx:1,scan:1,noLedge:1,noGrid:1,coverV:.861",
               "{id:'tube',name:'Tube carriage',seamU:.1884,seamW:.0215/*rl-tube2: the upright steel strip on the left: paint can't bridge it*/,absorb:0,rough:.03,repel:.68,flex:.1,gx:1,scan:1,noLedge:1,noGrid:1,coverV:.861")
    s = rep(s, "/* glossy cream carriage panel (Nik's photo, cropped to the panel: no seats, signs or logos) */", "/* satin cream carriage panel, the steel pole, window, seats and right wall are masked (Nik's photo) */")
    # ledges: [y, x from, x to, strength] as fractions of the photo; a run crossing one jogs sideways
    LS = ("tube:[[.260,.105,.852,.7],[.2825,.105,.852,.7],"        # the steel rail across the wall (both edges)
          "[.200,.457,.585,.6],[.2375,.457,.585,.6],"              # the CAR No. plate
          "[.204,.614,.696,.25],[.2325,.614,.696,.25],"            # the No Smoking sticker
          "[.29,0,.06,.6],[.29,.103,.155,.6],[.85,0,.06,.6],[.85,.103,.155,.6],"  # the window frame's raised top and bottom edges
          "[.006,0,.97,.45],[.014,0,.97,.45],[.022,0,.97,.45]],")  # the vent louvre slots across the top
    s = rep(s, "const LSEG={reddoor:", "const LSEG={" + LS + "reddoor:")
    # vertical groove (the upright steel strip): [x, y from, y to] as fractions of the photo; runs can't cross it
    s = rep(s, "const SEAMV={reddoor:", "const SEAMV={tube:[[.1884,.2825,.855]],reddoor:")
    # PEN KINKS: the nib rides up over a metal strip and drops off it, so a drawn line bumps sideways across each strip
    # [x from, y from, x to, y to, 'h' = strip runs across (line bumps left/right) | 'v' = strip runs up/down (line bumps up/down), bump px]
    s = rep(s, "const LIPS={alley:[1662/2133],alleyL:[1254/1536]};", "const LIPS={alley:[1662/2133],alleyL:[1254/1536]};"
      "/*rl-tube-pen*/const TSTRIP={tube:[[.100,.262,.853,.283,'h',9],[.177,.283,.200,.855,'v',9]]};let _tsK='',_tsV=null,tsS=1;"
      "function tubeStrips(){const b=bands&&bands[0];if(!b||!TSTRIP[b.s.id])return null;const id=b.s.id,k=id+W+'x'+H;if(k===_tsK)return _tsV;const im=phFor(id);if(!im)return null;_tsK=k;"
      "const q=photoRect(id,im,b.w,b.h);_tsV=q.nine||q.split?null:TSTRIP[id].map(([x0,y0,x1,y1,a,m])=>({x0:b.x+q.x+q.w*x0,x1:b.x+q.x+q.w*x1,y0:b.y+q.y+q.h*y0,y1:b.y+q.y+q.h*y1,a,m}));return _tsV}")
    s = rep(s, "for(const ly of LY)if(o.y>ly)o.x+=lipDx}return o}",
      "for(const ly of LY)if(o.y>ly)o.x+=lipDx}"
      "const TS=tubeStrips();if(TS){if(!down)tsS=Math.random()<.5?-1:1;for(const g of TS){if(g.a==='h'){if(o.x>g.x0&&o.x<g.x1&&o.y>g.y0&&o.y<g.y1)o.x+=tsS*g.m*Math.sin(Math.PI*(o.y-g.y0)/(g.y1-g.y0))}"
      "else if(o.y>g.y0&&o.y<g.y1&&o.x>g.x0&&o.x<g.x1)o.y+=tsS*g.m*Math.sin(Math.PI*(o.x-g.x0)/(g.x1-g.x0))}}return o}")
    # LIGHT: the carriage is lit by warm strip lights, so inks and paints read slightly warmer, a touch duller and a little darker than
    # the swatch (white paint goes cream like the wall). Applied where the ink colour is chosen (pen + run beads), tube wall only.
    s = rep(s, "function inkPat(s,col,q){", "/*rl-tube-light*/const TUBE_LIGHT=[.95,.92,.80];function tubeLit(c){if(typeof c!=='string'||c[0]!=='#'||c.length!==7)return c;"
      "const r=parseInt(c.slice(1,3),16),g=parseInt(c.slice(3,5),16),b=parseInt(c.slice(5,7),16),y=.3*r+.59*g+.11*b,L=TUBE_LIGHT,f=v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0');"
      "return '#'+f((r+(y-r)*.08)*L[0])+f((g+(y-g)*.08)*L[1])+f((b+(y-b)*.08)*L[2])}function inkPat(s,col,q){if(s.id==='tube')col=tubeLit(col);")
    s = rep(s, "function nightBead145(d,c){", "function nightBead145(d,c){if(cur&&cur.id==='tube')return tubeLit(c);")
    # STEEL + GLASS: the window (frame and glass) is a smooth sealed pane; the rail and the upright strip are bare steel. Nothing soaks in:
    # paint beads up, runs travel quicker and thinner (same material rules as the red door's glass).
    s = rep(s, "const ZGLASS={reddoor:", "const ZGLASS={tube:[[0,.292,.156,.852]],reddoor:")
    s = rep(s, "function zoneSurf(s,x,y){if(!ZGLASS[s.id])return s;",
      "/*rl-tube-metal*/const ZMETAL={tube:[[0,.262,.853,.284],[.177,.283,.200,.855]]};let _zmK='',_zmV=null;"
      "function tubeMetal(s,x,y){const b=bands&&bands[0];if(!b)return null;const k=W+'x'+H;if(k!==_zmK){const im=phFor('tube');if(!im)return null;_zmK=k;const q=photoRect('tube',im,b.w,b.h);"
      "_zmV=q.nine||q.split?[]:ZMETAL.tube.map(([a,c,d,e])=>[b.x+q.x+q.w*a,b.y+q.y+q.h*c,b.x+q.x+q.w*d,b.y+q.y+q.h*e])}"
      "if(_zmV)for(const z of _zmV)if(x>=z[0]&&x<=z[2]&&y>=z[1]&&y<=z[3])return s._steel||(s._steel=Object.create(s,{absorb:{value:0,writable:true},rough:{value:.012,writable:true},repel:{value:.88,writable:true},flex:{value:0,writable:true},glassZone:{value:1}}));return null}"
      "function zoneSurf(s,x,y){if(s.id==='tube'&&!s.glassZone){const M=tubeMetal(s,x,y);if(M)return M}if(!ZGLASS[s.id])return s;")
    return s

for fn in sys.argv[1:]:
    t = open(fn, encoding='utf8').read(); r = patch(t)
    if r == t: print(fn, 'already patched, skipped')
    else: open(fn, 'w', encoding='utf8').write(r); print(fn, 'patched')
