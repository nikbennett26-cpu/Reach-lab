# Handstyle Studio — notes for Claude

For the consolidated Rollerball Mechanics source archive, start with [CLAUDE-HANDOFF.md](CLAUDE-HANDOFF.md). The archive contains source and publishing assets; run the build to recreate the omitted generated pages before review. Keep the phone portrait-only and the iPad landscape-only.

- Edit files in `src/`, never `index.html` directly. Run `node tools/build.mjs`, then `node tools/check.mjs` and `node tools/smoke.mjs` before committing.
- `src/js/*.js` are consecutive slices of ONE script block (shared scope, `const`/`let` order matters). Keep new code in the file whose section it belongs to; add a new file to `src/parts.json` if you split one.
- Assets are referenced as `@@DATAURI:mime:name@@` / `@@B64:name@@` placeholders and inlined by the build.
- `main` is live: the README link serves `index.html` from `main`. Work on a branch and open a PR.
- Android: bump `versionCode`/`versionName` in `android/app/build.gradle`. Release signing uses the owner's keystore (`android/keystore.properties`, not committed).
- Brew Lab → buff: `stainModel()` (29-brew-chemistry.js) is the single source for stain/ghost/hold; the buff reads per-ink stats stamped into the wall's buff map (`stampBuffMap`/`buffMapAt` in 12-buff-model.js). If you add a stat, store it in the map too.

- Build from source, not the shipped HTML. The current split source was reconciled byte-for-byte with the checked-in V175 phone/web (7.99.472) and iPad (7.99.474) builds. `npm run build` renders both pages and their copies in `docs/app/`; `npm run check` verifies all four and parses each build’s executable inline scripts.
- iPad uses the same engine; `src/ipad/variants.json` holds iPad-only differences, and `src/ipad/assets/` holds iPad-only wall photos and masks. `src/ipad/version.txt` tracks its independent version. Each variant must match exactly once; if a shared edit changes an anchor, update the variant in the same change. Use `node tools/build-ipad.mjs` only if you want to rebuild just the iPad output.
- The notes below describe historical migration scripts for standalone imports. Their behavior is already in the split source where present in the reconciled baseline. Do not rerun them on generated output; bring new changes into `src/` or the iPad variants first.

- Settings (More) tidy-up and Quick Start text: when a new built phone/iPad index.html arrives without them, run `python3 tools/apply-settings.py <files>` (safe to run twice). Last used on 7.99.472. Also does full-screen ergonomics (low buttons, hold-to-wipe, Left-handed switch). It also pre-fills the first-run pen with black paint and folds the Quick Start into 4 steps plus "More tips".

- iPad tube carriage (7.99.460): the realistic carriage photo + mask live in `src/ipad/assets/tube.jpg` / `tube-mask.png`. When a new built `ipad.html` arrives without it, run `python3 tools/ipad-tube.py <ipad files>` (safe to run twice). Windows are paintable; pen line bumps over the rail, strips, plate, sticker and top-left bracket; warm tube-light tint on inks; vent band, pole, seats, right wall and hand strap are masked.
- Phone tube carriage (7.99.463): when a new built phone `index.html` arrives without it, run `python3 tools/phone-tube.py <phone files>` (assets `src/assets/tube-phone.jpg` / `tube-phone-mask.png`). Both scripts share `tools/tube-patch.py`.
- Photography realism (7.99.472): when a new built phone/iPad html arrives without the Realism slider (`real159`), run `python3 tools/photo-realism.py <files>` (safe to run twice). Adds paint depth (shadow, wet shine), lens softness, colour fringe, bloom, shadow-weighted noise, default 60%.
- Buff auto-dry (7.99.472): when a new built phone/iPad html arrives without `buffAutoDry`, run `python3 tools/buff-autodry.py <files>` (safe to run twice). ~0.7s after the buff lifts it calls dryNow().
- iPad shutter (7.99.474): when a new built ipad.html arrives with the old blue "Industrial unit" (no `gapZone`), run `python3 tools/ipad-shutter.py <ipad files>` (iPad only, safe to run twice). Swaps in src/ipad/assets/unit.jpg + unit-mask.png and adds slat-gap kinks.
- iPad zoom-out (7.99.474): night hoarding + Underground tiles are portrait photos; run `python3 tools/ipad-zoomout.py <ipad files>` on a new built ipad.html without `mir:true` (iPad only, safe to run twice). Landscape shows the photo nearly whole with mirrored copies at the sides.
- Wall shapes (7.99.571): `src/js/05f-wall-shape.js` lists each wall photo's real bolts, seams, vents and strips in photo pixels, keyed `id|widthxheight`. Runs steer by it and painted-over parts still show. If a wall photo is replaced, mark its shapes again or that wall falls back to guessing from light and dark.
