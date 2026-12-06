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
