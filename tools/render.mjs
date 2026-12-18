import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = fileURLToPath(new URL('../', import.meta.url));
const src = join(root, 'src');
const read = name => readFileSync(join(src, name), 'utf8');

function asset(name) {
  // iPad wall photos/masks keep their own asset directory.
  const dirs = name.startsWith('ipad/') ? ['ipad', 'assets', name.slice(5)] : ['assets', name];
  return readFileSync(join(src, ...dirs)).toString('base64');
}

function expand(template, version) {
  if (!/^\d+\.\d+\.\d+$/.test(version ?? '')) throw new Error('Missing or invalid build version');
  return template
    .replace(/@@DATAURI:([a-z]+\/[a-z0-9+.-]+):([^@]+)@@/g, (_, mime, name) => `data:${mime};base64,${asset(name)}`)
    .replace(/@@B64:([^@]+)@@/g, (_, name) => asset(name))
    .replaceAll('@@VERSION@@', version);
}

export function renderPages() {
  const parts = JSON.parse(read('parts.json'));
  const template = parts.map(read).join('');
  let ipad = template;
  for (const { name, find, replace } of JSON.parse(read('ipad/variants.json'))) {
    const count = ipad.split(find).length - 1;
    if (count !== 1) throw new Error(`iPad variant "${name}": expected 1 match, found ${count}. Update src/ipad/variants.json for the changed source.`);
    // A callback makes replacement literal, including $ characters in JS.
    ipad = ipad.replace(find, () => replace);
  }
  const androidBuild = readFileSync(join(root, 'android/app/build.gradle'), 'utf8');
  const webVersion = androidBuild.match(/versionName\s+'([^']+)'/)?.[1];
  return {
    'index.html': expand(template, webVersion),
    'ipad.html': expand(ipad, read('ipad/version.txt').trim()),
  };
}
