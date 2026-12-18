#!/usr/bin/env python3
"""Phone / Android: swap the 'Tube carriage' wall for the realistic carriage photo (src/assets/tube-phone.jpg + tube-phone-mask.png).
Usage: python3 tools/phone-tube.py index.html [docs/app/index.html ...]   (edits in place, safe to run twice)
Same rules as the iPad (see ipad-tube.py): masked = top trim, steel pole, right wall along the curved rail, bottom rail + seats; windows paintable (glass);
runs and the pen line bump over the steel rail and upright strip; ink tinted by the warm carriage light."""
import importlib.util, os
sp = importlib.util.spec_from_file_location('tube_patch', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tube-patch.py'))
tp = importlib.util.module_from_spec(sp); sp.loader.exec_module(tp)
CFG = dict(photo='tube-phone.jpg', mask='tube-phone-mask.png', seamU='.252', seamW='.0457', seamv='[.252,.2609,.9426]',
  glass='[0,.264,.183,.943]',
  tstrip="[0,.2407,.890,.2609,'h',9],[.229,.2609,.2747,.9426,'v',9]",
  zmetal='[0,.2407,.890,.2609],[.229,.2609,.2747,.9426]',
  ledges=("[.2407,0,.890,.7],[.2609,0,.890,.7],"
          "[.1875,.362,.638,.6],[.2186,.362,.638,.6],"
          "[.190,.660,.8405,.25],[.2155,.660,.8405,.25],"
          "[.264,0,.183,.6],[.940,0,.183,.6]"))
tp.run(CFG)
