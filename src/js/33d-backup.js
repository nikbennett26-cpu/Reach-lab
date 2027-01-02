/* everything read from a backup or a shared tag file is untrusted: keep only the fields the app uses, as plain strings / numbers / hex colours */
const HEXC=/^#[0-9a-f]{3,8}$/i,IDRE=/^[\w.-]{1,40}$/,numOr=(v,d)=>{v=+v;return isFinite(v)?v:d},strOf=(v,n)=>String(v==null?'':v).slice(0,n);
function cleanBrew(b){if(!b||typeof b!=='object'||!IDRE.test(String(b.id))||!Array.isArray(b.colors))return null;const cols=b.colors.map(c=>String(c)).filter(c=>HEXC.test(c)).slice(0,8);if(!cols.length)return null;
 const o=Object.assign({},b);o.id=String(b.id);o.colors=cols;o.name=strOf(b.name||'My mix',60);o.brand=strOf(b.brand||'Brew Lab',40);o.label=strOf(b.label||o.name,80);o.note=strOf(b.note,200);return o}
function cleanSeq(seq){const out=[];let tot=0;for(const s of seq.slice(0,3000)){if(!s||typeof s!=='object'||!Array.isArray(s.pts)||!s.pts.length||(s.tool!=='draw'&&s.tool!=='buff'))continue;
 const pts=[];for(const q of s.pts){if(!Array.isArray(q)||q.length<3||!q.slice(0,13).every(v=>isFinite(+v)))continue;const p=q.slice(0,13).map(Number);p[2]=Math.min(600000,Math.max(pts.length?pts[pts.length-1][2]:0,p[2]));if(p.length>=13)p[12]=p[12]?1:0;pts.push(p);if(++tot>200000)break}if(!pts.length)continue;
 const o=Object.assign({},s);o.pts=pts;o.chiselCorner206=s.tool==='draw'&&s.chiselCorner206===1?1:0;o.material206=s.material206===1?1:0;o.cloudDye201=s.cloudDye201===1?1:0;o.featherDye199=s.featherDye199===1?1:0;o.streakAccent199=s.streakAccent199===1?1:0;o.strongStreak198=s.strongStreak198===1?1:0;o.dyePool197=s.dyePool197===1?1:0;o.glassGlide196=s.glassGlide196===1?1:0;o.compactStreak195=s.compactStreak195===1?1:0;o.wetOrder194=s.wetOrder194===1?1:0;o.panelStreak193=s.panelStreak193===1?1:0;o.alcoholGlass192=s.alcoholGlass192===1?1:0;o.silverDense192=s.silverDense192===1?1:0;o.nibStreak191=s.nibStreak191===1?1:0;o.silverGlass190=s.silverGlass190===1?1:0;o.chromeDrag189=s.chromeDrag189===1?1:0;o.wetCover187=s.wetCover187===1?1:0;
 if((o.wetCover187||o.wetOrder194)&&Array.isArray(s.wetSites187))o.wetSites187=s.wetSites187.slice(0,120).filter(q=>Array.isArray(q)&&q.length===2&&q.every(v=>Number.isFinite(v)&&v>=0&&v<=1));else delete o.wetSites187;
 o.damp210=s.damp210===1?1:0;o.dampWash211=o.damp210&&s.dampWash211===1?1:0;o.dampLong212=o.dampWash211&&s.dampLong212===1?1:0;
 o.micro230=s.tool==='draw'&&s.micro230===1?1:0;
 o.silverWet213=s.tool==='draw'&&s.silverWet213===1?1:0;
 o.latch213=s.tool==='draw'&&s.latch213===1?1:0;
 o.railCross215=s.tool==='draw'&&s.railCross215===1?1:0;
 if(o.railCross215&&Array.isArray(s.railSites215))o.railSites215=s.railSites215.slice(0,16).filter(q=>Array.isArray(q)&&q.length===5&&q.every(Number.isFinite)&&q[0]>=0&&q[0]<=1&&q[1]>=0&&q[1]<=1&&Math.abs(q[2])<=1&&Math.abs(q[3])<=1&&q[4]>0&&q[4]<=.25);else delete o.railSites215;
 o.green214=s.tool==='draw'&&s.green214===1?1:0;
 o.flickSpecks217=s.tool==='draw'&&s.flickSpecks217===1?1:0;
 o.airSplat218=s.tool==='draw'&&s.airSplat218===1?1:0;
 o.impactSplat219=s.tool==='draw'&&s.impactSplat219===1?1:0;
 o.wetRetrace220=s.tool==='draw'&&s.wetRetrace220===1?1:0;
 if(o.wetRetrace220&&Array.isArray(s.retraceSpans220))o.retraceSpans220=s.retraceSpans220.slice(0,4)
  .filter(q=>Array.isArray(q)&&q.length>=5&&q.length<=45&&q.length%2===1&&q.every(v=>Number.isFinite(v)&&v>=0&&v<=1));
 else delete o.retraceSpans220;
 o.roughSkip215=s.tool==='draw'&&s.roughSkip215===1?1:0;
 o.markerContact500=s.tool==='draw'&&s.markerContact500===1?1:0;o.penFilm507=s.tool==='draw'&&s.penFilm507===1?1:0;o.wallGrain508=s.tool==='draw'&&s.wallGrain508===1?1:0;o.oilFinish509=s.tool==='draw'&&s.oilFinish509===1?1:0;o.paintMerge517=s.tool==='draw'&&s.paintMerge517===1?1:0;o.silverEven516=s.tool==='draw'&&s.silverEven516===1?1:0;o.silverCovers599=s.tool==='draw'&&s.silverCovers599===1?1:0;o.violetThin601=s.tool==='draw'&&s.violetThin601===1?1:0;o.evenPencil607=s.tool==='draw'&&s.evenPencil607===1?1:0;o.nibBody515=s.tool==='draw'&&s.nibBody515===1?1:0;o.hardPress516=s.tool==='draw'&&s.hardPress516===1?1:0;o.combPaint518=s.tool==='draw'&&s.combPaint518===1?1:0;o.fuzzEdge519=s.tool==='draw'&&s.fuzzEdge519===1?1:0;o.drain520=s.tool==='draw'&&s.drain520===1?1:0;o.lightDrain522=s.tool==='draw'&&s.lightDrain522===1?1:0;o.dryLanes524=s.tool==='draw'&&s.dryLanes524===1?1:0;o.fleckRun525=s.tool==='draw'&&s.fleckRun525===1?1:0;o.rzPaint530=s.tool==='draw'&&s.rzPaint530===1?1:0;o.fluid531=s.tool==='draw'&&s.fluid531===1?1:0;o.ballTip532=s.tool==='draw'&&s.ballTip532===1?1:0;o.gapEarly533=s.tool==='draw'&&s.gapEarly533===1?1:0;o.speedGap577=s.tool==='draw'&&s.speedGap577===1?1:0;o.seeThrough619=s.tool==='draw'&&s.seeThrough619===1?1:0;o.mapColour635=s.tool==='draw'&&s.mapColour635===1?1:0;o.underCoat620=s.tool==='draw'&&s.underCoat620===1?1:0;o.padRun621=s.tool==='draw'&&s.padRun621===1?1:0;o.padPhone651=s.tool==='draw'&&s.padPhone651===1?1:0;o.rollRun623=s.tool==='draw'&&s.rollRun623===1?1:0;o.paintBody624=s.tool==='draw'&&s.paintBody624===1?1:0;o.groutCut652=s.tool==='draw'&&s.groutCut652===1?1:0;o.slatCut625=s.tool==='draw'&&s.slatCut625===1?1:0;o.roughSeam623=s.tool==='draw'&&s.roughSeam623===1?1:0;o.padDrip616=s.tool==='draw'&&s.padDrip616===1?1:0;o.wetDrag615=s.tool==='draw'&&s.wetDrag615===1?1:0;o.waxSolid642=s.tool==='draw'&&s.waxSolid642===1?1:0;o.sideFilm947=s.tool==='draw'&&s.sideFilm947===1?1:0;o.slatSwell958=s.tool==='draw'&&s.slatSwell958===1?1:0;o.fatRun949=s.tool==='draw'&&s.fatRun949===1?1:0;o.lightFilm614=s.tool==='draw'?Math.max(0,Math.min(1,+s.lightFilm614||0)):0;if(s.gapLuck577!=null)o.gapLuck577=Math.max(0,Math.min(1.2,+s.gapLuck577||0));o.drySeed524=Math.max(0,Math.min(1e9,+s.drySeed524||0))|0;o.wetOpen514=s.tool==='draw'&&s.wetOpen514===1?1:0;o.evenFilm513=s.tool==='draw'&&s.evenFilm513===1?1:0;o.seamGuard510=s.tool==='draw'&&s.seamGuard510===1?1:0;
 if(s.tool==='draw'&&Array.isArray(s.wetTurn501))o.wetTurn501=s.wetTurn501.slice(0,8).filter(q=>Array.isArray(q)&&q.length===6&&q.every(Number.isFinite)&&q[0]>=0&&q[0]<=1&&q[1]>=0&&q[1]<=1&&Math.abs(Math.hypot(q[2],q[3])-1)<.03&&q[4]>=.57&&q[4]<=2.01&&q[5]>=.24&&q[5]<=1);
 else delete o.wetTurn501;
 o.wetTurnMode503=o.wetTurn501?.length&&[1,2,3,4,5].includes(s.wetTurnMode503)?s.wetTurnMode503:0;
 if(s.tool==='draw'&&Array.isArray(s.overlap506))o.overlap506=s.overlap506.slice(0,8).filter(q=>Array.isArray(q)&&q.length===6&&q.every(Number.isFinite)&&q[0]>=0&&q[0]<=1&&q[1]>=0&&q[1]<=1&&Math.abs(Math.hypot(q[2],q[3])-1)<.03&&q[4]>=.57&&q[4]<=2.01&&q[5]>=.24&&q[5]<=1);
 else delete o.overlap506;
 o.wetBlend208=s.tool==='draw'&&s.wetBlend208===1?1:0;
 o.surfaceBuff215=s.tool==='buff'&&s.surfaceBuff215===1?1:0;o.buffStain600=s.tool==='buff'&&s.buffStain600===1?1:0;
 if(o.wetBlend208&&Array.isArray(s.wetBlendSites208))o.wetBlendSites208=s.wetBlendSites208.slice(0,48).filter(q=>Array.isArray(q)&&q.length===6&&q.slice(0,5).every(Number.isFinite)&&q[0]>=0&&q[0]<=1&&q[1]>=0&&q[1]<=1&&Math.abs(q[2])<=1&&Math.abs(q[3])<=1&&q[4]>=0&&q[4]<=1&&/^#[0-9a-f]{6}$/i.test(q[5]));else delete o.wetBlendSites208;

 o.cross186=s.cross186===1?1:0;o.roll179=s.roll179===1?1:0;o.end143=Math.min(600000,Math.max(pts[pts.length-1][2],numOr(s.end143,0)));o.col=HEXC.test(String(s.col))?String(s.col):'#111111';if(s.rc!=null)o.rc=HEXC.test(String(s.rc))?String(s.rc):null;o.penId=IDRE.test(String(s.penId))?String(s.penId):null;o.fill=s.fill!=null&&IDRE.test(String(s.fill))?String(s.fill):null;
 for(const [k,d] of [['seed',1],['gapReal',0],['gap',0],['angle',0],['leanSet',0],['sat',0],['flow',1],['mix',1],['vs',3],['life',1]])o[k]=numOr(s[k],d);out.push(o);if(tot>200000)break}return out}
/* ---------- BACK UP YOUR BREWS ----------
   Your brews live in the app's own storage. Moving to the Play Store version (or a new phone) means a fresh install, which starts
   empty, so they can be saved to a file and loaded back in. Loading adds brews; it never deletes the ones you have. */
function brewBackupBlob(){let mx=[];try{mx=JSON.parse(localStorage.getItem('rlMixes')||'[]')}catch(_){}
 return new Blob([JSON.stringify({app:'reachlab',kind:'brews',v:1,saved:new Date().toISOString(),brews:mx},null,1)],{type:'application/json'})}
function brewRestore(txt){let o;try{o=JSON.parse(txt)}catch(_){toast('That file isn\'t a Handstyle Studio backup');return}
 const L=Array.isArray(o)?o:(o&&Array.isArray(o.brews)?o.brews:null);if(!L){toast('That file isn\'t a Handstyle Studio backup');return}
 let mx=[];try{mx=JSON.parse(localStorage.getItem('rlMixes')||'[]')}catch(_){}let added=0;
 for(const b0 of L){const b=cleanBrew(b0);if(!b)continue;if(mx.some(m=>m.id===b.id)||BOTTLES.some(q=>q.id===b.id))continue;if(mx.length>=20)break;mx.push(b);BOTTLES.unshift(b);added++}
 let saved=true;try{localStorage.setItem('rlMixes',JSON.stringify(mx))}catch(_){saved=false}try{mixMigrate()}catch(_){}try{renderMine();renderFill();renderCSheet()}catch(_){}
 if(added&&!saved){toast('Brews loaded, but there was no room to keep them after a restart');return}toast(added?`${added} brew${added>1?'s':''} loaded`:'Those brews are already here')}
(()=>{const q=id=>document.getElementById(id);
 q('brewSave')&&q('brewSave').addEventListener('click',async()=>{const n=(()=>{try{return JSON.parse(localStorage.getItem('rlMixes')||'[]').length}catch(_){return 0}})();if(!n){toast('No brews to back up yet');return}
  const d=new Date(),stamp=d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0');await saveOrShareBlob(brewBackupBlob(),`handstyle-studio-brews-${stamp}.json`,false)});
 const fi=q('brewFile');q('brewLoad')&&q('brewLoad').addEventListener('click',()=>fi&&fi.click());
 fi&&fi.addEventListener('change',()=>{const f=fi.files&&fi.files[0];fi.value='';if(!f)return;f.text().then(brewRestore).catch(()=>toast('Couldn\'t read that file'))})})();
/* ---------- SAVE / PLAY A TAG RECORDING ----------
   Every stroke on the wall is recorded (pen, colour, pressure, lean, timing, gravity) in screen-relative coordinates,
   so a tag saved on one phone replays at the same place and pace on any other screen. */
function tagBlob(){const seq=recList().slice();if(!seq.length)return null;/* carry the brews it was written with, so it replays in the same inks on a phone that doesn't have them */const ids=new Set(seq.map(r=>r.fill).filter(Boolean)),brews=BOTTLES.filter(b=>ids.has(b.id)&&/^mix/.test(b.id));
 return new Blob([JSON.stringify({app:'reachlab',kind:'tag',v:1,saved:new Date().toISOString(),wall:cur&&cur.id,w:W,h:H,brews,seq})],{type:'application/json'})}
async function tagPlay(txt){let o;try{o=JSON.parse(txt)}catch(_){toast('That file isn\'t a Handstyle Studio tag');return}
 if(o&&o.kind==='brews'){brewRestore(txt);return}
 const seq=o&&Array.isArray(o.seq)?cleanSeq(o.seq):null;if(!seq||!seq.length){toast('That file isn\'t a Handstyle Studio tag');return}
 if(o.wall&&cur&&o.wall!==cur.id){const sf=SURF_UI.find(q=>q.id===o.wall);if(sf){try{await wallArt743(sf.id);goSurface(sf)}catch(_){}}}
 setTimeout(()=>runPlaybackSeq(seq,Array.isArray(o.brews)?o.brews.map(cleanBrew).filter(Boolean):null),250)}
(()=>{const q=id=>document.getElementById(id);
 q('tagSave')&&q('tagSave').addEventListener('click',async()=>{const b=tagBlob();if(!b){toast('Write a tag on this wall first');return}
  const d=new Date(),stamp=d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0')+'-'+String(d.getHours()).padStart(2,'0')+String(d.getMinutes()).padStart(2,'0');await saveOrShareBlob(b,`reachlab-tag-${stamp}.json`,false)});
 const fi=q('tagFile');q('tagLoad')&&q('tagLoad').addEventListener('click',()=>fi&&fi.click());
 fi&&fi.addEventListener('change',()=>{const f=fi.files&&fi.files[0];fi.value='';if(!f)return;f.text().then(tagPlay).catch(()=>toast('Couldn\'t read that file'))})})();
