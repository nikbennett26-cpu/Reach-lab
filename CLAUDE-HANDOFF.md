# Handstyle Studio 7.99.517: One-Coat Wet Joins

Unpublished cumulative test on 7.99.516. Wet crossings let the newer
stroke redirect the wet paint. When a loaded paint pen crosses a wet
stroke of the same paint, the films level more fully instead of reading
as two stacked layers. Correction fluid and the 2 mm needle use this
same rule. As a fine pen runs low, levelling backs off and more of the
directional drag reads through the thin upper coat. The affected region
is confined to the actual overlapping paint. Transparent dyes retain
their own mixing, and unlike colours, dry joins and the special silver
glass finish do not use the added wet levelling.

Run `npm run build` to regenerate the four omitted HTML pages, then
`npm run check`, `node --test tools/*.test.mjs` and
`node tools/paint-merge-browser.mjs` (set CHROME if needed).
The browser fixture covers the RZ30, correction pen and 2 mm needle,
full and low ink, plus dry, unlike colour and alcohol dye controls.

---

# Handstyle Studio 7.99.516: Even Silver Crossings

Unpublished cumulative test on 7.99.515. Hoarding silver had another
source of pale patches after the paint coverage itself was corrected:
reflective coverage stacked repeatedly wherever silver crossed silver.
Matching silver now shares the existing sheen instead of adding another
coat of shine. Normal silver reflections, the paint's wall grain, and
the wet crossing behaviour remain. The rule ignores chrome, unlike
paints, and the special glass finish. Saved older strokes retain their
own reflection behaviour. Also enabled the Steel Door's live fitting
run preview to match its already-saved runoff.

Run `npm run build` to regenerate the four omitted HTML pages, then
`npm run check`, `node --test tools/*.test.mjs`, and
`node tools/silver-overlap-browser.mjs` (set CHROME if needed).
The browser fixture measures the baked pigment and the displayed sheen
separately, using an RZ30 silver crossing and a repeated overlap on Night
Hoarding in phone and iPad profiles.

---

# Handstyle Studio 7.99.515: Steel Door Hardware

Unpublished cumulative test on 7.99.514. The orange Steel Door's recessed
key plate, raised latch barrel, hinge leaves and exposed fastener take
paint. The nib contact thins at the real metal edges (less for soft foam)
and the actual keyway, barrel recess and hinge joints remain clear. Where
hardware crosses the cabinet seam, the seam now sits behind the hardware,
rather than covering a painted hinge. A drip can catch on either hardware
face, run down it and resume below the nearby edge. The other doors'
geometry is untouched, as is the full-tag ink working time.

Regenerate the four omitted HTML pages with `npm run build`. Run
`npm run check`, `node --test tools/*.test.mjs`,
`node tools/cabinet-hardware-browser.mjs` and
`node tools/hardware-browser.mjs` (set CHROME if needed). The cabinet
fixture uses the 8 mm bullet with silver, an RZ30, and flowing oil.

---

# Handstyle Studio 7.99.514: Full Tag Wet Time

Unpublished cumulative test on 7.99.513. Liquid ink and paint now retain
enough working time to move through a full tag. The nib-contact clock
holds the fresh film, then gradually eases off according to ink and
surface; it isn't reset by other strokes. Drip timing, drying visuals,
grain and the even-paint overlap finish are unchanged. Fast Dry still
settles the runs first, then clears wet contact. Old recordings keep
their original timing.

Regenerate the four omitted HTML pages with `npm run build`. Run
`npm run check`, `node --test tools/*.test.mjs`, and
`node tools/wet-contact-timing-browser.mjs` (set CHROME if needed).
The browser fixture crosses the first stroke late in a tag with oil,
paint and alcohol ink and checks natural dry and Fast Dry controls.
Set WET_REAL_WAIT=1 to include a real-time late crossing.

---

# Handstyle Studio 7.99.513: Even Paint Overlaps

Unpublished cumulative test on 7.99.512. On textured surfaces including
Night Hoarding, overlapping opaque light passes of the same ink no longer
build up to a visibly paler patch. The new pass uses the actual underlying
film, sampled after directional wet drag but before the new coat, to cap
only excess coverage. It also handles long overlaps that didn't register
as individual crossing sites. Bare wall, other inks, underlying grain
and wet displacement are unchanged. Older recordings retain their look.

Run `npm run build` to regenerate the four omitted HTML pages. Verify with
`npm run check`, `node --test tools/*.test.mjs` and
`node tools/even-light-film-browser.mjs` (set CHROME if needed). The browser
fixture covers white RZ30 diagonal and long overlaps on Night Hoarding, a
single stroke and an unlike-colour crossing, in phone and iPad profiles.

---

# Handstyle Studio 7.99.512: Feathered Wet Crossings

Unpublished cumulative test on 7.99.511. A broad RZ30 crossing could
leave little grey tabs beside the upper pass: visible pigment was
displaced too far, with too much contrast. The new shoulder samples the
actual soft nib edge and tapers displacement and contrast as it leaves
contact. It still moves the wet lower paint in the new stroke's direction.
Dry paint, wall grain, the oil ridge and the clean-crossing guard are
unchanged. Older saved strokes retain their recorded wet-turn mode.

Regenerate the four omitted HTML pages with `npm run build`. Run
`npm run check`, `node --test tools/*.test.mjs`, and
`node tools/visible-wet-crossing-browser.mjs` (set CHROME if needed).
The browser fixture compares the new and old displacement on the same
actual painted crossing and includes an oblique white RZ30 pass.

---

# Handstyle Studio 7.99.511: Wet Paint Drag

Unpublished cumulative test on 7.99.510. On a fresh crossing between
separate strokes, the loaded opaque nib carries a narrow shoulder of
actual lower paint along its direction of travel. Previously the upper
opaque coat could hide almost all the displacement. This uses real nib
coverage rather than adding a dark outline or stamping a new mark. Dry
paint stays fixed. The grain, oil ridge and clean-crossing guard remain.
The recorded wet-turn mode preserves the rendering of older backups.

Regenerate the four omitted HTML pages with `npm run build`. Run
`npm run check`, `node --test tools/*.test.mjs` and
`node tools/visible-wet-crossing-browser.mjs` (set CHROME if needed).
The browser fixture uses White Paint and the 8 mm bullet on Black Metal,
in two sideways directions and vertically, plus dried paint and a chisel.

---

# Handstyle Studio 7.99.510: Clean Crossing Edges

Unpublished cumulative update on 7.99.509. A narrow dark line at a
same-colour crossing could appear when the partially covered edge of the
upper nib pass exposed a little of the substrate. Keep the actual old
paint under that feathered edge, sampled after any wet pigment movement.
No new colour is painted outside the nib or over different colours; dense
stroke centres, the surrounding wall, real panel joints and grain are left
alone. Wet motion and the existing thick oil finish are retained.

Regenerate the four omitted HTML pages with `npm run build`; then run
`npm run check`, `node --test tools/*.test.mjs`,
`node tools/crossing-hairline-browser.mjs`, and
`node tools/pen-overlap-browser.mjs`. Set CHROME if needed.
Only browser profiles were tested; this was not deployed.

---

# Handstyle Studio 7.99.509: Subtle Oil-Paint Ridge

Unpublished cumulative update on 7.99.508. A well-fed high-build oil
deposit gets subtle surface grain and a shallow light-catching lip at its
inner edge. The finish is restricted to existing ink colour pixels, never
changes alpha, and fades where another stroke already covers the surface.
There is no displaced sag or cast-shadow layer for new oil strokes; real
drips and pools are separate and unchanged. Ordinary felt-marker strokes
and lightly fed oil get no added ridge. Smooth glass keeps its smooth body.
Past recordings retain their original finish.

Run `npm run build` to regenerate the four omitted pages, then
`npm run check`, `node --test tools/*.test.mjs`,
`node tools/oil-ridge-browser.mjs`, and
`node tools/marker-flat-paint-browser.mjs`. Set CHROME if needed.
Browser profiles only; not published.

---

# Handstyle Studio 7.99.508: Surface Grain Through the Join

Unpublished cumulative test based on 7.99.507. Opaque felt-marker paint on
textured surfaces now retains fine grain from the actual wall image rather
than covering it with a smooth block. Both passes use the same fixed wall
coordinates. Grain changes colour slightly inside deposited ink, never its
opacity or footprint; panel seams, bare wall and glass are not roughened.
Matching paint at a short crossing now also checks nib entry and exit, so the
flat overlap rule can apply when a stroke begins or ends on an earlier mark.
Wet pigment still follows the movement of the nib; softer felt streaks and
drip behaviour are retained. Old recordings keep their original mode.

Run `npm run build` to create the four omitted HTML files, then
`npm run check`, `node --test tools/*.test.mjs`,
`node tools/surface-grain-browser.mjs`, and
`node tools/pen-overlap-browser.mjs`. Set CHROME to Chromium if needed.
Verified in phone and landscape iPad browser profiles on Black Metal,
Night Hoarding, and Glass as a control. No physical test or deployment.

---

# Handstyle Studio 7.99.507: Flat Overlaps and Felt Fibres

Unpublished update on the cumulative 7.99.506 test stack. It removes the
extra deposited overlap on new strokes. Same-colour opaque crossings
are kept near the density of one pass, using the actual nib footprint,
original panel texture and upper ink. Transparent or differently coloured
ink still composites normally. The prior wet-only directional pull remains
and cannot add a halo outside the nib. Older recordings keep their mode.

Starved chisel and bullet oil/opaque paint use intermittent soft fibre
tracks instead of full-strength carved rails. Does not change squeezers,
rollerball lanes, ink capacity or actual drips. The accepted wall images
and phone/iPad framing are unchanged.

Rebuild the four omitted pages with `npm run build`; run `npm run check`,
`node --test tools/*.test.mjs`, `node tools/pen-overlap-browser.mjs`,
and `node tools/wet-streak-turn-browser.mjs`. Use CHROME if needed.
The overlap fixture compares pale-on-pale brightness against the stroke
beside it, tests paint travel in both directions, and confirms the
modern dry felt doesn't queue carved channels. No physical-device test
or deployment. Compare current main before merging into the live site.

---

# Handstyle Studio 7.99.506: Pen Overlap Test

Unpublished source and diagnostic build based on the 7.99.505 test stack.
The reference is a flat marker crossing: the upper nib's deposit covers
more of the lower fibre texture without a dark rim, while thin streaks,
the actual substrate, and aged/dry pigment outside the crossing stay visible.
Fresh underpaint is carried in the actual direction of the new stroke only
inside the nib's deposited footprint. Dry pigment does not move.
Dry coverage applies only to opaque liquid paint; transparent dyes retain
their normal blend. Recorded overlap sites reproduce the latest deposition
in replay and existing recordings do not opt into the new mode.

Live main checked at 476925f (7.99.502). Merge this cumulative source into
current main rather than restoring the generated HTML from an older ZIP.
No change to the accepted wall images in this revision. Browser fixtures
test both directions, dry and wet, white and silver, and pale over dark on
Black Metal and Night Hoarding, for phone and landscape iPad profiles.

Regenerate the four omitted pages with `npm run build`, then run
`npm run check`, `node --test tools/*.test.mjs`,
`node tools/pen-overlap-browser.mjs` and `node tools/wet-streak-turn-browser.mjs`.
Set CHROME to a Chromium binary if needed. Browser emulation only.
Nothing has been published from this test build.

---

# Handstyle Studio 7.99.505: Flat Marker Paint

Unpublished test on 7.99.504. Ordinary marker strokes no longer get
an artificial cast shadow, duplicated sag edge or bevel from the
post-stroke finish. The ink film stays flush to the wall. Internal
silver sheen and fibre streaks use separate layers and remain. Squeeze
pools, high-build correction fluid, actual drips, surface details,
and wet-crossing timing are unchanged.

Run `npm run build` to regenerate the four omitted HTML files;
`npm run check`, `node --test tools/*.test.mjs`, and
`node tools/marker-flat-paint-browser.mjs` verify this change.
The latter checks the actual outline layer against the painted mask at
the RZ30 silver/white stroke, with Chromium phone and iPad profiles.
No physical-device verification and no deployment.

---

# Handstyle Studio 7.99.504: Wet Contact Timing

Private update based on 7.99.503. Normal idle appearance acceleration changes
depending on whether a drip is active. Crossings no longer use that variable
visual clock to decide if pigment is movable. They use an ink-specific
contact clock and the time the nib reaches each crossing. Fast Dry still
accelerates and clears contact wetness. There are no changes to drip motion,
visual curing, or wall art. Prior recorded crossing strengths stay available.

Run `npm run build` to regenerate the four HTML files omitted from the source
ZIP. Run `npm run check`, `node --test tools/*.test.mjs`, and the browser
checks `node tools/wet-contact-timing-browser.mjs` and
`node tools/wet-streak-turn-browser.mjs`. Set CHROME to a Chromium binary
if needed. Browser emulation only; not published.

---

# Handstyle Studio 7.99.503: Wet Contact and Underground Tile Edges

Private test. Includes 7.99.502 and retains its accepted night hoarding art
byte-for-byte. The iPad Underground scene now uses a full/half-tile layout
at its visible boundaries, coordinated with its grout physics; phone tile
framing is unchanged.

Wet pigment now follows the newer moving nib more clearly. Sampling
covers the nib shoulders, thin quick diagonals, repeated passes and
moving starts or finishes; smearing is feathered within the contact band.
Wet-vs-dry response no longer depends on choosing a specific liquid pen
family, but solid sticks, etching and dry underlayers do not qualify.
Earlier recordings keep their earlier displacement envelope; new
recordings save the crossing sites and an explicit revision flag.

Run `npm run build` to regenerate the four omitted HTML files, followed by
`npm run check`, `node --test tools/*.test.mjs`, and the Chromium checks
`node tools/wide-walls-browser.mjs` and `node tools/wet-streak-turn-browser.mjs`
with `CHROME` pointing to Chromium if necessary. No live deployment.
No physical-device validation.

---

# Handstyle Studio 7.99.502: Continuous Walls test

Private test based on 7.99.501. Includes marker wear and wet-streak crossing.
The landscape iPad night hoarding and Underground tiles now show continuous
panoramas derived from the original photographs, not mirrored strips. The
phone framing is unchanged. The original signs, bottom rails, hardware and
tile scale stay put. The tile interaction map extends the actual grout
intervals into the iPad wings; the construction notice is still paintable.
No landing-page change.

Run `npm run build` to regenerate the four HTML files omitted here, then
`npm run check`, `node --test tools/*.test.mjs`, and
`node tools/wide-walls-browser.mjs`. The panoramic JPEGs are checked in;
regenerating those optional art assets requires Python, Pillow and NumPy
(`python tools/wide-wall-assets.py`). Phone and iPad Chromium profiles
checked wall alignment; no physical iPad test. This ZIP is not a deployment.

---

# Handstyle Studio 7.99.501: Wet Streak Turn test

Unpublished; includes the 7.99.500 Marker Wear changes (slower RZ30 wear,
no synthetic chips in worn felt, dry fibre streaks intact, and squeezer-only
slam splats). This revision does not change the site landing page.

When a nib briefly crosses still-wet ink or paint, the old pigment is
shifted in the new direction before that pass is laid down. A feathered
local shear pulls the old streak sideways inside the contact footprint,
including same-colour strokes. The wall texture itself does not shift.
Long retraces keep their separate behaviour. Dry passes, unsupported
specialty inks, and earlier recordings are not given a new drag.

Try a white RZ30 vertical stroke on Black Plastic, then a sideways stroke
while the first is wet. The sideways turn shows best through a streakier
top stroke. Compare with the same crossing after the first has fully set.

`npm run build` regenerates the phone/iPad pages and their Pages copies,
which are omitted from this ZIP. `npm run check`, `node --test tools/*.test.mjs`
and `node tools/wet-streak-turn-browser.mjs` check the revision. The browser
test exercised touch strokes in phone and iPad Chromium profiles, checked
the same-colour wet displacement and dry negative case, and verified that
the recording saved the wet crossing. Not tested on physical devices.

---

## Previous handoff
# Handstyle Studio 7.99.500: Marker Wear Test

Unpublished phone and iPad web test. Base: live 7.99.499, commit `6029200`.

- The RZ30 8.5 mm broad marker accumulates physical felt wear at 28% of its previous rate. This does not change barrel capacity.
- Worn ordinary felt markers pull a few soft, partial fibre tracks instead of having hard chips punched into the stroke. Normal dry/low-ink directional streaks remain.
- Non-squeeze felt chisels and bullets no longer throw software-generated contact spits or lift-off splatter. Normal tap marks and gravity-driven drips stay.
- Slam/hold splats are squeezer-only for newly drawn strokes. Old recordings without the new marker flag retain their previous rules.
- Browser tests simulate normal, heavily worn, and low-ink strokes, plus a loaded hold. They exercise the shipped web builds, not physical devices. The landing page and its animation are not part of this test.

Source archive omits four generated HTML copies; restore them from source with `npm run build` before checking or publishing. Run `npm run check`, `node --test tools/*.test.mjs`, and `node tools/marker-contact-browser.mjs`.

---

## Earlier handoff notes
# Handstyle Studio: Wet Retrace test bundle

This is a complete editable source snapshot for Reach-lab, based on
`7cc62e024e39288161c5b33070e0dad9e15f8045` plus the source repair, RC1,
orientation correction, surface-realism changes, the 3 mm rollerball mechanics, and wet-crossing coverage for loaded round
squeezers, a softer feathered overlap, and shorter hardware runoff, plus dragged chrome and silver nib streaks, and distinct glass finishes, selective foam-nib streaks, denser silver crossings, and translucent alcohol dye on glass. No live changes have been made. This is not an approval to deploy. Let the owner test the two
WetRetraceTest HTML builds together before any live release.

## Latest changes

- Retracing a still-wet, same-colour paint line on a smooth surface leaves
  a slightly thinner centre and a little paint pushed into narrow shoulders.
  This is kept within the retraced footprint with feathered ends. A single
  crossing, a dry first stroke and a different-colour pass do not trigger it.
  Existing wet colour pickup is separate and unchanged. Recorded spans keep
  the new retrace effect in replays without changing old recordings.

- Added the approved **02 Off-centre strike** and **04 Heavy contact** as
  quick firm-impact variations alongside Air Splat and the stock masks.
  The sprites cover just the deposit and fine flecks, with no baked-in
  drips; any subsequent runoff still comes from the existing fluid engine.
  No new control, changes to flicks/long holds or change to older replays.

- **Air Splat** is a new shape in the existing hard-impact pool. Use a quick,
  firm tap with a loaded squeezer, not a moving flick or a long hold. It
  leaves a compact irregular contact pool and a fine one-sided spray, and
  only the wet core can start a full impact drip. It alternates with the
  existing masks and adds no control. Earlier replays retain the old pool.

- Fast squeezer flicks throw finer paint specks. Most stay where they land;
  a few larger, wet ones on smooth surfaces can sag into a tiny continuous
  gravity tail. The tail starts inside the actual splatter and stops if it
  hits masked hardware. The main stroke, squeeze, hard-tap splats and full
  drips are unaltered. Older replays keep the former flick specks.

- **Age the Wall:** the existing control still weathers both the tag and
  the wall. The new pass varies paint wear by edge thickness, exposure
  and material, instead of fading the tag uniformly. Returning to Fresh
  before drawing restores the original artwork.
- **Photography:** a preview-first editor with a compact panel, clearer
  control groups and persistent Save PNG. All camera controls and the
  Fast Forward preview remain available. Neither preview writes to the
  wall.

- Fast marks can make a short, irregular skip on rough hoarding; the same
  gesture stays smooth on glass. The stroke's main shape is preserved.
- At a dry raised paint edge, the nib can briefly lay down less paint
  before returning to full contact. No old colour is carried over. Wet
  crossings still use the existing short colour pickup.
- During repeated buff passes, tile faces clear before the recessed grout,
  which retains a faint trace where it was marked. Smooth glass ghosts
  fade sooner without changing to an unrelated colour.

- The Green Electric Box latch now follows its own photo geometry in both
  orientations. The long latch bar catches the drip; it gathers on the
  lower lip and releases from an outer end or beside the padlock eye.
  The small padlock body has its own corners; the open shackle is not
  painted as a solid bridge. Older Green Box replays retain the old route.
  The Red Door, silver glint, nib, vents and damp runoff are unchanged.

- Fresh silver oil on glass gets a directional wet glint, not an outline.
  Thin marks dull first; pooled paint and moving beads hold sheen longer. This is a
  transient top layer, not a change to the silver body or its dry finish.
- On the Red Door, paint catches on the latch face and gathers on the
  lower lip before running off a corner. Off the hardware, it falls freely.
  The existing damp patch and nib behavior are unchanged. Older recordings
  retain their previous rendering and latch behavior.

- In a damp patch, a few thin dye threads continue to the lower edge when
  the way is clear. They fade and narrow well before the dense wash ends.
  Larger amounts still settle in shorter patches, with gaps between the
  long tracks. No new drops or forks are created. Fast Dry retains these
  tails; the previous damp replay styles are unchanged.

- Damp patches is an opt-in condition for the outdoor stock surfaces:
  Shop Window, Night Hoarding, Green Electric Box, Steel Door, Industrial
  Unit, Red Door and Black Metal (also the Glass Window if made available).
  Indoor surfaces, the wall catalogue/paywall and whole-wall Wet mode are
  unchanged. Each wall keeps its own preference. The broad patch covers much
  of the normal writing area while leaving genuinely dry regions.
- A strong wet spot pulls dye down into a tinted translucent wash and tapered
  threads. The source is the real inked edge, not the pointer path; it tapers
  away over a drier area and stops at protected hardware or a ledge. Paint
  keeps a solid core and produces fewer, lighter threads. The wash stays when
  Fast Dry finishes. Recordings from the previous damp test retain its look.
- Fast Dry runs the fluid simulation in small accelerated steps, including
  delayed starts and hardware runoff. The visual curing deadline cannot stop
  a moving or queued drip. It only commits the remaining cure once run work
  has settled. A slow or crowded tag can take longer.
- Wet pickup uses short, irregular patches clipped inside the new stroke.
  Older recordings retain the previous pickup profile.
- The homepage and both app intros say “The Art of Tagging”. The artwork,
  CTA layout and purchase path were not redesigned.

## Contact refinements retained

- Red Door latch runoff is visible on the metal face and resumes falling after it leaves the lip.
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
node tools/local-damp-browser.mjs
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
node tools/silver-shine-browser.mjs
node tools/rough-nib-skip-browser.mjs
node tools/dry-crossing-browser.mjs
node tools/wet-retrace-browser.mjs
node tools/surface-buff-browser.mjs
node tools/age-wall-browser.mjs
node tools/flick-specks-browser.mjs
node tools/air-splat-browser.mjs
node tools/photography-browser.mjs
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

- **Weather:** write one thin stroke and one thick stroke on Red Door or
  Night Hoarding, then move Age wall & tag toward the later months. The thin
  edges should wear more than the broad pools. Try alcohol ink on Shop
  Window for uneven wash instead of flakes. Slide to Fresh before drawing
  again to return to the original.
- **Photography:** from More → Save & export, open Photography. Test Looks,
  then Adjust, and tap the image to make more room for the preview. Switch
  to Fast Forward and back without losing camera adjustments; test Native
  size and Save PNG without leaving the modal. The wall should not change.
- **Surface feel:** compare a quick 5 mm white-oil flick on Night Hoarding
  with a slower, loaded pass and the same flick on Shop Window. For a dry
  crossing, let an opaque stem cure, then paint across it. The new colour
  should stay dominant, with only a short thin area at the entry edge.
  For buffing, cross an Underground Tiles joint with ink, let it cure,
  and wipe over the same area several times. Compare tile faces, the grout,
  and a same-colour mark cleaned on Shop Window.
- **Green Electric Box latch:** draw a loaded stroke a little above
  the long green bar. Try the left section and then just left of the
  padlock. The release points should differ. Tap Fast Dry while one is
  still caught; both the lip trace and the full downstream drip should stay.
- **New wet silver on glass:** pick Silver oil-based paint and draw a fast
  sweep ending in a heavy pool on Shop Window. Watch the lit edge dull from
  thin-to-thick. Let a bead run, then tap Fast Dry on another fresh stroke.
  The paint should remain fully covered; only the wet reflection should go.
- **New latch runoff:** on Red Door, make a loaded mark directly above the
  latch. Watch its lip catch the drip before a corner releases it. Compare
  to a mark just clear of the latch and to one on flat Shop Window.
- **Damp patches:** on Industrial Unit select Surface → Damp patches and
  draw with Purple alcohol ink across the broad central patch. Let it settle,
  then compare a dry pass and a pass in white oil paint. Try Shop Window with
  Royal Blue. Compare at normal tag size, not zoomed in.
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
