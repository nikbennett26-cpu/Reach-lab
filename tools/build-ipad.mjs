// Rebuild only the standalone iPad page and its deployed copy.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderPages, root } from './render.mjs';

const html = renderPages()['ipad.html'];
mkdirSync(join(root, 'docs/app'), { recursive: true });
for (const file of ['ipad.html', 'docs/app/ipad.html']) {
  writeFileSync(join(root, file), html);
  console.log(`Built ${file}`);
}
