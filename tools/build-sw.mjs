// docs/pieces/sw.js: keeps the painting app's pictures on the device, so a wall that has been opened once opens at once the next time. tools/build.mjs runs it.
// Every picture is listed with a mark made from its contents: change a picture and only that one is fetched again. The page and its scripts always come from the site first.
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const dir=fileURLToPath(new URL('../docs/pieces/',import.meta.url));
export function worker(){
 const list={};for(const d of ['','ui/'])for(const f of readdirSync(dir+d).sort())if(/\.(webp|jpg|png|woff2|mp3)$/.test(f)&&!/^icon-/.test(f))list[d+f]=createHash('sha1').update(readFileSync(dir+d+f)).digest('hex').slice(0,10);
 return `/* MADE BY tools/build-sw.mjs. Do not edit. */
const V=${JSON.stringify(list)},NAME='pieces-art',root=new URL('./',self.location).href;
const keyOf=f=>root+f+'?h='+V[f];
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{const c=await caches.open(NAME),ok=new Set(Object.keys(V).map(keyOf));ok.add(root);for(const k of await c.keys())if(/[?]h=/.test(k.url)&&!ok.has(k.url))await c.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||!r.url.startsWith(root))return;const u=new URL(r.url),f=u.pathname.slice(new URL(root).pathname.length);
 if(Object.hasOwn(V,f)){e.respondWith((async()=>{const c=await caches.open(NAME).catch(()=>null),k=keyOf(f),hit=c&&await c.match(k);if(hit)return hit;const a=await fetch(root+f,{cache:'no-cache'});if(a.ok&&c)e.waitUntil(c.put(k,a.clone()).catch(()=>{}));return a})());return}
 /* the page and its scripts: always the newest, and the last good copy when there is no connection */
 if(r.mode==='navigate'||/[.]js$/.test(f)&&f!=='sw.js')e.respondWith((async()=>{const k=r.mode==='navigate'?root:root+f;try{const a=await fetch(r);if(a.ok){const b=a.clone();e.waitUntil(caches.open(NAME).then(c=>c.put(k,b)).catch(()=>{}))}return a}catch(x){const h=await caches.match(k);if(h)return h;throw x}})())});
`}
export const writeWorker=()=>writeFileSync(dir+'sw.js',worker());
if(process.argv[1]===fileURLToPath(import.meta.url)){writeWorker();console.log('Built docs/pieces/sw.js')}
