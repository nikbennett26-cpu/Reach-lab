#!/usr/bin/env python3
"""Buff tool dries the wall by itself (7.99.472): ~0.7s after the buff lifts, the wall fast-dries (same as the Dry button) so the stain evaporates with the drying animation.
Usage: python3 tools/buff-autodry.py index.html ipad.html [...]  (edits in place, safe to run twice)"""
import sys
A="else if(tool==='buff'){lForce=true;g3Dirty=true;slForce=true;dirty=true}recEnd();"
B="else if(tool==='buff'){lForce=true;g3Dirty=true;slForce=true;dirty=true;try{buffAutoDry()}catch(_){}}recEnd();"
F="/* buff auto-dry: lift the buff and the wall dries off with the drying animation */\nvar buffDryT=0;\nfunction buffAutoDry(){clearTimeout(buffDryT);buffDryT=setTimeout(function chk(){if(down||tool!=='buff'){if(tool==='buff'){buffDryT=setTimeout(chk,500)}return}dryNow()},700)}\n/* fast-forward every drying process on the wall */"
for fn in sys.argv[1:]:
    s=open(fn,encoding='utf8').read()
    if 'buffAutoDry' in s: print(fn,'already patched');continue
    assert s.count(A)==1 and s.count("/* fast-forward every drying process on the wall */")==1
    s=s.replace(A,B).replace("/* fast-forward every drying process on the wall */",F)
    open(fn,'w',encoding='utf8').write(s);print(fn,'patched')
