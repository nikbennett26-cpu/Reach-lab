import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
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

/* The website's pages: the same source, with the pictures as files of their own beside the page (docs/app/a/), named with a mark of their contents.
   What the first screen shows stays in the page: the letters, the logo. The Android app and the root pages keep every picture inside. */
const INSIDE = /\.woff2$|^logo-tag\.|\.m4a$/;
const PENART = /^(pen2?-|stage-|bot\d?-|stick-|bottle-|rack-)/;
const cardNames = () => readdirSync(join(src, 'assets', 'cards')).filter(f => f.endsWith('.webp')).sort();
const bytes = name => readFileSync(join(src, ...(name.startsWith('ipad/') ? ['ipad', 'assets', name.slice(5)] : ['assets', name])));

function expandWeb(template, version, files) {
  const url = name => {
    const body = bytes(name), file = name.replace(/\//g, '-');
    files.set(file, body);
    return `a/${file}?v=${createHash('sha1').update(body).digest('hex').slice(0, 10)}`;
  };
  const cards = Object.fromEntries(cardNames().map(f => [f.replace(/^card-|\.webp$/g, ''), url('cards/' + f)]));
  const pens = new Set();
  let page = template
    .replace(/<script type="text\/plain" id="musData">\s*@@B64:([^@]+)@@\s*<\/script>/, (_, name) => `<script type="text/plain" id="musData" data-src="${url(name)}"></script>`)
    .replace(/@@DATAURI:[a-z]+\/[a-z0-9+.-]+:([^@]+)@@/g, (all, name) => {
      if (INSIDE.test(name)) return all;
      const u = url(name);
      if (PENART.test(name)) pens.add(u);
      return u;
    });
  return expand(page.replace('@@CARDS@@', () => JSON.stringify(cards)).replace('@@PENART@@', () => JSON.stringify([...pens])), version);
}

function expand(template, version) {
  if (!/^\d+\.\d+\.\d+$/.test(version ?? '')) throw new Error('Missing or invalid build version');
  return template.replace('@@CARDS@@', '{}').replace('@@PENART@@', '[]')
    .replace(/@@DATAURI:([a-z]+\/[a-z0-9+.-]+):([^@]+)@@/g, (_, mime, name) => `data:${mime};base64,${asset(name)}`)
    .replace(/@@B64:([^@]+)@@/g, (_, name) => asset(name))
    .replaceAll('@@VERSION@@', version);
}

export function renderWeb() {
  const files = new Map(), { template, ipad, webVersion, ipadVersion } = sources();
  return { pages: { 'index.html': expandWeb(template, webVersion, files), 'ipad.html': expandWeb(ipad, ipadVersion, files) }, files };
}

export function renderPages() {
  const { template, ipad, webVersion, ipadVersion } = sources();
  return { 'index.html': expand(template, webVersion), 'ipad.html': expand(ipad, ipadVersion) };
}

function sources() {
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
  return { template, ipad, webVersion, ipadVersion: read('ipad/version.txt').trim() };
}
