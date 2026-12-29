import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const home=read('docs/index.html'),tag=read('docs/app/index.html'),ipad=read('docs/app/ipad.html'),pieces=read('docs/pieces/index.html');
const head=s=>s.split('</head>')[0];
const property=(h,p)=>h.match(new RegExp('<meta property="'+p+'" content="([^"]+)"'))?.[1];
const named=(h,p)=>h.match(new RegExp('<meta name="'+p+'" content="([^"]+)"'))?.[1];
const about=home.split('<section class="about"')[1]?.split('</main>')[0];
test('home has visible native-HTML mode descriptions and useful internal links after the original hero',()=>{
 assert.match(home,/<header class="hero" id="top">[\s\S]*?<\/header>\s*<section class="about" aria-labelledby="about-title">/);
 assert.ok(about);
 assert.match(about,/<h2 id="about-title">Two ways to make your mark<\/h2>/);
 assert.match(about,/<a class="about-link" data-tag-link href="app\/\?from=start">Open the graffiti tagging app/);
 assert.match(about,/<a class="about-link" href="pieces\/\?from=start">Open the spray painting app/);
 assert.ok(!/\shidden(?:\s|>)|display:none|<script/.test(about),'copy must exist in the document, not await hydration');
 assert.match(home,/querySelector\('\[data-tag-link\]'\).href='app\/ipad.html\?from=start'/);
});
test('homepage free tier matches the existing app paywalls and structured price',()=>{
 assert.match(tag,/Free for good: 8 mm marker, 3 mm squeezer, and black and white ink/);
 assert.match(pieces,/Free for good: Brooklyn, the dark grey and white walls, and every spray cap/);
 assert.match(about,/an 8 mm marker, a 3 mm squeezer and black and white ink/);
 assert.match(about,/the Brooklyn brick wall, dark grey and white walls plus every spray cap/);
 assert.match(about,/One payment unlocks every pen, ink and colour for tagging, every surface in both apps, and paint rollers for Pieces\. No subscription\./);
 assert.match(about,/£1\.99 unlock/);
});
test('search titles and descriptions are consistent across social previews while iPad remains canonical to tagging',()=>{
 for(const s of [home,tag,ipad,pieces]){
  const h=head(s),title=h.match(/<title>([^<]+)<\/title>/)?.[1],description=named(h,'description');
  assert.equal(property(h,'og:title'),title);assert.equal(named(h,'twitter:title'),title);
  assert.equal(property(h,'og:description'),description);assert.equal(named(h,'twitter:description'),description);
  assert.equal(property(h,'og:image'),named(h,'twitter:image'));
  assert.ok(property(h,'og:image:alt')&&named(h,'twitter:image:alt'));
  assert.equal(property(h,'og:image:width'),'1200');assert.equal(property(h,'og:image:height'),'630');
 }
 assert.equal(property(head(ipad),'og:url'),'https://handstylestudio.com/app/');
 assert.match(head(ipad),/<link rel="canonical" href="https:\/\/handstylestudio\.com\/app\/">/);
 assert.ok(!read('docs/sitemap.xml').includes('ipad.html'));
});
test('mobile install icon references files present on the site',()=>{
 assert.match(head(home),/rel="apple-touch-icon" href="img\/icon-192.png"/);
 assert.match(head(pieces),/rel="apple-touch-icon" href="\.\.\/img\/icon-192.png"/);
 assert.ok(existsSync(new URL('../docs/img/icon-192.png',import.meta.url)));
});
