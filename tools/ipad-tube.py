#!/usr/bin/env python3
"""iPad: swap the 'Tube carriage' wall for the realistic carriage photo (src/ipad/assets/tube.jpg + tube-mask.png).
Usage: python3 tools/ipad-tube.py ipad.html [docs/app/ipad.html ...]   (edits in place, safe to run twice)
Masked (unpaintable): vent band, hand strap, steel pole (traced tight), right wall (edge follows the curved rail), seats.
Paintable: car-number panel and both windows. Kinks: runs jog at the rail, plate, sticker and window frames; the pen line bumps over the rail, upright strip, plate, sticker and the top-left bracket. (No glass/steel zones: they changed how drips run.)"""
import importlib.util, os
sp = importlib.util.spec_from_file_location('tube_patch', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tube-patch.py'))
tp = importlib.util.module_from_spec(sp); sp.loader.exec_module(tp)
CFG = dict(photo='tube.jpg', mask='tube-mask.png', seamU='.1884', seamW='.0215', seamv='[.1884,.2825,.855]',
  tstrip=("[.100,.262,.853,.283,'h',9],[.177,.283,.200,.855,'v',9],"
          "[.457,.200,.585,.2375,'h',6],[.457,.200,.585,.2375,'v',6],"
          "[.614,.204,.696,.2325,'h',4],[.614,.204,.696,.2325,'v',4],"
          "[.1466,.031,.168,.257,'v',8,.1724,.19]"),
  ledges=("[.260,.105,.852,.45],[.2825,.105,.852,.45],"
          "[.200,.457,.585,.45],[.2375,.457,.585,.45],"
          "[.204,.614,.696,.25],[.2325,.614,.696,.25],"
          "[.29,0,.06,.4],[.29,.103,.155,.4],[.85,0,.06,.4],[.85,.103,.155,.4],"
          "[.006,0,.97,.45],[.014,0,.97,.45],[.022,0,.97,.45]"))
tp.run(CFG)
