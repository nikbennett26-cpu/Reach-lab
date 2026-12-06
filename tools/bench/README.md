# Ink bench

Draws the same marks with different brews and measures the runs, so ink changes can be checked by picture and number, not by guessing.

```
python3 tools/bench/mkbuild.py /tmp/bench.html      # unlocked copy of index.html with a test hook
mkdir -p /tmp/bo && node tools/bench/bench.mjs /tmp/bench.html /tmp/bo
python3 tools/bench/measure.py /tmp/bo              # prints run pixels per test, writes sheet.png
```

Tests: `tag` (letters and a baseline), `dab` (four dabs on one spot), `cross` (a line crossed straight away while wet).
Brews are in `brews.json` (thin, standard, thick). `runPx` = wall that was bare just after drawing and has ink on it 7 s later.
Drips are random, so compare runs of the same test across builds, and look at the sheet.

Wetness over time (how long ink stays wet enough to smear or lift), every 0.5 s for 7 s:

```
BREWS=tools/bench/brews.json node tools/bench/wetcurve.mjs /tmp/bench.html
```

`late` test (TESTS=late): a line crossed 2.5 s later with a back-and-forth.
Known oddity: now and then the standard dye tag renders dark brown on the black wall (seen before and after the wet-layer change); not yet traced.

Stylus pressure (pointerType pen): the same line at light, medium and hard pressure, per brew; prints Squeeze % after each:

```
BREWS=tools/bench/brews.json node tools/bench/pressure.mjs /tmp/bench.html /tmp/bo
```

Splats: six hard stylus taps, light to hardest (`node tools/bench/splat.mjs /tmp/bench.html /tmp/bo`). Pressure test takes DPR=2 for close-ups of texture.
