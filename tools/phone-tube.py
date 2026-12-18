#!/usr/bin/env python3
"""Phone / Android: swap the 'Tube carriage' wall for the realistic carriage photo (src/assets/tube-phone.jpg + tube-phone-mask.png).
Usage: python3 tools/phone-tube.py index.html [docs/app/index.html ...]   (edits in place, safe to run twice)
Same rules as the iPad (see ipad-tube.py): masked = top trim, steel pole, right wall along the curved rail, bottom rail + seats; windows paintable;
runs and the pen line bump over the steel rail and upright strip; ink tinted by the warm carriage light."""
import importlib.util, os
sp = importlib.util.spec_from_file_location('tube_patch', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tube-patch.py'))
tp = importlib.util.module_from_spec(sp); sp.loader.exec_module(tp)
CFG = dict(photo='tube-phone.jpg', mask='tube-phone-mask.png', seamU='.252', seamW='.0457', seamv='[.252,.2609,.9426]',
  tstrip=("[0,.2407,.890,.2609,'h',9],[.229,.2609,.2747,.9426,'v',9],"
          "[.362,.1875,.638,.2186,'h',6],[.362,.1875,.638,.2186,'v',6],"      # the CAR No. plate
          "[.660,.190,.8405,.2155,'h',4],[.660,.190,.8405,.2155,'v',4],"      # the No Smoking sticker
          "[.1794,.0291,.2195,.2388,'v',8,.2264,.2595]"),                      # the curved bracket at the top left (leans right going down)
  ledges=("[.2407,0,.890,.45],[.2609,0,.890,.45],"
          "[.1875,.362,.638,.45],[.2186,.362,.638,.45],"
          "[.190,.660,.8405,.25],[.2155,.660,.8405,.25],"
          "[.264,0,.183,.4],[.940,0,.183,.4]"))
tp.run(CFG)
