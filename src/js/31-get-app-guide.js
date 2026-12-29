/* desktop and tablet one-bar layout (as on iPad): Dry and Info join the button row (copies that press the real buttons, which stay in the
   pen bar on phones). They only show on screens at least 760x600 (see the one-bar block in styles.css) */
(()=>{const tl=document.querySelector('.tools');if(!tl)return;for(const [id,cls,lbl] of [['dryBtn','dry','Dry'],['infoBtn','info','Info']]){const o=document.getElementById(id);if(!o)continue;const b=document.createElement('button');b.className='tb dup '+cls;b.type='button';b.setAttribute('aria-label',o.getAttribute('aria-label')||lbl);b.innerHTML=(o.querySelector('svg')?o.querySelector('svg').outerHTML:'')+lbl;b.addEventListener('click',e=>{e.stopPropagation();o.click()});tl.appendChild(b)}})();
/* ---------- "Get the app" pop-up: install / Add to Home Screen / download ---------- */
const PUBLIC_URL='https://handstylestudio.com/app/';/* a fresh stamp on every link so a phone browser never reopens an old saved copy */const liveURL=()=>PUBLIC_URL+'?v='+Date.now().toString(36);
const onWeb=/githack\.com$|github\.io$|(^|\.)handstylestudio\.com$/.test(location.hostname);
if(onWeb){const l=document.createElement('link');l.rel='manifest';l.href='manifest.webmanifest';document.head.appendChild(l)}
let bip=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();bip=e});addEventListener('appinstalled',()=>{bip=null;$('#getApp').hidden=true;toast('Handstyle Studio installed')});
const isStandalone=()=>{try{return navigator.standalone||matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches}catch(_){return false}};
const isIOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
/* FULL SCREEN (7.99.673): the browser's bars out of the way. He asked for it on the iPad; the wall is laid out again by the fullscreenchange handler and keeps the tag */
{const D=document,R=D.documentElement,ask=R.requestFullscreen||R.webkitRequestFullscreen,at=()=>D.fullscreenElement||D.webkitFullscreenElement,b=$('#goFull'),pad=isIOS&&!/iPhone|iPod/.test(navigator.userAgent);
 /* an iPad drops out of a page's own full screen at any downward swipe and a page can't stop it (7.99.677): there the button shows how to open it from the home screen, which has no such swipe */
 if(b&&pad&&!isStandalone()){b.hidden=false;b.addEventListener('click',()=>{closeSheets();openGetApp()})}else if(b&&ask&&(D.fullscreenEnabled||D.webkitFullscreenEnabled)&&!window.AndroidBridge&&!isStandalone()){b.hidden=false;const no=()=>toast('This browser would not go full screen.');b.addEventListener('click',()=>{closeSheets();try{const r=at()?(D.exitFullscreen||D.webkitExitFullscreen).call(D):ask.call(R);r&&r.catch&&r.catch(no)}catch(_){no()}});const say=()=>{b.textContent=at()?'Leave full screen':'Full screen'};D.addEventListener('fullscreenchange',say);D.addEventListener('webkitfullscreenchange',say)}}
const inClaude=!onWeb&&!!(window.claude||/claude|anthropic/.test(location.hostname));
function openGetApp(){if(/androidplatform/.test(location.host))return;const g=$('#getApp');const can=!!bip;
 $('#gaInstall').hidden=!can;$('#gaGo').hidden=!can;$('#gaIOS').hidden=can||inClaude||!isIOS;$('#gaOther').hidden=can||inClaude||isIOS;
 $('#gaClaude').hidden=!inClaude;{const u=liveURL(),a=$('#gaLink');a.textContent=PUBLIC_URL;a.href=u}$('#gaCopy').hidden=!inClaude;$('#gaDl').hidden=!dlNS;$('#gaOk').hidden=can||inClaude?true:false;
 g.hidden=false}
function maybeGetApp(){if(isStandalone()||window.AndroidBridge||!$('#coach').hidden)return;/* the Android app is already installed: don't ask its users to install it */let n=null;try{n=localStorage.getItem('rlGetApp')}catch(_){}if(n)return;openGetApp()}
const gaClose=()=>{$('#getApp').hidden=true;try{localStorage.setItem('rlGetApp','1')}catch(_){}};
$('#gaLater').addEventListener('click',gaClose);$('#gaOk').addEventListener('click',gaClose);
$('#gaGo').addEventListener('click',async()=>{if(!bip)return;bip.prompt();try{await bip.userChoice}catch(_){}bip=null;gaClose()});
$('#gaDl').addEventListener('click',()=>{gaClose();$('#dlApp').click()});
$('#gaCopy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(liveURL());toast('Link copied. Paste it into Safari or Chrome')}catch(_){const r=document.createRange();r.selectNodeContents($('#gaLink'));const sl=getSelection();sl.removeAllRanges();sl.addRange(r);toast('Press and hold the link to copy it')}});
$('#getApp').addEventListener('click',e=>{if(e.target.id==='getApp')gaClose()});
$('#getAppBtn').addEventListener('click',()=>{closeSheets();openGetApp()});
/* never before they have had a go: offered once, after a tag or two, when the hand has been still for a while */
let inkLines623=0,appAskT623=0;
const appAsk623=()=>{if(down||playOn||tool!=='draw'||document.querySelector('.sheet.open,.coach:not([hidden])')||$('#shot159').offsetParent!==null||$('#guide').hidden===false){appAskT623=setTimeout(appAsk623,6000);return}maybeGetApp()};
cv.addEventListener('pointerup',()=>{if(tool!=='draw')return;inkLines623++;clearTimeout(appAskT623);if(inkLines623>=8)appAskT623=setTimeout(appAsk623,9000)});

/* FIRST-RUN GUIDE: one small callout at a time, pointing at a real button. A step finishes when that button is used (or Next);
   once every step is done or skipped it never shows again (Quick start in More replays it). */
const GSTEPS=[
 ['#penBtn','Step 1: Pick a pen','Tap here to choose a pen and its nib.'],
 ['#colors .sw','Step 2: Pick an ink','Tap the colour circle beside your pen to choose its ink or colour.'],
 ['#inkTank','Step 3: Ink and squeeze','The tank shows ink left. Tap it to shake paint. Drag the bar\u2019s bottom edge to squeeze harder. Red means it will drip.'],
 ['#cv','Step 4: Write','Draw with a finger or stylus.'+(gMode==='auto'?' Tilt your phone to steer drips.':' Drips always drop straight down.')],
 ['[data-tool="buff"]','Step 5: Buff','Rub over a tag to buff it. The ink smears in its own colour, and a ghost comes back as it dries.'],
 ['#sName','Step 6: Surface','Change the wall: tiles, metal boxes, a tube carriage, a shop window and more.'],
 ['#wipeT','Step 7: Wipe','Clears the wall to start again.'],
 ['#moreBtn','Step 8: More','Wall settings, practice trace, save and share, sound and help.']
];
let gI=-1,gOff=null,gT=0;
function gSteps(){return GSTEPS}
function guideDone(){try{localStorage.setItem('rlGuide','1')}catch(_){}gI=-1;clearTimeout(gT);if(gOff){gOff();gOff=null}$('#guide').hidden=true;$('#gRing').hidden=true}
function guideShow(i){
 clearTimeout(gT);if(gOff){gOff();gOff=null}
 if(i>=gSteps().length){guideDone();return}
 gI=i;let [sel,t,b]=gSteps()[i];t=t.replace(/^Step \d+/,'Step '+(i+1));const el=document.querySelector(sel),g=$('#guide'),ring=$('#gRing');
 if(!el||el.offsetParent===null&&sel!=='#cv'){guideShow(i+1);return}
 if(document.querySelector('.sheet.open,.coach:not([hidden])')){g.classList.add('off');ring.hidden=true;gT=setTimeout(()=>guideShow(i),400);return}
 $('#gT').textContent=t;$('#gB').textContent=b;$('#gN').textContent=(i+1)+' / '+gSteps().length;$('#gNext').textContent=i===gSteps().length-1?'Done':'Next';
 g.hidden=false;g.classList.remove('off');
 const r=sel==='#cv'?{left:innerWidth*.2,top:innerHeight*.38,width:innerWidth*.6,height:innerHeight*.2}:el.getBoundingClientRect();
 ring.hidden=false;Object.assign(ring.style,{left:r.left-4+'px',top:r.top-4+'px',width:r.width+8+'px',height:r.height+8+'px'});
 const gw=g.offsetWidth,gh=g.offsetHeight,below=r.top+r.height/2<innerHeight/2;
 g.style.left=Math.max(12,Math.min(innerWidth-gw-12,r.left+r.width/2-gw/2))+'px';
 g.style.top=Math.max(8,Math.min(innerHeight-gh-8,below?r.top+r.height+14:r.top-gh-14))+'px';
 const adv=()=>{gT=setTimeout(()=>guideShow(i+1),sel==='#cv'?1200:350)};
 el.addEventListener('pointerdown',adv,{once:true,capture:true});gOff=()=>el.removeEventListener('pointerdown',adv,{capture:true});
}
function startGuide(){guideShow(0)}
$('#gNext').addEventListener('click',()=>guideShow(gI+1));$('#gSkip').addEventListener('click',guideDone);
addEventListener('resize',()=>{if(gI>=0)guideShow(gI)});
/* rl-firstfill: first run only, start with a black-paint pen so people can write straight away */if(!seen)setTimeout(()=>{try{if(pen&&pen.empty&&!pen.fill){ensureStd();const bt=BOTTLES.find(q=>q.id==='std-paint-black');if(bt){fillPen(pen,bt);pen.mix=1;pen.shake=0;if(pen.squeeze){pen.sat=.62;showFlow()}/* the very first pen is already bled, or a new user's first line comes out in beads and looks broken. Every pen after it has to be bled by hand (845) */}}}catch(_){}},900);let guideAsk=false;$('#coachBtn').addEventListener('click',()=>{closeSheets();guideAsk=true;coach.hidden=false});
$('#dryBtn').addEventListener('click',()=>dryNow());
$('#scrim').addEventListener('click',closeSheets);
document.addEventListener('keydown',e=>{if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1);if(e.key==='Escape')closeSheets();if(e.key==='p'||e.key==='P'){audio();pump(null)}if(e.key==='s'||e.key==='S')shake();if((e.ctrlKey||e.metaKey)&&e.key==='z'){e.preventDefault()}});
let oriT=0;const onRot=()=>{clearTimeout(oriT);oriT=setTimeout(()=>{cvR=null;layout()},120)};addEventListener('orientationchange',onRot);try{screen.orientation&&screen.orientation.addEventListener('change',onRot)}catch(_){}const ro=new ResizeObserver(()=>{layout()});ro.observe(cv.parentElement||cv);

/* brews bottled before the shared stain model: read the recipe back out of the bottle label and re-work the stain & buff from it */
function mixMigrate(){const AN={hum:'glycerin',surf:'flow agent',ret:'retarder',methl:'methanol',pen:'penetrant',vio:'violet booster',oil:'oil stain',dot3:'brake fluid',meth:'blue booster',xylene:'xylene',mek:'acetone',acid:'acid bite',fecl:'rust etch',agno3:'silver darkener',garvey:'Garvey ink',bitu:'tar',rosin:'rosin',fish:'Penetrol',silica:'gel thickener',wax:'beeswax',silic:'silicone',uv:'UV brightener',shift:'colour shift',etch:'glass etch'},AO={hum:'humectant',surf:'flow agent',ret:'retarder',vio:'violet booster',oil:'oil stain',dot3:'brake fluid (DOT 3)',meth:'methylene blue',bitu:'bitumen / tar',pen:'solvent penetrant',xylene:'xylene / naphtha',fecl:'ferric chloride',acid:'phosphoric acid',mek:'MEK / acetone',silic:'silicone oil',rosin:'pine rosin',fish:'fish oil / Penetrol',garvey:'Garvey concentrate',silica:'fumed silica',wax:'beeswax / matte',methl:'methanol flash cut',agno3:'silver nitrate',uv:'UV brightener',shift:'colour shift',etch:'etching agent'},AI=Object.fromEntries([...Object.entries(AO),...Object.entries(AN)].map(([k,v])=>[v,k])),PI={"Nigrosine black": "nig", "Gentian violet": "gv", "Rhodamine B": "rhod", "Solvent Red 24": "sred", "Phthalo blue dye": "pblu", "Solvent yellow": "syel", "Titanium dioxide": "tio2", "Carbon black": "cblk", "Red iron oxide": "iron", "Phthalo green": "pgrn", "Hansa yellow": "hansa", "Aluminium flake": "alu", "Copper / gold flake": "bronze", "Prussian blue": "pruss", "Malachite green dye": "malg", "Indigo / aniline blue": "indg", "Yellow ochre": "ochre", "Ultramarine blue": "ultrab", "Cadmium scarlet": "cadred", "Raw umber": "umbe", "Graphite powder": "graphite", "Bismarck brown dye": "bism", "Solvent orange dye": "sorng", "Fluorescein neon dye": "fluor", "Quinacridone magenta": "qmag", "Dioxazine purple": "diox", "Chromium oxide green": "crox", "Day-Glo safety orange": "dayglo", "Pearl / mica flake": "pearl"};for(const id in PIGS)PI[PIGS[id].n]=id;PI['Prussian blue dye']='pruss';PI['Gold flake']='bronze';let ch=0;
 for(const B of BOTTLES){if(B.brand!=='Brew Lab'||B.recipe||!B.label)continue;const mt=B.label.match(/homemade: (\w+) base, (.*?), (\d+)% load, (\d+)% binder, (\d+)% thinner(?:, \+ (.*))?$/);if(!mt)continue;
  const pigs=[],amt={};let ok=true;if(mt[2]!=='clear base')for(const t of mt[2].split(' + ')){const m2=t.match(/^(.*?)(?: ×(\d+))?$/),id=PI[m2[1]];if(!id){ok=false;break}pigs.push(id);amt[id]=+(m2[2]||1)}
  const add=[];if(ok&&mt[6])for(const t of mt[6].split(', ')){const k=AI[t];if(!k){ok=false;break}add.push(k)}if(!ok)continue;
  const R={base:mt[1],pot:+mt[3],bind:+mt[4],thin:+mt[5],pigs,amt,add};try{const m={base:R.base,pot:R.pot,bind:R.bind,thin:R.thin,pigs:new Set(pigs),amt,add:new Set(add)},pr=mixProps(m);B.recipe=R;B.ink=mixType(m);B.props=Object.assign({},B.props||{},{buff:pr.buff,ghostCol:pr.ghostCol,ghostBoost:pr.ghostBoost,warns:pr.warns});B.note=INK[B.ink].label;ch++}catch(_){}}
 /* GOLD FLAKE REMOVED from Brew Lab: take it out of saved brews and rebuild each one's ink from what's left */
 for(const B of BOTTLES){const R=B.recipe;if(R&&Array.isArray(R.pigs)&&R.pigs.includes('bronze')){R.pigs=R.pigs.filter(id=>id!=='bronze');if(R.amt)delete R.amt.bronze;
   try{const m={base:R.base,pot:R.pot,bind:R.bind,thin:R.thin,pigs:new Set(R.pigs),amt:R.amt||{},add:new Set(R.add||[])},r=mixRead(m);
    B.ink=r.t;B.colors=[r.mc];B.props=r.pr;B.note=`${INK[r.t].label}${r.juice>.15?' · juicy':''}`;B.juice=+r.juice.toFixed(2);
    B.shake=(r.kd==='paint'||r.kd==='metal'||m.pigs.has('pearl'))?1:0;B.gloss=(R.bind>50||m.add.has('rosin')||m.add.has('fish'))&&!m.add.has('wax')&&r.kd!=='metal'?1:0}catch(_){}ch++}
  /* safety net for any brew whose saved look still carries gold flakes */
  const T=B.props&&B.props.tex;if(T&&Array.isArray(T.flake)){const f=T.flake.filter(c=>!(Array.isArray(c)&&c[0]===236&&c[1]===176&&c[2]===92));if(f.length!==T.flake.length){T.flake=f.length?f:null;ch++}}}
 /* bottle labels use the plain ingredient names */
 for(const B of BOTTLES){const R=B.recipe;if(!R||!B.label||!/ — homemade: /.test(B.label))continue;const eq=R.pigs.every(id=>(R.amt[id]||1)===(R.amt[R.pigs[0]]||1)),pl=R.pigs.filter(id=>PIGS[id]).map(id=>PIGS[id].n+(!eq?' ×'+(R.amt[id]||1):'')).join(' + ')||'clear base';
  {const mm={base:R.base,pot:R.pot,bind:R.bind,thin:R.thin,pigs:new Set(R.pigs),amt:R.amt||{},add:new Set(R.add)},nc=mixColor(mm);if(B.colors&&B.colors[0]!==nc){B.colors=[nc];ch++}}/* recoloured with the current colour mixing */
  const nl=`${B.name} — homemade: ${R.base} base, ${pl}, ${R.pot}% load, ${R.bind}% binder, ${R.thin}% thinner${R.add.length?', + '+R.add.map(k=>AN[k]||k).join(', '):''}`;if(nl!==B.label){B.label=nl;ch++}}
 if(ch)try{const mx=JSON.parse(localStorage.getItem('rlMixes')||'[]');for(const m of mx){const B=BOTTLES.find(b=>b.id===m.id);if(B&&B.recipe){m.recipe=B.recipe;m.ink=B.ink;m.props=B.props;m.note=B.note;m.label=B.label;m.colors=B.colors;for(const k of ['juice','shake','gloss'])if(B[k]!==undefined)m[k]=B[k]}else if(B&&B.props)m.props=B.props}localStorage.setItem('rlMixes',JSON.stringify(mx))}catch(_){}}
try{mixMigrate()}catch(_){}
