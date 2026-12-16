// iPad build: the iPad runs the same engine as the phone/Android app (index.html), with the iPad's own walls and touch handling on top.
// Usage: node tools/build-ipad.mjs   (run after tools/build.mjs; build.mjs calls it itself)
// Writes ipad.html and docs/app/ipad.html. Every patch must match exactly as many times as it says, or the build stops.
//
// What the iPad keeps of its own:
//  - walls: the two-leaf fire door (with the gap between the doors), the tube carriage with windows and seats, the blue roller shutter
//    (slat gaps paint can't fill; runs kink, carry on below, or get swallowed by a groove) and the tube map stood back on warm tiles
//  - two-finger tap = undo, three-finger tap = redo; palm rejection after the Pencil; palm guard on the bottom bars
//  - the tool row lights the selected tool's icon (and Dry while quick dry runs)
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const ip = join(root, 'src/ipad');
const rd = f => readFileSync(join(ip, f), 'utf8');
const b64 = f => readFileSync(join(ip, 'assets', f)).toString('base64');
let html = readFileSync(join(root, 'index.html'), 'utf8');

function patch(name, find, repl, count = 1) {
  const n = html.split(find).length - 1;
  if (n !== count) { console.error(`iPad patch "${name}": expected ${count} match(es), found ${n}`); process.exit(1); }
  html = html.split(find).join(repl);
}
// replace the data URI stored under key `key` inside the object literal that starts with `obj`
function swapAsset(obj, key, mime, file) {
  const i = html.indexOf(obj); if (i < 0) { console.error('iPad asset: no ' + obj); process.exit(1); }
  const end = html.indexOf('};', i);
  const re = new RegExp(`([,{]\\s*(?:/\\*(?:[^*]|\\*(?!/))*\\*/\\s*)?${key}:')data:[a-z]+/[a-z0-9+.-]+;base64,[A-Za-z0-9+/=]+'`, 'g');
  const seg = html.slice(i, end); let hits = 0;
  const seg2 = seg.replace(re, (_, pre) => { hits++; return `${pre}data:${mime};base64,${b64(file)}'`; });
  if (hits !== 1) { console.error(`iPad asset ${obj} ${key}: expected 1 match, found ${hits}`); process.exit(1); }
  html = html.slice(0, i) + seg2 + html.slice(end);
}

// ---- page ----
patch('viewport', '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no">',
  '<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover,user-scalable=no">');

// ---- the iPad's own wall photos and masks (the shutter replaces both the portrait and the landscape industrial unit) ----
swapAsset('const PHSRC={', 'door', 'image/jpeg', 'door.jpg');
swapAsset('const PHSRC={', 'tube', 'image/jpeg', 'tube.jpg');
swapAsset('const PHSRC={', 'unit', 'image/jpeg', 'unit.jpg');
swapAsset('const PHSRC={', 'unitL', 'image/jpeg', 'unit.jpg');
swapAsset('const MSRC={', 'door', 'image/png', 'door-mask.png');
swapAsset('const MSRC={', 'tube', 'image/png', 'tube-mask.png');
swapAsset('const MSRC={', 'unit', 'image/png', 'unit-mask.png');
swapAsset('const MSRC={', 'unitL', 'image/png', 'unit-mask.png');

// ---- walls ----
patch('door seam', "{id:'door',name:'Fire door',noLedge:1,noGrid:1,",
  "{id:'door',name:'Fire door',noLedge:1,noGrid:1,seamU:.569,seamW:.008/* the gap between the two doors */,");
patch('shutter gap zone', "{id:'unit',name:'Industrial unit',",
  "{id:'unit',name:'Industrial unit',gapZone:[.025,.106,.974,.942]/* the shutter's slat gaps: paint can't fill them, but a run carries on below unless the groove swallows it */,");
// the shutter fills by cover: no ledge-pinned split layout
patch('shutter cover', "if(id==='unit'&&W2>H2&&W2/H2>im.width/im.height)return{x:0,y:0,w:W2,h:H2,split:{t:64/1752,b:64/1752}};", '/* (the shutter photo fills by cover, like the other walls) */');
// the tube map stands back a little so the tiled wall it hangs on shows all round the frame
patch('tube map fit', "if(id==='tmap'){const r=Math.min(W2/im.width,H2/im.height),", "if(id==='tmap'){const r=Math.min(W2/im.width,H2/im.height)*(W2>H2?.93:1),");
{ const i = html.indexOf('function fitWall('); const j = html.indexOf('\n', i);
  if (i < 0) { console.error('iPad: no fitWall'); process.exit(1); }
  html = html.slice(0, i) + rd('fitwall.js') + html.slice(j); }
// slat gaps measured from the shutter photo; runs kink gently at each, and the pen line only steps at the alley's lip
const G = [164,221,279,336,394,452,510,568,625,683,741,799,856,914,972,1030,1087,1145,1203,1261,1319,1377,1435].map(y => y + '/1536').join(',');
patch('shutter gaps', 'const LIPS={alley:[1662/2133],alleyL:[1254/1536]};',
  `const LIPS={alley:[1662/2133],alleyL:[1254/1536],unit:[${G}],unitL:[${G}]/* the roller shutter's slat gaps (measured from the photo) */},LIPK={alley:1,alleyL:1,unit:.45,unitL:.45}/* how hard a run kinks crossing one */;`);
patch('run kink at gaps', 'if(d.lipY<ly&&d.y>=ly){d.x+=(Math.random()<.5?-1:1)*(1.5+Math.random()*3)}',
  "if(d.lipY<ly&&d.y>=ly){d.x+=(Math.random()<.5?-1:1)*(1.5+Math.random()*3)*(LIPK[(bands[0]&&bands[0].s.id)+(PHI[bands[0].s.id+'L']&&W>H?'L':'')]??1);if(bands[0]&&bands[0].s.id==='unit'&&Math.random()<.35){d.dead=true;break}/* the slat gap swallows some runs: the paint drains into the groove and stops */}");
patch('pen steps only at the alley lip', '/* the nib steps sideways where it rides over a panel lip */const LY=lipYs();',
  "/* the nib steps sideways where it rides over a panel lip */const LY=cur&&cur.id==='alley'?lipYs():null/* only the alley's one deep lip steps the pen line; the shutter's many shallow gaps only kink runs */;");
patch('runOverHere zone key', 'function runOverHere(d){try{const b=bands[0],s=b.s,z=s.runOverZone;', "function runOverHere(d,zk){try{const b=bands[0],s=b.s,z=s[zk||'runOverZone'];");
patch('runs cross the gaps', 'else if(coverOn&&coverHit(d.x,d.y)&&!seamHere(d.x,d.y)){d.dead=1;continue}', "else if(coverOn&&coverHit(d.x,d.y)&&!seamHere(d.x,d.y)&&!runOverHere(d,'gapZone')){d.dead=1;continue}");

// ---- undo / redo and palm handling ----
patch('undo system', '\n\n/* ---------- pointer: draw, two-finger twist ---------- */', '\n' + rd('undo.js') + '/* ---------- pointer: draw, two-finger twist ---------- */');
patch('undo cleared with the wall', 'mist.length=0;LM.fill(0);hist.length=0;dirty=true}\n', 'mist.length=0;LM.fill(0);hist.length=0;try{uClear()}catch(_){}dirty=true}\n');
patch('palm rejection + undo point', "if(down&&e.pointerType==='touch'&&typeof lastPT!=='undefined'&&lastPT==='pen')return;setTimeout(audio,0);try{cv.setPointerCapture(e.pointerId)}catch(_){}",
  "if(down&&e.pointerType==='touch'&&typeof lastPT!=='undefined'&&lastPT==='pen')return;/* PALM REJECTION (iPad): for 10 seconds after the Pencil was last on the glass, a single touch is a resting palm and draws nothing. Two fingers still twist a chisel. */if(e.pointerType==='touch'&&performance.now()-lastPenT<10000){ptrs.set(e.pointerId,pt(e));if(ptrs.size<2){if(!saidPalm++)toast('Using the Pencil: your palm and fingers won\\u2019t draw for a few seconds');return}}setTimeout(audio,0);try{cv.setPointerCapture(e.pointerId)}catch(_){}if(!ptrs.size&&!(down&&e.pointerType==='touch'))try{uBefore()}catch(_){}");
patch('undo step after a tag', 'else if(tool===\'buff\'){lForce=true;g3Dirty=true;slForce=true;dirty=true}recEnd();prepSnap()};', 'else if(tool===\'buff\'){lForce=true;g3Dirty=true;slForce=true;dirty=true}recEnd();prepSnap();uAfter()};');
patch('two fingers drop the undo point', ' if(ptrs.size===2){if(stroke)abortStroke();down=false;', ' if(ptrs.size===2){if(stroke)abortStroke();uDrop();down=false;');
patch('three fingers drop the undo point', ' if(ptrs.size>2){ptrs.clear();twist=null;down=false;if(stroke)abortStroke();', ' if(ptrs.size>2){ptrs.clear();twist=null;down=false;if(stroke)abortStroke();uDrop();');
{ const k = "cv.addEventListener('wheel',e=>{if(pen.tip!=='chisel')return;"; const i = html.indexOf(k);
  if (i < 0 || html.indexOf(k, i + 1) >= 0) { console.error('iPad: wheel anchor'); process.exit(1); }
  const j = html.indexOf('\n', i) + 1; html = html.slice(0, j) + rd('gestures.js') + html.slice(j); }

// ---- tool row: the Dry copy follows quick dry; the selected tool's icon glows ----
patch('dry copy follows quick dry', "b.addEventListener('click',e=>{e.stopPropagation();o.click()});tl.appendChild(b)}})();",
  "b.addEventListener('click',e=>{e.stopPropagation();o.click()});if(id==='dryBtn'){/* the copy lights up while quick dry runs, like the original */const sync=()=>b.setAttribute('aria-pressed',o.getAttribute('aria-pressed')==='true'||o.classList.contains('on')?'true':'false');sync();new MutationObserver(sync).observe(o,{attributes:true,attributeFilter:['aria-pressed','class']})}tl.appendChild(b)}})();");
{ const b = html.indexOf('<body'); const i = html.lastIndexOf('</style>', b);
  html = html.slice(0, i) + "\n/* iPad tool row: the selected tool (Marker or Buff) and a running quick dry get a bright, glowing icon, so it's clear what's on */\n" +
    "body.inkbar .tools .tb[aria-pressed=true],body .tools .tb[aria-pressed=true]{color:#fff;background:linear-gradient(rgba(255,255,255,.07),rgba(255,255,255,.03)),var(--p2);box-shadow:inset 0 1px 0 rgba(255,255,255,.07)}\n" +
    "body.inkbar .tools .tb[aria-pressed=true] .ico,body .tools .tb[aria-pressed=true] .ico{fill:none;stroke:#fff;stroke-width:2.1;filter:drop-shadow(0 0 4px rgba(255,255,255,.85)) drop-shadow(0 0 9px rgba(255,255,255,.45))}\n" + html.slice(i); }

writeFileSync(join(root, 'ipad.html'), html);
writeFileSync(join(root, 'docs/app/ipad.html'), html);
console.log('built ipad.html (' + html.length + ' bytes)');
