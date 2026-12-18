#!/usr/bin/env python3
"""iPad: swap the 'Tube carriage' wall for the realistic carriage photo (src/ipad/assets/tube.jpg + tube-mask.png).
Usage: python3 tools/ipad-tube.py ipad.html [docs/app/ipad.html ...]   (edits in place, safe to run twice)
Masked (unpaintable): vent band, hand strap, steel pole (traced tight), right wall (edge follows the curved rail), seats.
Paintable: car-number panel and both windows (glass). Kinks: runs + the pen line bump over the steel rail and upright strip; the rail and strip are steel."""
import importlib.util, os
sp = importlib.util.spec_from_file_location('tube_patch', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tube-patch.py'))
tp = importlib.util.module_from_spec(sp); sp.loader.exec_module(tp)
CFG = dict(photo='tube.jpg', mask='tube-mask.png', seamU='.1884', seamW='.0215', seamv='[.1884,.2825,.855]',
  glass='[0,.292,.156,.852]',
  tstrip="[.100,.262,.853,.283,'h',9],[.177,.283,.200,.855,'v',9]",
  zmetal='[0,.262,.853,.284],[.177,.283,.200,.855]',
  ledges=("[.260,.105,.852,.7],[.2825,.105,.852,.7],"
          "[.200,.457,.585,.6],[.2375,.457,.585,.6],"
          "[.204,.614,.696,.25],[.2325,.614,.696,.25],"
          "[.29,0,.06,.6],[.29,.103,.155,.6],[.85,0,.06,.6],[.85,.103,.155,.6],"
          "[.006,0,.97,.45],[.014,0,.97,.45],[.022,0,.97,.45]"))
tp.run(CFG)
