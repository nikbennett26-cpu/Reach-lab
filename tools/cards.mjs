// The small pictures on the wall cards for the website (05a-wall-fetch.js), photographed from the running app: node tools/build.mjs, then node tools/cards.mjs, then build again.
// Run it after a wall photo is changed or a wall is added. Needs: npm i && npx playwright install chromium.
import { createServer } from 'node:http';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { root } from './render.mjs';
const out = join(root, 'src/assets/cards');mkdirSync(out, { recursive: true });
const srv = createServer((q, r) => { r.writeHead(200, { 'content-type': 'text/html' }); r.end(readFileSync(join(root, q.url.slice(1).split('?')[0]))); }).listen(0);
const b = await chromium.launch({ args: ['--no-sandbox'] });
for (const [page, wide, viewport] of [['index.html', '', { width: 390, height: 844 }], ['ipad.html', 'L', { width: 1180, height: 820 }]]) {
  const p = await b.newPage({ viewport });
  await p.goto(`http://localhost:${srv.address().port}/${page}?app=android`);await p.waitForTimeout(4000);
  await p.evaluate(() => window.__rlP().openSheet('surfSheet'));await p.waitForTimeout(3000);
  const l = await p.evaluate(() => [...document.querySelectorAll('#surfs .sc')].map(b => [b.dataset.id, b.querySelector('canvas').toDataURL('image/webp', .8)]));
  for (const [id, u] of l) writeFileSync(join(out, `card-${id}${wide}.webp`), Buffer.from(u.split(',')[1], 'base64'));
  console.log(page, l.map(x => x[0]).join(' '));
}
await b.close();srv.close();
