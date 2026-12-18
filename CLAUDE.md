# Handstyle Studio — notes for Claude

- Edit files in `src/`, never `index.html` directly. Run `node tools/build.mjs`, then `node tools/check.mjs` and `node tools/smoke.mjs` before committing.
- `src/js/*.js` are consecutive slices of ONE script block (shared scope, `const`/`let` order matters). Keep new code in the file whose section it belongs to; add a new file to `src/parts.json` if you split one.
- Assets are referenced as `@@DATAURI:mime:name@@` / `@@B64:name@@` placeholders and inlined by the build.
- `main` is live: the README link serves `index.html` from `main`. Work on a branch and open a PR.
- Android: bump `versionCode`/`versionName` in `android/app/build.gradle`. Release signing uses the owner's keystore (`android/keystore.properties`, not committed).
- Brew Lab → buff: `stainModel()` (29-brew-chemistry.js) is the single source for stain/ghost/hold; the buff reads per-ink stats stamped into the wall's buff map (`stampBuffMap`/`buffMapAt` in 12-buff-model.js). If you add a stat, store it in the map too.

- iPad: `ipad.html` (and `docs/app/ipad.html`) is built from the same engine as the phone/Android app: `node tools/build.mjs` runs `tools/build-ipad.mjs`, which takes the built index.html and applies the iPad overlay (its own walls - fire door, tube carriage, roller shutter with slat gaps, tube map on warm tiles - from `src/ipad/assets`, two/three-finger tap undo/redo, palm rejection, palm guard on the bars, glowing tool icons). Never edit ipad.html by hand: change `src/` (both get it) or `src/ipad/` + `tools/build-ipad.mjs` (iPad only). Every overlay patch asserts its match count, so if a phone change moves an anchor the build stops - fix the anchor, don't drop the patch.

- NOTE (Dec 2026): `index.html`, `ipad.html` and `docs/app/*` are currently the built 7.99.466 files Nik sends over. `src/` is still at 7.99.410 and is BEHIND them. Do NOT run `node tools/build.mjs` until `src/` is brought up to date, or it will overwrite these with the old version. `tools/check.mjs` will report a mismatch for the same reason.
- Settings (More) tidy-up and Quick Start text: when a new built phone/iPad index.html arrives without them, run `python3 tools/apply-settings.py <files>` (safe to run twice). Last used on 7.99.466. Also does full-screen ergonomics (low buttons, hold-to-wipe, Left-handed switch). It also pre-fills the first-run pen with black paint and folds the Quick Start into 4 steps plus "More tips".

- iPad tube carriage (7.99.460): the realistic carriage photo + mask live in `src/ipad/assets/tube.jpg` / `tube-mask.png`. When a new built `ipad.html` arrives without it, run `python3 tools/ipad-tube.py <ipad files>` (safe to run twice). Windows are paintable; pen line bumps over the rail, strips, plate, sticker and top-left bracket; warm tube-light tint on inks; vent band, pole, seats, right wall and hand strap are masked.
- Phone tube carriage (7.99.463): when a new built phone `index.html` arrives without it, run `python3 tools/phone-tube.py <phone files>` (assets `src/assets/tube-phone.jpg` / `tube-phone-mask.png`). Both scripts share `tools/tube-patch.py`.
