// Build or verify both standalone pages and the copies deployed by GitHub Pages.
import { writeWeb, checkWeb } from './build-app-web.mjs';
import { worker, writeWorker } from './build-sw.mjs';
import { studio, writeStudio } from './build-studio.mjs';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { renderPages, root } from './render.mjs';

const check = process.argv.includes('--check');
for (const [name, html] of Object.entries(renderPages())) {
  for (const path of [name]) {
    const file = join(root, path);
    if (check) {
      let current;
      try {
        current = readFileSync(file, 'utf8');
      } catch (error) {
        if (error.code !== 'ENOENT') throw error;
      }
      if (current !== html) {
        console.error(`${path} is missing or out of date. Run: npm run build`);
        process.exitCode = 1;
      } else {
        console.log(`${path} matches source`);
      }
    } else {
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, html);
      console.log(`Built ${path}`);
    }
  }
}

if (check) { const bad = checkWeb(); if (bad.length) { console.error('docs/app is out of date (' + bad.slice(0, 4).join(', ') + '). Run: npm run build'); process.exitCode = 1; } else console.log('docs/app matches source'); } else writeWeb();

// the painting app's photo studio is copied out of the same source
if (process.argv.includes('--check')) {
  if (readFileSync(new URL('../docs/pieces/studio.js', import.meta.url), 'utf8') !== studio()) { console.error('docs/pieces/studio.js is out of date. Run: npm run build'); process.exitCode = 1; }
  if (readFileSync(new URL('../docs/pieces/sw.js', import.meta.url), 'utf8') !== worker()) { console.error('docs/pieces/sw.js is out of date. Run: npm run build'); process.exitCode = 1; }
} else { writeStudio(); writeWorker(); }
