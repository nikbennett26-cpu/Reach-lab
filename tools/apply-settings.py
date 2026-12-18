#!/usr/bin/env python3
"""Re-apply the Handstyle Studio Settings (More) tidy-up and Quick Start text to a built HTML file.

Use on a freshly built phone or iPad index.html that does NOT have these changes yet:
    python3 tools/apply-settings.py new-phone.html new-ipad.html
Edits the files in place. Safe to run twice (a file that already has the groups is skipped).
Every step asserts what it finds, so if the app's Settings markup changes it stops instead of guessing.
What it does:
  - groups Settings into: Wall, Touch & feel, Practice, Save & export, Sound, App & help, Tips
  - removes the top quick row (Dry the wall now, Replay, Record, Share) and moves Record/Share
    into Save & export, with Photography (Replay tag is hidden: Record video covers it)
  - hides Import photo, Save tag recording and Play a tag recording (kept hidden so scripts still find them)
  - updates the Quick Start card (4 steps showing, the rest folded under "More tips") and guide step 8 text
  - full screen: buttons low on the edge, Wipe is hold-to-wipe, Settings has a Left-handed switch
  - first run only: the starting pen is pre-filled with black paint so people can write straight away
"""
import re, sys

CSS = ('<style>#moreSheet .mgrp{border-top:1px solid rgba(255,255,255,.08);padding:2px 0}'
       '#moreSheet .mgrp>summary{list-style:none;cursor:pointer;display:flex;justify-content:space-between;align-items:center;min-height:48px;'
       'font:700 17px/1 "Barlow Condensed",sans-serif;text-transform:uppercase;letter-spacing:.04em;color:#e9e6de}'
       '#moreSheet .mgrp>summary::-webkit-details-marker{display:none}#moreSheet .mgrp>summary::after{content:"+";font-size:22px;opacity:.6}'
       '#moreSheet .mgrp[open]>summary::after{content:"\\2212"}#moreSheet .mgrp[open]{padding-bottom:6px}</style>\n ')

def patch_settings(s):
    if 'class="mgrp"' in s:
        return s
    a = s.index('<section class="sheet" id="moreSheet"'); b = s.index('</section>', a); sec = s[a:b]
    def btn(i):
        m = re.search(r'<button class="btn[^"]*" id="%s"[^>]*>.*?</button>' % i, sec); assert m, i; return m.group(0)
    def inp(i):
        m = re.search(r'<input id="%s"[^>]*>' % i, sec) or re.search(r'<input type="file" id="%s"[^>]*>' % i, sec); assert m, i; return m.group(0)
    def blk(start, end):
        i = sec.index(start); j = sec.index(end, i); return sec[i:j]
    age = blk('<div style="margin:-4px 0 10px"><div style="width:100%"><label class="lbl" for="ageR">', '\n  <span class="lbl sg">Haptics')
    lamp = blk('<div style="margin:0 0 10px"><label class="lbl" for="v125Lamp">', '\n <span class="lbl sg">Drips')
    guide = blk('<div id="traceAWrap"', '\n  <span class="lbl sg">Share')
    mus = blk('<div style="margin:2px 0 10px"><label class="lbl" for="musR">', '\n  <p class="small" style="opacity:.7')
    beat = blk('<p class="small" style="opacity:.7', '\n  <span class="lbl sg">App')
    tips = blk('<div id="tipsBox">', '\n  <div class="small" style="width:100%;text-align:center;opacity:.5')
    tail = sec[sec.index('<div class="small" style="width:100%;text-align:center;opacity:.5'):]
    row = lambda *x: '<div class="row">' + ''.join(x) + '</div>'
    g = lambda t, body: '<details class="mgrp"><summary>%s</summary>%s</details>\n  ' % (t, body)
    hidden = [btn('dryNow'), btn('playBtn'), btn('v125Photo'), inp('v125PhotoFile'), btn('tagSave'), btn('tagLoad')]
    new = ('<section class="sheet" id="moreSheet" aria-label="Settings"><div class="grab"></div>\n  <h2>Settings</h2>\n  '
        + g('Wall', row(btn('wetOpt'), btn('ledgeBtn'), btn('lightBtn'), btn('seamsBtn'), btn('upright')) + age + lamp)
        + g('Touch &amp; feel', row(btn('v125Haptic'), btn('calBtn')))
        + g('Practice', row(btn('traceWall')) + guide + row(btn('ff159')))
        + g('Save &amp; export', row(btn('wallShare'), btn('v125Export').replace('Inspect / save artwork', 'Save artwork'), btn('playRecShareBtn'), btn('photo159'),
                                      btn('brewSave'), btn('brewLoad'), inp('brewFile'), inp('tagFile')))
        + g('Sound', row(btn('snd'), btn('musBtn')) + mus + beat)
        + g('App &amp; help', row(btn('coachBtn'), btn('infoMore'), btn('fsBtn'), btn('getAppBtn'), btn('dlApp'), btn('lagBtn')))
        + g('Tips', tips) + tail
        + '<div hidden style="display:none!important">' + ''.join(hidden) + '</div>')
    s = s[:a] + CSS + new + s[b:]
    return s

def patch_quick(s):
    if 'More tips' in s:
        return s
    a = s.index('<div class="coach" id="coach" hidden><div class="card">')
    o = s.index('<ol>', a); e = s.index('</ol>', o) + 5
    li = lambda t: '   <li>%s</li>\n' % t
    top = (li('<b>Your pen starts with black paint.</b> To change it, tap <b>Ink</b>. Pick a base, add a colour, add extras. Fill a pen with it.')
        + li('<b>Squeeze and write.</b> Hold still or press harder to push more ink out. The bar shows when it will drip: <b>green</b> stays put, <b>amber</b> drips a little, <b>red</b> drips a lot.')
        + li('<b>Dry it fast.</b> Tap <b>Dry</b> (the drop) to dry the wall and set the ink.')
        + li('<b>Undo and redo.</b> Tap two fingers together to undo your last tag or buff. Tap three to put it back.'))
    more = (li('<b>Drips are real.</b> Thick brews run slowly. Thin brews run far. A drip stops when its ink runs out or skins over.')
        + li('<b>Tilt to steer.</b> Tilt your phone or iPad: drips steer downhill and the light moves over wet ink.')
        + li('<b>Change the wall.</b> Tap <b>Surface</b> to pick a different wall.')
        + li('<b>Buff.</b> A solvent rag shows how hard your ink stains. Strong stains ghost back.')
        + li('<b>Nibs.</b> Twist two fingers to turn a chisel nib. Leave a pen too long and its tip dries out. Keep writing to wet it again.')
        + li('<b>Wipe.</b> Tap <b>Wipe</b> to clear the wall and start again.')
        + li('<b>Practice.</b> Open <b>More</b>, then <b>Practice</b>, and tap <b>Trace this tag</b> to follow a guide.')
        + li('<b>Save and share.</b> In <b>More</b>, open <b>Save &amp; export</b> to share the wall, save your artwork or record a video of your tag.'))
    new = ('<ol>\n' + top + '  </ol>\n  <details style="margin:0 0 14px"><summary style="cursor:pointer;font-weight:700;padding:8px 0">More tips</summary>'
           '<ol start="5">\n' + more + '  </ol></details>')
    s = s[:o] + new + s[e:]
    o2 = "'Step 8: More','Replay, record video, settings and help.'"
    if s.count(o2) == 1:
        s = s.replace(o2, "'Step 8: More','Wall settings, practice trace, save and share, sound and help.'")
    return s

def patch_firstfill(s):
    if 'rl-firstfill' in s:
        return s
    k = "let guideAsk=!seen;"
    assert s.count(k) == 1
    add = ("/* rl-firstfill: first run only, start with a black-paint pen so people can write straight away */"
           "if(!seen)setTimeout(()=>{try{if(pen&&pen.empty&&!pen.fill){ensureStd();const bt=BOTTLES.find(q=>q.id==='std-paint-black');if(bt){fillPen(pen,bt);pen.mix=1;pen.shake=0}}}catch(_){}},900);")
    return s.replace(k, add + k)

def patch_fs(s):
    """Full-screen ergonomics: buttons low on the edge (Dry nearest the thumb, Wipe furthest and hold-to-wipe), left-hand switch."""
    if 'rl-fs-ergo' in s:
        return s
    css = ('<style id="rl-fs-ergo">'
      'html body.fs .fst,html body.fs .fsx{width:46px!important;height:46px!important;min-width:46px!important;right:max(12px,env(safe-area-inset-right))!important;left:auto!important}'
      'html body.fs .fsx{top:max(10px,env(safe-area-inset-top))!important;bottom:auto!important}'
      'html body.fs #fsDry{top:auto!important;bottom:calc(max(18px,env(safe-area-inset-bottom)) + 22px)!important}'
      'html body.fs #fsPen{top:auto!important;bottom:calc(max(18px,env(safe-area-inset-bottom)) + 80px)!important}'
      'html body.fs #fsTools{top:auto!important;bottom:calc(max(18px,env(safe-area-inset-bottom)) + 164px)!important;overflow:hidden}'
      'html.lefty body.fs .fst,html.lefty body.fs .fsx{right:auto!important;left:max(12px,env(safe-area-inset-left))!important}'
      '#fsTools::before{content:"";position:absolute;left:0;right:0;bottom:0;height:0;background:rgba(255,61,31,.75);transition:height 0s}'
      '#fsTools.hold::before{height:100%;transition:height .65s linear}#fsTools .ico{position:relative}'
      '</style>')
    assert s.count('</head>') >= 1
    s = s.replace('</head>', css + '</head>', 1)
    old = "$('#fsTools').addEventListener('click',e=>{e.stopPropagation();$('#wipeT').click()});"
    assert s.count(old) == 1
    new = ("{const b=$('#fsTools');let t=0,did=0;const start=()=>{did=0;b.classList.add('hold');t=setTimeout(()=>{did=1;b.classList.remove('hold');try{navigator.vibrate&&navigator.vibrate(20)}catch(_){}$('#wipeT').click()},650)};"
           "const end=()=>{clearTimeout(t);b.classList.remove('hold')};b.addEventListener('pointerdown',start);['pointerup','pointercancel','pointerleave'].forEach(n=>b.addEventListener(n,end));"
           "b.addEventListener('click',e=>{e.stopPropagation();if(!did)toast('Hold to wipe')})}"
           "{const hb=$('#handBtn'),H=document.documentElement,set=on=>{H.classList.toggle('lefty',on);if(hb){hb.setAttribute('aria-pressed',on);hb.textContent='Left-handed: '+(on?'on':'off')}};"
           "let L=false;try{L=localStorage.getItem('rlLeft')==='1'}catch(_){}set(L);if(hb)hb.addEventListener('click',()=>{L=!L;set(L);try{localStorage.setItem('rlLeft',L?'1':'0')}catch(_){}})}")
    s = s.replace(old, new)
    k = '<summary>Touch &amp; feel</summary><div class="row">'
    assert s.count(k) == 1
    return s.replace(k, k + '<button class="btn" id="handBtn" aria-pressed="false">Left-handed: off</button>')

def patch(s):
    return patch_fs(patch_firstfill(patch_quick(patch_settings(s))))

for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    r = patch(s)
    if r == s: print(fn, 'already patched, skipped')
    else:
        open(fn, 'w', encoding='utf8').write(r); print(fn, 'patched')
