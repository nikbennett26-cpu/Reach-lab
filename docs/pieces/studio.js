/* MADE BY tools/build-studio.mjs from src/js/30-brew-lab-card.js, src/js/30a-weather.js, src/body.html, src/pieces/flash-pbr.js and src/pieces/studio-ui.js. Change those, not this. */
(()=>{
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,sm=t=>t*t*(3-2*t),freeC=c=>{c.width=c.height=1},INK={paint:{}},DYEINK={},inkCell=()=>0;/* here everything is paint */
const STUDIO_HTML="<style>#studio159[hidden],#studio159 [hidden]{display:none!important}\n#studio159{position:fixed;inset:0;z-index:2147483646;height:100dvh;background:#0d0e0f;color:#f2f2ef;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) auto auto;grid-template-areas:\"head\" \"stage\" \"desk\" \"foot\";font:500 14px/1.3 system-ui;touch-action:manipulation;overflow:hidden}\n#studio159 *{box-sizing:border-box}\n#studio159 button{min-height:44px;border:0;border-radius:8px;color:inherit;background:#262829;font:700 15px/1 'Barlow Condensed',system-ui,sans-serif;letter-spacing:.025em;white-space:nowrap;cursor:pointer}\n#studio159 button[aria-pressed=true]{color:#fff;background:#2a2b2d;box-shadow:inset 0 -2px #f2f0ea}\n#studio159 :focus-visible{outline:2px solid #f2f0ea;outline-offset:-3px}\n#studio159 button:disabled{opacity:.55}\n#head159{grid-area:head;display:flex;align-items:center;gap:8px;padding:max(5px,env(safe-area-inset-top)) max(8px,env(safe-area-inset-right)) 5px max(8px,env(safe-area-inset-left));background:#101112;border-bottom:1px solid #252627}\n#head159 nav{flex:1;display:grid;grid-template-columns:1fr 1fr 1fr;gap:3px;min-width:0;padding:2px;border-radius:10px;background:#1a1b1c}\n#head159 nav button{min-width:0;padding:0 3px;text-transform:uppercase;background:transparent;color:#bcbdbe}\n#studio159 #exit159{display:grid;place-items:center;flex:0 0 44px;background:transparent;font:400 25px/1 system-ui}\n#stage159{grid-area:stage;min-width:0;min-height:0;position:relative;background:radial-gradient(ellipse at 42% 42%,#232426 0%,#141516 72%);padding:6px;isolation:isolate}\n#shot159{display:block;width:100%;height:100%;min-height:0;object-fit:contain;cursor:pointer;touch-action:none}\n#desk159{grid-area:desk;display:flex;flex-direction:column;min-width:0;max-height:clamp(116px,32dvh,310px);background:#191a1c;border-top:1px solid #303233}\n#deskScroll159{overflow:auto;min-height:0;overscroll-behavior:contain;touch-action:pan-y;padding:4px max(14px,env(safe-area-inset-right)) 8px max(14px,env(safe-area-inset-left))}\n#desk159 section{margin:0}\n#desk159 label{display:grid;grid-template-columns:77px minmax(0,1fr) 40px;gap:8px;align-items:center;min-height:40px;font-size:13px;font-weight:600}\n#desk159 input{width:100%;margin:0;min-height:38px;touch-action:pan-y;accent-color:#f2f0ea}\n#desk159 output{text-align:right;font-size:12px;color:#c0c1c2;font-variant-numeric:tabular-nums}\n#colourRow159{display:flex;gap:4px;align-items:center}\n#colourRow159 button{flex:1;padding:0 4px;min-width:0}\n#desk159 #ageRow159{grid-template-columns:44px minmax(0,1fr) 66px}\n#years159 small{display:block;text-align:center;color:#c4c4c7;font-size:12px;margin:6px 0 8px}\n#foot159{grid-area:foot;display:grid;grid-template-columns:auto auto minmax(0,1fr);grid-template-areas:\"info info info\" \"reset size save\";gap:5px 6px;padding:4px max(10px,env(safe-area-inset-right)) max(6px,env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left));background:#131415;border-top:1px solid #303233}\n#foot159 button{padding:0 12px}\n#reset159{grid-area:reset}\n#size159{grid-area:size}\n#studio159 #save159{grid-area:save;justify-self:end;background:transparent;color:#fff;font-size:17px;padding:0 6px}\n#studio159 #reset159,#studio159 #size159{background:transparent;color:#bcbdbe}\n#tools159{display:flex;gap:6px;overflow-x:auto;padding:6px 2px 4px;scrollbar-width:none;-webkit-overflow-scrolling:touch}\n#tools159::-webkit-scrollbar{display:none}\n#studio159 #tools159 button{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:5px;min-height:0;width:76px;padding:0;background:transparent;box-shadow:none;color:#bcbdbe;font:600 12px/1.1 system-ui}\n#tools159 i{display:grid;place-items:center;width:52px;height:52px;border-radius:50%;border:1.5px solid #5d5f61}\n#tools159 button[aria-pressed=true]{color:#fff}\n#tools159 button[aria-pressed=true] i{border-color:#fff;background:#2a2b2d}\n#tools159 .ico{width:24px;height:24px}\n#tools159 h4{display:none}\n#shot159,#stage159{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}\n.ring914{position:absolute;left:0;top:0;width:58px;height:58px;margin:-29px 0 0 -29px;border:2px solid #fff;border-radius:50%;box-shadow:0 0 0 1px #0006,0 2px 14px #0008;display:grid;place-items:center;pointer-events:none}\n.ring914 svg{width:24px;height:24px;fill:none;stroke:#fff;stroke-width:1.8;stroke-linejoin:round;filter:drop-shadow(0 0 2px #000)}\n.ring914.held{opacity:.45}\n.say914{position:absolute;left:50%;bottom:20px;transform:translateX(-50%);max-width:calc(100% - 24px);padding:9px 15px;border-radius:12px;background:#101112e0;color:#f2f0ea;font:600 14px/1.25 Barlow,system-ui,sans-serif;text-align:center;white-space:pre-wrap;pointer-events:none;opacity:0;transition:opacity .2s}\n.say914.on{opacity:1}\n#adjustPanel159 label:not(.on){display:none}\n#ratio159,#kind159{display:none;gap:4px;padding:2px 0 4px}\n#adjustPanel159:has([data-t=flash][aria-pressed=true]) #kind159{display:flex}\n#studio159 #kind159 button{flex:1;min-width:0;min-height:38px;padding:0 2px;font-size:14px}\n#adjustPanel159.flick915:has([data-t=flash][aria-pressed=true]) label:is(:has(#street159),:has(#grain159)){display:grid}\n#adjustPanel159.flick915 label:has(#dust159){display:none}\n#adjustPanel159:has([data-t=crop][aria-pressed=true]) #ratio159{display:flex}\n#studio159 #ratio159 button{flex:1;min-width:0;padding:0 2px;font-size:14px}\n#adjustPanel159 label:has(input:disabled){opacity:.45}\n#message159{grid-area:info;align-self:center;justify-self:start;color:#babdbe;font-size:11px;font-variant-numeric:tabular-nums;line-height:1.15;min-height:13px;overflow-wrap:anywhere}\n#studio159:has(#desk159[hidden]){grid-template-rows:auto minmax(0,1fr) auto;grid-template-areas:\"head\" \"stage\" \"foot\"}\n@media(orientation:landscape) and (min-width:640px),(min-width:950px){\n #studio159:has(#desk159:not([hidden])){grid-template-columns:minmax(0,1fr) min(39vw,360px);grid-template-rows:auto minmax(0,1fr) auto;grid-template-areas:\"head head\" \"stage desk\" \"stage foot\"}\n #head159 nav{flex:0 1 320px}\n #desk159{max-height:none;border-left:1px solid #303233;border-top:0}\n #deskScroll159{padding-top:10px}\n #tools159{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px 4px;overflow:visible;padding:0}\n #tools159 h4{display:block;grid-column:1/-1;margin:12px 2px 2px;font:600 15px/1.2 'Barlow Condensed',system-ui,sans-serif;color:#a3a3a0}\n #studio159 #tools159 button{width:auto}\n #foot159{border-left:1px solid #303233}\n}\n@media(orientation:landscape) and (min-width:640px) and (max-height:760px){#tools159 i{width:44px;height:44px}#tools159 h4{margin-top:7px}#desk159 label{min-height:36px}}\n#studio159 .ico{fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}#studio159 #head159 nav{grid-template-columns:1fr 1fr}</style><div id=\"studio159\" hidden role=\"dialog\" aria-modal=\"true\" aria-label=\"Photograph your piece\">\n <header id=\"head159\">\n  <button type=\"button\" id=\"exit159\" aria-label=\"Back to your piece\">×</button>\n  <nav aria-label=\"Studio mode\"><button type=\"button\" id=\"time159\" aria-controls=\"years159\">Fast forward</button><button type=\"button\" id=\"lens159\" aria-controls=\"camera159\">Photography</button></nav>\n </header>\n <div id=\"stage159\"><canvas id=\"shot159\" tabindex=\"0\" role=\"button\" aria-controls=\"desk159\" aria-expanded=\"true\" aria-label=\"Hide editing controls\"></canvas></div>\n <div id=\"desk159\">\n  <div id=\"deskScroll159\">\n   <section id=\"years159\"><small>Preview only · Your piece stays as it is</small>\n    <label id=\"ageRow159\">Time<input id=\"ageR159\" type=\"range\" min=\"0\" max=\"8\" step=\"1\" value=\"0\"><output id=\"ageO159\" aria-hidden=\"true\">Now</output></label>\n   </section>\n   <section id=\"camera159\" hidden aria-label=\"Photography settings\">\n    <div id=\"looksPanel159\" role=\"group\" aria-label=\"Colour or black and white\">\n     <div id=\"colourRow159\" role=\"group\" aria-label=\"Photo colour\">\n      <button type=\"button\" id=\"colour159\" aria-pressed=\"true\">Colour</button>\n      <button type=\"button\" id=\"mono159\" aria-pressed=\"false\">Black &amp; white</button>\n     </div>\n    </div>\n    <div id=\"adjustPanel159\" role=\"group\" aria-label=\"Fine adjustments\">\n     <label class=\"on\">Perspective<input id=\"angle159\" type=\"range\" min=\"-30\" max=\"30\" value=\"0\"><output id=\"degree159\" aria-hidden=\"true\"></output></label>\n     <label>Wide angle<input id=\"wide159\" type=\"range\" min=\"0\" max=\"100\" value=\"0\"><output id=\"widen159\" aria-hidden=\"true\">50 mm</output></label>\n     <div id=\"kind159\" role=\"group\" aria-label=\"Kind of flash\"><button type=\"button\" aria-pressed=\"true\">Flash</button><button type=\"button\" aria-pressed=\"false\">Night flick</button></div>\n     <label>Flash<input id=\"flash159\" type=\"range\" min=\"0\" max=\"100\" value=\"0\"><output id=\"power159\" aria-hidden=\"true\"></output></label>\n     <label data-with=\"flash\">Dust<input id=\"dust159\" type=\"range\" min=\"0\" max=\"100\" value=\"30\"><output id=\"dustn159\" aria-hidden=\"true\">30%</output></label>\n     <label>Golden hour<input id=\"gold159\" type=\"range\" min=\"0\" max=\"100\" value=\"0\"><output id=\"goldn159\" aria-hidden=\"true\">0%</output></label>\n     <label>Street light<input id=\"street159\" type=\"range\" min=\"0\" max=\"100\" value=\"0\"><output id=\"streetn159\" aria-hidden=\"true\">0%</output></label>\n     <label>Sharpness<input id=\"sharp159\" type=\"range\" min=\"0\" max=\"100\" value=\"62\"><output id=\"detail159\" aria-hidden=\"true\"></output></label>\n     <label>Realism<input id=\"real159\" type=\"range\" min=\"0\" max=\"100\" value=\"60\"><output id=\"realn159\" aria-hidden=\"true\">60%</output></label>\n     <label>Film grain<input id=\"grain159\" type=\"range\" min=\"0\" max=\"100\" value=\"0\"><output id=\"noise159\" aria-hidden=\"true\"></output></label>\n     <div id=\"ratio159\" role=\"group\" aria-label=\"Shape of the photo\"><button type=\"button\" data-r=\"0\" aria-pressed=\"true\">Full</button><button type=\"button\" data-r=\"1\" aria-pressed=\"false\">1:1</button><button type=\"button\" data-r=\"0.8\" aria-pressed=\"false\">4:5</button><button type=\"button\" data-r=\"0.5625\" aria-pressed=\"false\">9:16</button><button type=\"button\" data-r=\"1.7778\" aria-pressed=\"false\">16:9</button></div>\n     <label data-with=\"crop\">Zoom<input id=\"zoom159\" type=\"range\" min=\"100\" max=\"400\" value=\"100\"><output id=\"zoomn159\" aria-hidden=\"true\">1.0×</output></label>\n     <label data-with=\"crop\">Straighten<input id=\"turn159\" type=\"range\" min=\"-15\" max=\"15\" value=\"0\"><output id=\"turnn159\" aria-hidden=\"true\">0°</output></label>\n     <label>Brightness<input id=\"bright159\" type=\"range\" min=\"-50\" max=\"50\" value=\"0\"><output id=\"brightn159\" aria-hidden=\"true\">0</output></label>\n     <label>Contrast<input id=\"contrast159\" type=\"range\" min=\"-50\" max=\"50\" value=\"0\"><output id=\"contrastn159\" aria-hidden=\"true\">0</output></label>\n     <label>Warmth<input id=\"warm159\" type=\"range\" min=\"-50\" max=\"50\" value=\"0\"><output id=\"warmn159\" aria-hidden=\"true\">0</output></label>\n     <div id=\"tools159\" role=\"group\" aria-label=\"Adjustments\"><h4>Frame</h4><button type=\"button\" data-t=\"crop\" aria-pressed=\"false\"><i><svg class=\"ico\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M7 2v15h15M2 7h15v15\"/></svg></i>Crop &amp; zoom</button><button type=\"button\" data-t=\"angle\" aria-pressed=\"true\"><i><svg class=\"ico\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M5 8v8l14 4V4z\"/></svg></i>Perspective</button><button type=\"button\" data-t=\"wide\" aria-pressed=\"false\"><i><svg class=\"ico\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M4 6q8-3 16 0M4 18q8 3 16 0M4 6q-2.5 6 0 12M20 6q2.5 6 0 12\"/></svg></i>Wide angle</button><h4>Light</h4><button type=\"button\" data-t=\"flash\" aria-pressed=\"false\"><i><svg class=\"ico\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M13 3L5 13.5h6L10 21l8-10.5h-6z\"/></svg></i>Flash</button><button type=\"button\" data-t=\"gold\" aria-pressed=\"false\"><i><svg class=\"ico\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M3 18h18M7 18a5 5 0 0 1 10 0M12 6v3M4.500 10.5l2 1.500M19.5 10.500l-2 1.500\"/></svg></i>Golden hour</button><button type=\"button\" data-t=\"street\" aria-pressed=\"false\"><i><svg class=\"ico\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M7 21V6a3 3 0 0 1 3-3h4v3M11 6h6l1.500 4h-9zM12 13v3M16 13v3\"/></svg></i>Street light</button><h4>Look</h4><button type=\"button\" data-t=\"bright\" aria-pressed=\"false\"><i><svg class=\"ico\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.600l1.500 1.500M16.900 16.900l1.500 1.500M18.400 5.600l-1.500 1.500M7.100 16.900l-1.500 1.500\"/></svg></i>Brightness</button><button type=\"button\" data-t=\"contrast\" aria-pressed=\"false\"><i><svg class=\"ico\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"8\"/><path d=\"M12 4v16M15 6v12M18 8.500v7\"/></svg></i>Contrast</button><button type=\"button\" data-t=\"warm\" aria-pressed=\"false\"><i><svg class=\"ico\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M10 13V5a2 2 0 0 1 4 0v8a4 4 0 1 1-4 0zM12 9v7\"/></svg></i>Warmth</button><button type=\"button\" data-t=\"sharp\" aria-pressed=\"false\"><i><svg class=\"ico\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M12 3l9 9-9 9-9-9z\"/></svg></i>Sharpness</button><button type=\"button\" data-t=\"grain\" aria-pressed=\"false\"><i><svg class=\"ico\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><circle cx=\"7\" cy=\"7\" r=\".8\"/><circle cx=\"14\" cy=\"6\" r=\".8\"/><circle cx=\"18\" cy=\"11\" r=\".8\"/><circle cx=\"9\" cy=\"12\" r=\".8\"/><circle cx=\"15\" cy=\"16\" r=\".8\"/><circle cx=\"6\" cy=\"18\" r=\".8\"/><circle cx=\"12\" cy=\"19\" r=\".8\"/></svg></i>Film grain</button><button type=\"button\" data-t=\"real\" aria-pressed=\"false\"><i><svg class=\"ico\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"8\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/></svg></i>Realism</button></div>\n    </div>\n   </section>\n  </div>\n </div>\n <footer id=\"foot159\">\n  <button type=\"button\" id=\"reset159\">Reset</button><button type=\"button\" id=\"size159\" aria-label=\"Picture size: normal. Tap for large\" aria-pressed=\"false\">Size: normal</button><button type=\"button\" id=\"save159\">Save photo</button>\n  <small id=\"message159\" role=\"status\"></small>\n </footer>\n</div>\n";
/* WEATHER (7.99.682): what months and years outside do to a wall and whatever is painted on it. Both apps use it: the tagging app for the wall slider and Fast forward, the painting app's photo studio through tools/build-studio.mjs.
   It reads the wall's own picture first, so everything starts from something real: dirt settles in the grooves and joints, rain runs down from ledges, bolts and seams, rust grows out of chips that are already there, damp climbs from the foot.
   d the picture (changed in place), G the bare wall, M the paint alone, all RGBA w x h. P is picture pixels to one screen point.
   o: a 0 to 1 (1 is five years), mat, seed, paint (1 fades and flakes the paint here; the tagging app fades its own inks, so it gives a function saying which pixels are paint that can flake), keep (0 to 255 for each pixel, 0 where nothing should change: plants, sky, glass lamps) */
const WEATHER682={/* rain, dirt, rust, damp, how fast paint flakes, sun */
 night:[.8,.8,.1,.25,.9,.65],unit:[1,.9,1,.1,1,1],reddoor:[.85,.8,.8,.05,.9,.85],gbox:[.9,.8,.75,.12,.9,.85],rbox:[.8,.75,.8,.05,.9,.9],van:[1,1,.45,.12,.75,.8],plastic:[.75,.7,.35,.05,.8,.7],wplastic:[.9,.8,0,.05,.8,.9],
 glass:[.6,.55,0,.05,.6,.4],shop:[.75,.6,0,.05,.6,.5],tmap:[.25,.35,0,0,.4,.25],tube:[.18,.55,.06,0,.4,.15],tunnel:[.5,.95,.12,.10,.35,.1],alley:[1,.95,.2,.5,1,.4],sticker:[0,.25,0,0,.5,.6],
 concrete:[.9,.9,.15,.45,.8,.7],/* rows of slats: each one is a ledge, so little rain, or it is a curtain of streaks */shutter:[.45,.85,.7,.08,.9,.9],shops:[.6,.85,.7,.14,.95,.95],lorry:[1,1,.45,.12,.75,.8],train:[.8,.9,.35,.06,.65,.6],panel:[.95,.85,.1,.45,.7,.9],tracks:[1,.95,.2,.7,1,.8],carpark:[.55,.9,.2,.18,.6,.05],parking:[.6,.95,.15,.3,.6,.05],gate:[.9,.85,.7,.18,1,.9],carriage:[.7,.85,.3,.05,.6,.4],longtrain:[.8,.9,.35,.06,.65,.6],longcarriage:[.7,.85,.3,.05,.6,.4],sprinter:[.7,.85,.3,.05,.6,.4],longsprinter:[.7,.85,.3,.05,.6,.4],warehouse:[.55,.8,.3,.55,.95,.35],hopper:[1,1,.75,.1,.85,.8],beck:[.95,1,.15,.6,.9,.7],water:[.45,.6,.15,.7,.9,.15],culvert:[.25,.8,.1,.75,.9,.03],under:[.55,.95,.2,.4,.9,.25],motorway:[.7,.75,.2,.03,.7,.35],metro:[.75,.85,.25,.06,.55,.5],brick:[.75,.9,.5,.22,.95,.9]};
const weatherAge682=days=>days>0?Math.pow(Math.min(1825,days)/1825,.43):0;
function hash682(x,y){let h=Math.imul(x|0,374761393)^Math.imul(y|0,668265263);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296}
function noise682(x,y,k){const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const a=hash682(i+k,j-k),b=hash682(i+1+k,j-k),c=hash682(i+k,j+1-k),d=hash682(i+1+k,j+1-k);return(a+(b-a)*u)*(1-v)+(c+(d-c)*u)*v}
const step682=(a,b,v)=>{v=(v-a)/(b-a);v=v<0?0:v>1?1:v;return v*v*(3-2*v)};
function blur682(a,w,h,rx,ry){const t=new Float32Array(Math.max(w,h));
 if(rx>0){const n=2*rx+1;for(let y=0;y<h;y++){const o=y*w;let s=0;for(let i=-rx;i<=rx;i++)s+=a[o+Math.min(w-1,Math.max(0,i))];for(let x=0;x<w;x++){t[x]=s/n;s+=a[o+Math.min(w-1,x+rx+1)]-a[o+Math.max(0,x-rx)]}for(let x=0;x<w;x++)a[o+x]=t[x]}}
 if(ry>0){const n=2*ry+1;for(let x=0;x<w;x++){let s=0;for(let i=-ry;i<=ry;i++)s+=a[Math.min(h-1,Math.max(0,i))*w+x];for(let y=0;y<h;y++){t[y]=s/n;s+=a[Math.min(h-1,y+ry+1)*w+x]-a[Math.max(0,y-ry)*w+x]}for(let y=0;y<h;y++)a[y*w+x]=t[y]}}return a}
/* the slow part, worked out small: where dirt lies, where rain runs, where rust and damp grow. Kept while the time is changed, so the same marks get stronger as the years go by */
function weatherMap682(G,w,h,P,seed,keep){
 const k=Math.min(1,1/(P*.62),1300/Math.max(w,h)),W=Math.max(8,Math.round(w*k)),H=Math.max(8,Math.round(h*k)),u=k*P/* one screen point here */,n=W*H,sx=w/W,sy=h/H,sd=seed&4095;
 const Y=new Float32Array(n),R=new Float32Array(n),K=new Float32Array(n);
 for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){const x0=Math.floor(x*sx),y0=Math.floor(y*sy),x1=Math.min(w-1,Math.floor((x+.5)*sx)),y1=Math.min(h-1,Math.floor((y+.5)*sy));let r=0,g=0,b=0,c=0;
  for(const q of [y0*w+x0,y0*w+x1,y1*w+x0,y1*w+x1]){r+=G[q*4];g+=G[q*4+1];b+=G[q*4+2];c+=keep?keep[q]:255}
  Y[i]=(.3*r+.59*g+.11*b)/1020;K[i]=c/1020;/* already rusty: brown, and darker than what is round it */const mx=Math.max(r,g,b);R[i]=mx>90?step682(.30,.62,(r-b)/mx)*step682(1.18,1.42,r/(g+1))*(1-step682(2.1,2.7,r/(g+1)))*(1-step682(.42,.62,Y[i])):0}
 const near=blur682(Y.slice(),W,H,Math.max(2,Math.round(4*u)),Math.max(2,Math.round(4*u))),cav=new Float32Array(n),led=new Float32Array(n),e=Math.max(1,Math.round(1.2*u));
 for(let i=0;i<n;i++)cav[i]=Math.min(1,Math.max(0,near[i]-Y[i])*7);
 /* a ledge or joint: a dark line lying across. Averaged sideways, so a speck of texture is not a ledge */
 for(let y=e;y<H-e;y++)for(let x=0;x<W;x++){const i=y*W+x;led[i]=Math.max(0,.5*(Y[i-e*W]+Y[i+e*W])-Y[i],(Y[i-e*W]-Y[i+e*W])*.55)}
 blur682(led,W,H,Math.max(3,Math.round(7*u)),0);
 const dirt=new Float32Array(n),run=new Float32Array(n),rust=new Float32Array(n),damp=new Float32Array(n),wash=new Float32Array(n);
 /* rain: every column carries what it picks up, drops it slowly, and leans a little as it goes */
 let C=new Float32Array(W),Q=new Float32Array(W),V=new Float32Array(W);const lane=new Float32Array(W),lane2=new Float32Array(W),gone=new Float32Array(W);
 for(let y=0;y<H;y++){const v=y/u;
  if(y%3===0){for(let x=0;x<W;x++){const q=x/u,s=.55*noise682(q/1.7,v/90,sd+3)+.45*noise682(q/6.5,v/130,sd+41);lane[x]=step682(.54,.84,s);lane2[x]=step682(.55,.85,.5*noise682(q/2.6,v/110,sd+77)+.5*noise682(q/11,v/170,sd+91));gone[x]=Math.exp(-3/(u*(12+120*noise682(q/2.2,v/200,sd+7)**3))) }
   /* the lean */const c=new Float32Array(W),r=new Float32Array(W);for(let x=0;x<W;x++){const o=x-(noise682(x/u/14,v/22,sd+11)-.5)*1.1,i=Math.max(0,Math.min(W-2,Math.floor(o))),f=Math.max(0,Math.min(1,o-i));c[x]=(C[i]*(1-f)+C[i+1]*f)*gone[x];r[x]=(Q[i]*(1-f)+Q[i+1]*f)*Math.sqrt(gone[x])*gone[x]}C=c;Q=r}
  for(let x=0;x<W;x++){const i=y*W+x,q=x/u;if(K[i]<.45){C[x]*=.8;Q[x]*=.8;V[x]=0}
   const L=step682(.018,.11,led[i]);C[x]=Math.min(1.25,C[x]+L*lane[x]*(.35+.65*noise682(q/23,v/37,sd+29))*.26/Math.max(1,u*.8)+.0010*lane[x]*lane[x]);Q[x]=Math.min(1.3,Q[x]+(R[i]*(.10+.5*lane[x])+cav[i]*cav[i]*lane[x]*.05*(hash682(x>>2,y>>2)>.80?1:0))/Math.max(1,u));
   V[x]=V[x]*.995+lane2[x]*.01;
   run[i]=C[x];rust[i]=Math.min(1,Q[x]*.62+R[i]*.8);wash[i]=Math.min(1,V[x]*1.25);
   const big=noise682(q/46,v/60,sd+19),mid=noise682(q/13,v/19,sd+53),fine=noise682(q/3.1,v/4.4,sd+87),foot=step682(.66,1.02,y/H+(mid-.5)*.20);
   dirt[i]=Math.min(1,(.27+.26*big*mid+.24*fine*(.35+.65*mid))+.55*cav[i]+.55*foot*(.45+.75*fine));
   damp[i]=Math.min(1,step682(.50,.78,.55*big+.30*mid+.25*fine+.34*step682(.5,1,y/H)+.35*Math.min(1,C[x])-.12)*(.45+.55*cav[i]+.45*fine))}}
 return {W,H,k,u,sd,dirt,run,rust,damp,wash,cav,Y,near}}
function weather682(d,G,M,w,h,P,o){
 const a=o.a;if(!(a>0))return o.map||null;const [RAIN,DIRT,RUST,DAMP,FLAKE,SUN]=o.mat,m=o.map&&o.map.w===w&&o.map.h===h?o.map:Object.assign(weatherMap682(G,w,h,P,o.seed|0,o.keep),{w,h}),{W,H,k,sd}=m;
 const soft=Math.pow(a,.85),late=a*a,px=1/P,rowA=new Float32Array(5*W);
 const flakeAt=1.02-.385*Math.pow(a,1.35)*FLAKE,E2=Math.max(2,Math.round(5*P));
 for(let y=0;y<h;y++){
  const fy=Math.min(H-1.001,Math.max(0,(y+.5)*k-.5)),j=Math.floor(fy),v=fy-j,j0=j*W,j1=j0+W,vy=y*px;
  for(let x=0;x<W;x++){const p=j0+x,q=j1+x;rowA[x]=m.dirt[p]+(m.dirt[q]-m.dirt[p])*v;rowA[W+x]=m.run[p]+(m.run[q]-m.run[p])*v;rowA[2*W+x]=m.rust[p]+(m.rust[q]-m.rust[p])*v;rowA[3*W+x]=m.damp[p]+(m.damp[q]-m.damp[p])*v;rowA[4*W+x]=m.wash[p]+(m.wash[q]-m.wash[p])*v}
  for(let x=0;x<w;x++){const i=y*w+x,q=i*4,kp=o.keep?o.keep[i]/255:1;if(kp<=.01||!d[q+3])continue;
   const fx=Math.min(W-1.001,Math.max(0,(x+.5)*k-.5)),t=Math.floor(fx),f=fx-t,at=n=>rowA[n*W+t]+(rowA[n*W+t+1]-rowA[n*W+t])*f,vx=x*px;
   let r=d[q],g=d[q+1],b=d[q+2],gr=G[q],gg=G[q+1],gb=G[q+2];const pa=M[q+3]/255;
   /* the bare wall bleaches in the sun, most near the top */
   const sun=SUN*soft*(.75+.35*(1-y/h)),wf=.26*sun,GY=.3*gr+.59*gg+.11*gb;gr+=(GY*1.02+3-gr)*wf;gg+=(GY*1.01+3-gg)*wf;gb+=(GY+2-gb)*wf;
   const gritty=hash682(Math.floor(vx*1.3),Math.floor(vy*1.3)),cloud=noise682(vx/7,vy/9,sd+131);
   let film=0;
   const flakes=pa>.02&&(typeof o.paint==='function'?o.paint(x,y):o.paint);
   if(flakes){
    /* paint: reds, pinks and purples go first, then yellow; blue, black and white last longest. It fades pale and chalky, and flakes off high spots and thin edges with a crisp broken edge */
    const mx=Math.max(r,g,b),mn=Math.min(r,g,b),sat=mx?(mx-mn)/mx:0;let hue=0;if(mx!==mn){hue=mx===r?((g-b)/(mx-mn))%6:mx===g?(b-r)/(mx-mn)+2:(r-g)/(mx-mn)+4;hue=(hue*60+360)%360}
    const rate=typeof o.paint==='function'?0:sat<.14?(mx<95?.14:.36):(hue<20||hue>285)?1+.25*(mx/255)*(1-sat)/* a pink has the least red in it to lose */:hue<65?.66:hue<170?.46:.40,E3=Math.max(3,Math.round(3*P)),thick=Math.min(M[(y*w+Math.max(0,x-E3))*4+3],M[(y*w+Math.min(w-1,x+E3))*4+3],M[(Math.max(0,y-E3)*w+x)*4+3],M[(Math.min(h-1,y+E3)*w+x)*4+3])/255,/* the middle of a full coat keeps its colour longer than a thin edge */fade=Math.min(.93,soft*rate*(.40+.88*SUN)*(.80+.40*cloud)*(1.12-.27*thick)),L=.3*r+.59*g+.11*b;
    r+=(L-r)*fade*.70;g+=(L-g)*fade*.70;b+=(L-b)*fade*.70;/* chalk: the binder goes and the pigment lies loose, so it turns pale and dusty */const ch=fade*(.27+.10*(gritty-.5));r+=(222-r)*ch;g+=(218-g)*ch;b+=(210-b)*ch;
    /* turned and bent, or the chips line up in square steps */const bx=(noise682(vx/4.3,vy/4.7,sd+301)-.5)*3.4,by=(noise682(vx/4.9,vy/4.1,sd+331)-.5)*3.4,tx=vx*.81+vy*.59+bx,ty=vy*.81-vx*.59+by,n1=noise682(tx/14,ty/18,sd+201),n2=noise682(ty/5.6+vx*.05,tx/5.1,sd+233),n3=noise682(tx/1.9,ty/2.1,sd+263);
    const xa=Math.max(0,x-E2),xb=Math.min(w-1,x+E2),ya=Math.max(0,y-E2),yb=Math.min(h-1,y+E2),core=(M[(y*w+xa)*4+3]+M[(y*w+xb)*4+3]+M[(ya*w+x)*4+3]+M[(yb*w+x)*4+3])/1020;
    const cv=m.cav[Math.min(W*H-1,Math.floor(fy)*W+t)],risk=.50*n1+.34*n2+.22*n3+.16*(1-core)+.10*(1-pa)+.19*cv/* old paint lifts first along joints and edges, as on the owner's black doors (784) */;
    const e1=.036/Math.max(.5,P);film=step682(flakeAt-e1,flakeAt+e1,risk);const thin=fade*.16*(.4+.6*n2)+late*.10*n3;film=1-(1-film*.94)*(1-thin);film*=Math.min(1,pa*1.4)
   }else if(pa<=.02){const L=.3*r+.59*g+.11*b;r+=(L*1.02+3-r)*wf;g+=(L*1.01+3-g)*wf;b+=(L+2-b)*wf}
   if(film>0){r+=(gr-r)*film;g+=(gg-g)*film;b+=(gb-b)*film}
   const lum=(.3*r+.59*g+.11*b)/255;
   /* dirt: a film with clean lanes washed through it, darker lines where rain has run off something. Dark walls get dust instead, which is paler than they are */
   const dl=at(0),rn=at(1),ws=at(4)*RAIN;let D=soft*DIRT*(.03+.34*dl)*(1-.50*ws)*(.84+.32*gritty)+soft*RAIN*DIRT*.40*Math.min(1,rn)*(.72+.42*cloud);D=Math.min(.70,D);
   const dk=step682(.30,.04,lum),cr=54+82*dk,cg=48+80*dk,cb=39+76*dk,md=D*(1-.55*dk);
   r=r*(1-md)+(cr*.55+r*cr/255*.45)*md;g=g*(1-md)+(cg*.55+g*cg/255*.45)*md;b=b*(1-md)+(cb*.55+b*cb/255*.45)*md;
   if(DAMP>0){const z=at(3)*DAMP*step682(.18,1,a)*.62*(.75+.5*gritty*cloud);if(z>.01){r=r*(1-z)+(r*.26+42)*z;g=g*(1-z)+(g*.36+50)*z;b=b*(1-z)+(b*.20+24)*z}}
   if(RUST>0){const z=Math.min(.82,at(2)*RUST*(.25*a+.75*late)*(.55+.75*cloud)*(.8+.35*gritty));if(z>.01){r=r*(1-z)+(r*.40+82)*z;g=g*(1-z)+(g*.27+36)*z;b=b*(1-z)+(b*.16+12)*z}}
   if(kp<1){r=d[q]+(r-d[q])*kp;g=d[q+1]+(g-d[q+1])*kp;b=d[q+2]+(b-d[q+2])*kp}
   d[q]=r;d[q+1]=g;d[q+2]=b}}
 return m}
/* WHAT GROWS THERE (7.99.753): ivy, tall weeds and an overhanging branch for the walls that stand outside and wild. Both apps use it: ageing grows it over the years, over the wall and over the piece, always clean green (drawn on a canvas) (docs/pieces/wild.js is a copy of this file, made by tools/build-studio.mjs).
   The leaves are cells of leaves.webp (modelled in Blender, tools/walls/leaves_blend.py): 0 to 7 ivy, 8 to 15 creeper, 16 to 23 tree leaves, 24 to 31 weeds and bushes, 32 a bit of stem.
   After the owner's photos of overgrown walls (7.99.754): what hangs is a thick ragged mass along the top with a few long thin strands under it (hang: from where to where along the wall 0 to 1, how deep in cm, how many strands). What climbs goes up in narrow columns on bare woody stems (climb: where, how high in cm). weeds: how much of the foot is taken 0 to 1, how tall in cm; metal boxes in the street mostly get only those. branch: -1 from the left, 1 from the right. lu: how light it is there.
   After his own photos of real ivy (7.99.784): the ivy leaves are cut from them (tools/walls/ivy_cut.py; 48 to 53 dead and brown, 54 yellowing, 55 grey green) and it is ivy that hangs now too. Single stems fan out with the leaves held off on little stalks, left and right in turn. Some stems die after a year or two: a few dead leaves hang on, bits of bare stem stay, and the rest is a track of dry rootlets where it held on. e: the moment something goes again.
   Where it stands (7.99.785), also after those two photos: every plant is grown stem by stem from the place it is rooted, a gap or a joint if there is one near (seams, in cm), so it has one thick patch, a few long loose ends and bare wall beside it. No columns, no curtains, no rows.
   What comes over the top also hangs down in a few narrow swags (7.99.818, drape), and nothing is rooted on metal: on the roadside wall it all comes out of the soil, behind the crash barrier and in front of it (back, verge).
   Only outdoors: nothing grows inside the warehouse or the car park, and in the water tunnel only round its open end, where the daylight gets in */
const WILD753={brick:{climb:[[.112,110]],weeds:[.22,22],lu:[1,.98,.95]},shops:{weeds:[.38,24],lu:[1,.98,.95]},beck:{hang:[[0,.24,34,6],[.74,1,30,7]],drape:[[.05,9,62,.04],[.94,10,54,.06],[.17,4,38,.2]],late:[.24,.74,20,7],branch:-1,lu:[.92,.95,.93]},tracks:{climb:[[.05,120],[.16,70]],hang:[[.86,1,26,4]],late:[.52,.86,14,4],weeds:[.72,44],lu:[.80,.82,.82]},water:{hang:[[0,.16,32,6],[.16,.30,12,3]],lu:[.62,.65,.62]},panel:{hang:[[0,1,6,3]],drape:[[.95,14,80,.05],[.05,8,62,.08],[.27,3,46,.20],[.70,3,54,.22],[.47,3,26,.42]],back:{weeds:[1,66],climb:[[.15,104],[.84,112]]},verge:{weeds:[1,50]},gr:.830,branch:1,lu:[1,1,.97]},gate:{climb:[[.03,140],[.13,44]],hang:[[.90,1,24,3]],drape:[[.97,6,42,.08]],weeds:[.42,34],lu:[1,.98,.92]},
 concrete:{hang:[[0,.2,30,5],[.84,1,24,4]],late:[.2,.84,16,6],weeds:[.6,40],lu:[.9,.92,.9]},
 /* the tagging app: street boxes and a shutter, seen close */gbox:{weeds:[1,30],lu:[.88,.9,.88]},rbox:{weeds:[.9,28],lu:[.9,.9,.88]},unit:{hang:[[0,.3,12,3]],late:[.3,1,8,4],weeds:[.7,26],lu:[.92,.94,.94]}};
/* everything that will ever grow there, each with the moment b it comes up (0 to 1, 1 is five years). x, y, s in cm; a: how it is turned, 0 hangs straight down; d: how light it stands, the ones at the back are dark; top(x), foot(x): the edge of the wall there */
function wildGrow753(o){
 const S=o.S||WILD753[o.id];if(!S)return[];/* a wall with something in front of its foot (818): back grows out of the ground behind it, so the barrier hides where it starts (h, and line: the edge it goes behind); verge stands in the soil in front (gr: where that is in the picture) */if(S.back){const line=[];for(let i=0;i<=80;i++)line.push(o.foot(i/80*o.W));const g=o.ground??Math.max(...line)+28,b=wildGrow753({...o,S:S.back,seed:o.seed+11,foot:x=>o.foot(x)+15});for(const p of b)p.h=1;const v=wildGrow753({...o,S:S.verge,seed:o.seed+23,foot:x=>g-4.5-3*Math.sin(x*.19+1)-1.5*Math.sin(x*.53),top:o.foot,seams:[]}),m=wildGrow753({...o,S:{...S,back:null}}),all=b.concat(m,v);all.line=line;all.W=o.W;return all}{/* where the ground and the top are behind something that stands in front (an ice box, a duct): as they are beside it. bare(x): nothing can root there */const W=o.W,line=f=>{const v=[];for(let i=0;i<=60;i++)v.push(f(i/60*W));return x=>{const c=Math.max(0,Math.min(60,Math.round(x/W*60))),a=v.slice(Math.max(0,c-13),c+14).sort((p,q)=>p-q);return a[a.length>>1]}},F=o.foot,T=o.top,lf=line(F),lt=line(T);o={...o,foot:x=>{const y=F(x),m=lf(x);return Math.abs(y-m)>12?m:y},top:x=>{const y=T(x),m=lt(x);return Math.abs(y-m)>12?m:y},bare:x=>x>0&&x<W&&Math.abs(F(x)-lf(x))<=12}}const scar=[];let q=(o.seed|0)||1;const R=()=>(q=(Math.imul(q,1664525)+1013904223)>>>0)/4294967296,W=o.W,H=o.H,out=[],stem=[],small=o.id==='gbox'||o.id==='rbox'||o.id==='unit'?.72:1;for(let i=0;i<5;i++)R();
 const cap=v=>Math.max(.01,Math.min(.97,v)),wave=()=>{const p=[R(),R(),R(),R()].map(v=>v*6.28);return x=>.5+.5*(Math.sin(x*.052+p[0])*.45+Math.sin(x*.131+p[1])*.33+Math.sin(x*.31+p[2])*.22)};
 const leaf=(x,y,s,a,b,c,d,f)=>out.push({x,y,s:s*small,a,b:cap(b),c,k:0,d,z:d,m:R()<.5,f}),creep=()=>{const v=R();return v<.025?54:v<.12?6:v<.145?7:v<.25?55:Math.floor(R()*6)},bit=(z,l)=>{if(l){l.n=z;z.p=l}/* n: the next bit of the same stem, so it stays in one piece when it is pushed */stem.push(z);return z};
 /* how crowded it already is there: the first leaf lies in front, the next ones behind it in the shade, and then there is no room (so a patch gets the ragged outline of its own shoots, never a drawn shape) */
 const cells=new Map,key=(x,y)=>Math.floor(x/2.2)*4096+Math.floor(y/2.2),crowd=(x,y)=>{let n=0;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const p of cells.get(key(x+i*2.2,y+j*2.2))||[])if((p[0]-x)**2+(p[1]-y)**2<4.4)n++;return n},take=(x,y)=>{const k=key(x,y);(cells.get(k)||cells.set(k,[]).get(k)).push([x,y])};
 const seams=o.seams||[],near=(x,r)=>{let b=null;for(const v of seams)if(Math.abs(v-x)<r&&(b===null||Math.abs(v-x)<Math.abs(b-x)))b=v;return b};
 /* one stem finding its way over the wall, and everything that sprouts from it. up: -1 climbs, 1 hangs; b0, v: when it starts and how long it takes for a cm; lev: 0 the main stem; die: when it goes, 0 for never. Near the root it sprouts often and short, which makes the thick patch; further on only now and then, and long */
 let left=2600;const shoot=(x,y,a,L,q)=>{const {up,b0,v,lev,die=0,s0=1,edge=0}=q,e=die?cap(die):0,T=up*Math.PI/2;const mine=[];let w=0,was=null,nx=up>0?.1:lev?1.5:3,sd=R()<.5?1:-1,twig=0,sp=5+6*R();
  for(let d=0;d<L&&left-->0;d+=1.5){const t=d/L,b=b0+d*v;w=w*.90+(R()-.5)*.17;const g=near(x,13),pull=g===null||lev>1?0:Math.max(-.6,Math.min(.6,(g-x)*.10)),to=Math.atan2(Math.sin(T),Math.cos(T)+pull);let da=to-a;da=Math.atan2(Math.sin(da),Math.cos(da));a+=w+da*(up>0?.050+.05*t:lev?.030:.045);
   /* up against something that stands in front: along beside it */if(up<0&&lev<2&&W>0){if(x<X0+2&&X0>0){x=X0+2;a=-Math.PI/2+.25}else if(x>X1-2&&X1<W){x=X1-2;a=-Math.PI/2-.25}}if(y<o.top(x)-(up>0?7:1)||y>o.foot(x)+(up>0?-6:2)||x<-6||x>W+6||x<X0||x>X1)break;
   if(q.path)q.path.push([x,y,b]);const k=up>0&&(lev>1&&d<3||y<o.top(x)+2.5)?{}:bit({x,y,s:1.8,a:a-Math.PI/2,b:cap(b),c:32,k:2,w:(lev?.36:.62)*(1-.7*t)+.09,f:.3},was);was=k.k?k:null;
   if(e&&up<0){if(twig-->0);else if(R()<.13)twig=2+Math.floor(R()*5);if(twig<=0){k.e=e;mine.push(k);if(R()<.85)scar.push({x,y,s:1.1+1.7*R(),a:a+(R()-.5)*.5,b:e,k:3,z:R()})}}
   x+=Math.cos(a)*1.5;y+=Math.sin(a)*1.5;
   if(d>=nx){nx=d+(1.7+2.3*R())*(1.15-.45*t);sd=-sd;const m=.7+2.2*R()*(1-.5*t),g=a+sd*(.8+.5*R()),X=x+Math.cos(g)*m,Y=y+Math.sin(g)*m,n=crowd(X,Y);if(n<3&&(up>0||Y<o.foot(X)-1.5)){take(X,Y);const tip=lev>2?.35+.65*R():Math.min(1,(L-d)/26),z=Math.min((3.1+4.3*tip*(.62+.55*R()))*s0,up>0?9:Math.max(1.8,(o.foot(X)+2.2-Y)/small)),u=out.length;leaf(X,Y,z,-sd*(.08+.42*R())+(R()-.5)*.25,b+.02,lev<3&&tip<.25&&R()<.5?7:creep(),n===0?.86+.24*R():n===1?.60+.18*R():.38+.14*R(),.8);const l=bit({x,y,s:m+.3,a:g-Math.PI/2,b:cap(b+.01),c:32,k:2,w:.14,f:.3},null);
     if(e){l.e=e;out[u].e=e;if(R()<.30){l.e=0;k.e=0;for(const m of mine.splice(0))m.e=0;twig=3;/* the bare stem stays as far as the last dead leaf, so none hangs in the air */leaf(X,Y,z*.92,(R()-.5)*.35,e,48+Math.floor(R()*6),.84+.22*R(),.8)}}}}
   if(lev<3&&!e&&d>=sp&&L>12){const old=up<0?t<.42:t<.30,s=R()<.5?1:-1;if(old){sp=d+1.6+3.4*R();shoot(x,y,a+s*(.7+.9*R()),7+15*R()*R()*(1.5-t),{up,b0:b+.04+.26*R(),v:.006,lev:3,s0:s0*.96})}else{sp=d+9+20*R();shoot(x,y,a+s*(.35+.75*R()),(L-d)*(.30+.65*R()),{up,b0:b+.03+.10*R(),v:v*1.15,lev:lev+1,s0:s0*.92,die:die===0&&R()<.2?.62+.22*R():0})}}}};
 let X0=-9,X1=W+9;
 /* a plant at the foot: it comes up in a gap, runs one way more than the other, and one long shoot goes its own way */
 const plant=(u,L,b0,span)=>{let x=u*W;const g=near(x,30);if(g!==null&&o.bare(g))x=g+(R()-.5)*3;for(let i=0;i<30&&!o.bare(x);i++)x+=x<W/2?3:-3;/* behind what stands in front, not over it */{let p=x;while(p>0&&o.bare(p))p-=2;X0=p<=0?-9:p-1;p=x;while(p<W&&o.bare(p))p+=2;X1=p>=W?W+9:p+1}const y=o.foot(x)+1,n=L>70?3+Math.floor(R()*2):2,side=x<W*.25?1:x>W*.75?-1:R()<.5?1:-1,v=span/L,path=[];for(let i=0;i<n;i++){const l=L*(i?.30+.5*R():1);shoot(x+(R()-.5)*(i?12:3),y,-Math.PI/2+(i?side*(i===1?.95+.3*R():(R()-.4)*1.3):(R()-.5)*.3),l,{up:-1,b0:b0+i*.03,v,lev:0,s0:L>70?1:.86,path:i?null:path})}
  if(L>70)for(const die of[0,.64+.1*R(),0,.80+.1*R()]){const p=path[Math.floor(path.length*(.12+.42*R()))];if(!p)break;shoot(p[0],p[1],-Math.PI/2+side*(R()<.72?1:-1)*(.45+.65*R()),L*(.35+.45*R()),{up:-1,b0:p[2]+.05,v:v*1.2,lev:1,s0:.95,die})}
  /* the low patch round the root */for(let i=0;i<L*.16;i++){const r=(R()+R()-1)*L*.20+side*L*.05;shoot(x+r,o.foot(x+r)+.5,-Math.PI/2+(R()-.5)*1.7,5+L*.13*R(),{up:-1,b0:b0+.06+Math.abs(r)*.008+.2*R(),v:.006,lev:3,s0:.95})}X0=-9;X1=W+9};
 /* what comes over the top: it creeps along the edge from one place and falls where it will: a thick lump, a gap, a long loose end */
 const over=(u0,u1,deep,n,b0,span,from)=>{X0=u0<=0?-9:u0*W;X1=u1>=1?W+9:u1*W;const A=Math.max(X0,-4),B=Math.min(X1,W+4),far=Math.max(from-A,B-from,1),wv=wave(),lump=x=>{const e=Math.min(1,.15+(u0<=0?1:(x-A)/18),.15+(u1>=1?1:(B-x)/18));return Math.pow(Math.max(0,wv(x*1.15)-.22)/.78,1.7)*2.5*e};let x=A;while(x<B){const h=lump(x),b=b0+span*Math.abs(x-from)/far;x+=(1.2+2.6*R())/(.35+h);if(h<.12&&R()<.93)continue;const long=R()<.10*n/6+.05*h,l=deep*(long?1.5+1.8*R():(.2+R())*(.16+h));shoot(x,o.top(x)-3.5+2*R(),Math.PI/2+(R()-.5)*1.9,Math.max(5,l),{up:1,b0:b+(long?.06:.12*R()),v:long?.30/l:.007,lev:long?1:2,s0:.90+.22*R(),die:deep>13&&long&&R()<.22?.64+.2*R():0})}X0=-9;X1=W+9};
 /* a swag (818): where a lot of it has come over at one place, it hangs down as a thick tongue, longest in the middle, with a few loose ends under it (where, half its width in cm, how deep in cm, when it starts) */
 for(const [u,w,L,b0] of S.drape||[]){left+=Math.round(w*L*.62);const N=Math.round(w*1.15);const all=[];for(let i=0;i<N;i++){const e=(R()+R()+R())/1.5-1,x=u*W+e*w,l=L*Math.pow(Math.max(.05,1-Math.abs(e)),.8)*(i%7===0?1.05+.25*R():.30+.62*R());if(x>-6&&x<W+6)all.push([b0+.10*Math.abs(e)+.10*R(),x,l])}
  /* the first to come takes the room, or its place stays bare until the later ones are there */all.sort((p,q)=>p[0]-q[0]);for(const [b,x,l] of all)shoot(x,o.top(x)-3.5+2*R(),Math.PI/2+(R()-.5)*1.1,Math.max(7,l),{up:1,b0:b,v:.44/L,lev:1,s0:.88+.26*R(),die:R()<.05?.66+.2*R():0})}
 for(const [u0,u1,deep,n] of S.hang||[])over(u0,u1,deep,n,.02,.42,u0<=0?0:u1>=1?W:(u0+u1)/2*W);
 if(S.late){const [u0,u1,deep,n]=S.late;over(u0-.04,u1+.04,deep,n,.36,.34,(u0+u1)/2<.5?u0*W:u1*W)}
 for(const [u,L] of S.climb||[])plant(u,L*(.85+.3*R()),.02,.62);
 /* years later one or two more have come up, never the same size */if(S.climb){const a=S.climb[0][1];plant(.30+.16*R(),a*(.50+.2*R()),.42,.42);if(R()<.7)plant(.70+.2*R(),a*(.26+.16*R()),.52,.36)}
 /* the foot: nothing stands in a row. Each patch started from one seed in a gap: tall in the middle, low and leaning out at its rim, mostly one kind; big ones and tiny ones, and bare ground between. full 1: they have run together */
 if(S.weeds){const [full,tall]=S.weeds,tuft=(x,h,c,z,b,lean)=>{if(x>0&&x<W&&!o.bare(x))return;const s=tall*h*(c===25?1.5:c>27?1.42:1);out.push({x,y:o.foot(x)+.5+z*1.1+R()*1.3,s,a:lean+(R()-.5)*.22,b:cap(b),c,k:1,z,m:R()<.5,d:z===0?.56+.16*R():z===1?.76+.14*R():.92+.14*R()})},K=[[28,31,27],[31,28,24],[26,27,30],[29,30,25],[24,25,30],[25,25,24]];
  let x=-tall*.3+R()*tall;while(x<W+tall*.3){const big=Math.pow(R(),1.7),r=tall*(.10+.75*big)*(.55+.6*full);let c=x+r;const g=near(c,tall*.45);if(g!==null&&R()<.7)c=g;const kind=K[Math.floor(R()*(big>.35?4:6))],hi=.34+.72*big*(.8+.4*R()),b0=.03+.42*R()*(1-.5*big),N=Math.max(2,Math.round(r*2*(.26+.26*full)/Math.sqrt(tall/40)));
   for(let i=0;i<N;i++){const e=(R()+R()+R())/1.5-1,h=hi*(1-.80*Math.pow(Math.abs(e),1.3))*(.45+.70*R()),X=c+e*r*1.15,z=h>.60?0:h>.36?1:2;tuft(X,Math.max(.16,h),R()<.72?kind[0]:kind[1+Math.floor(R()*2)],z,b0+.30*Math.abs(e)+.16*R(),e*(.18+.40*R()))}
   for(let i=0;i<N*.6;i++){const e=(R()*2-1)*1.25;tuft(c+e*r,.14+.12*R(),R()<.6?25:30,2,b0+.12+.3*R(),e*.25)}
   x=c+r+tall*(1-full*.82)*(.10+1.9*Math.pow(R(),1.6))}}
 if(S.branch){const born=q=>Math.min(.97,.28+.62*q),e=S.branch,Y=Math.max(0,o.top(W*.5)-14);for(let i=0;i<4;i++){let x=e<0?-6:W+6,y=Y*(.25+.3*i)+R()*8,a=e<0?.10+R()*.35:Math.PI-.10-R()*.35;const L=W*(.10+.10*R());let was=null;for(let d=0;d<L;d+=1.6){a+=(R()-.5)*.20+(e<0?1:-1)*.009;was=bit({x,y,s:1.9,a:a-Math.PI/2,b:born(d/L),c:32,k:2,w:.95*(1-.75*d/L),f:.25},was);x+=Math.cos(a)*1.6;y+=Math.sin(a)*1.6;for(const sd of[-1,1])if(R()<.72){const z=5+4.2*R(),m=1.5+5.5*R(),g=R();leaf(x+Math.cos(a+sd*1.1)*m,y+Math.sin(a+sd*1.1)*m,z/small,(R()-.5)*1.7+(e<0?-.35:.35),born(d/L)+.02,16+Math.floor(R()*8),g<.4?.46+.12*R():.74+.36*R(),1.3)}}}}
 /* the back first; the weeds stand in front of what climbs */out.sort((p,r)=>p.k-r.k||(p.k?p.z-r.z:p.d*30-p.y*.12-(r.d*30-r.y*.12)));return scar.concat(stem,out)}
const wildAge753=days=>days<20?0:Math.min(1,.16*Math.pow(days/30,.45));/* a first shoot after a month, half way up in a year, all of it in five */
/* where ivy held on: a short track of dry rootlets, tan, like a comb with teeth missing. Straight on the wall, so it throws no shadow */
function root784(x,p,ppc,lu){const L=(lu[0]+lu[1]+lu[2])/3,h=n=>hash784(p.x*7.1+n*3.7,p.y*5.3+n),C=Math.cos(p.a),S=Math.sin(p.a),n=Math.round(p.s*5);x.save();x.setTransform(ppc,0,0,ppc,0,0);x.lineCap='round';
 for(let i=0;i<n;i++){if(h(i)<.30)continue;const t=i/n*p.s+(h(i+40)-.5)*.2,l=.16+.42*h(i+80)*h(i+90),q=(h(i+120)<.5?1:-1)*(1.1+.7*h(i+160)),X=p.x+C*t,Y=p.y+S*t,v=(.75+.5*h(i+200))*L;x.strokeStyle=`rgba(${Math.min(255,150*v)|0},${98*v|0},${60*v|0},${(.62+.35*h(i+240)).toFixed(2)})`;x.lineWidth=.10+.09*h(i+280);x.beginPath();x.moveTo(X,Y);x.lineTo(X+(C*Math.cos(q)-S*Math.sin(q))*l,Y+(S*Math.cos(q)+C*Math.sin(q))*l);x.stroke()}x.restore()}
const hash784=(a,b)=>{const v=Math.sin(a*12.9898+b*78.233)*43758.5453;return v-Math.floor(v)};
/* on a canvas: what came up after g0 and by g. ppc: dots to a centimetre. The whole lot throws one soft shadow on the wall */
function wildDraw753(ctx,img,items,g0,g,ppc,lu=[1,1,1]){
 const w=ctx.canvas.width,h=ctx.canvas.height,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.imageSmoothingQuality='high';const Q=img.naturalWidth/1024;/* the same sheet in the shade, for the leaves behind */const dim=[.80,.60,.40].map(v=>{const e=document.createElement('canvas');e.width=img.naturalWidth;e.height=img.naturalHeight;const t=e.getContext('2d');t.drawImage(img,0,0);t.globalCompositeOperation='source-atop';t.fillStyle=`rgba(6,16,8,${1-v})`;t.fillRect(0,0,e.width,e.height);return e});let n=0,beh=false;
 const lay=line=>{x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-atop';x.fillStyle=`rgba(18,24,14,${(1-(lu[0]+lu[1]+lu[2])/3).toFixed(3)})`;x.fillRect(0,0,w,h);ctx.save();ctx.setTransform(1,0,0,1,0,0);if(line){ctx.beginPath();ctx.moveTo(0,0);line.forEach((y,i)=>ctx.lineTo(i/(line.length-1)*w,y*ppc));ctx.lineTo(w,0);ctx.clip()}ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.shadowColor='rgba(8,10,6,.55)';ctx.shadowBlur=1.1*ppc;ctx.shadowOffsetX=.5*ppc;ctx.shadowOffsetY=.9*ppc;ctx.drawImage(c,0,0);ctx.restore();x.globalCompositeOperation='source-over';x.clearRect(0,0,w,h)};
 for(const p of items){if(beh&&!p.h){beh=false;lay(items.line)}if(p.b<=g0||p.b>=g||p.e&&p.e<=g)continue;if(p.k===3){root784(ctx,p,ppc,lu);continue}if(p.h)beh=true;const z=Math.min(1,.35+(g-p.b)/.22),s=p.s*ppc*(p.k===2?1:z),C=Math.cos(p.a),S=Math.sin(p.a);n++;const im=!(p.d<.9)?img:p.d>.7?dim[0]:p.d>.5?dim[1]:dim[2];x.setTransform(C,S,-S,C,p.x*ppc,p.y*ppc);
  if(p.k===2)x.drawImage(img,1*Q,740*Q,7*Q,24*Q,-p.w*ppc/2,0,p.w*ppc,s);else if(p.k===1){const k=s/370;if(p.m){x.transform(-1,0,0,1,0,0)}x.drawImage(im,(p.c-24)*128*Q,384*Q,128*Q,384*Q,-64*k,-380*k,128*k,384*k)}else{const k=s/100;if(p.m){x.transform(-1,0,0,1,0,0)}x.drawImage(im,(p.c%8)*128*Q,(p.c>>3)*128*Q,128*Q,128*Q,-64*k,-12*k,128*k,128*k)}}
 if(n)lay(beh?items.line:null);
 c.width=c.height=1;for(const e of dim)e.width=e.height=1;return n}
// Frozen, guide-free photograph. Camera and time never write to the wall.
// Work in luminance before adding grain. Limit sharpening to the local range,
// leaving flat areas and single-pixel bright runs alone.
function clarity174(p,w,h,amount,scale){
 if(!(amount>0)||w<5||h<5)return;
 const Y=new Uint8Array(w*h),step=scale>1.45?2:1,row=step*w;
 for(let j=0,i=0;j<Y.length;j++,i+=4)Y[j]=(54*p[i]+183*p[i+1]+19*p[i+2]+128)>>8;
 for(let y=step;y<h-step;y++){
  for(let x=step,j=y*w+x;x<w-step;x++,j++){
   const v=Y[j],a=Y[j-step],b=Y[j+step],c=Y[j-row],d=Y[j+row];
   const lo=Math.min(a,b,c,d),hi=Math.max(a,b,c,d),span=hi-lo;
   const mean=(a+b+c+d)*.25;
   if(span<12){
    if(Math.abs(v-mean)<10){
     const k=amount*.68*(1-span/12)*(mean-v),i=j*4;
     p[i]+=k;p[i+1]+=k;p[i+2]+=k
    }
    continue
   }
   if(v<=lo||v>=hi)continue;
   const delta=v-(mean*.7+(Y[j-row-step]+Y[j-row+step]+Y[j+row-step]+Y[j+row+step])*.075);
   const k=Math.max(lo-v,-24,Math.min(hi-v,24,delta*amount*1.48*Math.min(1,(span-12)/32)));
   const i=j*4;p[i]+=k;p[i+1]+=k;p[i+2]+=k
  }
 }
}
/* CAMERA REALISM (7.99.468): paint depth + real-lens look. Runs before/after the camera pass, so every look and the PNG export get it. */
function box188(a,w,h,r){const t=new Float32Array(Math.max(w,h)),n=2*r+1;
 for(let y=0;y<h;y++){const o=y*w;let s=0;for(let i=-r;i<=r;i++)s+=a[o+Math.min(w-1,Math.max(0,i))];for(let x=0;x<w;x++){t[x]=s/n;s+=a[o+Math.min(w-1,x+r+1)]-a[o+Math.max(0,x-r)]}for(let x=0;x<w;x++)a[o+x]=t[x]}
 for(let x=0;x<w;x++){let s=0;for(let i=-r;i<=r;i++)s+=a[Math.min(h-1,Math.max(0,i))*w+x];for(let y=0;y<h;y++){t[y]=s/n;s+=a[Math.min(h-1,y+r+1)*w+x]-a[Math.max(0,y-r)*w+x]}for(let y=0;y<h;y++)a[y*w+x]=t[y]}}
// REAL LIGHT. Everything below adds light the way a sensor receives it, in linear
// units, and only goes back to picture values at the end.
let lut230=null;
function light230(){
 if(lut230)return lut230;
 const lin=new Float32Array(256),out=new Uint8ClampedArray(4097);
 for(let i=0;i<256;i++){const v=i/255;lin[i]=v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)}
 for(let i=0;i<4097;i++){const v=i/4096;out[i]=Math.round(255*(v<=.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-.055))}
 const fine=new Float32Array(1026),back=new Float32Array(2050);// finer steps for the flash, which works between picture values
 for(let i=0;i<1026;i++)fine[i]=toLin230(i/1024);
 for(let i=0;i<2050;i++)back[i]=toPic230((i/2048)**2);
 return lut230={lin,out,fine,back}
}
function toLin230(v){return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)}
function toPic230(v){return v<=0?0:v<=.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-.055}
// How the light falls across the wall, told apart from the wall's own colours. Light
// changes slowly; a tile border or a painted panel changes at once. So keep the slow
// changes, drop the sudden ones, and rebuild the picture from what is left.
function shade230(Y,w,h){
 const n=w*h,L=new Float32Array(n),E=new Float32Array(n),gx=new Float32Array(n),gy=new Float32Array(n);
 for(let i=0;i<n;i++)L[i]=Math.log(Math.max(.006,Y[i]));
 const keep=d=>{const q=d/.13;return d/(1+q*q*q*q)};
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(x<w-1)gx[i]=keep(L[i+1]-L[i]);if(y<h-1)gy[i]=keep(L[i+w]-L[i])}
 for(let k=0;k<260;k++)for(let y=0;y<h;y++)for(let x=(y+k)&1;x<w;x+=2){
  const i=y*w+x;let s=0,c=0;
  if(x>0){s+=E[i-1]+gx[i-1];c++}if(x<w-1){s+=E[i+1]-gx[i];c++}
  if(y>0){s+=E[i-w]+gy[i-w];c++}if(y<h-1){s+=E[i+w]-gy[i];c++}
  E[i]+=1.86*(s/(c+.004)-E[i])
 }
 let mean=0;for(let i=0;i<n;i++)mean+=E[i];mean/=n;
 for(let i=0;i<n;i++)E[i]=Math.exp(Math.max(-1.25,Math.min(.75,E[i]-mean)));
 return E
}
function grid230(m,G,c,step,x,y){
 const fx=Math.max(0,Math.min(m.lw-1.001,x/m.q-.5)),fy=Math.max(0,Math.min(m.lh-1.001,y/m.q-.5)),i=fx|0,j=fy|0,a=fx-i,b=fy-j,k=(j*m.lw+i)*step+c,d=m.lw*step;
 return (G[k]*(1-a)+G[k+step]*a)*(1-b)+(G[k+d]*(1-a)+G[k+d+step]*a)*b
}
// PAINT SITS IN THE WALL. A marker line is thinner than a hair, so a camera sees no
// bevel, no ridge of light and no shadow beside it. What ties it to the wall is that
// both catch the same light, the wall's own grain shows through the coat, and the
// lens draws the edge of the line as softly as everything else.
function wall188(sc){
 const W0=sc.wallSrc188;if(!W0||sc.wall188!==undefined)return sc.wall188;
 const {w,h,data}=W0,n=w*h,L=new Float32Array(n),r=Math.max(1,Math.round((sc.p||1)*1.7));
 for(let i=0,j=0;i<n;i++,j+=4)L[i]=.3*data[j]+.59*data[j+1]+.11*data[j+2];
 const B=L.slice();box188(B,w,h,r);
 const fine=new Int8Array(n);for(let i=0;i<n;i++)fine[i]=Math.max(-46,Math.min(46,L[i]-B[i]));
 const q=Math.max(4,Math.round(Math.min(w,h)/60)),lw=Math.max(2,Math.ceil(w/q)),lh=Math.max(2,Math.ceil(h/q)),lin=light230().lin;
 const Y=new Float32Array(lw*lh),V=[0,1,2].map(()=>new Float32Array(lw*lh)),mean=[0,0,0],st=Math.max(1,q>>2);
 for(let y=0;y<lh;y++)for(let x=0;x<lw;x++){
  const t=[0,0,0];let c=0;
  for(let b=y*q;b<Math.min(h,(y+1)*q);b+=st)for(let a=x*q;a<Math.min(w,(x+1)*q);a+=st){const o=(b*w+a)*4;t[0]+=lin[data[o]];t[1]+=lin[data[o+1]];t[2]+=lin[data[o+2]];c++}
  const i=y*lw+x;for(let k=0;k<3;k++){V[k][i]=t[k]/Math.max(1,c);mean[k]+=V[k][i]/(lw*lh)}
  Y[i]=.2126*V[0][i]+.7152*V[1][i]+.0722*V[2][i]
 }
 const E=sc.lit819?new Float32Array(lw*lh).fill(1)/* the sun, torch or night of the painting app is already on the paint */:shade230(Y,lw,lh),veil=new Float32Array(lw*lh);
 // Stray light inside the lens: a wide, weak copy of the scene laid over everything.
 const total=Math.max(.002,.2126*mean[0]+.7152*mean[1]+.0722*mean[2]);
 box188(Y,lw,lh,9);box188(Y,lw,lh,9);for(let i=0;i<lw*lh;i++)veil[i]=.8*Y[i]/total+.2;
 sc.wallSrc188=null;return sc.wall188={w,h,fine,E,veil,mean,q,lw,lh}
}
function depth188(src,sc,amt,w,h,flash=0){
 const c0=sc.d188;if(c0&&c0.src===src&&c0.amt===amt&&c0.flash===flash&&c0.w===w&&c0.h===h)return c0;
 if(c0&&c0.c)freeC(c0.c);sc.d188=null;
 const sw=sc.base?sc.base.width:src.width,sh=sc.base?sc.base.height:src.height,M=sc.mask,none={src,amt,flash,w,h,c:null,sc};
 if(!M){sc.d188=none;return none}
 const map=wall188(sc),out=document.createElement('canvas');out.width=w;out.height=h;
 const g=out.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(src,0,0,w,h);
 const im=g.getImageData(0,0,w,h),d=im.data,s0=d.slice(),n=w*h,A=new Uint8ClampedArray(n),MW=new Uint8ClampedArray(n*4),kx=(sw-1)/(w-1),ky=(sh-1)/(h-1);
 for(let y=0,i=0;y<h;y++){const oy=((y*ky+.5)|0)*sw;for(let x=0;x<w;x++,i++){const m=M[(oy+((x*kx+.5)|0))*4+3];A[i]=m;MW[i*4+3]=m}}
 const mx=map?(map.w-1)/(w-1):0,my=map?(map.h-1)/(h-1):0,k=Math.min(1,amt*1.35),row=w*4,rim=.86*Math.min(1,.25+Math.min(w,h)/700);
 const {lin,out:pic}=light230(),P=sc.p||1,VEIL=.0065,grey=map?.2126*map.mean[0]+.7152*map.mean[1]+.0722*map.mean[2]:0,fall=sc.surf225==='night'?.4:.8,/* the night wall already lights its ink */
  dusk=map&&!sc.lit819?1-(1-flash)*(1-Math.max(.70,Math.min(1,Math.pow(grey/.10,.30)))):1;/* in a dim street, paint is dim too, until the flash fires */
 const wave=[[w,5.1,.4],[h,7.7,.9],[w,2.6,2.1],[h,4.1,.2]].map(([n,f,o])=>Float32Array.from({length:n},(_,i)=>Math.sin(i/n*f+o)));
 const shine=[.5,...Object.keys(INK).map(ty=>INK[ty]?.chrome?.2:INK[ty]?.gloss?1:/oil|paint|fluid/.test(ty)?.92:DYEINK[ty]?.7:.55)];
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
  const i=y*w+x,a=A[i],lo=Math.min(a,A[i-1],A[i+1],A[i-w],A[i+w]),hi=Math.max(a,A[i-1],A[i+1],A[i-w],A[i+w]);if(hi<24)continue;
  const j=i*4;let R=d[j],G=d[j+1],B=d[j+2];
  if(hi-lo>70){
   // The rim of the line: average it as a sensor would, so it isn't a cut-out.
   const e=rim*k,z=c=>(s0[j+c]*4+2*(s0[j-4+c]+s0[j+4+c]+s0[j-row+c]+s0[j+row+c])+s0[j-row-4+c]+s0[j-row+4+c]+s0[j+row-4+c]+s0[j+row+4+c])/16;
   R+=(z(0)-R)*e;G+=(z(1)-G)*e;B+=(z(2)-B)*e
  }
  if(a>200&&lo>150&&h>700&&x>4&&x<w-5&&y>4&&y<h-5&&s0[j-12]+s0[j-11]+s0[j-10]<210){
   // A pinprick inside dark paint is one lit pixel here, but far below what a lens
   // resolves. Fade lone dots into the coat; lines and streaks carry on past them.
   const v=(o)=>s0[o]+s0[o+1]+s0[o+2],c=v(j),n0=v(j-12),n1=v(j+12),n2=v(j-row*3),n3=v(j+row*3),n4=v(j-row*3-12),n5=v(j+row*3+12),n6=v(j-row*3+12),n7=v(j+row*3-12),top=Math.max(n0,n1,n2,n3,n4,n5,n6,n7);
   if(top<210&&c>top+14){const f=.85*k,av=o=>(s0[j-12+o]+s0[j+12+o]+s0[j-row*3+o]+s0[j+row*3+o])/4;R+=(av(0)-R)*f;G+=(av(1)-G)*f;B+=(av(2)-B)*f}
  }
  if(map&&a>24){
   const r0=s0[j-3],r1=s0[j+5],r2=s0[j-row+1],r3=s0[j+row+1],wx=x*mx,wy=y*my,t=a/255*k,lum=(.3*R+.59*G+.11*B)/255,fine=map.fine[((wy+.5)|0)*map.w+((wx+.5)|0)]*(sc.near819?.10:1)/* the painting app has the wall's shape on its paint already. This goes by light and dark in the photo, so signwriting, stickers and stains came through solid black as ghosts (848) */;
   // Grain shows as shade on pale paint and as a faint glint on dark paint.
   const grain=fine*t*(.30+.34*lum);
   const at=((((y*ky+.5)|0)/P)|0),film=sc.inks?shine[(sc.inks[inkCell((x*kx)/P,at)]||0)]??.5:.6;
   // The paint gets the light the wall gets, mirrors a few percent of the street in
   // front of it, and is seen through the same stray light in the lens.
   const e=(1+(grid230(map,map.E,0,1,wx,wy)-1)*t*fall)*(1-t+t*dusk),slope=((r1-r0)*.6+(r3-r2))*.011,/* the film's own ridges tip towards the light or away from it */
    broad=.5+.25*(wave[0][x]*wave[1][y]+wave[2][x]*wave[3][y]),/* a street is not evenly bright */
    haze=grid230(map,map.veil,0,1,wx,wy),near=Math.min(1.15,.3+.7*haze),sheen=near*t*film*.044*(1-.85*flash)*(.10+.62*broad*broad)*(1.15-.5*y/h)*Math.max(.25,Math.min(2.6,1+fine*.03+slope));
   R=pic[Math.min(4096,(lin[R+grain<0?0:R+grain>255?255:(R+grain+.5)|0]*e+sheen*(.6*grey+.4*map.mean[0])+t*VEIL*haze*map.mean[0])*4096+.5|0)];
   G=pic[Math.min(4096,(lin[G+grain<0?0:G+grain>255?255:(G+grain+.5)|0]*e+sheen*(.6*grey+.4*map.mean[1])+t*VEIL*haze*map.mean[1])*4096+.5|0)];
   B=pic[Math.min(4096,(lin[B+grain<0?0:B+grain>255?255:(B+grain+.5)|0]*e+sheen*(.6*grey+.4*map.mean[2])+t*VEIL*haze*map.mean[2])*4096+.5|0)]
  }
  d[j]=R;d[j+1]=G;d[j+2]=B
 }
 g.putImageData(im,0,0);return sc.d188={src,amt,flash,w,h,c:out,sc:Object.assign({},sc,{mask:MW,p:(sc.p||1)*w/sw,base:null})}
}
function post188(t,w,h,amt,fl,mono,ang,nite){fl=fl||0;
 // Seen at a slant, the far side of the wall drifts out of focus and gets a little less light.
 const lean=.42*Math.sin((ang||0)*Math.PI/180),away=x=>Math.max(0,-Math.sign(lean)*(x/(w-1)*2-1))*Math.min(1,Math.abs(lean)/.15);
 const g=t.getContext('2d',{willReadFrequently:true}),im=g.getImageData(0,0,w,h),p=im.data,k=Math.max(1,Math.min(w,h)/700),cx=(w-1)/2,cy=(h-1)/2,rm=Math.hypot(cx,cy),ca=.5*amt*k/rm*(nite?.7:1)/* a phone takes its colour fringes out: in his photos there are next to none (848) */,soft=new Float32Array(w),dim=new Float32Array(w),small=Math.min(1,.12+Math.min(w,h)/640);/* a small video frame is already soft */
 for(let x=0;x<w;x++){const f=away(x);soft[x]=Math.min(1,amt*(.55+.85*f)*small);dim[x]=1-.13*amt*f}
 const s0=p.slice(),s1=new Uint8ClampedArray(s0.length);
 /* lens softness: blend toward a 3x3 blur */
 for(let y=0;y<h;y++){const ym=Math.max(0,y-1)*w,y0=y*w,yp=Math.min(h-1,y+1)*w;for(let x=0;x<w;x++){const xm=Math.max(0,x-1),xp=Math.min(w-1,x+1),i=(y0+x)*4,sf=soft[x];
  for(let c=0;c<3;c++){const b=(s0[(ym+xm)*4+c]+2*s0[(ym+x)*4+c]+s0[(ym+xp)*4+c]+2*s0[(y0+xm)*4+c]+4*s0[i+c]+2*s0[(y0+xp)*4+c]+s0[(yp+xm)*4+c]+2*s0[(yp+x)*4+c]+s0[(yp+xp)*4+c])/16;s1[i+c]=s0[i+c]+(b-s0[i+c])*sf}s1[i+3]=255}}
 const bil=(xf,yf,c)=>{xf=xf<0?0:xf>w-1.001?w-1.001:xf;yf=yf<0?0:yf>h-1.001?h-1.001:yf;const x0=xf|0,y0=yf|0,fx=xf-x0,fy=yf-y0,i=(y0*w+x0)*4+c;return(s1[i]*(1-fx)+s1[i+4]*fx)*(1-fy)+(s1[i+w*4]*(1-fx)+s1[i+w*4+4]*fx)*fy};
 let seed=918273;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 for(let y=0;y<h;y++){const vy=(y-cy)/rm,fall=1+.04*amt*(1-2*y/h);for(let x=0;x<w;x++){const vx=(x-cx)/rm,r2=vx*vx+vy*vy,i=(y*w+x)*4;
  /* colour fringing: red pushed out, blue pulled in, growing toward the corners */
  let R=s1[i],G=s1[i+1],B=s1[i+2];if(!mono&&r2>.12){R=bil(x+vx*ca*rm,y+vy*ca*rm,0);B=bil(x-vx*ca*rm,y-vy*ca*rm,2)}
  const vg=fl?1:(1-.38*amt*r2*(1+r2*.4))*fall*dim[x];R*=vg;G*=vg;B*=vg;
  /* gentle S-curve, then sensor noise: more in the shadows, a little colour noise */
  const l=(R*.3+G*.59+B*.11)/255,sg=(2.4+7*(1-l)*(1-l))*amt,u=rnd(),nn=(u-.5)*sg*(fl?.8:1.4)/* the flash has its own film grain, the two together were far too much (819) */,s=.1*amt*l*(1-l)*(l-.5)*255;
  p[i]=R+s+nn;p[i+1]=G+s+nn*(mono?1:.97);p[i+2]=B+s+nn*(mono?1:1.03)}}/* and what noise there is has hardly any colour: measured, .4 to .7 in his, 1.2 to 4 in ours before */
 g.putImageData(im,0,0);
 if(fl)return; // Direct flash already has tightly bounded optical scatter.
 /* bloom: a faint glow round the brightest spots (paint shine, the white plate) */
 const sc2=Math.min(1,320/Math.min(w,h)),sm=document.createElement('canvas');sm.width=Math.max(2,Math.round(w*sc2));sm.height=Math.max(2,Math.round(h*sc2));
 const m=sm.getContext('2d',{willReadFrequently:true});m.drawImage(t,0,0,sm.width,sm.height);const bd=m.getImageData(0,0,sm.width,sm.height),a=bd.data;
 for(let i=0;i<a.length;i+=4){const v=Math.max(0,(Math.max(a[i],a[i+1],a[i+2])-238)/17);/* only real highlights: white paint is white now (851) and glowed like neon from 222 */a[i]=255*v*v;a[i+1]=mono?a[i]:246*v*v;a[i+2]=mono?a[i]:228*v*v}
 m.putImageData(bd,0,0);const bl=document.createElement('canvas');bl.width=Math.max(1,sm.width>>2);bl.height=Math.max(1,sm.height>>2);const z=bl.getContext('2d');z.imageSmoothingQuality='high';z.drawImage(sm,0,0,bl.width,bl.height);
 g.save();g.globalCompositeOperation='screen';g.globalAlpha=.24*amt;g.imageSmoothingQuality='high';g.drawImage(bl,0,0,w,h);g.restore();sm.width=bl.width=1}
// NIGHT FLICK (915), the owner: "Build a night flick 35mm flash mode ... Treat the flash as a physical point light positioned slightly offset from the camera rather than a 2D brightness overlay".
// Every spot of the wall is lit as it is: which way it faces, how rough it is, and whether it is wall, paint or chrome. You stand in front of the spot you aim at with the camera in your hand and the
// flash up and to the right of the lens. One unit is the height of the picture. Worked out here and not on the graphics chip, because the owner's iPad refuses hidden drawing there (767, 775).
// o: power, street, grain 0 to 1, spot [u,v] of the flat picture. scene: day the piece in plain daylight, base as it is lit, mask the paint, bump how the wall is shaped (128 flat, lighter faces up), bare the clean wall, metal915 where the paint is metal.
function flickSheet915(src,w,h,cover){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';
 if(src.getContext)x.drawImage(src,0,0,w,h);else{const t=document.createElement('canvas');t.width=src.w;t.height=src.h;const im=new ImageData(src.w,src.h),d=im.data,a=src.data,one=a.length===src.w*src.h;if(one)for(let i=0,j=0;i<a.length;i++,j+=4){d[j]=d[j+1]=d[j+2]=a[i];d[j+3]=255}else if(cover)for(let j=0;j<a.length;j+=4){d[j]=a[j];d[j+1]=a[j+1];d[j+2]=a[j+2];d[j+3]=a[j+3]}else d.set(a);t.getContext('2d').putImageData(im,0,0);x.drawImage(t,0,0,w,h);t.width=t.height=1}
 const d=x.getImageData(0,0,w,h).data;c.width=c.height=1;return d}
/* sunbeams that are part of a day photo: where the day is much brighter against the night than it is round about. Only ever darkens */
function flickSun915({w,h,night,day,top=1}){const n=w*h,Q=new Float32Array(n),lin=light230().lin;for(let i=0,j=0;i<n;i++,j+=4)Q[i]=Math.log((.3*lin[day[j]]+.59*lin[day[j+1]]+.11*lin[day[j+2]]+.004)/(.3*lin[night[j]]+.59*lin[night[j+1]]+.11*lin[night[j+2]]+.004));const B=Q.slice();box188(Q,w,h,1);const r=Math.round(h/4);box188(B,w,h,r);box188(B,w,h,r);const o=new Uint8ClampedArray(n);o.fill(255);for(let i=0;i<Math.round(h*top)*w;i++){const x=Q[i]-B[i],t=Math.max(0,Math.min(1,(x-.30)/.45));o[i]=255*Math.max(.07,Math.exp(-1.45*Math.max(0,x)*t*t*(3-2*t)))}/* only real beams: small differences are the night's own lamps, and plain walls went patchy */return{w,h,data:o}}
function flickGround915(scene,w,h){const key=[w,h,scene.index||0].join(),all=scene.flickG||(scene.flickG={});if(all[key])return all[key];for(const k in all)if(Object.keys(all).length>1)delete all[k];
 const n=w*h,sw=scene.base.width,sh=scene.base.height,day=scene.agedDay||scene.day||scene.aged||scene.base,G={w,h,pic:flickSheet915(day,w,h)};const dusk=scene.night819&&(scene.aged||scene.base)!==day?scene.aged||scene.base:scene.night915||null;G.night=dusk?flickSheet915(dusk,w,h):null;G.sun=scene.sun915?flickSheet915(scene.sun915,w,h):null;/* the sun that is part of the photo, measured for this wall: taken out of the picture itself (916) */const S9=scene.sunMap916;if(S9?.left>0){const m=flickSheet915({w:S9.map.width,h:S9.map.height,data:S9.map.data},w,h),p=G.pic;for(let j=0;j<p.length;j++)if((j&3)<3)p[j]=p[j]*Math.pow(m[j]/128,S9.left)}
 const M=scene.mask?flickSheet915({w:sw,h:sh,data:scene.mask},w,h,true):null,cov=new Float32Array(n),H=new Float32Array(n);if(M)for(let i=0;i<n;i++)cov[i]=M[i*4+3]/255;
 /* how high the paint stands: a rounded edge on every stroke, a whole round back on a thin one or a drip */
 const r1=Math.max(1,Math.round(h*.0019)),r2=Math.max(2,Math.round(h*.0052)),a=cov.slice(),b=cov.slice();box188(a,w,h,r1);box188(a,w,h,r1);box188(b,w,h,r2);box188(b,w,h,r2);for(let i=0;i<n;i++)H[i]=.92*a[i]+.08*b[i]/* a wider rounding looks embossed: he has turned that down twice */;G.cov=cov;G.H=H;G.r=r1;
 /* chrome and the other metal paints */
 const metal=new Uint8Array(n);if(M&&scene.metal915){const t=flickSheet915(scene.metal915,w,h);for(let i=0;i<n;i++)metal[i]=cov[i]>=.35&&t[i*4]>127?255:0}
 else if(M&&scene.inks&&typeof INK!=='undefined'){const ty=Object.keys(INK),sx=sw/w,sy=sh/h,p=scene.p||1;for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){if(cov[i]<.35)continue;const k=scene.inks[inkCell(x*sx/p,y*sy/p)]||0;if(k&&INK[ty[k-1]]?.chrome)metal[i]=255}}G.metal=metal;
 G.sign=scene.sign830?flickSheet915({w:scene.size819?.[0]||sw,h:scene.size819?.[1]||sh,data:scene.sign830},w,h):null;
 /* which way the wall faces */
 G.bump=scene.bump915?flickSheet915({w:scene.size819?.[0]||sw,h:scene.size819?.[1]||sh,data:scene.bump915},w,h):null;
 /* sun and lamps that are part of the photo: evened out, by the clean wall, so the flash does the work */
 const bare=scene.bare||scene.wall915,lw=Math.max(4,Math.round(36*w/h)),lh=36,E=new Float32Array(lw*lh).fill(1);if(bare?.data){const lin=light230().lin,Y=new Float32Array(lw*lh),N=new Float32Array(lw*lh),st=Math.max(1,Math.round(bare.h/300));for(let y=0;y<bare.h;y+=st)for(let x=0;x<bare.w;x+=st){const j=(y*bare.w+x)*4,k=Math.min(lh-1,y/bare.h*lh|0)*lw+Math.min(lw-1,x/bare.w*lw|0);Y[k]+=.3*lin[bare.data[j]]+.59*lin[bare.data[j+1]]+.11*lin[bare.data[j+2]];N[k]++}let m=0;for(let i=0;i<Y.length;i++){Y[i]/=N[i]||1;m+=Y[i]/Y.length}box188(Y,lw,lh,2);box188(Y,lw,lh,2);for(let i=0;i<Y.length;i++)E[i]=Math.max(.55,Math.min(1.9,Math.pow((m+.02)/(Y[i]+.02),.55)))}G.E=E;G.lw=lw;G.lh=lh;
 return all[key]=G}
/* film grain without its lumps: every dot against the ones round it, or black paint looks bumpy (the owner: "weird blister type texture") */
let flickFine915=null;function flickGrain915(g){if(flickFine915)return flickFine915;const o=new Float32Array(65536);let m=0;for(let y=0;y<256;y++)for(let x=0;x<256;x++){let t=0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++)t+=g[(y+b&255)*256+(x+a&255)];const v=g[y*256+x]-t/9*.85;o[y*256+x]=v;m+=v*v}let q=0;for(let i=0;i<65536;i++)q+=g[i]*g[i];const k=Math.sqrt(q/(m||1));for(let i=0;i<65536;i++)o[i]*=k;return flickFine915=o}
function nightFlick915(target,w,h,o,scene){
 const G=flickGround915(scene,w,h),{pic,cov,H,metal,bump,E,lw,lh,night,sun,sign}=G,lin=light230().lin,asp=w/h,peel=flashPeel225(),grit=filmGrain617(),near=(scene.near819||[]).filter(r=>r[4]!=='r'),far=scene.far819||0,wr=Math.max(.30,Math.min(.92,(scene.flashRough221??.5)*.95)),R=G.r,px=1/h;
 const D=.40,ax=o.spot[0]*asp-.045,ay=o.spot[1]+.036,lx=ax+.105,ly=ay-.085/* the burst comes out where the ring is: half way between lens and flash */,lz=D*.95,P=3.6*Math.pow(o.power,1.5),S=o.street,out=new Float32Array(3),sw=scene.size819?.[0]||1,sh=scene.size819?.[1]||1,cover=scene.cover819?.length===sw*sh?scene.cover819:null,FL=[1,.965,.895],street=[1,.56,.235];
 const spec=(nh,lh2,a2,r,nl)=>{const q=nh*nh*(a2-1)+1;return a2/(q*q)/(4*Math.max(.1,lh2)*(r+.5))*nl/3.14};
 /* how much light comes back to the camera from one dot, before the film sees it */
 const lit=(x,y)=>{const i=y*w+x,j=i*4,X=(x+.5)*px,Y=(y+.5)*px,u=(x+.5)/w,v=(y+.5)/h,c=Math.min(1,cov[i]*1.15),chrome=metal[i]>0,ex=u*(lw-1),ey=v*(lh-1),e0=Math.min(lw-2,ex|0),e1=Math.min(lh-2,ey|0),ea=ex-e0,eb=ey-e1,ek=e1*lw+e0,even=(sun?sun[j]/255:1)*((E[ek]*(1-ea)+E[ek+1]*ea)*(1-eb)+(E[ek+lw]*(1-ea)+E[ek+lw+1]*ea)*eb);
  let r=lin[pic[j]]*even,g=lin[pic[j+1]]*even,b=lin[pic[j+2]]*even;const away=v<far&&c<.1;
  /* the lean of the surface: the wall's own shape, closed up a little under paint, and the rounded edge of the paint */
  let nx=0,ny=0,kind=null,edge=0;if(bump){const z=(bump[j]-128)/128;ny=-z*.62;const l=bump[(y*w+Math.max(0,x-1))*4],q=bump[(y*w+Math.min(w-1,x+1))*4];nx=(q-l)/128*.22}else{const l=x?pic[j-4]:0,q=x<w-1?pic[j+4]:0;if(c<.1){nx=(l-q)/255*.10}}
  nx*=1-.35*c;ny*=1-.35*c;
  if(c>.02||H[i]>.02){const xa=Math.max(0,x-R),xb=Math.min(w-1,x+R),ya=Math.max(0,y-R),yb=Math.min(h-1,y+R),gx=H[y*w+xb]-H[y*w+xa],gy=H[yb*w+x]-H[ya*w+x],t=.42*Math.min(1,c*2);nx-=gx*t;ny-=gy*t;edge=Math.min(1,(gx*gx+gy*gy)*6)*Math.min(1,c*2)}
  const pk=((Math.round(Y*410)&127)*128+(Math.round(X*410)&127))*2;nx+=peel[pk]*(c>.5?.0045:.006*wr);ny+=peel[pk+1]*(c>.5?.0045:.006*wr);
  if(c<.3&&near.length&&!away)for(const t of near)if(u>=t[0]&&u<=t[2]&&v>=t[1]&&v<=t[3]){if(cover&&cover[Math.min(sh-1,v*sh|0)*sw+Math.min(sw-1,u*sw|0)])break;kind=t[4];if(kind==='b')ny+=.55*Math.sin((v-t[1])/(t[3]-t[1])*9.4);else if(kind==='h')ny+=((v-t[1])/(t[3]-t[1])-.5)*1.5;else if(kind==='v')nx+=((u-t[0])/(t[2]-t[0])-.5)*1.5;break}
  const nl0=1/Math.sqrt(nx*nx+ny*ny+1);nx*=nl0;ny*=nl0;const nz=nl0;
  let Lx=lx-X,Ly=ly-Y,Lz=lz,d2=Lx*Lx+Ly*Ly+Lz*Lz,k=1/Math.sqrt(d2);Lx*=k;Ly*=k;Lz*=k;let Vx=ax-X,Vy=ay-Y,Vz=D;k=1/Math.sqrt(Vx*Vx+Vy*Vy+Vz*Vz);Vx*=k;Vy*=k;Vz*=k;let hx=Lx+Vx,hy=Ly+Vy,hz=Lz+Vz;k=1/Math.sqrt(hx*hx+hy*hy+hz*hz);hx*=k;hy*=k;hz*=k;
  const nl=Math.max(0,nx*Lx+ny*Ly+nz*Lz),nh=Math.max(0,nx*hx+ny*hy+nz*hz),vh=Math.max(0,Vx*hx+Vy*hy+Vz*hz),off=Math.hypot(X-ax,Y-ay),q=off/.60,beam=1/(1+q*q*q*q),fr=Math.pow(1-vh,5);
  let I=P*(D*D/d2)*beam;if(away)I*=.035;/* a street away: next to nothing gets there */
  /* paint: its own colour, and a clear skin over it that throws the flash back white. Metal paint throws it back in its own colour. Wall: matt ones scatter it, steel and glass give a broad sheen */
  let sr,sg,sb,df;if(chrome){const A=spec(nh,vh*vh,.030,.42,nl),B=spec(nh,vh*vh,.16,.63,nl),s=.62*A+.50*B,m=Math.max(r,g,b,.02),f=.80;sr=(r/m*f+(1-r/m*f)*fr)*s;sg=(g/m*f+(1-g/m*f)*fr)*s;sb=(b/m*f+(1-b/m*f)*fr)*s;df=.36}
  else if(c>.02){const A=spec(nh,vh*vh,.0125,.335,nl),B=spec(nh,vh*vh,.10,.56,nl),W=spec(nh,vh*vh,wr*wr*wr*wr,wr,nl),s=(.045+.955*fr)*((.72*A*(1+2.4*edge)/* paint is thickest and wettest where it ends */+(.40+1.5*edge)*B)*c+W*(1-c));sr=sg=sb=s;df=.95}
  else{const f=kind==='b'||kind==='h'||kind==='v'?.42:kind==='g'?.10:.040,rr=kind==='g'||kind==='w'?.12:f>.2?.40:wr,s=(f+(1-f)*fr)*((rr*rr>.2?.8:.55)*spec(nh,vh*vh,rr*rr*rr*rr,rr,nl)+(1-rr)*2.1*spec(nh,vh*vh,.19,.66,nl)/* enamel, plastic and glass: a wide sheen round the burst */)*(f>.2?.8:1);sr=sg=sb=s;df=f>.2?.75:1}
  const t=I*nl*df;let fr0=r*t+I*sr,fg=g*t+I*sg,fb=b*t+I*sb;
  /* the night without the flash: his own night picture where the piece is at night, a sodium lamp up on the left everywhere else. Its light is nearly one colour */
  let ar,ag,ab;if(night){const m=S*1.25;ar=lin[night[j]]*m;ag=lin[night[j+1]]*m;ab=lin[night[j+2]]*m}else{const sx=X-asp*.16,sy=Y+.42,f=Math.min(1.5,.42/(.16+sx*sx*.55+sy*sy*.62)),N=.56*r+.42*g+.02*b,m=.40*S*f*(away?.55:1)*Math.max(.3,nz-.55*ny);ar=(N*.70+r*.30)*street[0]*m;ag=(N*.70+g*.30)*street[1]*m;ab=(N*.70+b*.30)*street[2]*m}
  const cold=.006+.006*S;/* the white of a road sign sends the flash straight back to where it came from, wherever the burst is; paint over it stops that (the owner: "we need to keep that") */if(sign&&sign[j]>11){const q=1.9*retro830(sign[j],Math.min(1,cov[i]*1.15),o.power,u,v,o.spot[0],o.spot[1],w,h);fr0+=q;fg+=q;fb+=q*.97}
  out[0]=fr0*FL[0]+ar+r*cold*.72;out[1]=fg*FL[1]+ag+g*cold*.92;out[2]=fb*FL[2]+ab+b*cold*1.25};
 /* light that spills: a soft glow round what burns out, and the red ring film leaves round it, because the light goes through, hits the back of the camera and comes again. Worked out small */
 const gw=Math.max(8,Math.round(150*asp)),gh=150,glow=[0,1,2].map(()=>new Float32Array(gw*gh)),hal=new Float32Array(gw*gh);for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){let m=0;const i=y*gw+x;for(let k=0;k<4;k++){lit(Math.min(w-1,(x+.25+.5*(k&1))/gw*w|0),Math.min(h-1,(y+.25+.5*(k>>1))/gh*h|0));const t=Math.max(out[0],out[1],out[2]),e=Math.min(2.6,Math.max(0,t-.80))/4;if(t>0)for(let c=0;c<3;c++)glow[c][i]+=out[c]/t*e;m+=e}hal[i]=m}
 for(const c of glow){box188(c,gw,gh,2);box188(c,gw,gh,3)}const wide=hal.slice();box188(hal,gw,gh,2);box188(hal,gw,gh,3);box188(wide,gw,gh,7);box188(wide,gw,gh,7);
 const g=(target.width=w,target.height=h,target.getContext('2d',{willReadFrequently:true})),im=g.createImageData(w,h),d=im.data,mono=!!scene.mono166,back=new Float32Array(4097);for(let i=0;i<4097;i++)back[i]=toPic230(i/4096);const gs=Math.max(1,h/1500),amt=o.grain,fine=flickGrain915(grit),at=(m,x,y)=>{const a=x/w*gw-.5,b=y/h*gh-.5,i=Math.max(0,Math.min(gw-2,a|0)),j=Math.max(0,Math.min(gh-2,b|0)),p=Math.max(0,Math.min(1,a-i)),q=Math.max(0,Math.min(1,b-j)),k=j*gw+i;return(m[k]*(1-p)+m[k+1]*p)*(1-q)+(m[k+gw]*(1-p)+m[k+gw+1]*p)*q};
 for(let y=0,n=0;y<h;y++)for(let x=0;x<w;x++,n+=4){lit(x,y);const cu=(x/w-.5)*2,cv=(y/h-.5)*2,c2=(cu*cu+cv*cv)/2,lens=1-.62*c2*c2,hz=at(hal,x,y),hw=at(wide,x,y);let Yv=0;
  for(let c=0;c<3;c++){let v=out[c]*lens+.34*at(glow[c],x,y)+(c?c>1?.012:.055:.19)*(hz*.45+hw);v=1-Math.exp(-1.34*v);/* film rolls off: it never clips */v=v*(v+.012)/(v+.030);out[c]=v;Yv+=v*(c?c>1?.11:.59:.30)}
  if(mono)out[0]=out[1]=out[2]=Yv;const k=back[Yv*4096|0],gi=((y/gs|0)+37&255)*256+((x/gs|0)+91&255),gr=fine[gi]*amt*(.040+.21*Math.pow(1-k,2.2)*Math.min(1,.22+k*3.2)),cr=mono?0:fine[gi*7&65535]*amt*.030*(1-k);
  for(let c=0;c<3;c++){const t=back[Math.min(4096,Math.max(0,out[c]*4096|0))];d[n+c]=255*(t*(1-(c?c>1?.038:.032:.030))+(c?c>1?.020:.024:.029)+gr+(c===0?cr:c===2?-cr:0))}d[n+3]=255}
 g.putImageData(im,0,0)}
function camera159(source,target,w,h,angle,flash,grain,scene){
 /* night flick: the light is worked out on the flat wall, then the finished picture goes through the same lens, tilt and film as any other */
 if(scene&&scene.flick915){const c=document.createElement('canvas'),th=angle*Math.PI/180,L=scene.wide752?lens752(w,h,scene.wide752,scene.seed):null;let at=scene.spot619||[.505,.55];if(scene.spot619&&L)at=L.at(at[0],at[1]);at=flashPlace619(at[0],at[1],th);const m=scene.mono166,sh=scene.sharp174;
  try{nightFlick915(c,w,h,{power:flash,street:scene.street752||0,grain,spot:at},scene);camera159b(c,target,w,h,angle,0,0,{mono166:m,sharp174:(sh||0)*.6});if(L)bend752(target,w,h,scene.wide752,L);if(scene.dust826>1)dust822(target.getContext('2d'),w,h,(scene.dust826-1)*.7,flash,scene.seed,...(scene.spot619||[.505,.55]))}finally{freeC(c)}return}
 const amt=scene&&scene.real188||0;let src=source,sc=scene;
 if(amt>0&&scene){try{const o=depth188(source,scene,amt,w,h,flash);if(o.c){src=o.c;sc=o.sc}}catch(_){}}
 /* the lens bends the finished photo, so a flash he has dragged is put where it lands behind the lens (752) */
 const wide=scene&&scene.wide752||0,L=wide?lens752(w,h,wide,scene.seed):null,held=sc&&sc.spot619;if(L&&held)sc.spot619=L.at(held[0],held[1]);
 try{camera159b(src,target,w,h,angle,flash,grain,sc);
  if(scene&&(scene.gold752||scene.street752))light752(target,w,h,scene.gold752||0,scene.gold752?0:scene.street752,flash,sc)
 }finally{if(L&&held)sc.spot619=held}
 if(L)bend752(target,w,h,wide,L);
 if(amt>0){try{post188(target,w,h,amt,flash,flash&&scene?.mono166,angle,flash&&scene?.night819)}catch(_){}}}
// A 24 MM LENS IN THE HAND (752). Worked out as rays: a phone held at chest height, tipped up a little and never quite level, in front of a flat wall.
// On top of that the lens itself bows straight lines outwards. Zoomed just far enough that no empty corner shows. at(u,v): which spot of the straight picture a spot of the photo sees.
function lens752(w,h,wide,seed=1){
 const s=((Math.imul(seed||1,2654435761)>>>0)/4294967296)<.5?-1:1,D=Math.hypot(w,h)/2,T=.90*wide+.001,pitch=-.058*wide,roll=s*.0125*wide,yaw=-s*.030*wide,cr=Math.cos(roll),sr=Math.sin(roll),cp=Math.cos(pitch),sp=Math.sin(pitch),cy=Math.cos(yaw),sy=Math.sin(yaw),K=.085*wide;let z=1;
 const ray=(x,y)=>{const q=(1+K*(x*x+y*y))/(1+K)*T,X=(x*cr-y*sr)*q,Y=(x*sr+y*cr)*q,Z=cp-Y*sp,Y1=Y*cp+sp,X1=X*cy+Z*sy,Z1=Z*cy-X*sy;return[X1/Z1/T,Y1/Z1/T]};
 const [ox,oy]=ray(0,0),hx=w/2/D,hy=h/2/D;let mx=0;
 for(let i=0;i<=40;i++)for(const [x,y] of [[-hx+2*hx*i/40,-hy],[-hx+2*hx*i/40,hy],[-hx,-hy+2*hy*i/40],[hx,-hy+2*hy*i/40]]){const p=ray(x,y);mx=Math.max(mx,Math.abs(p[0]-ox)/hx,Math.abs(p[1]-oy)/hy)}
 z=.999/mx;
 return {hx,hy,D,at:(u,v)=>{const p=ray((u*2-1)*hx,(v*2-1)*hy);return[.5+(p[0]-ox)*z/hx/2,.5+(p[1]-oy)*z/hy/2]}}
}
// The bent picture: darker and a touch softer towards the corners, with a hair of colour along hard edges out there, as a small wide lens gives.
function bend752(target,w,h,wide,L){
 const g=target.getContext('2d',{willReadFrequently:true}),im=g.getImageData(0,0,w,h),d=im.data,s=d.slice(),step=16,nx=Math.ceil(w/step)+1,ny=Math.ceil(h/step)+1,G=new Float32Array(nx*ny*2);
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const p=L.at(i*step/(w-1),j*step/(h-1));G[(j*nx+i)*2]=p[0]*(w-1);G[(j*nx+i)*2+1]=p[1]*(h-1)}
 const cx=(w-1)/2,cy=(h-1)/2,D2=cx*cx+cy*cy,F=.0011*wide;
 for(let y=0,o=0;y<h;y++){const jy=y/step|0,b=y/step-jy;
  for(let x=0;x<w;x++,o+=4){const jx=x/step|0,a=x/step-jx,i=(jy*nx+jx)*2,k=i+nx*2,w0=(1-a)*(1-b),w1=a*(1-b),w2=(1-a)*b,w3=a*b;
   const X=G[i]*w0+G[i+2]*w1+G[k]*w2+G[k+2]*w3,Y=G[i+1]*w0+G[i+3]*w1+G[k+1]*w2+G[k+3]*w3,r2=((x-cx)*(x-cx)+(y-cy)*(y-cy))/D2,dim=1-wide*(.10*r2+.27*r2*r2);
   for(let c=0;c<3;c++){const f=(1-c)*F*r2;let px=X+(X-cx)*f,py=Y+(Y-cy)*f;px=px<0?0:px>w-1.001?w-1.001:px;py=py<0?0:py>h-1.001?h-1.001:py;const xi=px|0,yi=py|0,q=px-xi,t=py-yi,m=(yi*w+xi)*4+c;d[o+c]=((s[m]*(1-q)+s[m+4]*q)*(1-t)+(s[m+w*4]*(1-q)+s[m+w*4+4]*q)*t)*dim}
  }}
 g.putImageData(im,0,0)
}
// THE LIGHT OF THE HOUR (752). gold: a low sun from one side, warm where it lands, blue in the shadows, a little haze round it. street: a sodium lamp above the wall at night.
// Sodium light is nearly one colour: orange paint stays, red goes brown, blue and green go to dark greys. The flash is daylight, so where it lands the true colours come back.
function light752(target,w,h,gold,street,flash,scene){
 const g=target.getContext('2d',{willReadFrequently:true}),im=g.getImageData(0,0,w,h),d=im.data,lin=new Float32Array(256),back=new Uint8ClampedArray(4097),mono=!!scene?.mono166,spot=flash?scene?.spot619:null,A=w/h,F=Math.min(1,flash/.9),k=gold||street,side=((Math.imul(scene?.seed||1,2654435761)>>>0)/4294967296)<.5?-1:1;
 for(let i=0;i<256;i++)lin[i]=toLin230(i/255);for(let i=0;i<4097;i++)back[i]=Math.round(255*toPic230(i/4096));
 const M=Math.max(1,A),lx=.5+side*-.14;
 for(let y=0,o=0;y<h;y++){const v=y/(h-1);for(let x=0;x<w;x++,o+=4){const u=x/(w-1),R=lin[d[o]],G=lin[d[o+1]],B=lin[d[o+2]];let r,e,b;
  if(gold){const across=side<0?u:1-u,Y=.30*R+.59*G+.11*B,p=Math.sqrt(Y),lit=sm(clamp((p-.08)/.42))*(1-.50*across),fall=1.24-.60*across-.10*v,q=Math.hypot(across*A/M+.04,(v+.02)/M*1.0),haze=.105*Math.exp(-q*q/.16);
   const kr=.72+.66*lit,kg=.70+.09*lit,kb=.86-.44*lit;r=R*kr*fall+haze;e=G*kg*fall+haze*.52;b=B*kb*fall+haze*.22}
  else{const X=(u-lx)*A,yy=v+.30,q=X*X+yy*yy,near=Math.min(1.75,Math.pow(.60/(.24+q),1.35))*1.10,N=(.56*R+.42*G+.02*B),S=.27;/* what is left of the paint's own colour */
   r=(N*(1-S)+R*S)*near*1.10+.0030;e=(N*(1-S)+G*S)*near*.37+.0020;b=(N*(1-S)+B*S)*near*.050+.0026}
  let m=k;if(F){const f=F*Math.pow(flashBeam221(u,v,A,spot?spot[0]:.505,spot?spot[1]:.55),.85);m=k*(1-Math.min(1,f*1.12))}
  r=R+(r-R)*m;e=G+(e-G)*m;b=B+(b-B)*m;
  if(mono){r=e=b=.30*r+.60*e+.10*b}
  d[o]=back[r>=1?4096:r*4096|0];d[o+1]=back[e>=1?4096:e*4096|0];d[o+2]=back[b>=1?4096:b*4096|0]}}
 g.putImageData(im,0,0)
}
function flashBeam221(u,v,wh=.46,cu=.505,cv=.55){
 // Measured off the owner's two reference photos: a round pool of light just below the middle, still bright a quarter of the
 // picture's long side out, and all but gone at half of it. wh: the picture's width over its height.
 const L=Math.max(1,wh),x=(u-cu)*wh/L,y=(v-cv)/L,r=Math.sqrt(x*x+y*y);
 return Math.exp(-Math.pow(r/.288,2.6))
}
function flashSpec221(u,v,aspect,ink,gloss,lum,delta,fine,angle){
 // Direct-camera return: tight, textured highlight in the ink footprint,
 // a fainter skirt, and only on sufficiently reflective deposited paint.
 const x=(u-.57+.10*Math.sin(angle))*aspect,y=v-.465,r=x*x+y*y*.82;
 const core=1/(1+Math.pow(r/.0021,2)),halo=1/(1+r/.009);
 const facet=Math.max(.12,Math.min(1.48,.53+delta*3.1+fine*.66));
 const body=ink*ink;
 return body*gloss*(.88*core+.17*halo)*facet*(1-.70*lum);
}
// One flash lights paint and wall alike. The street light drops away as the shutter
// shortens; what the flash adds depends on how pale the surface is and how far it
// is from the lamp. Nothing stays bright just because it is paint.
function flashDiffuse221(tone,power,beam,glass,ink,shade,gain,night,room=0,shadow=0){
 const L=light230(),q=tone<=0?0:tone>=1?1024:tone*1024,qi=q|0,t=L.fine[qi]+(L.fine[qi+1]-L.fine[qi])*(q-qi),amb=t*(1-power*(night?.97:.86+.115*power));
 // Behind a window there is only the dark shop, further from the flash; the tag's own shadow falls on it.
 const clear=glass?.05+room:1,back=ink+(1-ink)*clear*(1-shadow);
 const v=amb+power*gain*beam*back*t/Math.max(.4,shade);
 const o=Math.sqrt(v<=.70?v:.70+.30*(1-Math.exp(-(v-.70)/.30)))*2048,oi=o|0;
 return L.back[oi]+(L.back[oi+1]-L.back[oi])*(o-oi)
}
// A compact optical reflection. Both lobes fade smoothly towards the
// unlit ink. Coverage can soften a reflection, never brighten an edge.
function flashBlack224(u,v,aspect,ink,gloss,lum,fine,inner,angle){
 const dark=1-sm(clamp((lum-.16)/.23));
 if(dark<.001||ink<.53)return 0;
 const x=(u-.56+.10*Math.sin(angle))*aspect,y=v-.465;
 const r=(x+.17*y)**2+y*y*.82;
 if(r>=.035)return 0;
 const core=Math.exp(-r/.0028);
 const shoulder=Math.exp(-r/.0085)*sm(clamp(1-r/.035));
 const film=sm(clamp((ink-.51)/.45))*(.36+.64*inner);
 return Math.min(1.40,film*gloss*dark*(1.38*core+.25*shoulder)*(.93+.14*fine));
}
function flashReturn224(u,v,aspect,ink,sheen,lum,delta,fine,inner,angle){
 const strength=sm(clamp((.39-lum)/.23));
 const normal=.86*flashSpec221(u,v,aspect,ink,sheen,lum,delta,fine,angle);
 if(!strength)return normal;
 const black=flashBlack224(u,v,aspect,ink,sheen,lum,fine,inner,angle);
 return normal*(1-strength)+black*strength;
}
// Extract long, narrow lows between brighter paint on both sides. A speck or
// outside edge lacks a continuing low along the nib track. No new marks.
function flashTracks222(p,w,h,r){
 const Y=new Uint8Array(w*h),out=new Uint8Array(w*h),pad=5*r;
 for(let i=0,j=0;i<Y.length;i++,j+=4)Y[i]=(54*p[j]+183*p[j+1]+19*p[j+2]+128)>>8;
 const a=w*r,b=r,tracks=[[a,b],[b,a],[a+b,a-b],[a-b,a+b]];
 for(let y=pad;y<h-pad;y++)for(let x=pad,i=y*w+x;x<w-pad;x++,i++){
  const c=Y[i];if(c<128||c>251)continue;
  let best=0;
  for(let k=0;k<4;k++){
   const t=tracks[k][0], across=tracks[k][1]*2;
   let d=Math.min(Y[i-across],Y[i+across])-c;
   if(d<2)continue;
   const f=i+t*3,g=i-t*3;
   const d1=Math.min(Y[f-across],Y[f+across])-Y[f],d2=Math.min(Y[g-across],Y[g+across])-Y[g];
   if(d1<1||d2<1||d1+d2<4)continue;
   d=Math.min(d,(d1+d2)*.5);
   if(d>best)best=d;
  }
  out[i]=Math.min(52,best);
 }
 return out;
}
// THE FLASH IN THE WALL. A flash beside the lens is seen again wherever the surface
// faces the camera squarely. A smooth panel gives a burnt-out spot, a rougher one a
// wide sheen, and the grain breaks its edge into sparkle.
// Each wall: [roughness, strength, orange peel].
function flashWall225(id){
 return {plastic:[.054,1,.030],wplastic:[.060,.9,.022],reddoor:[.068,.62,.024],night:[.080,.46,.024],gbox:[.066,.75,.024],rbox:[.066,.75,.024],
  tile:[.036,.95,.012],stairs:[.130,.26,.030],passage:[.050,.80,.014],tunnel:[.030,.95,.012],tmap:[.017,1,.002],tube:[.058,.75,.018],unit:[.085,.55,.024],van:[.058,.85,.020],sticker:[.062,.70,.016],
  glass:[.017,1,.002],shop:[.017,1,.002],mirror:[.015,1,.001]}[id]||[.10,.35,.03]
}
// Where the camera sees its own flash. Turn away from the wall and the spot slides
// to the near side, then leaves the picture: that is how you dodge the glare.
function flashSpot225(theta,wide=1){return [.505+1.22*Math.tan(theta)/wide,.55]}
// Where he has dragged the flash to: a point of the finished picture, turned back into a point of the flat wall behind the perspective.
function flashPlace619(u,v,theta){const k=.42*Math.sin(theta),fit=1/(1+Math.abs(k)),x=u*2-1,sc=fit/(1+k*fit*x);return [(1+x*sc)/2,.5+(v-.5)*sc*Math.cos(theta)]}
function flashLobe225(dx,dy,nx,ny,a){const x=.40*dx-nx,y=.40*dy-ny,q=1+(x*x+y*y)/(a*a);return 1/(q*q)}
// THE TAG'S SHADOW BEHIND THE GLASS (the owner's flash photo of a shop window). The flash goes through the pane and lights the room, but not
// where the paint stops it: so the tag throws a dark copy of itself on whatever stands behind, pushed away from the flash.
// [how far it lands to the side, how far down, how much of the room the flash reaches, softness], in picture widths.
function glassRoom616(id){return {shop:[.062,.012,1.1,.0030],glass:[.050,.010,.95,.0030],reddoor:[.034,.008,.5,.0028],tmap:[.0055,.0022,0,.0011]}[id]||null}
// How much paint stands between the flash and each spot of the room: the ink mask, small and slightly soft.
function paintShade616(mask,sw,sh,soft,wide=0){
 const w=Math.max(2,Math.min(sw,Math.round(wide||Math.max(420,sw*.5)))),h=Math.max(2,Math.round(w*sh/sw)),m=new Float32Array(w*h),t=new Float32Array(w*h),kx=sw/w,ky=sh/h;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)m[y*w+x]=mask[(((y+.5)*ky|0)*sw+((x+.5)*kx|0))*4+3]/255;
 const q=Math.max(1,Math.round(soft*w));
 for(let pass=0;pass<2;pass++){
  for(let y=0;y<h;y++){let v=0;for(let k=-q;k<=q;k++)v+=m[y*w+Math.max(0,Math.min(w-1,k))];for(let x=0;x<w;x++){t[y*w+x]=v/(2*q+1);v+=m[y*w+Math.min(w-1,x+q+1)]-m[y*w+Math.max(0,x-q)]}}
  for(let x=0;x<w;x++){let v=0;for(let k=-q;k<=q;k++)v+=t[Math.max(0,Math.min(h-1,k))*w+x];for(let y=0;y<h;y++){m[y*w+x]=v/(2*q+1);v+=t[Math.min(h-1,y+q+1)*w+x]-t[Math.max(0,y-q)*w+x]}}
 }
 return {m,w,h}
}
// THE THROWAWAY-CAMERA LOOK of a flash photo (the owner's references): warm, burnt middle, green-black shadows, coarse grain. k: how much.
function flashFilm617(q,k,ink=0,pale=0){
 // Old film never prints black: the darks stop at a warm charcoal, the whites at warm cream, and colours fade a little (measured from the photos).
 // The photos lean green in the shadows; the owner does not want that, so red is never below green here, and dark edges keep the wall's own colour.
 const l=.3*q[0]+.59*q[1]+.11*q[2],F=[.113,.110,.092],T=[.985,.962,.920],M=[.014,-.001,-.009];
 for(let c=0;c<3;c++){
  let v=q[c]+(l-q[c])*k*(.13-.09*ink+.42*pale*(1-ink)/* a flash is daylight: white tiles lose the lamps' yellow */+.20*(1-.5*ink)*Math.pow(1-l,5));/* what the flash doesn't reach loses its own colour */
  v+=k*.14*4*v*(1-v)*(v-.42);
  v+=k*(F[c]+v*(T[c]-F[c])+M[c]*4*v*(1-v)-v);
  q[c]=v<0?0:v>1?1:v
 }
 return q
}
let grain617=null;
function filmGrain617(){
 if(grain617)return grain617;
 const n=256,a=new Float32Array(n*n),b=new Float32Array(n*n);let s=40961;for(let i=0;i<n*n;i++){s=(Math.imul(s,1664525)+1013904223)>>>0;a[i]=s/4294967296-.5}
 // silver clumps: a little wider than one dot
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const l=(x+n-1)%n,r=(x+1)%n,u=(y+n-1)%n*n,d=(y+1)%n*n;b[y*n+x]=1.5*(.34*a[y*n+x]+.17*(a[y*n+l]+a[y*n+r]+a[u+x]+a[d+x]))+.35*a[(y>>1)*n+(x>>1)]}
 return grain617=b
}
// WET PAINT CATCHES THE FLASH. Paint stands up from the wall like a low ridge, and each drip like a thread. A ridge shines only where its side
// leans back towards the flash, so the glint is a thin broken line down the near side. dx,dy: from the flash's own spot; gx,gy: the slope.
function wetGlint617(dx,dy,gx,gy,rough){
 const x=.17*dx+gx,y=.17*dy+gy,a=.040+.050*rough,q=1+(x*x+y*y)/(a*a),s=gx*gx+gy*gy;
 if(s<.0002)return 0;
 const f=-(gx*dx+gy*dy)/(Math.sqrt(s*(dx*dx+dy*dy))+1e-6);// 1: that side faces the flash square on, 0: edge on
 return f<=.1?0:Math.min(1,s*140)*Math.min(1,(f-.1)*1.9)/q
}
// WHAT ELSE IS IN THE PICTURE (819). The owner: "Flash should interact with materials in the frame for example reflect off the metal barrier and frame work". Things beside the wall
// throw the flash back by their own shape: a rounded rail or tube in one long line where it faces the camera, slats off their edges, a flat sheet in a soft patch, glass in a small hard burst, water in broken glints.
// r: [left, top, right, bottom, kind, how strong], in parts of the picture. dx, dy: from the flash's own spot. lum, fine: how light the photo is there, and its grain.
const POOL822=[.965,.945,.910,.875,.835,.770,.690,.590,.480,.390,.325,.280,.245,.215,.192,.172,.156,.142];
function pool822(q){const x=q*50,i=Math.min(16,x|0),f=Math.min(1,x-i);return POOL822[i]+(POOL822[i+1]-POOL822[i])*f}
// HIS PIECE IN HIS PHOTO (823). The owner put ours beside his flash photo: the piece was dim and its black outline had gone blue. How bright each thing is there, read off his photo every twentieth of the picture's length out from
// the burst. PAINT823: pale paint, against how it looks by day. STRIP823: clear strips and posts, seen from the side: dim right at the burst, brightest a third of the way out, still bright past the middle.
// REFLECTIVE LETTERING (830). The owner: "On the new motorway surface signs are the white text information is reflective". The white of a road sign sends light straight back to where it came from, so in a flash every letter and border
// lights up white, wherever the burst is, and hardly fades towards the ends. Paint over it stops that. v: how much of the spot is white sheeting, 0 to 255.
function retro830(v,ink,flash,u,y,hx,hy,w,h){if(!v)return 0;const L=Math.max(w,h),a=(u-hx)*w/L,b=(y-hy)*h/L;return Math.min(.97,v/255*Math.pow(flash,.7)*(.62+.36*Math.exp(-(a*a+b*b)/.10)))*Math.pow(1-ink,2)}
// HIS LIGHT, SPOT BY SPOT (828). He framed our Roadside photo like his own, so the two could be laid flat on the same wall and measured: how light the panels (p), the clear strips (s) and the barrier (r) are, every
// twentieth of the picture's length from the burst (along from -.10, down from -.25; the barrier in twelve lines from its top to its foot). The burst sits near one end in his photo: the short side is the one away from the middle.
const LIGHT828={p:[[28,31,32,34,36,36,35,35,34,34,34,34,34,34,39,38,40],[33,37,54,63,72,70,64,60,55,48,45,42,39,36,38,41,36],[43,61,107,114,120,110,92,82,73,62,56,48,43,38,39,36,36],[65,108,174,188,187,168,128,112,97,80,64,54,48,41,39,39,37],[94,178,231,232,212,191,141,122,105,84,64,56,49,42,41,39,37],[113,209,249,246,215,197,144,124,106,84,64,56,49,43,42,39,37],[80,156,225,224,156,183,138,120,104,83,64,56,49,42,42,39,37],[47,74,127,146,134,144,118,107,97,80,62,55,48,42,41,39,37],[35,38,57,70,79,105,98,95,91,77,61,54,48,42,41,39,37]],s:[[28,31,31,33,36,36,37,39,38,39,38,37,32,36,39,38,41],[30,30,38,41,48,107,151,158,154,138,123,95,41,64,39,40,35],[31,35,45,51,63,156,202,206,198,187,171,138,95,40,35,34,35],[34,37,70,80,83,123,228,231,226,218,214,182,130,45,35,36,35],[39,54,117,131,134,221,242,238,235,229,225,204,136,77,46,39,40],[51,92,193,185,147,236,245,245,242,237,233,204,121,69,47,40,40],[37,50,113,136,128,216,240,233,233,201,219,202,130,70,48,41,41],[33,37,52,77,86,155,218,212,204,192,190,103,75,50,44,40,40],[36,36,48,54,80,109,116,125,95,93,55,56,49,40,40,39,39]],r:[[51,56,88,119,166,170,173,160,160,114,60,37,41,34,34,34,35],[51,57,92,126,165,173,171,163,168,157,127,95,79,75,63,51,47],[106,118,175,210,207,208,208,201,190,169,143,107,83,75,60,52,47],[52,58,100,142,177,186,192,186,194,189,168,153,132,101,79,57,50],[53,59,100,141,170,178,181,180,174,166,153,125,95,74,60,52,47],[80,89,150,187,204,207,206,201,196,183,158,124,94,69,54,49,45],[115,128,190,207,211,210,209,205,203,192,176,159,128,91,69,58,52],[64,71,117,157,185,199,206,205,203,199,188,170,146,108,77,62,52],[60,66,108,150,179,193,200,199,192,186,177,157,132,103,81,63,52],[63,70,109,145,175,186,192,193,185,180,170,148,122,95,74,61,51],[60,67,109,157,186,197,203,198,196,187,177,151,120,96,73,60,51],[34,38,52,67,86,112,113,127,123,100,90,92,85,74,59,50,48]]},ROWS828=[-.25,-.20,-.15,-.10,-.05,0,.05,.10,.14];
function light828(T,X,row,hx){const n=T[0].length-1,j=Math.max(0,Math.min(T.length-1.001,row)),j0=j|0,g=j-j0,s=hx<=.5?1:-1,x=X*s,at=x=>{const o=Math.max(0,-.10-x),i=Math.max(0,Math.min(n-.001,(x+.10)*20)),i0=i|0,f=i-i0,a=T[j0],b=T[j0+1],v=(a[i0]*(1-f)+a[i0+1]*f)*(1-g)+(b[i0]*(1-f)+b[i0+1]*f)*g;return 34+(v-34)*Math.exp(-o/.05)},
 even=Math.max(0,1-Math.abs(.5-hx)*4.2)/* a burst in the middle lights both sides alike */;m=T===LIGHT828.r?.09*even:0,on=x=>{if(Math.abs(x)>=m)return at(x);const l=at(-m);return l+(at(m)-l)*(x+m)/(2*m)}/* no dark gap in the barrier right under the burst, and no step either: it runs from one side to the other (830) */,a=on(x),b=on(-x);return(T===LIGHT828.p?a+(b-a)*even*.42:a+(Math.max(a,b)-a)*even)/255}
function row828(d){let i=0;while(i<7&&d>ROWS828[i+1])i++;return i+(d-ROWS828[i])/(ROWS828[i+1]-ROWS828[i])}
const PAINT823=[1.35,1.33,1.31,1.29,1.26,1.23,1.16,1.03,.83,.65,.51,.40,.30,.21,.16,.13,.11,.10,.09,.08,.08],STRIP823=[.16,.22,.40,.66,.86,.93,.94,.93,.91,.88,.83,.78,.70,.54,.37,.25,.18,.14,.12,.10,.09];
function step823(T,q){const x=q*20,i=Math.min(T.length-2,x|0),f=Math.min(1,x-i);return T[i]+(T[i+1]-T[i])*f}
// DUST IN THE FLASH (822). The owner: "pick up dust speck reflecting off the flash in dusty spots like warehouse and water tunnels and culvert box". Dust hanging right in front of the lens lights up and is far out of
// focus: soft pale discs, most of them tiny, a few bigger and very faint, more of them near the flash. Never hard bright dots: those read as glitter.
function dust822(g,w,h,much,flash,seed,cu,cv){
 let q=(seed>>>0)||5171;const rn=()=>{q=(Math.imul(q,1664525)+1013904223)>>>0;return q/4294967296},L=Math.max(w,h),n=Math.round(150*much);g.save();g.globalCompositeOperation='screen';
 for(let i=0;i<n;i++){const near=rn()<.45,a=rn()*6.283,d=near?.42*Math.sqrt(rn()):0,x=near?cu*w+Math.cos(a)*d*L:rn()*w,y=near?cv*h+Math.sin(a)*d*L:rn()*h,k=rn(),big=k>.93,mid=!big&&k>.70,R=L*(big?.007+.009*rn():mid?.0028+.0030*rn():.0009+.0013*rn()),e=Math.hypot((x-cu*w)/L,(y-cv*h)/L),
   A=flash*(big?.045+.055*rn():mid?.09+.12*rn():.30+.42*rn())*(.42+.58*Math.exp(-Math.pow(e/.34,2))),sq=.82+.18*rn();
  g.save();g.translate(x,y);g.rotate(a);g.scale(1,sq);const o=g.createRadialGradient(0,0,0,0,0,R),c=v=>`rgba(255,246,228,${(A*v).toFixed(3)})`;
  if(big||mid){o.addColorStop(0,c(.72));o.addColorStop(.62,c(.78));o.addColorStop(.82,c(1));o.addColorStop(1,c(0))}else{o.addColorStop(0,c(1));o.addColorStop(.45,c(.6));o.addColorStop(1,c(0))}
  g.fillStyle=o;g.beginPath();g.arc(0,0,R,0,6.3);g.fill();g.restore()}
 g.restore()
}
function metal819(r,u,v,dx,dy,lum,delta,fine){
 const k=r[4],x=.40*dx,y=.40*dy,tx=(u-r[0])/(r[2]-r[0]),ty=(v-r[1])/(r[3]-r[1]),L=(a,b,ax,ay)=>{const q=1+(a*a)/(ax*ax)+(b*b)/(ay*ay);return 1/(q*q)},rub=Math.max(.35,1+fine*.022);
 const e=k==='b'?L(x,y-.46*Math.sin(ty*9.42+.35),.23,.075)+.30*L(x,y,.16,.30)+.30*L(x,y,.42,.60)/* galvanised steel glows a little all along */
  :k==='h'?L(x,y-(ty-.5)*1.7,.24,.11):k==='v'?L(x-(tx-.5)*1.7,y,.11,.24)+.24*L(x,y,.36,.60)
  :k==='r'?.62*L(x,y,.17,.24)+.38*L(x,y,.42,.42)/* a thin clear strip: light goes in and comes back a long way out */:k==='s'?L(x,y,.17,.26)*Math.max(0,Math.min(1.6,.35+fine*.075))
  :k==='g'?L(x,y,.020,.020)*1.3+.10*L(x,y,.07,.07):k==='w'?L(x,y,.13,.34)*Math.min(1,ty*6,(1-ty)*6)*Math.max(0,Math.min(1.7,(delta-.015)*11))
  :L(x+fine*.0012,y,.085,.085);
 return r[5]*e*(k==='g'||k==='w'?1:rub*(.50+.75*lum))
}
let peel225=null;
function flashPeel225(){
 if(peel225)return peel225;
 // A tileable field of soft dimples, stored as slopes.
 const n=128,H=new Float32Array(n*n);let s=77123;const rnd=()=>(s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296;
 for(const [step,amp] of [[8,1],[4,.55]]){const m=n/step,G=Array.from({length:m*m},rnd);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const X=x/step,Y=y/step,i=X|0,j=Y|0,f=X-i,g=Y-j,u=f*f*(3-2*f),v=g*g*(3-2*g),at=(a,b)=>G[(b%m)*m+a%m];
   H[y*n+x]+=amp*((at(i,j)*(1-u)+at(i+1,j)*u)*(1-v)+(at(i,j+1)*(1-u)+at(i+1,j+1)*u)*v)}}
 const N=new Float32Array(n*n*2);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){N[(y*n+x)*2]=3.4*(H[y*n+(x+1)%n]-H[y*n+(x+n-1)%n]);N[(y*n+x)*2+1]=3.4*(H[((y+1)%n)*n+x]-H[((y+n-1)%n)*n+x])}
 return peel225=N
}
function camera159b(source,target,w,h,angle,flash,grain,scene){
 flash=Math.min(1,(flash||0)/.9);// the last tenth of the slider is full power
 target.width=w;target.height=h;
 const g=target.getContext('2d',{willReadFrequently:true});
 g.imageSmoothingQuality='high';g.drawImage(source,0,0,w,h);
 const mono=!!scene?.mono166;
 const amount=scene?.sharp174??0,plain=!angle&&!flash&&!grain&&!mono;
 if(!amount&&plain)return;
 const im=g.getImageData(0,0,w,h),p=im.data;
 clarity174(p,w,h,amount,w/source.width);
 if(plain){g.putImageData(im,0,0);return}
 const src=angle?p.slice():p;
 let shade230v=1;
 const theta=angle*Math.PI/180,k=.42*Math.sin(theta),fit=1/(1+Math.abs(k)),cx=(w-1)/2,cy=(h-1)/2;
 // Use actual ink and glass coverage before applying the photo grade.
 const sw=source.width,sh=source.height,mask=scene?.mask;
 const panes=scene?.panes165||(scene?.pane164?[scene.pane164]:[]),relief=scene?.relief164;
 const rgb=new Float32Array(3),rough=scene?.flashRough221??.42;
 const inkGloss=flash&&scene?.inks?Object.keys(INK).map(ty=>INK[ty]?.chrome ? .99 : INK[ty]?.gloss ? .91 : DYEINK[ty] ? .67 : /oil|paint|fluid/.test(ty) ? .86 : .54):[];
 const aspect=w/h,trackStep=Math.max(1,Math.round((scene?.p||1)*w/sw*.60));
 let tracks=null;
 if(flash&&mask){
  const cached=scene.track222;
  if(cached?.source===source&&cached.w===w&&cached.h===h&&cached.amount===amount)tracks=cached.tracks;
  else {
   tracks=flashTracks222(src,w,h,trackStep);
   if(w*h<2100000)scene.track222={source,w,h,amount,tracks};
  }
 }
 // Meter broad neighbourhoods once per photo, away from the live canvas.
 let meter,mw,mh;
 if(flash){
  const thumb=document.createElement('canvas'),ratio=Math.min(1,104/Math.min(w,h));
  thumb.width=mw=Math.max(2,Math.round(w*ratio));thumb.height=mh=Math.max(2,Math.round(h*ratio));
  const m=thumb.getContext('2d');m.imageSmoothingQuality='high';m.drawImage(target,0,0,mw,mh);
  const a=m.getImageData(0,0,mw,mh).data;meter=new Float32Array(mw*mh);
  for(let j=0;j<meter.length;j++)meter[j]=(.28*a[j*4]+.62*a[j*4+1]+.1*a[j*4+2])/255;
  thumb.width=thumb.height=1
 }
 const wm=flash?wall188(scene||{}):null,mat225=flash?flashWall225(scene?.surf225):null,pane225=flash?flashWall225('glass'):null,allGlass225=mat225&&mat225[0]<.02,paper225=scene?.surf225==='tmap',/* a printed map sits right behind that glass and takes the light */peel=flash?flashPeel225():null,wide225=Math.max(1,w/h),at619=flash?scene?.spot619:null,[hx,hy]=!flash?[0,0]:at619?flashPlace619(at619[0],at619[1],theta):flashSpot225(theta,wide225),tall=wide225*sh/sw,/* a wide picture is measured by its height, so an iPad gets the same burst as a phone */px225=1/Math.max(.5,(scene?.p||1)*.46);
 // The camera meters the flash: a pale wall needs less of it than a dark one.
 let gain230=1.3,pale617=0;if(meter){let t=0;for(const v of meter)t+=v;pale617=flash*flash*Math.max(0,Math.min(1,(t/meter.length-.50)/.22));/* a white wall throws light back at itself, so its edges stay lighter */gain230=Math.max(.95,1.55-.75*t/meter.length)*(1+flash*flash*Math.max(.15,.95-1.25*t/meter.length))}
 const room616=flash&&mask?glassRoom616(scene?.surf225):null,cast616=room616?paintShade616(mask,sw,sh,room616[3]):null,offX=room616?(room616[0]-.10*Math.sin(theta)*room616[0]/.06)*Math.min(1,sh/sw*.75):0,offY=room616?room616[1]*sw/sh:0;
 const onPane617=scene?.surf225==='shop'||scene?.surf225==='glass',/* paint behind the window's frame is in the ink map but can't be seen */film617=flash?flash*flash:0,grit=film617?filmGrain617():null,gs=film617?Math.max(1,w/(scene?.night819?1250:760)):1,tri=[0,0,0],bump617=film617&&mask?paintShade616(mask,sw,sh,sw>sh?.0024:.0046,Math.min(sw,sw>sh?1320:900)):null;
 const things=flash&&scene?.near819||null,[bw,bh]=scene?.size819||[sw,sh]/* these two maps have the size of the whole picture, not of the preview */,keep819=things&&scene.keep?.length===bw*bh?scene.keep:null,cover819=things&&scene.cover819?.length===bw*bh?scene.cover819:null,far819=things?scene.far819||0:0,night819=things&&scene.night819?1:0,rough819=(night819?.50:.20)+1.1*(grain||0);if(night819)gain230*=.60;/* at night a smooth panel sends the light on, not back: away from the burst it goes dark (820, after the owner's own flash photo of the Roadside wall) *//* the grain of the film: a touch, and as much more as the Grain slider asks for */
 const sign830=flash&&scene?.sign830?.length===bw*bh?scene.sign830:null,at830=(u,v)=>Math.max(0,Math.min(bh-1,Math.round(v*(bh-1))))*bw+Math.max(0,Math.min(bw-1,Math.round(u*(bw-1))));
 let seed=384915;
 for(let x=0;x<w;x++){
  const u=x/cx-1,scale=fit/(1+k*fit*u),sx=cx*(1+u*scale),ix=Math.max(0,Math.min(w-2,Math.floor(sx))),fx=sx-ix;
  const syScale=scale*Math.cos(theta),col819=things&&things.filter(r=>sx/(w-1)>=r[0]&&sx/(w-1)<=r[2]);
  for(let y=0;y<h;y++){
   const sy=cy+(y-cy)*syScale,iy=Math.max(0,Math.min(h-2,Math.floor(sy))),fy=sy-iy,j=(iy*w+ix)*4,i=(y*w+x)*4;
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   const noise=grain*((seed>>>24)+((seed>>>16)&255)-255)*.115;
   for(let c=0;c<3;c++){
    const a=j+c,b=a+w*4;
    const tone=angle?((1-fx)*src[a]+fx*src[a+4])*(1-fy)+((1-fx)*src[b]+fx*src[b+4])*fy:src[i+c];
    if(!flash&&!mono)p[i+c]=tone+noise;else rgb[c]=tone;
   }
   if(!flash&&!mono)continue;
   let ink=0,gloss=0,inner=0;
   if(flash&&mask){
    const ax=sx/(w-1)*(sw-1),ay=sy/(h-1)*(sh-1),mx=ax|0,my=ay|0;
    const q=(my*sw+mx)*4+3,r=mx<sw-1?4:0,t=my<sh-1?4*sw:0,dx=ax-mx,dy=ay-my;
    ink=((1-dy)*((1-dx)*mask[q]+dx*mask[q+r])+dy*((1-dx)*mask[q+t]+dx*mask[q+t+r]))/255;
    if(ink>.05&&scene?.inks){
     const ii=scene.inks[inkCell(ax/(scene.p||1),ay/(scene.p||1))]||0;
     gloss=inkGloss[ii-1]??.36;
     if(ink>.54&&Math.max(rgb[0],rgb[1],rgb[2])<125){
      const step=Math.max(1,Math.round((scene.p||1)*1.8));
      const l=Math.max(0,mx-step),r=Math.min(sw-1,mx+step),t=Math.max(0,my-step),b=Math.min(sh-1,my+step);
      inner=.5*ink+(mask[(my*sw+l)*4+3]+mask[(my*sw+r)*4+3]+
        mask[(t*sw+mx)*4+3]+mask[(b*sw+mx)*4+3])/2040;
     }
    }
   }
   const low=Math.min(rgb[0],rgb[1],rgb[2])/255;
   const lum=(rgb[0]*.28+rgb[1]*.62+rgb[2]*.10)/255;
   // A high minimum channel identifies white even in warm ambient light.
   const v=Math.max(0,Math.min(1,(low*.69+lum*.31-.34)/.43));
   const white=v*v*(3-2*v);
   // Retain the painted surface's high-frequency variation under bright whites.
   const u0=sx/(w-1),v0=sy/(h-1);
   let delta=0,detail=0;
   if(meter){
    const tx=u0*(mw-1),ty=v0*(mh-1),xx=Math.min(mw-2,tx|0),yy=Math.min(mh-2,ty|0),a=tx-xx,b=ty-yy,j=yy*mw+xx;
    const local=(1-b)*((1-a)*meter[j]+a*meter[j+1])+b*((1-a)*meter[j+mw]+a*meter[j+mw+1]);
    delta=lum-local;
    // Protect high contrast lettering and lift small reflections on metal.
    detail=flash*4*lum*(1-lum)*delta/(1+42*delta*delta)*(.12+.16*ink);
   }
   let glint=0,paneHere=false,wired225=false;
   if(flash)for(let pi=0;pi<panes.length;pi++){const pane=panes[pi];if(u0>pane[0]&&u0<pane[2]&&v0>pane[1]&&v0<pane[3]){
    paneHere=true;wired225=!!pane[8];
    if(ink>=.98||pane[6]===0||at619)continue;
    const dx=(u0-pane[4])*Math.max(1,sw/sh),dy=(v0-pane[5])*Math.max(1,sh/sw),r2=dx*dx+dy*dy;
    if(r2<.008){
     const upper=pane[7],wired=pane[8],axial=wired?(dx+.24*dy)**2*.82+dy*dy*1.36:r2;
     const scatter=wired?1-.15*Math.sin(289*(dx+dy))*Math.sin(274*(dx-dy)):1;
     const core=1/(1+Math.pow(axial/(upper?.000079:.000055),2));
     const halo=1/(1+axial/(upper?.00055:.00036));
     const feather=Math.min(1,160*Math.min(u0-pane[0],pane[2]-u0,v0-pane[1],pane[3]-v0));
     glint=Math.max(glint,flash*(1-ink)**2*feather*(1-r2/.008)*(.63*core+.12*halo)*(pane[6]??1)*scatter);
    }
   }}
   let beam=flash?Math.pow(flashBeam221(x/(w-1),y/(h-1),w/h,at619?at619[0]:.505,at619?at619[1]:.55),1-.5*pale617)*(far819&&v0<far819?.10+.90*Math.max(0,1-(far819-v0)*160):1)/* a flash doesn't reach the houses behind */:0;
   const L819=Math.max(w,h),q819=things?Math.hypot((u0-hx)*w/L819,(v0-hy)*h/L819):0;
   let thing=null;if(things)for(const r of col819)if(v0>=r[1]&&v0<=r[3])thing=r;
   const at819=keep819||cover819?Math.min(bh-1,Math.round(v0*(bh-1)))*bw+Math.min(bw-1,Math.round(u0*(bw-1))):0,leafy=cover819&&cover819[at819];if(leafy)thing=null;
   const bare819=thing||leafy||keep819&&keep819[at819]<118;/* not the wall: grass, road and trees have no shine */;if(night819){beam=Math.max(beam*(scene.ribbed819?.50+.50*ink:1),(far819&&v0<far819?.03:scene.ribbed819?.20+.30*ink:.46)*Math.exp(-Math.pow(q819/.55,2)));if(bare819&&!thing&&!leafy)beam*=1-.50*sm(clamp((v0-.68)/.14))}
   let shade616=0,lit616=0;
   if(cast616&&(paneHere||paper225)&&ink<.99){
    const X=(u0-offX)*(cast616.w-1),Y=(v0-offY)*(cast616.h-1);
    if(X>=0&&Y>=0&&X<cast616.w-1&&Y<cast616.h-1){const xi=X|0,yi=Y|0,a=X-xi,b=Y-yi,z=yi*cast616.w+xi,m=cast616.m;shade616=(1-b)*((1-a)*m[z]+a*m[z+1])+b*((1-a)*m[z+cast616.w]+a*m[z+cast616.w+1])}
    // Lamps and neon in the room make their own light: no shadow falls on those.
    const top=Math.max(rgb[0],rgb[1],rgb[2])/255,own=Math.max(0,Math.min(1,(top-.62)/.25));
    shade616=Math.min(1,shade616*1.15)*(1-own)*.97;lit616=room616[2]
   }
   if(wm&&!(y&3))shade230v=grid230(wm,wm.E,0,1,u0*(wm.w-1),v0*(wm.h-1));// changes too slowly to need every pixel
   const fine=flash&&ink>.05?((Math.imul((u0*sw)|0,1597334677)^Math.imul((v0*sh)|0,3812015801))>>>20)/4095:0;
   const texture=relief&&flash&&ink>.05?Math.min(1,Math.abs(relief.m[Math.round(v0*(relief.h-1))*relief.w+Math.round(u0*(relief.w-1))])):0;
   const sheen=gloss*(paneHere?1:1-.41*rough)*(1-.17*texture);
   const spec=flash&&gloss&&!things?flash*.40*flashReturn224(u0-hx+.565,v0-hy+.465,aspect,ink,sheen,lum,delta,fine,inner,0):0;
   let hot=0,strip819=0;
   if(flash){
    const dx=(u0-hx)*wide225,dy=(v0-hy)*tall,near=dx*dx+dy*dy;
    if(near<.55){
     const wx=u0*sw*px225,wy=v0*sh*px225,xi=Math.floor(wx),yi=Math.floor(wy),fa=wx-xi,fb=wy-yi,x0=xi&127,x1=(xi+1)&127,y0=(yi&127)*128,y1=((yi+1)&127)*128,
      soft=c=>(peel[(y0+x0)*2+c]*(1-fa)+peel[(y0+x1)*2+c]*fa)*(1-fb)+(peel[(y1+x0)*2+c]*(1-fa)+peel[(y1+x1)*2+c]*fa)*fb*(1-.55*film617);
     // Wired glass is cast, so it is lumpy: it gathers a broad, broken share of the
     // burst from the wall beside it. Flat window glass only mirrors the lamp itself.
     const clear=paneHere||allGlass225,m=bare819?[.22,.05,.02]:wired225?[.050,.80,.036]:paneHere&&!allGlass225?[.034,1,.006]:clear?pane225:mat225;
     const pl=night819?.07:things?.30:1;let nx=soft(0)*m[2]*pl,ny=soft(1)*m[2]*pl,smear=0;
     if(clear){
      // Clean glass gives a small hard burst. Old finger marks and wiping light up
      // faintly round it, in long slanting streaks.
      const q=((((wy*.22-wx*.13)|0)&127)*128+(((wx*.035)|0)&127))*2;
      smear=(.030+.05*Math.max(0,peel[q+1]+.25))/(1+near/.012)
     }else if(wm){
      const X=Math.max(1,Math.min(wm.w-2,(u0*wm.w)|0)),Y=Math.max(1,Math.min(wm.h-2,(v0*wm.h)|0)),z=Y*wm.w+X,F=wm.fine;
      const g8=(night819?.0004:.0011)*(things?1-.92*ink:1)/* a coat of paint has a face of its own: signwriting stood out of it like an embossed plate (848) */;nx+=(F[z+1]-F[z-1])*g8;ny+=(F[z+wm.w]-F[z-wm.w])*g8
     }
     const st819=scene?.ribbed819?2.1:1,X819=.40*dx-nx,Y819=(.40*dy-ny)/st819,Q819=X819*X819+Y819*Y819;
     const bare=night819&&!bare819?m[1]*(4.2/Math.pow(1+Q819/.00020,1.5)+1.05/Math.pow(1+Q819/.0019,1.5)+.13/(1+Q819/.010)):m[1]*flashLobe225(dx,dy,nx,ny,m[0]+(clear?0:.02*texture))*(wired225?Math.max(.22,Math.min(1.5,.80+delta*9)):1)+smear;/* the mesh inside still breaks it up */
     // Paint levels over the grain and shines as its own film.
     const coat=gloss?.72*gloss*flashLobe225(dx,dy,nx*.36+delta*.05,ny*.36+(things?0:(fine-.5)*.010),.040+.07*(1-gloss)):0;
     // There is one flash, so a pane next to the hot spot doesn't show a second.
     glint*=near<.012?0:near<.12?.55:.70;
     const fade=near>.40?(.55-near)/.15:1;
     hot=1-Math.exp(-4.2*flash*fade*(night819?.40:1)*(bare*(1-ink)+coat*ink*(night819?.55:1)));
    }
   }
   if(thing&&thing[4]==='r'&&night819){const X=.40*(u0-hx)*wide225,Y=.40*(v0-hy)*tall/2.1,Q=X*X+Y*Y,over=1/(1+Q/.0022);strip819=sm(clamp((over-.10)/.35))*(1-.7*ink);hot*=1-.86*strip819}
   if(thing){const dx=(u0-hx)*wide225,dy=(v0-hy)*tall,f=wm?wm.fine[Math.min(wm.h-1,(v0*wm.h)|0)*wm.w+Math.min(wm.w-1,(u0*wm.w)|0)]:0;hot=Math.max(hot,1-Math.exp(-3.4*flash*metal819(thing,u0,v0,dx,dy,lum,delta,f)*(1-.62*ink)*(1-strip819)))}
   let wet617=0;
   if(!things&&bump617&&ink>.35&&gloss&&(paneHere||!onPane617)){
    const X=Math.max(1,Math.min(bump617.w-2,u0*(bump617.w-1)+.5|0)),Y=Math.max(1,Math.min(bump617.h-2,v0*(bump617.h-1)+.5|0)),z=Y*bump617.w+X,m=bump617.m,dx=(u0-hx)*wide225,dy=(v0-hy)*tall,rr=dx*dx+dy*dy,
     gn=grit[((y/gs/1.7|0)&255)*256+((x/gs/1.7|0)&255)],px=x/gs/11,py=y/gs/11,ax=px|0,ay=py|0,fa=px-ax,fb=py-ay,G=(a,b)=>grit[((ay+b)&255)*256+((ax+a)&255)],patch=((G(0,0)*(1-fa)+G(1,0)*fa)*(1-fb)+(G(0,1)*(1-fa)+G(1,1)*fa)*fb)*3.2/* wet in some places, already level in others */,colour=Math.max(rgb[0],rgb[1],rgb[2])/255,body617=.42+.58*Math.min(1,colour*3);
    wet617=Math.min(.92,film617*gloss*ink*wetGlint617(dx,dy,(m[z-1]-m[z+1])*.9,(m[z-bump617.w]-m[z+bump617.w])*.9,.35+gn)*body617*Math.max(0,Math.min(1.6,.10+patch*1.5+gn*1.6))*2.6*Math.exp(-Math.pow(rr/.13,1.3))/* only the paint right by the flash: carried further it drew an edge round every letter and looked embossed */+film617*gloss*ink*Math.exp(-rr/.035)*Math.max(0,Math.min(1,(grit[((y/gs/1.25|0)&255)*256+((x/gs/1.25+60|0)&255)]-.10)*7))*.5/* close to the burst the skin of the paint sparkles */)
   }
   // Bare metal round the map's glass (the steel frame of the phone's portrait photo) throws the flash back in a tall soft streak.
   if(paper225&&film617&&h>w&&(u0<.071||u0>.927))hot=Math.max(hot,film617*1.05*Math.exp(-Math.pow(Math.abs(v0-hy)/.17,2))*Math.min(1,.45+1.6*lum));
   if(paper225&&film617&&h>w&&v0<.034)hot=Math.max(hot,film617*.8*Math.exp(-(((u0-hx)/.16)**2))*Math.min(1,.3+1.6*lum));
   // The burst also fogs the film round it: paint, map and wall all wash out towards warm white.
   let fog617=0;
   if(film617){const L=Math.max(w,h),fx=(u0-hx)*w/L,fy=(v0-hy)*h/L,q=Math.sqrt(fx*fx+fy*fy);fog617=film617*(night819?.26*Math.exp(-Math.pow(q/.030,1.3))+.06*Math.exp(-Math.pow(q/.12,1.6)):.62*Math.exp(-Math.pow(q/.062,1.5))+.24*Math.exp(-Math.pow(q/.17,2)))}
   let groove=0;
   if(tracks&&ink>.54&&white>.28&&low>.47){
    const row=iy*w+ix;
    const t=(1-fy)*((1-fx)*tracks[row]+fx*tracks[row+1])+fy*((1-fx)*tracks[row+w]+fx*tracks[row+w+1]);
    // Preserve the difference after the flash shoulder, not before it.
    groove=flash*ink*ink*white*Math.min(.235,t*.0145)*(.68+.32*beam);
   }
   if(mono&&!night819){
    // Panchromatic channel mix with a gentle yellow-filter bias.
    const base=(.325*rgb[0]+.585*rgb[1]+.09*rgb[2])/255;
    const lit=flash?flashDiffuse221(base,flash,beam,paneHere&&!paper225,ink,shade230v,gain230,false,lit616,shade616*flash)+detail*.4:base;
    const exp=Math.max(0,Math.min(1,lit+(1-lit)*Math.min(.985,1-(1-Math.min(.96,glint+spec))*(1-hot))-groove));
    const mid=4*exp*(1-exp);
    const tone=exp+(.105+.105*flash)*mid*(exp-.5);
    const grey=255*(1-(1-Math.min(1,tone+wet617*(1-tone)))*(1-fog617))+noise*(.22+.78*mid)+(grit?film617*rough819*grit[((y/gs|0)&255)*256+((x/gs|0)&255)]*62*(.35+.65*mid):0);
    p[i]=p[i+1]=p[i+2]=grey;
    if(sign830){const z=retro830(sign830[at830(u0,v0)],ink,flash,u0,v0,hx,hy,w,h);p[i]=p[i+1]=p[i+2]=grey+(252-grey)*z}
    continue
   }
   for(let c=0;c<3;c++){
    const tone=rgb[c]/255;
    const lit=flash?flashDiffuse221(tone,flash,beam,paneHere&&!paper225,ink,shade230v,gain230,false,lit616,shade616*flash)+detail*.4:tone;
    const specTint=c===0?.97:c===1?.99:1;
    p[i+c]=255*(lit+(1-lit)*Math.min(.99,1-(1-Math.min(.96,(glint+spec)*specTint))*(1-hot*(c===0?.985:1)))-groove)+noise*(1-.35*flash*white*ink);
   }
   if(film617){
    for(let c=0;c<3;c++){let v=p[i+c]/255;v+=(1-v)*wet617;tri[c]=v+(1-v)*fog617*(1-(things?.72:.42)*ink)/* in his flash photo of a black throw-up the black stays black right beside the glare (848) */*(c===2?.93:1)}
    if(ink>.4&&!things/* spray paint is not see-through: this turned a navy black outline blue (823) */){// See-through ink: the flash goes in, off the wall and back out, so dark dye shows its colour again. Black has none to show.
     const mx=Math.max(tri[0],tri[1],tri[2]),mn=Math.min(tri[0],tri[1],tri[2]),tint=Math.max(0,Math.min(1,((mx-mn)/(mx+.02)-.18)/.30));
     if(tint>0&&mx<.6){const b=1+film617*ink*tint*1.0*(1-mx/.6);tri[0]*=b;tri[1]*=b*(1-.12*tint);tri[2]*=b*(1-.12*tint)}
    }
    flashFilm617(tri,film617,ink,pale617);
    if(night819){const g=.30*tri[0]+.59*tri[1]+.11*tri[2],k=film617*(1-ink)*(scene.ribbed819?bare819?.38:.72:.12)/* only the bluish panels go grey: a pink shop stays pink */;tri[0]+=(g*1.02-tri[0])*k;tri[1]+=(g-tri[1])*k;tri[2]+=(g*.93-tri[2])*k;if(strip819)for(let c=0;c<3;c++)tri[c]*=1-.62*strip819*film617}
    /* THE POOL (822), measured in the owner's photo: near white in the middle, half gone by a sixth of the picture, dark by a quarter. The panels of the Roadside wall follow his numbers; other walls the same shape, softer. A piece keeps more light, so it reads to its far end */
    if(night819){const Y=(v0-hy)*h/L819,X0=(u0-hx)*w/L819,X=scene.ribbed819?X0-.075*Math.max(-1,Math.min(1,(.5-hx)*3))*Math.min(1,(X0*X0+Y*Y)/.024)/* the wide part of the pool lies a little towards the middle of the picture */:X0,Q=scene.ribbed819?Math.sqrt(X*X*(.92+(X>0?-1:1)*Math.max(-.40,Math.min(.40,(.5-hx)*1.2)))*(X>0===hx<.5?1:1.35)+Y*Y*.84)/* taller than wide, and further along the side the piece is on */:Math.sqrt(X*X+Y*Y);if(scene.ribbed819&&!bare819){const g=pool822(Q)*(1+((X0>0)===(hx<.5)?.20*Math.min(1,Q/.12):0))*(1+Math.max(-.25,Math.min(.25,delta*.9))),k=film617*(1-ink)*(1-.80*strip819);tri[0]+=(Math.min(1,g*1.01)-tri[0])*k;tri[1]+=(g*.975-tri[1])*k;tri[2]+=(g*.905-tri[2])*k}
     const c8=scene.ribbed819,long8=thing&&thing[4]!=='w'&&thing[4]!=='g',a8=long8?.62:c8&&!bare819?1:c8?.44:.38,f8=ink*(.42+.58*Math.exp(-Math.pow(Q/.70,2)))+(1-ink)*(a8+(1-a8)*Math.exp(-Math.pow(Q/(long8?.52:.23),1.7))),m8=1-film617*(1-f8);tri[0]*=m8;tri[1]*=m8;tri[2]*=m8}
    /* at night there is nothing but the flash: the corners fall away into the dark (819) */if(things){const L=Math.max(w,h),q=Math.hypot((u0-hx)*w/L,(v0-hy)*h/L),f=1-film617*(night819?.90*sm(clamp((q-.30)/.55)):.34*sm(clamp((q-.26)/.40)));tri[0]*=f;tri[1]*=f;tri[2]*=f;if(night819){/* film never prints pure black: warm in the darks, cream in the lights, red never below green */const z=film617*(1-f)*.45;tri[0]=tri[0]*(1+.05*film617*(1-Math.min(1,tri[0])))+.098*z;tri[1]=tri[1]*(1-.01*film617)+.092*z;tri[2]=tri[2]*(1-.09*film617*(1-Math.min(1,tri[1])))+.050*z}}
    if(night819){const X=(u0-hx)*w/L819,Y=(v0-hy)*h/L819,q=Math.sqrt(X*X+Y*Y*.64),lit828=scene.ribbed819?light828(LIGHT828.s,X,row828(Y),hx):0;
     const edge828=thing&&thing[4]==='r'?1-Math.pow(Math.abs((u0-thing[0])/(thing[2]-thing[0])*2-1),2)*.75:1;/* a strip is thin and soft at its sides */
     if(ink>.02){/* the piece itself: its own colour in the light of the flash, blacks staying black */
      /* the colour of flash on film (824), his own piece against his photo: a pale fill goes warm grey, teal goes a soft green, navy goes black. Real blues, reds and pinks keep their colour */
      const a0=rgb[0]/255,b0=rgb[1]/255,d0=rgb[2]/255,cy=Math.max(0,Math.min(b0,d0)-a0)*(1-clamp((d0-b0-.03)/.10))/* teal only: a sky blue stays blue */,a=a0+.20*cy,b=b0-.20*cy,d=d0-.44*cy,own=[a,b,d],mx=Math.max(a,b,d),plain=1-sm(clamp(((mx-Math.min(a,b,d))/(mx+.01)-.08)/.24)),haze827=d>=mx-.02&&d>a?.88*(1-sm(clamp(((mx-Math.min(a,b,d))/(mx+.01)-.34)/.26)))*(1-sm(clamp((mx-.74)/.12))):0/* a mist of navy over a pale fill is grey in his photo, not blue; a real pale or strong blue keeps its colour (827) */,y=.3*a+.59*b+.11*d,e=step823(PAINT823,q)*(scene.ribbed819?1-.28*sm(clamp((Y-.04)/.08)):1-.54*sm(clamp((q-.16)/.45)))/* the other walls go dark sooner, and the piece with them, or it looks lit from inside */,dark=1-sm(clamp((y-.10)/.22)),far=1-Math.exp(-Math.pow(q/.50,3)),g=.18+.55*dark+.30*(1-dark)*far;
      for(let c=0;c<3;c++){let t=own[c];t=(t+(y-t)*Math.min(.96,Math.max(g+.28*dark,.92*plain,haze827)))*e*(c===0?1.025:c===1?.985:.895);t=t>.80?.80+.17*(1-Math.exp(-(t-.80)/.17)):t;t*=1-.45*dark;
       if(scene.ribbed819&&thing&&(thing[4]==='r'||thing[4]==='v'))t+=(lit828*(c===0?1.02:c===1?.985:.92)-t)*(thing[4]==='r'?.86*edge828:.40)*(1-.55*dark);/* the strips still catch the light through the paint */
       tri[c]+=(t-tri[c])*Math.min(1,film617*1.5)*ink}}}
    if(night819){/* the lens itself lets less light into the corners of the frame, wherever the burst is (825) */const X=(x/(w-1)-.5)*w,Y=(y/(h-1)-.5)*h,f=1-film617*(scene.ribbed819?.5:.74)*(1-.85*Math.exp(-Math.pow(q819/.20,2)))/* not at the burst itself */*sm(clamp((Math.sqrt((X*X+Y*Y)/(w*w+h*h))*2-.42)/.56));tri[0]*=f;tri[1]*=f;tri[2]*=f}
    if(night819){/* the black of film, everywhere: his corners are 36, 35, 16 */const b=film617*Math.max(0,1-(.3*tri[0]+.59*tri[1]+.11*tri[2])*2.6);tri[0]+=.066*b;tri[1]+=.064*b;tri[2]+=.030*b;tri[2]*=1-.18*b}
    /* the glare of the flash itself lies over everything, strips, posts and paint: white in the middle, gone a hand's width out */if(night819){const X=(u0-hx)*w/L819,Y=(v0-hy)*h/L819/(scene.ribbed819?1.7:1.1),q=Math.sqrt(X*X+Y*Y),G=film617*(scene.ribbed819&&!ink?.55:1)*Math.min(1,.80*Math.exp(-Math.pow(q/.016,1.5))+.30*Math.exp(-Math.pow(q/.050,1.6))+.07*Math.exp(-Math.pow(q/.12,1.5)))*(1-.35*ink);tri[0]+=(1-tri[0])*G;tri[1]+=(.975-tri[1])*G*(tri[1]<.975?1:0);tri[2]+=(.94-tri[2])*G*(tri[2]<.94?1:0)}
    if(night819&&scene.ribbed819&&ink<.99&&!leafy){const X=(u0-hx)*w/L819,Y=(v0-hy)*h/L819,k0=thing?thing[4]:'';let e=0,red=1,grn=1,blu=1;
     const r8=k0==='b'?0:row828(Y);
     if(k0==='b')e=light828(LIGHT828.r,X,((v0-thing[1])/(thing[3]-thing[1])-.04)/.92*11,hx)*Math.exp(-Math.pow(Math.max(0,Math.abs(v0-hy)-.36)/.25,2))*Math.max(.8,Math.min(1.12,1+delta*.6));
     else if(!thing&&bare819&&v0>.66){/* soil and road */const road=sm(clamp((v0-.835)/.03)),c0=hx+(.5-hx)*.70,D=(u0-c0-.03)*w/L819,G=.13+.33*Math.exp(-Math.pow(D/.36,2));for(let c=0;c<3;c++){const a=rgb[c]/255,t=.035+(road?a*G*(c===0?1.05:c===1?.93:.58)*(1-.35*sm(clamp((v0-.89)/.11))):Math.pow(a,1.05)*G*1.05*(c===0?1.05:c===1?.93:.55)*(1+.8*delta));tri[c]+=(t-tri[c])*film617*(1-ink)}}
     else if(!thing&&(v0<far819||bare819)){}
     else{e=light828(LIGHT828.p,X,r8,hx);if(k0==='r')e+=(light828(LIGHT828.s,X,r8,hx)-e)*1.05*(1-.42*Math.pow((u0-thing[0])/(thing[2]-thing[0])*2-1,2));else if(k0==='v'){if(v0<.70)e=Math.max(e*.95,light828(LIGHT828.s,X,r8,hx)*.95)*(.86+.22*lum);else e=.62*Math.exp(-Math.pow((u0-hx-(.5-hx)*.70)*w/L819/.36,2))+.10}else e*=1+Math.max(-.10,Math.min(.10,delta*.5+.05*grit[((y/gs/3|0)&255)*256+((x/gs/3|0)&255)]))}
     if(e){const m=sm(clamp((e-.14)/.62));red=.99+.06*m;grn=1.006-.026*m;blu=.92-.42*Math.exp(-Math.max(0,e-.145)/.085)/* his darks lean towards olive, his lights are cream */;tri[0]+=(e*red-tri[0])*film617*(1-ink);tri[1]+=(e*grn-tri[1])*film617*(1-ink);tri[2]+=(e*blu-tri[2])*film617*(1-ink)}
     {const X=(x/(w-1)-.5)*w,Y=(y/(h-1)-.5)*h,f=1-film617*(1-ink)*.62*(1-.85*Math.exp(-Math.pow(q819/.25,2)))*sm(clamp((Math.sqrt((X*X+Y*Y)/(w*w+h*h))*2-.50)/.50));tri[0]=Math.max(.075,tri[0]*f);tri[1]=Math.max(.072,tri[1]*f);tri[2]=Math.max(.034,tri[2]*f)}/* and the corners of the frame stay dark (825) */}
    const l=.3*tri[0]+.59*tri[1]+.11*tri[2],gn=film617*rough819*(.30+.70*4*l*(1-l)),A=((y/gs|0)&255)*256,B=(x/gs|0)&255,n0=grit[A+B],n1=grit[(((y/gs|0)+91)&255)*256+((B+37)&255)];
    p[i]=255*tri[0]+gn*(40*n0+13*n1);p[i+1]=255*tri[1]+gn*43*n0;p[i+2]=255*tri[2]+gn*(38*n0-15*n1);if(mono)p[i]=p[i+1]=p[i+2]=.325*p[i]+.585*p[i+1]+.09*p[i+2]
   }
   if(sign830){const z=retro830(sign830[at830(u0,v0)],ink,flash,u0,v0,hx,hy,w,h);p[i]+=(253-p[i])*z;p[i+1]+=(253-p[i+1])*z;p[i+2]+=(250-p[i+2])*z}
  }
 }
 g.putImageData(im,0,0);
 if(flash){
  // Optical scatter follows only bright contours. Keep it narrow on thin drips.
  const scale=Math.min(1,440/Math.min(w,h)),small=document.createElement('canvas');
  small.width=Math.max(1,Math.round(w*scale));small.height=Math.max(1,Math.round(h*scale));
  const m=small.getContext('2d',{willReadFrequently:true});
  m.drawImage(target,0,0,small.width,small.height);
  const glow=m.getImageData(0,0,small.width,small.height),a=glow.data;
  for(let i=0;i<a.length;i+=4){
   const t=Math.max(0,(Math.min(a[i],a[i+1],a[i+2])-218)/37);
   a[i]=255*t*t;a[i+1]=mono?a[i]:246*t*t;a[i+2]=mono?a[i]:231*t*t;
  }
  m.putImageData(glow,0,0);
  const blur=document.createElement('canvas');
  blur.width=Math.max(1,Math.round(small.width/5));blur.height=Math.max(1,Math.round(small.height/5));
  const z=blur.getContext('2d');z.imageSmoothingQuality='high';z.drawImage(small,0,0,blur.width,blur.height);
  g.save();g.globalCompositeOperation='screen';g.globalAlpha=.17*flash;g.drawImage(blur,0,0,w,h);g.restore();
  small.width=blur.width=1;
  // The Dust slider (826): 30 is the dust a place has by itself (more in the Warehouse and the tunnels), 0 is a clean photo, and past 30 it hangs in the air anywhere.
  const dust826=scene?.dust826??1,extra826=Math.max(0,dust826-1),air826=(scene?.dusty822||0)*dust826+1.05*extra826,glow826=flash*flash+(flash-flash*flash)*Math.min(1,extra826);
  if(air826>.02)dust822(g,w,h,air826,glow826,(scene.seed||1)^0x5bd1,at619?at619[0]:.505,at619?at619[1]:.55);
  // Dust and hairs on the print: a handful, always small.
  const night823=scene?.night819?1:0,F=glow826*(night823?.95:.6);let q=(scene?.seed>>>0)||7301;const rn=()=>{q=(Math.imul(q,1664525)+1013904223)>>>0;return q/4294967296};
  if(dust826>.02&&F>(extra826?.03:.2)){
   const U=Math.min(w,h)/600;g.save();g.lineCap='round';
   for(let k=0;k<Math.round((night823?46:22)*dust826);k++){g.fillStyle=`rgba(255,248,228,${(F*(.35+.5*rn())).toFixed(2)})`;g.beginPath();g.ellipse(rn()*w,rn()*h,U*(.5+1.1*rn()*rn()),U*(.4+.7*rn()),rn()*3,0,6.3);g.fill()}
   q=((scene?.seed>>>0)||7301)^0x2f6e;for(let k=0;k<Math.round(5*Math.min(2,dust826));k++){const x=rn()*w,y=rn()*h,a=rn()*6.3,L=U*(8+34*rn()*rn());g.strokeStyle=`rgba(255,246,222,${(F*(.18+.32*rn())).toFixed(2)})`;g.lineWidth=U*(.5+.5*rn());g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a)*L*.5+U*6*(rn()-.5),y+Math.sin(a)*L*.5+U*6*(rn()-.5),x+Math.cos(a)*L,y+Math.sin(a)*L);g.stroke()}
   g.restore()
  }
 }
}
// CROP, ZOOM AND TONE (851), the owner: "Need other features adding to photo studio like zooming in and cropping". The camera always makes the whole photo; the crop is cut out of the finished one, so pinching redraws at once and the camera only works again when the fingers rest.
// c: z zoom (1 to 4), x and y the middle (0 to 1 of the whole photo), rot degrees, ar the shape (0: the photo's own). Never shows past an edge.
const cropNew851=()=>({z:1,x:.5,y:.5,rot:0,ar:0});
const cropOn851=c=>!!c&&(c.z>1.001||c.ar>0||Math.abs(c.rot)>.05);
function cropBox851(w,h,c){
 let cw=w,ch=h;if(c.ar>0){if(w/h>c.ar)cw=h*c.ar;else ch=w/c.ar}
 const a=c.rot*Math.PI/180,co=Math.cos(a),si=Math.abs(Math.sin(a)),k=Math.min(1,w/(cw*co+ch*si),h/(cw*si+ch*co))/c.z;cw*=k;ch*=k;
 const bx=(cw*co+ch*si)/2,by=(cw*si+ch*co)/2;c.x=Math.min(1-bx/w,Math.max(bx/w,c.x));c.y=Math.min(1-by/h,Math.max(by/h,c.y));if(bx*2>w-.01)c.x=.5;if(by*2>h-.01)c.y=.5;
 return{cw,ch,a,cx:c.x*w,cy:c.y*h}}
const cropSize851=(w,h,c)=>{if(!cropOn851(c))return[w,h];const b=cropBox851(w,h,c);return[Math.max(1,Math.round(b.cw)),Math.max(1,Math.round(b.ch))]};
/* a small piece of a photo is made finer before it is cut, so a close crop still saves at a decent size */
const cropFiner851=(w,h,c)=>{if(!cropOn851(c))return 1;const [a,b]=cropSize851(w,h,c);return Math.max(1,Math.min(1800/Math.max(a,b),4096/Math.max(w,h),Math.sqrt(12000000/(w*h))))};
function cropTo851(full,target,c){const [w,h]=cropSize851(full.width,full.height,c),x=(target.width=w,target.height=h,target.getContext('2d'));x.imageSmoothingQuality='high';if(!cropOn851(c)){x.drawImage(full,0,0);return}
 const b=cropBox851(full.width,full.height,c);x.translate(w/2,h/2);x.rotate(b.a);x.translate(-b.cx,-b.cy);x.drawImage(full,0,0)}
/* a spot of the cropped photo, as a spot of the whole one */
function cropPoint851(w,h,c,[u,v]){if(!cropOn851(c))return[u,v];const b=cropBox851(w,h,c),X=(u-.5)*b.cw,Y=(v-.5)*b.ch,co=Math.cos(b.a),si=Math.sin(b.a);return[(b.cx+X*co+Y*si)/w,(b.cy-X*si+Y*co)/h]}
/* brightness, contrast and warmth, each -50 to 50. Bends towards the ends instead of cutting them off */
function tone851(target,b,c,t){if(!b&&!c&&!t)return;const w=target.width,h=target.height,x=target.getContext('2d',{willReadFrequently:true}),im=x.getImageData(0,0,w,h),d=im.data,L=[1,.12,-1].map(k=>{const q=new Uint8ClampedArray(256);for(let i=0;i<256;i++){let v=Math.pow(i/255,Math.pow(2,-b/62));const s=v*v*(3-2*v);v=c>=0?v+(s-v)*c/42:.5+(v-.5)*(1+c/95);v*=1+k*t*.0034;q[i]=v*255+.5}return q});
 for(let i=0;i<d.length;i+=4){d[i]=L[0][d[i]];d[i+1]=L[1][d[i+1]];d[i+2]=L[2][d[i+2]]}x.putImageData(im,0,0)}
/* fingers on the photo: two pinch and move it, one moves it once there is something to move. o: get() the session, may() whether cropping is on offer, busy() whether one finger belongs to the flash, draw(), rest() */
function cropHand851(shot,o){const P=new Map;let G=null,block=false,wheel=0;
 const state=()=>{const s=o.get(),F=s?.full851;return s&&F&&F.width>1&&o.may()?s:null};
 const place=(s,e)=>{const r=shot.getBoundingClientRect(),k=Math.min(r.width/shot.width,r.height/shot.height);return[(e.clientX-r.left-(r.width-shot.width*k)/2)/(shot.width*k),(e.clientY-r.top-(r.height-shot.height*k)/2)/(shot.height*k)]};
 const mid=()=>{const p=[...P.values()];return p.length>1?{clientX:(p[0].x+p[1].x)/2,clientY:(p[0].y+p[1].y)/2,d:Math.max(20,Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y))}:{clientX:p[0].x,clientY:p[0].y,d:0}};
 /* keep the same spot of the wall under the fingers */
 const hold=(s,spot,e)=>{const F=s.full851,c=s.crop851;c.x=c.y=.5;for(let i=0;i<2;i++){cropTo851(F,shot,c);const n=cropPoint851(F.width,F.height,c,place(s,e));c.x+=spot[0]-n[0];c.y+=spot[1]-n[1]}o.draw()};
 const spotAt=(s,e)=>cropPoint851(s.full851.width,s.full851.height,s.crop851,place(s,e));
 const grab=s=>{const m=mid();G={n:P.size,z:s.crop851.z,d:m.d,spot:spotAt(s,m),x:m.clientX,y:m.clientY,live:P.size>1}};
 shot.addEventListener('pointerdown',e=>{const s=state();if(!s||e.pointerType==='mouse'&&e.button)return;if(!P.size)block=false;P.set(e.pointerId,{x:e.clientX,y:e.clientY});if(P.size>2)return;if(P.size===2||!o.busy()&&cropOn851(s.crop851)){grab(s);try{shot.setPointerCapture(e.pointerId)}catch(_){}if(P.size===2){block=true;e.stopImmediatePropagation()}}});
 shot.addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p)return;p.x=e.clientX;p.y=e.clientY;const s=state();if(!G||!s)return;const m=mid();if(!G.live&&Math.hypot(m.clientX-G.x,m.clientY-G.y)<8)return;G.live=block=true;e.stopImmediatePropagation();if(G.n>1&&m.d)s.crop851.z=Math.min(4,Math.max(1,G.z*m.d/G.d));hold(s,G.spot,m)});
 const up=e=>{if(!P.delete(e.pointerId))return;const s=state(),was=G?.live;G=null;if(s&&P.size&&was)grab(s);else if(was&&s)o.rest()};shot.addEventListener('pointerup',up);shot.addEventListener('pointercancel',up);
 shot.addEventListener('click',e=>{if(block){block=false;e.stopImmediatePropagation()}});
 shot.addEventListener('wheel',e=>{const s=state();if(!s)return;e.preventDefault();const spot=spotAt(s,e);s.crop851.z=Math.min(4,Math.max(1,s.crop851.z*Math.exp(-e.deltaY*.0016)));hold(s,spot,e);clearTimeout(wheel);wheel=setTimeout(o.rest,260)},{passive:false});
 return{drop(){P.clear();G=null;block=false}}}
/* WORK ON THE PHOTO ITSELF (914), the owner: "We could make the photo studio layout more interactive". One finger sliding left or right over the photo turns the tool in hand, with Flash in hand it carries the burst (a ring shows where it is) and switches it on if it was off, and holding still shows the picture without any of it. Two fingers still pinch (851), a tap still hides the controls. Listens before the flash's own drag and the tap.
   o: get() the session, may() false in Video, tool() the tool in hand, input(tool) its slider, spot() where the burst is, place(e) carry it there, look(on) the untouched picture, rest() the finger is up */
const HINT914={flash:'Drag the flash. Hold the photo to see it without.',crop:'Pinch to zoom, one finger moves it.',age:'Slide across the photo to go through the years.'};
function photoHand914(shot,stage,o){const ring=document.createElement('div'),say=document.createElement('div'),told=new Set;ring.className='ring914';ring.hidden=true;ring.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 3 6 13h5l-1 8 7-10h-5z"/></svg>';say.className='say914';say.setAttribute('aria-hidden','true');stage.append(ring,say);
 let g=null,stop=false,looking=false,wait=0,gone=0;
 const tell=(t,ms)=>{say.textContent=t;say.classList.add('on');clearTimeout(gone);gone=setTimeout(()=>say.classList.remove('on'),ms)},hint=()=>{const t=o.tool(),k=HINT914[t]?t:'any';if(!o.get()||!o.may()||told.has(k))return;told.add(k);tell(HINT914[t]||'Slide across the photo to change it. Hold it to see it without.',3600)};
 const box=()=>{const r=shot.getBoundingClientRect(),q=stage.getBoundingClientRect(),k=Math.min(r.width/shot.width,r.height/shot.height),w=shot.width*k,h=shot.height*k;return{x:r.left-q.left+(r.width-w)/2,y:r.top-q.top+(r.height-h)/2,w,h}};
 const show=()=>{const s=o.get(),i=s&&o.tool()==='flash'&&o.input('flash');if(!i||+i.value<5||looking){ring.hidden=true;return}const p=o.spot(),b=box();if(!p||p[0]<0||p[0]>1||p[1]<0||p[1]>1){ring.hidden=true;return}ring.hidden=false;ring.style.transform=`translate(${(b.x+p[0]*b.w).toFixed(1)}px,${(b.y+p[1]*b.h).toFixed(1)}px)`};
 const drop=()=>{clearTimeout(wait);g=null;ring.classList.remove('held');if(looking){looking=false;say.classList.remove('on');o.look(false);show()}};
 shot.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button)return;if(g||e.isPrimary===false){drop();return}stop=false;if(!o.get()||!o.may())return;const t=o.tool(),i=t==='crop'?null:o.input(t);g={id:e.pointerId,x:e.clientX,y:e.clientY,t,i,v:i?+i.value:0,on:false,off:t==='flash'&&+i.value<5};
  wait=setTimeout(()=>{if(!g||g.on||!o.get())return;looking=stop=true;ring.hidden=true;o.look(true);tell('Before',6e4)},430)});
 shot.addEventListener('pointermove',e=>{if(!g||e.pointerId!==g.id)return;if(looking){e.stopImmediatePropagation();return}const dx=e.clientX-g.x,dy=e.clientY-g.y;if(!g.on){if(Math.hypot(dx,dy)<8)return;clearTimeout(wait);g.on=true;if(g.t==='flash')ring.classList.add('held');g.up=Math.abs(dy)>Math.abs(dx)*1.3}
  if(g.t==='flash'){if(g.off){g.i.value='70';g.i.dispatchEvent(new Event('input',{bubbles:true}));stop=true;o.place(e)}return}
  if(!g.i||g.i.disabled)return;stop=true;e.stopImmediatePropagation();if(g.up)return;const lo=+g.i.min,hi=+g.i.max,v=Math.round(Math.min(hi,Math.max(lo,g.v+dx/Math.max(200,box().w*.85)*(hi-lo))));if(+g.i.value!==v){g.i.value=String(v);g.i.dispatchEvent(new Event('input',{bubbles:true}))}
  const l=g.i.closest('label'),n=l?.querySelector('output')?.textContent||String(v);tell((l?l.firstChild.textContent.trim()+'  ':'')+n,900)});
 const up=e=>{if(!g||e.pointerId!==g.id)return;const r=g.on&&(g.t!=='flash'||g.off);drop();if(r)o.rest()};shot.addEventListener('pointerup',up);shot.addEventListener('pointercancel',up);
 shot.addEventListener('click',e=>{if(stop){stop=false;e.stopImmediatePropagation()}});stage.addEventListener('contextmenu',e=>e.preventDefault());
 try{new ResizeObserver(show).observe(stage)}catch(_){}
 return{show,hint,get looking(){return looking},drop(){drop();ring.hidden=true;say.classList.remove('on')}}}
/* the two kinds of flash (915): the throwaway camera of 617, or Night flick with its three sliders, Flash, Street light and Film grain. Going back puts the sliders where they were */
function flickPick915(row,panel,o){const [a,b]=row.children;let was=null;const show=()=>{const on=!!o.get()?.flickOn915;a.setAttribute('aria-pressed',String(!on));b.setAttribute('aria-pressed',String(on));panel.classList.toggle('flick915',on)},
 set=on=>{const s=o.get();if(!s||!!s.flickOn915===on)return;const I=[o.flash,o.street,o.gold,o.grain];s.flickOn915=on;if(on){was=I.map(i=>i.value);if(+o.flash.value<5)o.flash.value='70';o.street.value='30';o.gold.value='0';o.grain.value='45'}else if(was){I.forEach((i,k)=>{if(i!==o.flash)i.value=was[k]});was=null}show();o.draw()};
 a.addEventListener('click',()=>set(false));b.addEventListener('click',()=>set(true));return{show,drop(){was=null;show()}}}
/* a spot of the whole photo, as a spot of the cropped one: cropPoint851 turned round */
function cropSpot914(w,h,c,[x,y]){if(!cropOn851(c))return[x,y];const o=cropPoint851(w,h,c,[0,0]),a=cropPoint851(w,h,c,[1,0]),b=cropPoint851(w,h,c,[0,1]),p=a[0]-o[0],q=b[0]-o[0],r=a[1]-o[1],s=b[1]-o[1],d=p*s-q*r,X=x-o[0],Y=y-o[1];return[(s*X-q*Y)/d,(p*Y-r*X)/d]}
/* Pieces Photo Studio only. The wall height is centimetres, not a colour-derived
   pseudo normal. The CPU and GPU use the same finite light, GGX and height ray.
   A packed RGBA8 light buffer is shared with the existing film/camera pipeline. */
const FlashPBR917=(()=>{
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
 const decode=new Float32Array(256);for(let i=0;i<256;i++)decode[i]=i/Math.max(1,255-i);
 const pack=x=>Math.min(254,Math.round(255*Math.max(0,x)/(1+Math.max(0,x))));
 const glsl=`#version 300 es
 precision highp float;
 uniform sampler2D Map,Paint;
 uniform vec2 MapSize,Size,World,Spot;uniform float Power,MaxH,Far,Floor;uniform int Steps;
 out vec4 outP;
 float H(vec2 p){vec2 v=texture(Map,clamp(p,0.,1.)).rg;return (v.r*65280.+v.g*255.)/65535.*64.-32.;}
 float rnd(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 float visibility(vec2 uv,float z,vec3 light){if(uv.y>=Floor)return 1.;float dz=light.z-z;if(dz<=.001)return 1.;
  vec2 delta=light.xy/World-uv;float dist=length(delta*World);
  if(dist<.01)return 1.;
  float maxT=clamp((MaxH-z+.12)/dz,0.,1.);if(maxT<.00001)return 1.;
  float texel=min(World.x/MapSize.x,World.y/MapSize.y);
  float first=min(maxT,texel*.40/dist),bias=.045+texel*.035,peak=-100.;
  float jitter=(rnd(floor(gl_FragCoord.xy))-.5)*.12;float edgeWidth=.12;
  for(int i=0;i<16;i++){if(i>=Steps)break;float f=(float(i)+.55+jitter)/float(Steps);
   float t=mix(first,maxT,f*f);vec2 q=uv+delta*t;if(any(lessThan(q,vec2(0.)))||any(greaterThan(q,vec2(1.))))continue;
   float clear=H(q)-z-dz*t-bias;if(clear>peak){peak=clear;edgeWidth=.12+.055*t*dz;}}
  return 1.-smoothstep(.025,edgeWidth,peak);
 }
 float G1(float n,float a2){return 2.*n/max(.00001,n+sqrt(a2+(1.-a2)*n*n));}
 float enc(float v){return min(254./255.,max(0.,v)/(1.+max(0.,v)));}
 void main(){vec2 uv=gl_FragCoord.xy/Size,e=1./MapSize;float z=H(uv);vec4 m=texture(Map,uv),p=texture(Paint,uv);
  float c=p.r,metal=mix(m.a,p.g*.84,c),rough=clamp(mix(m.b,mix(.43-.23*p.b,.38-.08*p.b,p.g),c),.16,.96);
  // Macro wall normal stays present under a full coat. Paint never raises a letter into a board.
  float dx=World.x*e.x,dy=World.y*e.y;
  float xp=H(uv+vec2(e.x,0.))-z,xm=z-H(uv-vec2(e.x,0.)),yp=H(uv+vec2(0.,e.y))-z,ym=z-H(uv-vec2(0.,e.y));
  float tx=max(.22,dx*1.5),ty=max(.22,dy*1.5);
  xp=mix(xp,0.,smoothstep(tx,tx*2.5,abs(xp)));xm=mix(xm,0.,smoothstep(tx,tx*2.5,abs(xm)));yp=mix(yp,0.,smoothstep(ty,ty*2.5,abs(yp)));ym=mix(ym,0.,smoothstep(ty,ty*2.5,abs(ym)));
  float gx=uv.y>=Floor?0.:(xp+xm)/(2.*dx),gy=uv.y>=Floor?0.:(yp+ym)/(2.*dy);
  vec3 N=normalize(vec3(-clamp(gx,-2.4,2.4),-clamp(gy,-2.4,2.4),1.));
  float D=.42*World.y;vec3 eye=vec3(Spot*World+vec2(-.045,.036)*World.y,D),light=eye+vec3(.105,-.085,-.021)*World.y;
  vec3 pos=vec3(uv*World,z),LV=light-pos,VV=eye-pos,L=normalize(LV),V=normalize(VV),h=normalize(L+V);
  float nl=max(0.,dot(N,L)),nv=max(.001,dot(N,V)),nh=max(0.,dot(N,h)),vh=max(0.,dot(V,h));
  float a2=pow(rough,4.),den=nh*nh*(a2-1.)+1.;
  float ggx=a2/(3.14159265*den*den),smith=G1(nl,a2)*G1(nv,a2),fc=pow(1.-vh,5.);
  float q=length(pos.xy-eye.xy)/(.64*World.y);
  float I=3.65*pow(Power,1.5)*D*D/max(dot(LV,LV),.01)/(1.+q*q*q*q);
  if(uv.y<Far&&c<.10)I*=.035;
  float vis=nl>0.?visibility(uv,z,light):0.;
  // Light units calibrated to the existing 35mm exposure. RGB radiance is reconstructed
  // in linear space from Lambert and Schlick factors; energy removed from diffuse by Fresnel.
  float diff=I*nl*vis,spec=diff*3.14159265*ggx*smith/(4.*max(.001,nl)*nv);
  outP=vec4(enc(diff),enc(spec),fc,metal);
 }`;
 const vs=`#version 300 es
 void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}`;
 function newGPU(){let c=document.createElement('canvas');c.width=c.height=1;let gl=c.getContext('webgl2',{alpha:true,premultipliedAlpha:false,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:true,powerPreference:'low-power'});if(!gl)return null;
  function shader(k,s){let h=gl.createShader(k);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));return h;}
  try{let v=shader(gl.VERTEX_SHADER,vs),f=shader(gl.FRAGMENT_SHADER,glsl),pr=gl.createProgram();gl.attachShader(pr,v);gl.attachShader(pr,f);gl.linkProgram(pr);gl.deleteShader(v);gl.deleteShader(f);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));
   let vao=gl.createVertexArray(),map=gl.createTexture(),paint=gl.createTexture();gl.bindVertexArray(vao);gl.useProgram(pr);gl.disable(gl.BLEND);gl.disable(gl.DITHER);return {c,gl,pr,vao,map,paint,max:gl.getParameter(gl.MAX_TEXTURE_SIZE),source:null,paintKey:null};
  }catch(e){gl.getExtension('WEBGL_lose_context')?.loseContext();return null}
 }
 function drop(g){if(!g)return;const{gl,c,pr,vao,map,paint}=g;gl.deleteTexture(map);gl.deleteTexture(paint);gl.deleteProgram(pr);gl.deleteVertexArray(vao);gl.getExtension('WEBGL_lose_context')?.loseContext();c.width=c.height=1;}
 function tex(gl,n,t,w,h,data){gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,data);}
 function paintMap(G,w,h,wet){const out=new Uint8Array(w*h*4);for(let y=0,i=0;y<h;y++){let Y=Math.min(G.h-1,Math.floor((y+.5)/h*G.h))*G.w;for(let x=0;x<w;x++,i+=4){let k=Y+Math.min(G.w-1,Math.floor((x+.5)/w*G.w));out[i]=Math.round(clamp(G.cov[k]*1.15)*255);out[i+1]=G.metal[k];if(wet){const u=Math.min(wet.w-1,Math.floor((x+.5)/w*wet.w)),v=Math.min(wet.h-1,Math.floor((y+.5)/h*wet.h));out[i+2]=wet.data[v*wet.w+u]}out[i+3]=255}}return out}
 function gpu(g,map,paint,w,h,o,steps,far,paintKey){const{gl,c,pr}=g;if(gl.isContextLost()||Math.max(w,h)>g.max)return null;
  if(c.width!==w||c.height!==h){c.width=w;c.height=h}gl.bindVertexArray(g.vao);gl.useProgram(pr);gl.viewport(0,0,w,h);gl.disable(gl.BLEND);gl.disable(gl.DITHER);
  if(g.source!==map){tex(gl,0,g.map,map.w,map.h,map.data);g.source=map}else{gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,g.map)}
  if(g.paintKey!==paintKey){tex(gl,1,g.paint,w,h,paint);g.paintKey=paintKey}else{gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,g.paint)}
  const u=k=>gl.getUniformLocation(pr,k);gl.uniform1i(u('Map'),0);gl.uniform1i(u('Paint'),1);gl.uniform2f(u('MapSize'),map.w,map.h);gl.uniform2f(u('Size'),w,h);gl.uniform2f(u('World'),map.world[0],map.world[1]);gl.uniform2f(u('Spot'),...o.spot);gl.uniform1f(u('Power'),o.power);gl.uniform1f(u('MaxH'),map.max);gl.uniform1f(u('Far'),far);gl.uniform1f(u('Floor'),map.floorY??2);gl.uniform1i(u('Steps'),steps);
  gl.drawArrays(gl.TRIANGLES,0,3);const d=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,d);if(gl.getError()!==gl.NO_ERROR)return null;
  // Some older iPad builds return an all-black hidden framebuffer. Try CPU instead.
  if(o.power>.05&&!d.some((v,i)=>(i&3)<2&&v>0))return null;return d;
 }
 // Same coefficients on CPU; restricted resolution and eight steps on devices where
 // offscreen WebGL is not available. No change to the normal painting renderer.
 function cpu(map,paint,w,h,o,steps,far){let d=new Uint8Array(w*h*4),[W,H]=map.world,mw=map.w,mh=map.h,m=map.data,dx=W/mw,dy=H/mh,D=.42*H,ex=(o.spot[0]-.045*H/W)*W,ey=(o.spot[1]+.036)*H,lx=ex+.105*H,ly=ey-.085*H,lz=D-.021*H,base=3.65*Math.pow(o.power,1.5)*D*D;
  const index=(x,y)=>(clamp(y,0,mh-1)*mw+clamp(x,0,mw-1))*4,ht=i=>(m[i]*256+m[i+1])*64/65535-32;
  const Ht=(u,v)=>{const x=clamp(u*mw-.5,0,mw-1),y=clamp(v*mh-.5,0,mh-1),a=x|0,b=y|0,p=x-a,q=y-b;return mix(mix(ht(index(a,b)),ht(index(a+1,b)),p),mix(ht(index(a,b+1)),ht(index(a+1,b+1)),p),q)};
  const gentle=(d,tex)=>{const t=clamp((Math.abs(d)-Math.max(.22,tex*1.5))/(Math.max(.22,tex*1.5)*1.5));return d*(1-t*t*(3-2*t))};
  const G1=(n,a)=>2*n/Math.max(.00001,n+Math.sqrt(a+(1-a)*n*n));
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){let u=(x+.5)/w,v=(y+.5)/h,X=u*W,Y=v*H,z=Ht(u,v),q=index(Math.min(mw-1,u*mw|0),Math.min(mh-1,v*mh|0)),c=paint[i]/255,pm=paint[i+1]/255,metal=mix(m[q+3]/255,pm*.84,c),rough=clamp(mix(m[q+2]/255,mix(.43-.23*paint[i+2]/255,.38-.08*paint[i+2]/255,pm),c),.16,.96);
   let floor=v>=(map.floorY??2);let nx=floor?0:-clamp((gentle(Ht(u+1/mw,v)-z,dx)+gentle(z-Ht(u-1/mw,v),dx))/(2*dx),-2.4,2.4),ny=floor?0:-clamp((gentle(Ht(u,v+1/mh)-z,dy)+gentle(z-Ht(u,v-1/mh),dy))/(2*dy),-2.4,2.4),nz=1/Math.hypot(nx,ny,1);nx*=nz;ny*=nz;
   let ax=lx-X,ay=ly-Y,az=lz-z,dist=Math.hypot(ax,ay,az),vx=ex-X,vy=ey-Y,vz=D-z,vl=Math.hypot(vx,vy,vz);let Lx=ax/dist,Ly=ay/dist,Lz=az/dist;vx/=vl;vy/=vl;vz/=vl;
   let hx=Lx+vx,hy=Ly+vy,hz=Lz+vz,k=Math.hypot(hx,hy,hz);hx/=k;hy/=k;hz/=k;
   const nl=Math.max(0,nx*Lx+ny*Ly+nz*Lz),nv=Math.max(.001,nx*vx+ny*vy+nz*vz),nh=Math.max(0,nx*hx+ny*hy+nz*hz),vh=Math.max(0,vx*hx+vy*hy+vz*hz),a2=rough**4,den=nh*nh*(a2-1)+1,ggx=a2/(Math.PI*den*den),smith=G1(nl,a2)*G1(nv,a2);
   let vis=nl>0?1:0,xy=Math.hypot(ax,ay);if(vis&&!floor&&az>.001&&xy>.01){const maxT=clamp((map.max-z+.12)/az,0,1),first=Math.min(maxT,.40*Math.min(dx,dy)/xy),bias=.045+.035*Math.min(dx,dy);if(maxT>.00001){let peak=-100,width=.12,jitter=(((Math.imul(x+1,73856093)^Math.imul(y+1,19349663))>>>0)%1024/1024-.5)*.12;for(let j=0;j<steps;j++){let f=(j+.55+jitter)/steps,t=mix(first,maxT,f*f),U=u+ax/W*t,V=v+ay/H*t;if(U<0||U>1||V<0||V>1)continue;const clear=Ht(U,V)-z-az*t-bias;if(clear>peak){peak=clear;width=.12+.055*t*az}}let a=clamp((peak-.025)/Math.max(.01,width-.025));vis=1-a*a*(3-2*a)}}
   let b=Math.hypot(X-ex,Y-ey)/(.64*H),I=base/Math.max(dist*dist,.01)/(1+b**4);if(v<far&&c<.1)I*=.035;let df=I*nl*vis,sp=df*Math.PI*ggx*smith/(4*Math.max(.001,nl)*nv);
   d[i]=pack(df);d[i+1]=pack(sp);d[i+2]=Math.round((1-vh)**5*255);d[i+3]=Math.round(metal*255);
  }return d;
 }
 function frame(s,G,w,h,o){if(!s.pbrSource917)return null;let state=s.pbr917||(s.pbr917={gpu:undefined,slow:false,pbr:null,source:null,paint:null});if(!state.source)state.source=s.pbrSource917();const map=state.source;if(!map)return null;
  const choice=s.pbrQuality917||'auto',draft=Math.max(w,h)<=600,steps=draft?8:choice==='medium'?8:choice==='high'?16:state.slow?8:12;
  if(state.gpu===undefined)state.gpu=newGPU();
  let limit=state.gpu? (draft?650:choice==='medium'||state.slow?1350:2200):720,k=Math.min(1,limit/Math.max(w,h)),tw=Math.max(1,Math.round(w*k)),th=Math.max(1,Math.round(h*k)),tag=[G.w,G.h,s.index||0,tw,th].join(),key=[tag,steps,o.power,...o.spot,s.far819||0].join();
  if(state.pbr?.key===key)return state.pbr;
  if(state.paintTag!==tag){state.paint=paintMap(G,tw,th,s.index?null:map.wet);state.paintTag=tag;}
  let t=performance.now(),pixels=state.gpu?gpu(state.gpu,map,state.paint,tw,th,o,steps,s.far819||0,tag):null,mode='GPU',used=steps;
  if(!pixels){if(state.gpu){drop(state.gpu);state.gpu=null;}mode='CPU';used=8;k=Math.min(1,720/Math.max(w,h));tw=Math.max(1,Math.round(w*k));th=Math.max(1,Math.round(h*k));tag=[G.w,G.h,s.index||0,tw,th].join();if(state.paintTag!==tag){state.paint=paintMap(G,tw,th,s.index?null:map.wet);state.paintTag=tag;}pixels=cpu(map,state.paint,tw,th,o,used,s.far819||0);}
  const ms=performance.now()-t;if(mode==='GPU'&&!draft&&choice==='auto'){state.slowCount=ms>25?(state.slowCount||0)+1:Math.max(0,(state.slowCount||0)-1);if(state.slowCount>=2)state.slow=true;}
  return state.pbr={key,data:pixels,w:tw,h:th,mode,steps:used,ms,decode};
 }
 function release(s){if(s?.pbr917){drop(s.pbr917.gpu);s.pbr917=null}}
 return {frame,release,cpu,gpu,newGPU,drop,decode,pack};
})();

/* The shared Tagging camera is not changed. Replace only the Pieces closure binding. */
const legacyNightFlick917=nightFlick915;
function nightFlickPhysical917(target,w,h,o,scene){
 const G=flickGround915(scene,w,h),{pic,cov,E,lw,lh,night,sun,sign}=G,lin=light230().lin,asp=w/h,grit=filmGrain617(),far=scene.far819||0,px=1/h;
 const S=o.street,out=new Float32Array(3),FL=[1,.965,.895],street=[1,.56,.235];
 let pbr=null;try{pbr=scene.pbrPass917?.(scene,G,w,h,o)||null}catch(e){console.warn('Night Flick depth lighting fallback',e)}
 if(!pbr)return legacyNightFlick917(target,w,h,o,scene);
 const reflect=(a,m,fc,df,sp)=>{const F0=.04*(1-m)+clamp(a,0,1)*m,F=F0+(1-F0)*fc;return a*(1-m)*(1-F)*df+F*sp};
 /* how much light comes back to the camera from one dot, before the film sees it */
 const lit=(x,y)=>{const i=y*w+x,j=i*4,X=(x+.5)*px,Y=(y+.5)*px,u=(x+.5)/w,v=(y+.5)/h,c=Math.min(1,cov[i]*1.15),ex=u*(lw-1),ey=v*(lh-1),e0=Math.min(lw-2,ex|0),e1=Math.min(lh-2,ey|0),ea=ex-e0,eb=ey-e1,ek=e1*lw+e0,even=(sun?sun[j]/255:1)*((E[ek]*(1-ea)+E[ek+1]*ea)*(1-eb)+(E[ek+lw]*(1-ea)+E[ek+lw+1]*ea)*eb);
  let r=lin[pic[j]]*even,g=lin[pic[j+1]]*even,b=lin[pic[j+2]]*even;const away=v<far&&c<.1;
  const u0=Math.min(pbr.w-1,Math.floor(u*pbr.w)),v0=Math.min(pbr.h-1,Math.floor(v*pbr.h)),j0=(v0*pbr.w+u0)*4,d=pbr.data,df=pbr.decode[d[j0]],sp=pbr.decode[d[j0+1]],fc=d[j0+2]/255,m=d[j0+3]/255;
  let fr0=reflect(r,m,fc,df,sp),fg=reflect(g,m,fc,df,sp),fb=reflect(b,m,fc,df,sp);
  /* the night without the flash: his own night picture where the piece is at night, a sodium lamp up on the left everywhere else. Its light is nearly one colour */
  let ar,ag,ab;if(night){const m=S*.65;ar=lin[night[j]]*m;ag=lin[night[j+1]]*m;ab=lin[night[j+2]]*m}else{const sx=X-asp*.16,sy=Y+.42,f=Math.min(1.5,.42/(.16+sx*sx*.55+sy*sy*.62)),N=.56*r+.42*g+.02*b,m=.40*S*f*(away?.55:1)*1;ar=(N*.70+r*.30)*street[0]*m;ag=(N*.70+g*.30)*street[1]*m;ab=(N*.70+b*.30)*street[2]*m}
  const cold=.006+.006*S;/* the white of a road sign sends the flash straight back to where it came from, wherever the burst is; paint over it stops that (the owner: "we need to keep that") */if(sign&&sign[j]>11){const q=1.9*retro830(sign[j],Math.min(1,cov[i]*1.15),o.power,u,v,o.spot[0],o.spot[1],w,h);fr0+=q;fg+=q;fb+=q*.97}
  out[0]=fr0*FL[0]+ar+r*cold*.72;out[1]=fg*FL[1]+ag+g*cold*.92;out[2]=fb*FL[2]+ab+b*cold*1.25};
 /* light that spills: a soft glow round what burns out, and the red ring film leaves round it, because the light goes through, hits the back of the camera and comes again. Worked out small */
 const gw=Math.max(8,Math.round(150*asp)),gh=150,glow=[0,1,2].map(()=>new Float32Array(gw*gh)),hal=new Float32Array(gw*gh);for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){let m=0;const i=y*gw+x;for(let k=0;k<4;k++){lit(Math.min(w-1,(x+.25+.5*(k&1))/gw*w|0),Math.min(h-1,(y+.25+.5*(k>>1))/gh*h|0));const t=Math.max(out[0],out[1],out[2]),e=Math.min(2.6,Math.max(0,t-.80))/4;if(t>0)for(let c=0;c<3;c++)glow[c][i]+=out[c]/t*e;m+=e}hal[i]=m}
 for(const c of glow){box188(c,gw,gh,2);box188(c,gw,gh,3)}const wide=hal.slice();box188(hal,gw,gh,2);box188(hal,gw,gh,3);box188(wide,gw,gh,7);box188(wide,gw,gh,7);
 const g=(target.width=w,target.height=h,target.getContext('2d',{willReadFrequently:true})),im=g.createImageData(w,h),d=im.data,mono=!!scene.mono166,back=new Float32Array(4097);for(let i=0;i<4097;i++)back[i]=toPic230(i/4096);const gs=Math.max(1,h/1500),amt=o.grain,fine=flickGrain915(grit),at=(m,x,y)=>{const a=x/w*gw-.5,b=y/h*gh-.5,i=Math.max(0,Math.min(gw-2,a|0)),j=Math.max(0,Math.min(gh-2,b|0)),p=Math.max(0,Math.min(1,a-i)),q=Math.max(0,Math.min(1,b-j)),k=j*gw+i;return(m[k]*(1-p)+m[k+1]*p)*(1-q)+(m[k+gw]*(1-p)+m[k+gw+1]*p)*q};
 for(let y=0,n=0;y<h;y++)for(let x=0;x<w;x++,n+=4){lit(x,y);const cu=(x/w-.5)*2,cv=(y/h-.5)*2,c2=(cu*cu+cv*cv)/2,lens=1-.62*c2*c2,hz=at(hal,x,y),hw=at(wide,x,y);let Yv=0;
  for(let c=0;c<3;c++){let v=out[c]*lens+ .13*at(glow[c],x,y)+(c?c>1?.007:.024:.082)*(hz*.45+hw);v=1-Math.exp(-1.34*v);/* film rolls off: it never clips */v=v*(v+.012)/(v+.030);out[c]=v;Yv+=v*(c?c>1?.11:.59:.30)}
  if(mono)out[0]=out[1]=out[2]=Yv;const k=back[Yv*4096|0],gi=((y/gs|0)+37&255)*256+((x/gs|0)+91&255),gr=fine[gi]*amt*(.040+.21*Math.pow(1-k,2.2)*Math.min(1,.22+k*3.2)),cr=mono?0:fine[gi*7&65535]*amt* .013*(1-k);
  for(let c=0;c<3;c++){const t=back[Math.min(4096,Math.max(0,out[c]*4096|0))];d[n+c]=255*(t*(1-(c?c>1?.038:.032:.030))+(c?c>1?.006:.008:.010)+gr+(c===0?cr:c===2?-cr:0))}d[n+3]=255}
 g.putImageData(im,0,0)}
nightFlick915=(target,w,h,o,scene)=>scene.pbrPass917?nightFlickPhysical917(target,w,h,o,scene):legacyNightFlick917(target,w,h,o,scene);
/* The studio's own screen in the painting app: the same photo controls as the tagging app. It takes a finished picture of the piece, never the piece itself.
   open({base, wall, mask, keep, weather, surf, rough, p}): base a canvas, wall {w,h,data}, mask the paint alone (RGBA, same size as base), keep where the weather can reach, weather the wall's name in WEATHER682. */
const host=document.createElement('div');host.innerHTML=STUDIO_HTML;while(host.firstChild)document.body.append(host.firstChild);
const $s=id=>document.getElementById(id+'159'),panel=$s('studio'),desk=$s('desk'),shot=$s('shot'),msg=$s('message'),save=$s('save'),inputs=['angle','flash','grain','sharp'].map($s),more=['wide','gold','street'].map($s);
const AGES=['Now','1 week','1 month','6 months','1 year','2 years','3 years','4 years','5 years'],DAYS=[0,7,30,183,365,730,1095,1460,1825],ageR=$s('ageR'),leaf=new Image();leaf.src='leaves.webp';let session=null,raf=0,settle=0,held=null,from=null;
const press=(b,v)=>b.setAttribute('aria-pressed',String(v)),s_video851=()=>false;
/* crop, zoom and tone (851): the rules are with the camera, above */
const tones851=['bright','contrast','warm'].map($s),zoom851=$s('zoom'),turn851=$s('turn'),ratio851=[...$s('ratio').children],say851=(i,v)=>{$s(i.id.replace('159','')+'n').textContent=v};
function crop851(s){const c=s.crop851;zoom851.value=Math.round(c.z*100);say851(zoom851,c.z.toFixed(1)+'×');turn851.value=c.rot;say851(turn851,Math.round(c.rot)+'°');for(const b of ratio851)press(b,Math.abs(+b.dataset.r-c.ar)<.001);for(const i of tones851)say851(i,(+i.value>0?'+':'')+i.value)}
function cut851(){const s=session;if(!s?.full851||s.full851.width<2)return;s.ready=null;cropTo851(s.full851,shot,s.crop851);info(s)}
const tool914=()=>$s('camera').hidden?'age':$s('tools').querySelector('button[aria-pressed=true]')?.dataset.t||'angle',hand851=cropHand851(shot,{get:()=>session,may:()=>!s_video851(),busy:()=>tool914()!=='crop',draw:()=>{if(session){session.ready=null;info(session)}},rest:()=>queue()}),
 hand914=photoHand914(shot,$s('stage'),{get:()=>session,may:()=>!s_video851()&&!session?.busy,tool:tool914,input:t=>$s(t==='age'?'ageR':t),spot:()=>{const s=session,F=s.full851||s.base;return cropSpot914(F.width,F.height,s.crop851,s.spot619||[.505,.55])},place:e=>{const F=session.full851||session.base;session.spot619=cropPoint851(F.width,F.height,session.crop851,at(e));held=e.pointerId;queue(true)},look:on=>{const s=session;if(!s)return;if(on){if(raf)cancelAnimationFrame(raf);raf=0;cropTo851(s.base,shot,s.crop851)}else{cut851();queue()}},rest:()=>queue()});
zoom851.addEventListener('input',()=>{if(!session)return;session.crop851.z=+zoom851.value/100;cut851()});turn851.addEventListener('input',()=>{if(!session)return;session.crop851.rot=+turn851.value;cut851()});for(const i of [zoom851,turn851])i.addEventListener('change',()=>queue());
for(const b of ratio851)b.addEventListener('click',()=>{if(!session)return;session.crop851.ar=+b.dataset.r;cut851();queue()});
/* PBR quality lives here, not in the shared Tagging interface. */
const pbrQuality917=document.createElement('div');pbrQuality917.id='pbrQuality917';pbrQuality917.innerHTML='<span>Flash quality</span><select aria-label="Night Flick flash quality"><option value="auto">Auto</option><option value="medium">Medium · 8 steps</option><option value="high">High · 16 steps</option></select>';const pbrSelect917=pbrQuality917.querySelector('select');
const pbrCSS917=document.createElement('style');pbrCSS917.textContent='#pbrQuality917{display:none;grid-template-columns:1fr auto;align-items:center;gap:8px;padding:4px 0 8px}#adjustPanel159.flick915:has([data-t=flash][aria-pressed=true]) #pbrQuality917{display:grid}#pbrQuality917 select{max-width:165px;color:inherit;background:#252729;border:1px solid #434649;border-radius:6px;padding:8px;font:inherit}';document.head.append(pbrCSS917);$s('kind').after(pbrQuality917);
pbrSelect917.onchange=()=>{if(session){session.pbrQuality917=pbrSelect917.value;try{localStorage.setItem('pieces_flick_quality',pbrSelect917.value)}catch{}queue()}};
const flick915=flickPick915($s('kind'),$s('adjustPanel'),{get:()=>session,flash:inputs[1],grain:inputs[2],gold:more[1],street:more[2],draw:()=>{const s=session;queue();if(!s?.flickOn915||!s.nightfall)return;const f=s.nightfall;s.nightfall=null;msg.textContent='Waiting for dark…';f().catch(()=>null).then(n=>{if(session!==s){if(n?.base)freeC(n.base);return}if(n){s.night915=n.own?s.base:n.base;s.sun915=n.sun?.night?flickSun915(n.sun):null;s.sunMap916=n.sun?.map?n.sun:null;s.flickG=null;queue()}})}});
function reveal(show){desk.hidden=!show;shot.setAttribute('aria-expanded',String(show));shot.setAttribute('aria-label',(show?'Hide':'Show')+' editing controls')}
function dims(s,preview){const u=preview?1:s.unit/* the piece comes in at twice the size a normal photo is saved at, for zooming */,w=s.base.width*u,h=s.base.height*u,k=preview?Math.min(1,(preview==='draft'?(s.flick915&&s.pbrSource917?s.pbrDraftCap917||540:540):1320*Math.min(1.6,s.crop851.z))/Math.max(w,h)):(s.large?Math.max(1,Math.min(2,4096/Math.max(w,h),Math.sqrt(10000000/(w*h)))):s.fit||1)*(s.fit<1?1:cropFiner851(w*(s.large?1.4:1),h*(s.large?1.4:1),s.crop851));return[Math.round(w*k),Math.round(h*k)]}
const flashReady=()=>!!session&&+inputs[1].value>4;
function info(s){const [w,h]=cropSize851(...dims(s,false),s.crop851);crop851(s);press($s('mono'),s.mono166);press($s('colour'),!s.mono166);ageR.value=s.age;$s('ageO').textContent=AGES[s.age];ageR.setAttribute('aria-valuetext',AGES[s.age]);
 msg.textContent=(s.mono166?'Black & white. ':'')+(s.age?'After '+AGES[s.age]+'. ':'')+'Saves at '+w+' × '+h;shot.style.touchAction=flashReady()?'none':'';
 $s('size').textContent='Size: '+(s.large?'large':'normal');press($s('size'),s.large);$s('size').setAttribute('aria-label',s.large?'Picture size: large. Tap for normal':'Picture size: normal. Tap for large');
 ['degree','power','noise','detail'].forEach((id,i)=>$s(id).textContent=inputs[i].value+(i?'%':'°'));$s('realn').textContent=$s('real').value+'%';$s('widen').textContent=Math.round(50-.26*more[0].value)+' mm';$s('goldn').textContent=more[1].value+'%';$s('streetn').textContent=more[2].value+'%';$s('dustn').textContent=$s('dust').value+'%';$s('dust').disabled=+inputs[1].value<5/* dust only shows in the flash */;hand914.show()}
/* the piece after months or years outside: a copy, made once for each step. The piece itself is never touched */
/* THE LIGHT HE PICKED (819): with Sun, Torch or Night on, the picture comes in twice, as it is lit and in plain daylight (day). Time passes on the daylight one, or fresh leaves and rust would glow in the dark, and then gets the same light, worked out in squares: how much of each colour is left there */
function relight(s,x,w,h){const c=x.getImageData(0,0,w,h),A=c.data,g=v=>v.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data,D=g(s.day),N=g(s.base),q=Math.max(6,Math.round(Math.min(w,h)/110)),lw=Math.ceil(w/q)+1,lh=Math.ceil(h/q)+1,R=new Float32Array(lw*lh*3);
 for(let j=0;j<lh;j++)for(let i=0;i<lw;i++){const a=[0,0,0],b=[0,0,0];let n=0;for(let y=Math.max(0,(j-1)*q);y<Math.min(h,(j+1)*q);y+=2)for(let X=Math.max(0,(i-1)*q);X<Math.min(w,(i+1)*q);X+=2){const o=(y*w+X)*4;n++;for(let k=0;k<3;k++){a[k]+=N[o+k];b[k]+=D[o+k]}}n=n||1;const all=(a[0]+a[1]+a[2]+18*n)/(b[0]+b[1]+b[2]+18*n);for(let k=0;k<3;k++)R[(j*lw+i)*3+k]=clamp((a[k]+14*n)/(b[k]+14*n),all*.72,all*1.38)/* never far from how bright it is there, or a yellow wall would dye the leaves */}
 for(let y=0,o=0;y<h;y++){const v=y/q,j=v|0,f=v-j;for(let X=0;X<w;X++,o+=4){const d=Math.abs(A[o]-D[o])+Math.abs(A[o+1]-D[o+1])+Math.abs(A[o+2]-D[o+2]);if(!d){A[o]=N[o];A[o+1]=N[o+1];A[o+2]=N[o+2];continue}const u=X/q,i=u|0,e=u-i,t=(j*lw+i)*3,k=Math.min(1,d/150);
  for(let c=0;c<3;c++){const r=(R[t+c]*(1-e)+R[t+3+c]*e)*(1-f)+(R[t+lw*3+c]*(1-e)+R[t+lw*3+3+c]*e)*f;A[o+c]=A[o+c]*r*k+(N[o+c]+(A[o+c]-D[o+c])*r)*(1-k)}}}
 x.putImageData(c,0,0)}
/* a flash is daylight: where it lands the true colours come back out of the dark.
   The dragged point belongs to the finished photo. Follow the same lens and
   perspective mapping as camera159/159b before placing the pool on the wall. */
function flashSource159(s,w,h,angle){let at=s.spot619||[.505,.55];if(s.spot619&&s.wide752)at=lens752(w,h,s.wide752,s.seed).at(at[0],at[1]);return flashPlace619(at[0],at[1],angle*Math.PI/180)}
function flashed(s,ow,oh,angle){const f=+inputs[1].value/90,b=s.aged||s.base,d=s.agedDay||s.day;if(!d||f<.05)return b;const w=b.width,h=b.height,[u,v]=flashSource159(s,ow,oh,angle),k=[b===s.base?0:s.index,f,u,v].join();if(s.mixK===k)return s.mix;const t=document.createElement('canvas'),m=s.mix||(s.mix=document.createElement('canvas')),L=Math.max(w,h),a=(t.width=w,t.height=h,t.getContext('2d')),g=a.createRadialGradient(u*w,v*h,0,u*w,v*h,L*.56);
 for(let i=0;i<=10;i++)g.addColorStop(i/10,`rgba(0,0,0,${(Math.min(1,f)*Math.exp(-Math.pow(i*.056/.30,2.6))).toFixed(3)})`);a.fillStyle=g;a.fillRect(0,0,w,h);if(s.far819>0){a.globalCompositeOperation='destination-out';a.fillStyle='rgba(0,0,0,.88)';a.fillRect(0,0,w,s.far819*h)}/* it doesn't reach the houses behind */a.globalCompositeOperation='source-in';a.drawImage(d,0,0);m.width=w;m.height=h;const x=m.getContext('2d',{willReadFrequently:true});x.drawImage(b,0,0);x.drawImage(t,0,0);
 if(s.night819&&s.mask?.length===w*h*4){/* at night the piece keeps its true colours much further out: the camera itself works out how dark it is there (823) */const T=a;T.setTransform(1,0,0,1,0,0);T.globalCompositeOperation='copy';if(!s.mask823){const c=s.mask823=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').putImageData(new ImageData(s.mask,w,h),0,0)}T.drawImage(s.mask823,0,0);T.globalCompositeOperation='source-in';T.drawImage(d,0,0);x.globalAlpha=Math.min(1,f);x.drawImage(t,0,0);
  if(s.ribbed819){/* and so does the ground in front */T.globalCompositeOperation='copy';T.drawImage(d,0,0);x.beginPath();x.rect(0,h*.70,w,h*.30);x.clip();x.drawImage(t,0,0)}}
 freeC(t);if(s.d188?.c)freeC(s.d188.c);s.d188=null;s.track222=null;s.mixK=k;return m}
function outside(s){if(s.index===s.age)return;if(s.aged)freeC(s.aged);if(s.agedDay)freeC(s.agedDay);s.aged=s.agedDay=s.cover819=null;s.index=0;if(s.age){const c=document.createElement('canvas'),w=c.width=s.base.width,h=c.height=s.base.height,x=c.getContext('2d',{willReadFrequently:true});x.drawImage(s.day||s.base,0,0);const D=x.getImageData(0,0,w,h);
  s.map682=weather682(D.data,s.bare.data,s.mask,w,h,s.p,{a:weatherAge682(DAYS[s.age]),mat:WEATHER682[s.weather]||WEATHER682.concrete,seed:s.seed,paint:1,keep:s.keep,map:s.map682});x.putImageData(D,0,0);/* what grows over it: always green, over the wall and the piece */const g=wildAge753(DAYS[s.age]);if(s.wild&&g&&leaf.naturalWidth)wildDraw753(x,leaf,s.wild.items,s.wild.g0,Math.max(g,s.wild.g0),w/s.wild.W,s.wild.lu);/* where leaves hang in front: no metal shines through them in the flash (819) */s.cover819=null;if(s.wild&&g&&s.near819.length){const E=x.getImageData(0,0,w,h).data,B=D.data,C=s.cover819=new Uint8Array(w*h);for(let i=0,j=0;i<C.length;i++,j+=4)C[i]=Math.abs(E[j]-B[j])+Math.abs(E[j+1]-B[j+1])+Math.abs(E[j+2]-B[j+2])>34?1:0}if(s.day){const d=document.createElement('canvas');d.width=w;d.height=h;d.getContext('2d',{willReadFrequently:true}).drawImage(c,0,0);s.agedDay=d;relight(s,x,w,h)}s.aged=c}s.index=s.age}
function tab(years){press($s('time'),years);press($s('lens'),!years);$s('years').hidden=!years;$s('camera').hidden=years;hand914.show();hand914.hint()}
function process(s,target,preview){const start917=performance.now();outside(s);s.sharp174=+inputs[3].value/100;s.real188=+$s('real').value/100;s.dust826=+$s('dust').value/30;[s.wide752,s.gold752,s.street752]=more.map(i=>+i.value/100);s.flick915=!!s.flickOn915;const [w,h]=dims(s,preview),angle=+inputs[0].value;const full=preview?s.full851||(s.full851=document.createElement('canvas')):document.createElement('canvas');try{camera159(s.flick915?s.base:flashed(s,w,h,angle),full,w,h,angle,+inputs[1].value/100,+inputs[2].value/100,s);tone851(full,...tones851.map(i=>+i.value));cropTo851(full,target,s.crop851)}finally{if(preview==='draft'&&s.flick915&&s.pbrSource917){const ms=performance.now()-start917,cap=s.pbrDraftCap917||540;if(ms>25)s.pbrDraftCap917=Math.max(320,Math.round(cap*.85));else if(ms<13)s.pbrDraftCap917=Math.min(540,Math.round(cap*1.05));}if(!preview){freeC(full);s.flickG=null}}}
function stop(){if(raf)cancelAnimationFrame(raf);raf=0;if(settle)clearTimeout(settle);settle=0}
function later(s){if(settle)clearTimeout(settle);settle=setTimeout(()=>{settle=0;if(session===s&&held===null&&!s.busy)queue()},235)}
function queue(draft=false){const s=session;if(!s)return;s.ready=null;info(s);stop();save.disabled=true;const slow=s.index!==s.age;if(slow)msg.textContent='Building preview…';
 const run=()=>{raf=0;if(session!==s)return;try{process(s,shot,draft?'draft':true);s.draft=draft;info(s);save.disabled=!!s.busy;if(draft&&held===null)later(s)}catch(_){msg.textContent='Preview unavailable. Close and reopen to try again.'}};
 raf=requestAnimationFrame(slow?()=>{raf=requestAnimationFrame(run)}:run)}
function reset(){session.spot619=null;session.crop851=cropNew851();tones851.forEach(i=>i.value='0');[...inputs,...more].forEach(i=>i.value='0');inputs[3].value='62';$s('real').value='60';$s('dust').value='30';session.mono166=false;session.large=false;session.age=0;session.flickOn915=false;flick915.drop();queue(true)}
function open(o){if(session)return;from=document.activeElement;const b=o.base;
 session={pbrSource917:o.pbrSource||null,pbrPass917:o.pbrSource?FlashPBR917.frame:null,pbrQuality917:'auto',unit:o.unit||1,surf225:o.surf,wallSrc188:o.litWall||o.wall,lit819:!!o.day,day:o.day||null,near819:o.near||[],size819:[b.width,b.height],far819:o.far||0,night819:!!o.night,ribbed819:!!o.ribbed,dusty822:o.dusty||0,sign830:o.sign||null,bump915:o.bump||null,nightfall:o.nightfall||null,metal915:o.metal||null,bare:o.wall/* the camera lets go of its own */,base:b,panes165:[],relief164:null,flashRough221:o.rough,p:o.p,mask:o.mask,keep:o.keep,weather:o.weather,wild:o.wild,age:0,index:0,inks:[1],seed:((b.width*65537)^b.height^91827)>>>0};
 const fl=$s('tools').querySelector('[data-t=flash]');fl.style.display=o.surf==='tube'?'none':'';if(o.surf==='tube'&&fl.getAttribute('aria-pressed')==='true')$s('tools').querySelector('[data-t=angle]').click();/* no flash on the train: the owner's choice */
 try{const q=localStorage.getItem('pieces_flick_quality');if(['auto','medium','high'].includes(q))session.pbrQuality917=q}catch{}pbrSelect917.value=session.pbrQuality917;panel.hidden=false;reveal(true);tab(false);reset();$s('exit').focus()}
function close(){stop();held=null;const s=session;if(!s)return;session=null;FlashPBR917.release(s);s.flickG=null;if(s.night915&&s.night915!==s.base)freeC(s.night915);s.night915=null;hand851.drop();hand914.drop();for(const c of [s.full851,s.base,s.day,s.aged,s.agedDay,s.mix,s.mask823])if(c)freeC(c);if(s.d188&&s.d188.c)freeC(s.d188.c);shot.width=shot.height=1;panel.hidden=true;from?.focus?.();from=null}
/* where a picture goes (818): inside the Android app through the app itself, on an iPhone or iPad through the share list (that is where Save Image is), everywhere else straight to the downloads. Android's share list has no way to save, so it is never used there. It only says saved when it is */
const apple=/iP(hone|ad|od)/.test(navigator.userAgent)||navigator.maxTouchPoints>1&&/Mac/.test(navigator.platform||'');
async function hand(s,f){const say=t=>{if(session===s)msg.textContent=t};
 if(window.HSKeep){say('Saving to your phone…');say(await window.HSKeep(f,f.name));return}
 if(apple&&navigator.canShare?.({files:[f]})){say('Choose Save Image');try{s.ready=null;await navigator.share({files:[f]});say('Done');return}catch(e){if(e.name==='AbortError'){say('Not saved. Tap Save photo to try again');return}if(e.name==='NotAllowedError'){/* making it took so long that the tap no longer counts: the next one hands it over at once */s.ready=f;say('Your photo is ready. Tap Save photo once more');return}}}
 const url=URL.createObjectURL(f),a=document.createElement('a');a.href=url;a.download=f.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);say('Saved to your downloads')}
async function keep(){const s=session;if(!s||s.busy||save.disabled)return;if(s.ready)return hand(s,s.ready);stop();s.busy=true;save.disabled=true;msg.textContent='Preparing your photo…';await new Promise(r=>setTimeout(r,40));
 const c=document.createElement('canvas'),name='Handstyle-'+(s.mono166?'BW-':'')+'piece-'+(s.age?AGES[s.age].replace(' ','-')+'-':'')+Date.now()+'.png';let file=null;
 try{/* a phone short of memory can refuse the full size: then a little smaller, rather than nothing (819) */let blob=null;const large=s.large;for(const k of [1,.75,.5]){try{s.fit=k;process(s,c,false);blob=await new Promise(r=>c.toBlob(r,'image/png'))}catch(_){blob=null}finally{s.fit=1}if(session!==s)return;if(blob)break;s.large=false;msg.textContent='Trying a smaller size…';await new Promise(r=>setTimeout(r,60))}s.large=large;if(!blob)throw Error();
  file=new File([blob],name,{type:'image/png'})}
 catch(_){if(session===s)msg.textContent='Could not save. Try the normal size.'}
 finally{freeC(c);s.busy=false;if(session===s){save.disabled=false;if(s.draft)raf=requestAnimationFrame(()=>{raf=0;if(session!==s)return;try{process(s,shot,true);s.draft=false}catch(_){}})}}
 /* handed over with the button free again: a share list that never answers must not lock the studio */if(file&&session===s)await hand(s,file)}
$s('tools').addEventListener('click',e=>{const b=e.target.closest('button[data-t]');if(!b)return;for(const x of $s('tools').querySelectorAll('button'))press(x,x===b);for(const l of $s('adjustPanel').querySelectorAll('label'))l.classList.toggle('on',l.dataset.with===b.dataset.t||!!l.querySelector('#'+b.dataset.t+'159'));hand914.show();hand914.hint()});
let ageW=0;ageR.addEventListener('input',()=>{const s=session;if(!s||s.busy)return;const n=+ageR.value;$s('ageO').textContent=AGES[n];msg.textContent='Letting time pass…';save.disabled=true;clearTimeout(ageW);ageW=setTimeout(()=>{if(session!==s)return;s.age=n;queue()},170)});$s('time').addEventListener('click',()=>tab(true));$s('lens').addEventListener('click',()=>tab(false));
$s('exit').addEventListener('click',close);$s('reset').addEventListener('click',reset);$s('size').addEventListener('click',()=>{session.large=!session.large;session.ready=null;info(session)});save.addEventListener('click',keep);
for(const m of ['mono','colour'])$s(m).addEventListener('click',()=>{if(!session||session.mono166===(m==='mono'))return;session.mono166=m==='mono';queue()});
more[1].addEventListener('input',()=>{more[2].value='0'});more[2].addEventListener('input',()=>{more[1].value='0'});/* one light at a time */
for(const i of [...inputs,...more,...tones851,$s('real'),$s('dust')]){i.addEventListener('pointerdown',e=>{held=e.pointerId;if(settle){clearTimeout(settle);settle=0}});i.addEventListener('input',()=>queue(true))}
for(const t of ['pointerup','pointercancel'])document.addEventListener(t,e=>{if(held!==e.pointerId)return;held=null;if(session?.draft&&!raf)later(session)},true);
/* with the flash on, a finger or Pencil on the photo carries the burst with it; a plain tap hides the controls */
let drag=null,moved=false;
const at=e=>{const b=shot.getBoundingClientRect(),k=Math.min(b.width/shot.width,b.height/shot.height),w=shot.width*k,h=shot.height*k;return[clamp((e.clientX-b.left-(b.width-w)/2)/w,.02,.98),clamp((e.clientY-b.top-(b.height-h)/2)/h,.02,.98)]};
shot.addEventListener('pointerdown',e=>{moved=false;if(!flashReady()||e.isPrimary===false||tool914()!=='flash')return;drag={id:e.pointerId,x:e.clientX,y:e.clientY};try{shot.setPointerCapture(e.pointerId)}catch(_){}});
shot.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id||hand914.looking)return;if(!moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8)return;moved=true;session.spot619=cropPoint851(session.full851.width,session.full851.height,session.crop851,at(e));held=e.pointerId;queue(true)});
const drop=e=>{if(!drag||e.pointerId!==drag.id)return;drag=null;if(held===e.pointerId)held=null;if(moved)queue()};
shot.addEventListener('pointerup',drop);shot.addEventListener('pointercancel',drop);
shot.addEventListener('click',()=>{if(moved){moved=false;return}reveal(desk.hidden);shot.focus()});
document.addEventListener('keydown',e=>{if(!session)return;e.stopImmediatePropagation();if(e.key==='Escape'){e.preventDefault();close()}else if(e.target===shot&&[' ','Enter'].includes(e.key)){e.preventDefault();shot.click()}
 else if(e.key==='Tab'){const l=[...panel.querySelectorAll('button,input,canvas[tabindex]')].filter(n=>!n.disabled&&n.getClientRects().length),i=l.indexOf(document.activeElement);e.preventDefault();l[(i<0?0:i+(e.shiftKey?-1:1)+l.length)%l.length]?.focus()}},true);
window.HSStudio={open,close,get on(){return!!session}};
})();
