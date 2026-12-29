// The website's copy of the tagging app: docs/app/*.html, small pages with their pictures beside them in docs/app/a/, and docs/app/sw.js, which keeps those pictures on the
// device so a second visit hardly downloads anything and the app opens without a connection. tools/build.mjs runs it. The Android app uses the root index.html instead.
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { renderWeb, root } from './render.mjs';
const dir = join(root, 'docs/app');
/* what search engines and shared links show for the tagging app. The iPad page points at the same address, so the two are not listed twice */
const HEAD = `<title>Graffiti Tag App &amp; Marker Simulator | Handstyle Studio</title>
<meta name="description" content="Practise your graffiti handstyle with realistic markers, squeezers and wet ink on virtual walls, glass and shutters. Free to start in your browser.">
<link rel="canonical" href="https://handstylestudio.com/app/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Handstyle Studio">
<meta property="og:url" content="https://handstylestudio.com/app/">
<meta property="og:title" content="Graffiti Tag App &amp; Marker Simulator | Handstyle Studio">
<meta property="og:description" content="Practise your graffiti handstyle with realistic markers, squeezers and wet ink on virtual walls, glass and shutters. Free to start in your browser.">
<meta property="og:image" content="https://handstylestudio.com/img/share.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Handstyle Studio logo painted in white on dark metal">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="Graffiti Tag App &amp; Marker Simulator | Handstyle Studio">
<meta name="twitter:description" content="Practise your graffiti handstyle with realistic markers, squeezers and wet ink on virtual walls, glass and shutters. Free to start in your browser.">
<meta name="twitter:image" content="https://handstylestudio.com/img/share.jpg">
<meta name="twitter:image:alt" content="Handstyle Studio logo painted in white on dark metal">`;
const forSearch = p => { const n = p.split(/<title>[^<]*<\/title>/).length - 1; if (n !== 1) throw Error('expected one <title>, found ' + n); return p.replace(/<title>[^<]*<\/title>/, () => HEAD); };
const worker = files => {
  const list = [...files].map(([f, b]) => `a/${f}?v=${createHash('sha1').update(b).digest('hex').slice(0, 10)}`).sort();
  return `/* MADE BY tools/build-app-web.mjs. Do not edit. */
const V=new Set(${JSON.stringify(list)}),NAME='tagging-art',root=new URL('./',self.location).href;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{const c=await caches.open(NAME);for(const k of await c.keys())if(/[?]v=/.test(k.url)&&!V.has(k.url.slice(root.length)))await c.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||!r.url.startsWith(root))return;
 /* a picture's name carries a mark of its contents, so a kept one is always right */
 if(/^a[/][^?]+[?]v=/.test(r.url.slice(root.length))){e.respondWith((async()=>{const c=await caches.open(NAME).catch(()=>null),hit=c&&await c.match(r.url);if(hit)return hit;const a=await fetch(r.url);if(a.ok&&c)e.waitUntil(c.put(r.url,a.clone()).catch(()=>{}));return a})());return}
 /* the page: always the newest, and the last good copy when there is no connection */
 if(r.mode==='navigate')e.respondWith((async()=>{const k=root+(new URL(r.url).pathname.endsWith('/ipad.html')?'ipad.html':'');try{const a=await fetch(r);if(a.ok){const b=a.clone();e.waitUntil(caches.open(NAME).then(c=>c.put(k,b)).catch(()=>{}))}return a}catch(x){const h=await caches.match(k);if(h)return h;throw x}})())});
`;
};
/* everything this makes: path inside docs/app, and its contents */
export function webFiles() {
  const { pages, files } = renderWeb(), out = new Map(Object.entries(pages).map(([f, p]) => [f, f.endsWith('.html') ? forSearch(p) : p]));
  for (const [f, b] of files) out.set('a/' + f, b);
  out.set('sw.js', worker(files));
  return out;
}
const strays = out => existsSync(join(dir, 'a')) ? readdirSync(join(dir, 'a')).filter(f => !out.has('a/' + f)) : [];
export function writeWeb() {
  const out = webFiles();
  mkdirSync(join(dir, 'a'), { recursive: true });
  for (const f of strays(out)) rmSync(join(dir, 'a', f));
  for (const [f, b] of out) { const p = join(dir, f), b2 = Buffer.from(b); if (!existsSync(p) || !readFileSync(p).equals(b2)) writeFileSync(p, b2); }
  console.log(`Built docs/app: page ${(out.get('index.html').length / 1e6).toFixed(2)} MB, ${out.size - 3} pictures`);
}
export function checkWeb() {
  const out = webFiles(), bad = strays(out).map(f => 'a/' + f);
  for (const [f, b] of out) if (!existsSync(join(dir, f)) || !readFileSync(join(dir, f)).equals(Buffer.from(b))) bad.push(f);
  return bad;
}
