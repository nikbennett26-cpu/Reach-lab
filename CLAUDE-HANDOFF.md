# Handstyle Studio: Full Drip test bundle

This is a complete editable source snapshot for Reach-lab, based on
`7cc62e024e39288161c5b33070e0dad9e15f8045` plus the source repair, RC1,
orientation correction, surface-realism changes, the 3 mm rollerball mechanics, and wet-crossing coverage for loaded round
squeezers, a softer feathered overlap, and shorter hardware runoff, plus dragged chrome and silver nib streaks, and distinct glass finishes, selective foam-nib streaks, denser silver crossings, and translucent alcohol dye on glass. No live changes have been made. This is not an approval to deploy. Let the owner test the two
FullDripTest HTML builds together before any live release.

## Latest changes

- Fast Dry runs the fluid simulation in small accelerated steps, including
  delayed starts and hardware runoff. The visual curing deadline cannot stop
  a moving or queued drip. It only commits the remaining cure once run work
  has settled. A slow or crowded tag can take longer.
- Wet pickup uses short, irregular patches clipped inside the new stroke.
  Older recordings retain the previous pickup profile.
- The homepage and both app intros say “The Art of Tagging”. The artwork,
  CTA layout and purchase path were not redesigned.

## Contact refinements retained

- Red Door latch runoff is visible on the metal face and releases vertically.
  The foreground mask remains in place for other objects.

- This version starts from Ghost Fade, not the later red/blue drying trials.
- Shop Window seals and Red Door glazing get a small local change in nib
  contact without slowing the pointer. The Red Door's exposed painted
  trim has a textured transfer. Existing foreground masks remain in place.
- Chisel corners lift briefly on turns and recover by distance travelled,
  without changing the brush setting or the full blade width.

## Buff tuning retained from Ghost Fade

- Ghosts use one transparent layer of the original colour (or the explicit
  dye undertone). Subsequent wipes erode that trace rather than recolouring
  the stroke. Drip ghost spans are continuous between mask updates.
  Test a fresh mark, since older saved art may already have colour baked in.

- The first solvent pass over staining dye is still rich; it lifts slightly more
  mobile colour and leaves a slightly thinner wash of the same dye. Repeated
  passes continue thinning toward the worn reference, with stubborn ghosts.
- Concentrated dye uses broad, asymmetric patches, clipped to the deposited
  ink and carried into the ghost. The dry concentration detail in older replay
  strokes retains its recorded style.

## Build and check

Keep a separate worktree or branch. Compare against current upstream before
importing; preserve any intervening work and repository settings. Do not
force-push or replace repository history. Import changes source-first rather
than overwriting only the generated HTML.

```sh
npm ci
npm run build
npm run check
node --test tools/*.test.mjs
npx playwright install chromium
npm run smoke
node tools/ui-smoke.mjs
node tools/hardware-browser.mjs
node tools/fast-dry-browser.mjs
node tools/wet-blend-browser.mjs
node tools/material-contact-browser.mjs
node tools/chisel-turn-browser.mjs
node tools/drip-contact-browser.mjs
node tools/chrome-drag-browser.mjs
node tools/selective-streaks-browser.mjs
node tools/streak-surfaces-browser.mjs
node tools/compact-streaks-browser.mjs
node tools/glass-glide-browser.mjs
node tools/streak-contrast-browser.mjs
node tools/streak-pigment-browser.mjs
node tools/silver-glass-browser.mjs
node tools/alcohol-glass-browser.mjs
node tools/alcohol-concentration-browser.mjs
HS_CONC_WALL=tube node tools/alcohol-concentration-browser.mjs
HS_CONC_WALL=tube HS_BUFF_QA=1 node tools/alcohol-concentration-browser.mjs
HS_CONC_WALL=tube HS_GHOST_QA=1 node tools/alcohol-concentration-browser.mjs
node tools/underground-grout-browser.mjs
node tools/final-realism-browser.mjs
node tools/roller-crossing-browser.mjs
node tools/wet-squeezer-browser.mjs
node tools/wet-order-browser.mjs
HS_WET_WALL=unit node tools/wet-squeezer-browser.mjs
node tools/wet-order-browser.mjs
```

The ZIP intentionally omits the four identical-to-build output locations:
`index.html`, `ipad.html`, `docs/app/index.html` and `docs/app/ipad.html`.
`npm run build` recreates them. It includes the editable split source, all
tracked assets, Android wrapper, web files, tests, and CI workflow. It excludes
Git history, installed dependencies, APKs, local signing files and credentials.

## What to test on the intended devices

- **Fast Dry:** put a wet stroke above the Red Door latch and tap Dry while
  the head is still moving. It should cross the metal and finish at its own
  stopping point before the dry confirmation. Try a crowded tag on glass too.

- **Rollerball squeeze:** use a pressure-capable input and draw at roughly the
  same speed. Try a quick increase in pressure, a steady hold and an ease-off.
  The paint feed surges briefly, settles, then carries a smaller tail; pointer
  positioning is unchanged. No new control or pen was added. The browser
  pressure model tests do not certify feel on physical Pencil or finger input.
- **Stroke order:** draw matching white 3 mm rollerball stems. Cross one in
  black while wet, another after drying and leave one untouched. Both newer
  strokes should cover the stem at their crossings; only the wet pass carries
  a short tint just beyond it. Reverse the colours and check Undo. The effect
  is narrowly scoped to opaque rollerball paint; previous replay recordings
  without the mechanics flags keep their previous behavior.

- **Silver on glass:** use the actual Silver paint and Silver oil-based
  paint bottles side by side on Shop window and Glass window. Both silvers
  cover the pane; the oil paint has a fuller edge highlight. Wet and dry
  crosses should not flash a paler patch. Then cross two blue alcohol ink
  strokes: the colour remains translucent on glass and the overlap deepens.
  Other surfaces, mercury chrome and run paths are unchanged by this pass.
- **Dragged chrome and silver:** load the 5 mm round squeezer with
  chrome or silver oil paint. Compare a slow pull to a brisk curved drag.
  Some brisk stretches show short streaks following the bend; others stay
  clean. White and yellow show them more readily on dark surfaces or glass,
  especially with less feed. Silver and white also show short nib marks
  on Night Hoarding and smooth panels. White on pale smooth panels has
  restrained shaded lanes instead of a cutout. Flooded and slow passes stay smoother. Chrome
  keeps its sheen. Older recordings keep their previous streak settings.
- **Compact phone tags:** on a portrait phone, compare several short
  curved silver/white strokes on Night Hoarding to a deliberate slow
  pass. A short quick turn can now show a small nib streak without
  needing a long line. iPad keeps the previous tuning. No orientation or
  pointer handling changes in this pass.
- **Streak contrast:** the final blend strength of generated nib streaks is
  10% higher. Which strokes streak, the length of the patches and all drip
  behavior are unchanged. The stronger silver and yellow accent makes
  existing streaks easier to see; white keeps its previous adjustment.
  Older recordings keep their saved contrast.
- **Alcohol dye concentration:** use Royal Blue, Red or Violet alcohol ink
  on Underground Tiles and put a little more feed into a turn. After drying,
  wells darken in their own hue and feather along the stroke instead of forming discs. The same elongated areas leave stronger ghosts once buffed.
  All alcohol dye films need more scrubbing; transparent dyes still differ
  from opaque alcohol-based paint, and pigment paint is unchanged.
- **Glass glide:** short and medium quick passes in silver, white or yellow
  show more visible, longer nib shading on Shop Window and Glass Window.
  The streak shades the paint without lowering its opacity. Night Hoarding
  keeps shorter marks with slightly more contrast. Slow/flooded marks still
  generally stay smooth. Wet crossing, drip and pointer behavior unchanged.
- **Wet crossing:** cross separate white and yellow strokes while wet on
  Shop Window, then compare to the dry control. The new stroke leads without
  a bright patch or dark outline. Fluid dyes and custom brews share the rule
  but retain more lower colour, so dye can still deepen at the crossing.
  Dry strokes, dry solids and etch are not repainted. A single continuous
  stroke crossing itself is not yet handled by this rule.
- **Same-colour wet crossing:** with the 5 mm squeezer loaded with white
  oil paint at high flow, cross a fresh vertical stroke sideways without
  waiting for it to dry. The latest pass takes over within its real edge
  and the older stroke still reads on either side. A little of the wet
  under-film remains, with no drawn outline. Check multiple
  intersecting strokes, a dry control, darker paint and Undo. This pass
  is for separately laid strokes using opaque paint in a round squeezer;
  dye stacking and same-gesture self-crossings are not changed.
- **Layouts:** phone only in portrait; iPad only in landscape. Do not enable
  the opposite orientations.
- **Curtain drips:** on a clear part of Shop Window or Night Hoarding,
  a crowded wet stroke can leave separate parallel threads. A wet track
  no longer pulls neighbouring drips into an artificial Y. The liquid
  can still combine where its visible edges actually meet. Short shoulders,
  ledges, rail, handles and locks keep their own contact behavior.
- **Handles and locks:** short black and white marks just above a Red Door
  handle and the Green Electric Box latch. A small bead should hang. A
  fuller bead should release close to its contact point and follow gravity,
  not sweep across the fitting to an outer corner.
- **Underground Tiles:** black and white paint should leave a short matte
  trace in grout and reform into a thinner thread below; glaze stays shinier.
- **Tube Carriage:** start just above the long horizontal steel trim. A run
  pauses briefly, leaves a small wet trace on its top edge, and resumes thinner.
- **iPad roller shutter:** a long run leaves small catches on slats without
  the old random sideways kicks or abrupt kills.
- **Night Hoarding:** compare identical fresh marks under the lamp and in
  shadow, then use Quick Dry. Strong amber wet highlights should recede to a
  cool, faint edge in shade and disappear as paint dries. The wall stays visible.
- **Before publishing:** exercise save/export, reload, replay and Pencil
  input on the owner’s devices. Browser checks don't validate native Gallery
  access, physical Pencil feel, or device-specific frame pacing.

## Publishing after the owner's go-ahead

Run the checks on the integrated branch and open a review PR. The site is served
from `docs/` on GitHub Pages; retain `docs/CNAME` and existing hosting and unlock
assets. Commit the generated pages alongside the source after rebuilding. Treat
web deployment and Android release as distinct steps. For a Play release,
inspect the latest published version and existing signing setup before choosing
a new Android versionCode/versionName. Do not replace keys, change DNS, or alter
the release tracks. The iPad test build is a web app, not an App Store package.
