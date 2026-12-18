#!/usr/bin/env python3
"""Re-apply the Handstyle Studio Settings (More) tidy-up and Quick Start text to a built HTML file.

Use on a freshly built phone or iPad index.html that does NOT have these changes yet:
    python3 tools/apply-settings.py new-phone.html new-ipad.html
Edits the files in place. Safe to run twice (a file that already has the groups is skipped).
Every step asserts what it finds, so if the app's Settings markup changes it stops instead of guessing.
What it does:
  - groups Settings into: Wall, Touch & feel, Practice, Save & export, Sound, App & help, Tips
  - removes the top quick row (Dry the wall now, Replay, Record, Share) and moves Replay/Record/Share
    into Save & export, with Photography
  - hides Import photo, Save tag recording and Play a tag recording (kept hidden so scripts still find them)
  - updates the Quick Start card and guide step 8 text
"""
import re, sys

CSS = ('<style>#moreSheet .mgrp{border-top:1px solid rgba(255,255,255,.08);padding:2px 0}'
       '#moreSheet .mgrp>summary{list-style:none;cursor:pointer;display:flex;justify-content:space-between;align-items:center;min-height:48px;'
       'font:700 17px/1 "Barlow Condensed",sans-serif;text-transform:uppercase;letter-spacing:.04em;color:#e9e6de}'
       '#moreSheet .mgrp>summary::-webkit-details-marker{display:none}#moreSheet .mgrp>summary::after{content:"+";font-size:22px;opacity:.6}'
       '#moreSheet .mgrp[open]>summary::after{content:"\\2212"}#moreSheet .mgrp[open]{padding-bottom:6px}</style>\n ')

def patch(s):
    if 'class="mgrp"' in s:
        return None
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
    hidden = [btn('dryNow'), btn('v125Photo'), inp('v125PhotoFile'), btn('tagSave'), btn('tagLoad')]
    new = ('<section class="sheet" id="moreSheet" aria-label="Settings"><div class="grab"></div>\n  <h2>Settings</h2>\n  '
        + g('Wall', row(btn('wetOpt'), btn('ledgeBtn'), btn('lightBtn'), btn('seamsBtn'), btn('upright')) + age + lamp)
        + g('Touch &amp; feel', row(btn('v125Haptic'), btn('calBtn')))
        + g('Practice', row(btn('traceWall')) + guide + row(btn('ff159')))
        + g('Save &amp; export', row(btn('photo159'), btn('playBtn'), btn('playRecShareBtn'), btn('wallShare'), btn('v125Export'),
                                      btn('brewSave'), btn('brewLoad'), inp('brewFile'), inp('tagFile')))
        + g('Sound', row(btn('snd'), btn('musBtn')) + mus + beat)
        + g('App &amp; help', row(btn('coachBtn'), btn('infoMore'), btn('fsBtn'), btn('getAppBtn'), btn('dlApp'), btn('lagBtn')))
        + g('Tips', tips) + tail
        + '<div hidden style="display:none!important">' + ''.join(hidden) + '</div>')
    s = s[:a] + CSS + new + s[b:]
    # Quick Start card
    old = "   <li><b>Nibs.</b> Twist two fingers to turn a chisel nib. Leave a pen too long and its tip dries out. Keep writing to wet it again.</li>\n"
    assert s.count(old) == 1
    s = s.replace(old, old +
        "   <li><b>Undo and redo.</b> Tap two fingers together to undo your last tag or buff. Tap three to put it back.</li>\n"
        "   <li><b>Wipe.</b> Tap <b>Wipe</b> to clear the wall and start again.</li>\n"
        "   <li><b>Practice.</b> Open <b>More</b>, then <b>Practice</b>, and tap <b>Trace this tag</b> to follow a guide.</li>\n"
        "   <li><b>Save and share.</b> In <b>More</b>, open <b>Save &amp; export</b> to replay your tag, record a video, share the wall or save your artwork.</li>\n")
    o2 = "'Step 8: More','Replay, record video, settings and help.'"
    assert s.count(o2) == 1
    return s.replace(o2, "'Step 8: More','Wall settings, practice trace, save and share, sound and help.'")

for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    r = patch(s)
    if r is None: print(fn, 'already patched, skipped')
    else:
        open(fn, 'w', encoding='utf8').write(r); print(fn, 'patched')
