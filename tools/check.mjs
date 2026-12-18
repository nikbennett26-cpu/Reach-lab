// Verify the standalone and deployed builds, then parse the inline executable scripts.
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { Script } from 'node:vm';
import { join } from 'node:path';
import { root } from './render.mjs';

const result = spawnSync(process.execPath, [join(root, 'tools/build.mjs'), '--check'], { stdio: 'inherit' });
if (result.error) throw result.error;
if (result.status !== 0) process.exit(result.status ?? 1);

for (const page of ['index.html', 'ipad.html']) {
  const html = readFileSync(join(root, page), 'utf8');
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  if (scripts.length === 0) throw new Error(page + ': no inline executable scripts found');
  scripts.forEach(([, code], index) => {
    new Script(code, { filename: `${page}: inline script ${index + 1}` });
  });
  console.log(`${page}: ${scripts.length} inline scripts parse OK`);
}
