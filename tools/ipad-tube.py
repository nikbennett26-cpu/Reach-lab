#!/usr/bin/env python3
"""Swap the iPad 'Tube carriage' wall for the realistic carriage photo (src/ipad/assets/tube.jpg + tube-mask.png).
Usage: python3 tools/ipad-tube.py ipad.html [docs/app/ipad.html ...]      (edits in place, safe to run twice)
What it sets up:
  - MASK (paint can't go there, runs stop at it): the hand strap, the stainless steel pole, the right-hand wall (rail, curved wall,
    map frame), and the bottom steel rail and seats. Everything else is paintable: the car-number panel, the windows and the vent strip.
  - KINKS (not flat): the steel rail across the wall, the car-number plate, the No Smoking sticker, the window frames and the vent slots
    make runs jog sideways as they cross;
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
    return s

for fn in sys.argv[1:]:
    t = open(fn, encoding='utf8').read(); r = patch(t)
    if r == t: print(fn, 'already patched, skipped')
    else: open(fn, 'w', encoding='utf8').write(r); print(fn, 'patched')
