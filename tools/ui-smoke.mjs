// Browser check for the compact phone and iPad guide, and device orientation.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const dir = process.env.HS_UI_BUILD_DIR || process.cwd();
const pages = new Map(await Promise.all(['index.html', 'ipad.html'].map(async name => [
  '/' + name, await readFile(dir + '/' + name),
])));
const server = createServer((req, res) => {
  const body = pages.get(new URL(req.url, 'http://localhost').pathname);
  if (!body) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(body);
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const url = 'http://127.0.0.1:' + server.address().port;
let browser;
try {
  browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME, args: ['--no-sandbox'] } : {});
  for (const iPad of [true, false]) {
    const portrait = iPad ? { width: 820, height: 1180 } : { width: 390, height: 844 };
    const landscape = { width: portrait.height, height: portrait.width };
    const browserContext = await browser.newContext({
      viewport: iPad ? landscape : portrait, screen: portrait, hasTouch: true, isMobile: true, deviceScaleFactor: 1,
      userAgent: iPad ? 'Mozilla/5.0 (iPad; CPU OS 17_5 like Mac OS X) AppleWebKit/605.1.15 Version/17.5 Mobile/15E148 Safari/604.1' : undefined,
    });
    try {
      await browserContext.addInitScript(() => localStorage.setItem('rlGetApp', '1'));
      const page = await browserContext.newPage();
      const errors = [];
      page.on('pageerror', err => errors.push(err.message));
      await page.goto(url + (iPad ? '/ipad.html' : '/index.html'), { waitUntil: 'domcontentloaded' });
      await page.locator('#introGo').waitFor({ state: 'visible' });
      assert.equal(await page.locator('#rotNote').isVisible(), false, 'the supported orientation must allow drawing');
      await page.locator('#introGo').evaluate(el => el.click());
      await page.waitForTimeout(3500);
      for (const id of ['#coach', '#getApp', '#guide']) assert.equal(await page.locator(id).evaluate(e => e.hidden), true, id + ' must not stand between a new user and the wall');
      await page.locator('#coachBtn').evaluate(el => el.click());
      await page.locator('#coachOk').waitFor({ state: 'visible', timeout: 8000 });
      await page.locator('#coachOk').evaluate(el => el.click());
      await page.waitForFunction(() => document.querySelector('#gT').textContent.includes('Pick a pen'));
      await page.locator('#gNext').evaluate(el => el.click());
      assert.match(await page.locator('#gT').textContent(), /Pick an ink/, 'guide must not skip ink on compact toolbars');
      const swatch = page.locator('#colors .sw');
      const ring = page.locator('#gRing');
      assert(await swatch.isVisible(), 'the indicated ink control must be visible');
      const swatchBounds = await swatch.boundingBox();
      const ringBounds = await ring.boundingBox();
      assert(ringBounds && swatchBounds && Math.abs(ringBounds.x + 4 - swatchBounds.x) <= 1, 'guide ring must point to visible swatch');
      await swatch.evaluate(el => el.click());
      await page.waitForFunction(() => !!document.querySelector('#penSheet.open'));
      await page.locator('#scrim').evaluate(el => el.click());
      await page.locator('#gSkip').evaluate(el => el.click());
      const wrong = iPad ? portrait : landscape;
      await page.setViewportSize(wrong);
      const note = page.locator('#rotNote');
      await note.waitFor({ state: 'visible', timeout: 5000 });
      assert.match(await note.textContent(), iPad ? /iPad sideways/ : /phone upright/);
      // The actual canvas should not start a stroke even if a pointer event
      // arrives during a rotation/render race and bypasses the visual overlay.
      await page.locator('#cv').dispatchEvent('pointerdown',{pointerId:7,pointerType:'pen',clientX:160,clientY:180,pressure:.7,bubbles:true,cancelable:true});
      assert.equal(await page.evaluate(()=>window.__rlD().down),false);
      await page.setViewportSize(iPad ? landscape : portrait);
      await note.waitFor({ state: 'hidden', timeout: 5000 });
      assert.deepEqual(errors, []);
      console.log((iPad ? 'iPad' : 'Phone') + ' guide, ink picker and orientation passed');
    } finally {
      await browserContext.close();
    }
  }
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
