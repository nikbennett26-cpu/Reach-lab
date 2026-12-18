# Handstyle Studio

![Handstyle Studio](brand/wordmark.png)

A graffiti handstyle practice app: real pens, inks and surfaces, in your browser.

**Open it:** https://handstylestudio.com/app/

On a phone or iPad, open the link in Safari or Chrome, then **Share → Add to Home Screen** to run it full screen like an app. Tilt (chrome shine, Future Juice, drips) uses the device's motion sensor, so allow it when asked.

## Building from source

Edit `src/` and run `npm run build` to generate `index.html`, `ipad.html`, and their copies in `docs/app/`. Make iPad-only changes in `src/ipad/variants.json` and `src/ipad/assets/`, not in the built pages. The phone/web version comes from Android's `versionName`; the iPad build has its own version in `src/ipad/version.txt`.

Run `npm run check` to verify all four generated files and parse the inline scripts. The browser smoke test is separate: install dependencies with `npm ci`, install Chromium with `npx playwright install chromium`, then run `npm run smoke`.
