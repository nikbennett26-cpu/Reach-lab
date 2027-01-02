/* ---------- PLAYBACK RECORDING, TILT REPLAY, SAVED LIBRARY & VIDEO EXPORT ---------- */
const recLogs={};
let playTail=false,recCur=null,recLastT=0,playOn=false,playRaf=0,playSaved=null,playRecMR=null;
const playSpd=1;
function replayGravity143(q){
 if(q.length<8)return null;
 const m=q[7];
 return {x:q[5],y:q[6],m,flat:q.length>=13?(q[12]?1:0):m<.18?1:0};
}
function replayStrokeEnd143(s){
 const last=s.pts[s.pts.length-1][2];
 return Number.isFinite(s.end143)?Math.max(last,s.end143):last;
}
function replaySample143(p,dt,G){
 return [p.x/W,p.y/H,dt,pressNow,leanNow,G.x,G.y,G.m,pressSlow,_rngS,pen.sat??0,stroke?.pPeak??pressNow,G.flat?1:0];
}
function recKey(){return typeof bkey==='function'?bkey():(cur&&cur.id||'wall')}
function recList(){const k=recKey();if(!recLogs[k])recLogs[k]=[];return recLogs[k]}
function recClear(){recLogs[recKey()]=[];recCur=null;recLastT=0}
function finishNib143(){return fluidPen531(pen)&&stroke?fedFluid531(()=>{finishNib0143();closeRails531()}):finishNib0143()}
function finishNib0143(){if(stroke&&!demo)feedEnd();if(stroke&&last&&!demo&&INK[pen.ink].fluid){tapPrime();const tp=R()*6+16,tap=stroke.x1-stroke.x0<tp&&stroke.y1-stroke.y0<tp;/* the stamp box already includes its own pad, so a tap is a box barely bigger than that */tipScale=tap?1.45:1.15-.15*clamp((stroke.v||0)/1.5);stamp(last.x,last.y,tap?0:Math.max(0,stroke.v||0),null);tipScale=1}
 else if(stroke&&last&&!demo){tapPrime();if(performance.now()-lastMove>450&&!pen.metal&&!INK[pen.ink].solid&&flowNow(null)>.45){tipScale=1.05;stamp(last.x,last.y,0,null);tipScale=1}flick()}}
function recStart(p){
 if(playOn||demo||(tool!=='draw'&&tool!=='buff')||!W||!H)return;
 const now=performance.now(),G=gDir();
 const gap=recLastT?Math.min(750,Math.max(60,now-recLastT)):0,gapReal=recLastT?Math.min(600000,Math.max(0,now-recLastT)):0,seed=rngFresh();rngSeed(seed);
 recCur={
  damp210:dampMode210()?1:0,dampWash211:dampMode210()?1:0,dampLong212:dampMode210()?1:0,wetBlend208:tool==='draw'?1:0,wetBlendSites208:[],seed,gapReal,material206:tool==='draw'&&(cur.id==='shop'||cur.id==='reddoor')?1:0,cloudDye201:tool==='draw'&&alcoholDye197(pen.ink,pen.props)?1:0,featherDye199:tool==='draw'&&alcoholDye197(pen.ink,pen.props)?1:0,streakAccent199:tool==='draw'&&streakFoam191()?1:0,strongStreak198:tool==='draw'&&streakFoam191()?1:0,dyePool197:tool==='draw'&&alcoholDye197(pen.ink,pen.props)?1:0,glassGlide196:tool==='draw'&&streakFoam191()?1:0,compactStreak195:tool==='draw'&&streakFoam191()&&compactStreak195()?1:0,wetOrder194:tool==='draw'&&wetOrderInk194(INK[pen.ink])?1:0,panelStreak193:tool==='draw'&&streakFoam191()?1:0,alcoholGlass192:tool==='draw'&&alcoholGlassActive192(surfAt(p.x,p.y),INK[pen.ink],curCol())?1:0,silverDense192:tool==='draw'&&silverDense192(surfAt(p.x,p.y),INK[pen.ink])?1:0,nibStreak191:tool==='draw'&&streakFoam191()?1:0,silverGlass190:tool==='draw'&&silverGlassPen190(surfAt(p.x,p.y),INK[pen.ink])?1:0,chromeDrag189:tool==='draw'&&chromeDragEnabled189(INK[pen.ink])?1:0,wetSites187:[],wetCover187:tool==='draw'&&roundWetCover187(INK[pen.ink])?1:0,roll179:tool==='draw'&&pen.id==='eptroller3'?1:0,cross186:tool==='draw'&&pen.id==='eptroller3'?1:0,wear158:[pen.drain||0,pen._wn||0,pen._wt||0],supply143:v2Nib.has(pen)?Array.from(v2Nib.get(pen).a):null,pt143:lastPT,clock143:p.t,nib143:[pen.fray,pen.round,pen.mush,pen.tipDry,pen.v128Bias,pen.sw].map(v=>Number.isFinite(v)?v:null),wet:wetSet.has(cur.id),bm:typeof buffMode!=='undefined'?buffMode:null,rc:typeof rollCol!=='undefined'?rollCol:null,
  micro230:tool==='draw'&&microWall230(cur.id)?1:0,
  silverWet213:tool==='draw'&&silverGlassPen190(surfAt(p.x,p.y),INK[pen.ink])===2?1:0,
  latch213:tool==='draw'&&cur.id==='reddoor'?1:0,
  railCross215:tool==='draw'?1:0,
  green214:tool==='draw'&&cur.id==='gbox'?1:0,
  flickSpecks217:tool==='draw'&&pen.squeeze?1:0,
  airSplat218:tool==='draw'&&pen.squeeze?1:0,
  impactSplat219:tool==='draw'&&pen.squeeze?1:0,
  wetRetrace220:tool==='draw'?1:0,
  markerContact500:tool==='draw'?1:0,penFilm507:tool==='draw'?1:0,wallGrain508:tool==='draw'?1:0,oilFinish509:tool==='draw'?1:0,seamGuard510:tool==='draw'?1:0,evenFilm513:tool==='draw'?1:0,nibBody515:tool==='draw'?1:0,hardPress516:tool==='draw'?1:0,combPaint518:tool==='draw'?1:0,fuzzEdge519:tool==='draw'?1:0,drain520:tool==='draw'?1:0,lightDrain522:tool==='draw'?1:0,dryLanes524:tool==='draw'?1:0,fleckRun525:tool==='draw'?1:0,rzPaint530:tool==='draw'?1:0,fluid531:tool==='draw'?1:0,ballTip532:tool==='draw'?1:0,gapEarly533:tool==='draw'?1:0,speedGap577:tool==='draw'?1:0,gapLuck577:tool==='draw'?luck577():0,lightFilm614:tool==='draw'?film614():0,sideFilm947:tool==='draw'&&sideFilm947()?1:0,fatRun949:tool==='draw'&&fatRun949(pen.ink)?1:0,waxSolid642:tool==='draw'&&waxStick637()?waxSolid642():0,wetDrag615:tool==='draw'?1:0,padDrip616:tool==='draw'?1:0,seeThrough619:tool==='draw'?1:0,mapColour635:tool==='draw'?1:0,underCoat620:tool==='draw'?1:0,padRun621:tool==='draw'?1:0,padPhone651:tool==='draw'?1:0,rollRun623:tool==='draw'?1:0,paintBody624:tool==='draw'?1:0,slatCut625:tool==='draw'?1:0,slatSwell958:tool==='draw'?1:0,groutCut652:tool==='draw'?1:0,roughSeam623:tool==='draw'?1:0,drySeed524:_drySeed524,wetOpen514:tool==='draw'?1:0,silverEven516:tool==='draw'?1:0,silverCovers599:tool==='draw'?1:0,violetThin601:tool==='draw'?1:0,evenPencil607:tool==='draw'?1:0,paintMerge517:tool==='draw'?1:0,
  roughSkip215:0, // New strokes use surface contact alone; preserve tagged legacy replays.
  tool,penId:pen.id,fill:pen.fill||null,col:color,angle,leanSet,
  surfaceBuff215:tool==='buff'?1:0,buffStain600:tool==='buff'?1:0,
  chiselCorner206:tool==='draw'&&pen.tip==='chisel'&&!pen.metal?1:0,
  sat:pen.sat??0,flow:pen.flow??1,mix:pen.mix??1,vs:pen.vs??3,life:pen.life??1,
  gap,t0:now,
  pts:[replaySample143(p,0,G)]
 };
}
function recPt(p){
 if(!recCur||playOn||!W||!H)return;
 const prev=recCur.pts[recCur.pts.length-1],raw=p.t-recCur.clock143;
 const dt=Math.max(prev[2],Number.isFinite(raw)?raw:performance.now()-recCur.t0);
 const G=gDir();
 recCur.pts.push(replaySample143(p,dt,G));
}
function recEnd(){
 if(!recCur||playOn)return;
 recLastT=performance.now();
 delete recCur.clock143;
 recCur.end143=Math.max(recCur.pts.at(-1)[2],recLastT-recCur.t0);
 const list=recList();
 list.push(recCur);
 // Keep complete strokes up to the same limits used by the tag reader.
 let points=0,first=list.length;
 while(first>0&&list.length-first<3000){
  const size=list[first-1].pts.length;
  if(points+size>200000)break;
  points+=size;first--
 }
 if(first){
  list.splice(0,first);
  if(!list.warn144||performance.now()-list.warn144>15000){
   list.warn144=performance.now();toast('Replay limit reached. Oldest strokes dropped from replay only.')
  }
 }
 recCur=null;
}
function updatePlaySpdBtn(){const l=$('#playLbl');if(l)l.textContent='Replaying'}
function snapshotPlayState(){
 return {
  wet:wetSet.has(cur.id),bm:typeof buffMode!=='undefined'?buffMode:null,rc:typeof rollCol!=='undefined'?rollCol:null,
  tool,pen,color,angle,leanSet,fast:fastDry,rng:_rngS,pt:lastPT,pr:pressNow,slow:pressSlow,lean:leanNow,up:lastUpT,
  sat:pen.sat,flow:pen.flow,mix:pen.mix,vs:pen.vs,life:pen.life
 };
}
function restorePlayState(st){
 if(!st)return;
 lastPT=st.pt;pressNow=st.pr;pressSlow=st.slow;leanNow=st.lean;lastUpT=st.up;tool=st.tool;pen=st.pen;color=st.color;angle=st.angle;leanSet=st.leanSet;
 if(st.bm){buffMode=st.bm;rollCol=st.rc}
 if(st.wet!==undefined&&st.wet!==wetSet.has(cur.id)){if(st.wet)wetSet.add(cur.id);else wetSet.delete(cur.id);try{bands[0].s=V(cur);if(dampSurfaces210.has(cur.id))renderBg();renderSurfs();renderReact()}catch(_){}}
 if(st.sat!==undefined)pen.sat=st.sat;
 if(st.flow!==undefined)pen.flow=st.flow;
 if(st.mix!==undefined)pen.mix=st.mix;
 if(st.vs!==undefined)pen.vs=st.vs;
 if(st.life!==undefined)pen.life=st.life;
 document.querySelectorAll('[data-tool]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.tool===tool));
 try{renderTop();renderColors();showFlow()}catch(_){}
}
const REC_HOLD_MS=2500,REC_MAX_MS=20000;/* min hold on the finished tag; fresh ink keeps recording (drips, drying) up to the max */ /* how long the finished tag stays on screen at the end of a recorded replay */
let lastVidBlob=null,lastVidName='handstyle-studio-replay.mp4',lastVidUrl='',lastVidClose226=null,lastVidUpgrade227=null,lastVidBusy227=false,lastVidHd227=false,vidJob227=0;
/* fixed in-app: a fragmented MP4 from MediaRecorder carries a wrong/zero duration in its header; players then show only the first seconds */
function mp4FixDuration(u8){try{const d=new DataView(u8.buffer,u8.byteOffset,u8.byteLength),N=u8.length,u32=o=>d.getUint32(o),typ=o=>String.fromCharCode(u8[o+4],u8[o+5],u8[o+6],u8[o+7]);
 const kids=(s,e)=>{const r=[];let o=s;while(o+8<=e){let sz=u32(o),h=8;if(sz===1){sz=Number(d.getBigUint64(o+8));h=16}else if(sz===0)sz=e-o;if(sz<8||o+sz>e)break;r.push({o,sz,h,t:typ(o)});o+=sz}return r};
 const top=kids(0,N),moov=top.find(b=>b.t==='moov');if(!moov)return u8;const mk=kids(moov.o+8,moov.o+moov.sz),mvhd=mk.find(b=>b.t==='mvhd'),mvex=mk.find(b=>b.t==='mvex'),trak=mk.find(b=>b.t==='trak');if(!mvhd||!trak)return u8;
 const v0=u8[mvhd.o+8],mts=u32(mvhd.o+(v0?28:20));const tk=kids(trak.o+8,trak.o+trak.sz),tkhd=tk.find(b=>b.t==='tkhd'),mdia=tk.find(b=>b.t==='mdia');if(!tkhd||!mdia)return u8;const mdhd=kids(mdia.o+8,mdia.o+mdia.sz).find(b=>b.t==='mdhd');if(!mdhd)return u8;
 const vm=u8[mdhd.o+8],ts=u32(mdhd.o+(vm?28:20));let defDur=0;if(mvex){const trex=kids(mvex.o+8,mvex.o+mvex.sz).find(b=>b.t==='trex');if(trex)defDur=u32(trex.o+20)}
 let end=0;for(const mf of top.filter(b=>b.t==='moof'))for(const tf of kids(mf.o+8,mf.o+mf.sz).filter(b=>b.t==='traf')){const tb=kids(tf.o+8,tf.o+tf.sz);let base=0,dd=defDur,sum=0;
  const tfhd=tb.find(b=>b.t==='tfhd');if(tfhd){const fl=u32(tfhd.o+8)&0xffffff;let p=tfhd.o+16;if(fl&1)p+=8;if(fl&2)p+=4;if(fl&8)dd=u32(p)}
  const tfdt=tb.find(b=>b.t==='tfdt');if(tfdt)base=u8[tfdt.o+8]?Number(d.getBigUint64(tfdt.o+12)):u32(tfdt.o+12);
  for(const tr of tb.filter(b=>b.t==='trun')){const fl=u32(tr.o+8)&0xffffff,n=u32(tr.o+12);let p=tr.o+16;if(fl&1)p+=4;if(fl&4)p+=4;const per=((fl&0x100)?4:0)+((fl&0x200)?4:0)+((fl&0x400)?4:0)+((fl&0x800)?4:0);
   for(let i=0;i<n;i++){sum+=(fl&0x100)?u32(p+i*per):dd}}
  end=Math.max(end,base+sum)}
 if(!end||!ts)return u8;const mDur=Math.round(end/ts*mts);
 const put=(o,v,big)=>{if(big)d.setBigUint64(o,BigInt(v));else d.setUint32(o,Math.min(v,0xffffffff))};
 put(mvhd.o+(v0?32:24),mDur,v0);const vt=u8[tkhd.o+8];put(tkhd.o+(vt?36:28),mDur,vt);put(mdhd.o+(vm?32:24),end,vm);
 if(!mvex||kids(mvex.o+8,mvex.o+mvex.sz).some(b=>b.t==='mehd')){return u8}
 /* add the movie-extends header so players that read it know the full length up front */
 const out=new Uint8Array(N+16),od=new DataView(out.buffer);out.set(u8.subarray(0,mvex.o+8),0);od.setUint32(mvex.o+8,16);out.set([109,101,104,100],mvex.o+12);od.setUint32(mvex.o+16,0);od.setUint32(mvex.o+20,mDur);out.set(u8.subarray(mvex.o+8),mvex.o+24);
 od.setUint32(moov.o,moov.sz+16);od.setUint32(mvex.o,mvex.sz+16);return out}catch(_){return u8}}
function openVidModal(blob,name,closed=null,upgrade=null){
 ++vidJob227;lastVidBlob=blob;lastVidName=name;lastVidClose226=closed;lastVidUpgrade227=upgrade;lastVidBusy227=false;lastVidHd227=false;
 $('#vidSaveBtn').disabled=$('#vidShareBtn').disabled=false;
 $('#vidSaveBtn span').textContent=upgrade?'Save HD':'Save';
 $('#vidNote').textContent=upgrade?'Quick preview · Save renders a sharper video':'Your video is ready';
 if(lastVidUrl){try{URL.revokeObjectURL(lastVidUrl)}catch(_){}}
 lastVidUrl=URL.createObjectURL(blob);
 const vp=$('#vidPrev');if(vp){vp.src=lastVidUrl;vp.load();vp.play().catch(()=>{})}
 const vv=$('#vidView');if(vv)vv.hidden=false;
}
function closeVidModal(){
 const vv=$('#vidView');if(vv)vv.hidden=true;
 const vp=$('#vidPrev');if(vp){try{vp.pause()}catch(_){}vp.removeAttribute('src');vp.load()}
 if(lastVidUrl){try{URL.revokeObjectURL(lastVidUrl)}catch(_){}lastVidUrl=''}
 ++vidJob227;lastVidBlob=null;lastVidUpgrade227=null;lastVidBusy227=false;const closed=lastVidClose226;lastVidClose226=null;closed?.();
}
bindTap($('#vidClose'),closeVidModal);
async function deliverVideo227(share){
 if(!lastVidBlob||lastVidBusy227)return;
 const job=vidJob227,button=$('#vidSaveBtn'),label=$('#vidSaveBtn span'),shareBtn=$('#vidShareBtn'),note=$('#vidNote');
 if(button.classList.contains('busy'))return;
 lastVidBusy227=true;button.disabled=shareBtn.disabled=true;
 try{
  if(lastVidUpgrade227){
   $('#vidPrev').pause();label.textContent='Rendering…';
   note.textContent='Rendering the high-quality export…';
   const high=await lastVidUpgrade227(text=>{if(job===vidJob227)note.textContent=text});
   if(job!==vidJob227)return;
   if(!high){label.textContent='Save HD';note.textContent='Couldn’t render the high-quality export. Try again.';return}
   lastVidBlob=high.blob;lastVidName=high.name;lastVidUpgrade227=null;lastVidHd227=true;
   if(share){label.textContent='Save';note.textContent='High-quality video ready · tap Share again';return}
  }
  label.textContent='Saving…';
  const ok=await saveOrShareBlob(lastVidBlob,lastVidName,share);
  if(job===vidJob227){label.textContent=ok&&!share?'Saved ✓':'Save';note.textContent=ok?(lastVidHd227?'High-quality video ready':'Your video is ready'):'Video is ready · try Save again'}
 }catch(_){if(job===vidJob227){label.textContent=lastVidUpgrade227?'Save HD':'Save';note.textContent='Couldn’t save the video. Try again.'}}
 finally{if(job===vidJob227){lastVidBusy227=false;button.disabled=shareBtn.disabled=false}}
}
bindTap($('#vidShareBtn'),()=>deliverVideo227(true));
bindTap($('#vidSaveBtn'),()=>deliverVideo227(false));
let videoId143=0,seq143=null;
function stopPlayVideo(){
 const r=playRecMR;playRecMR=null;
 if(r&&r.state!=='inactive'){try{r.stop()}catch(_){r.stream.getTracks().forEach(t=>t.stop())}}
}
function startPlayVideo(){
 if(!cv.captureStream||typeof MediaRecorder==='undefined'){toast('This browser can’t record video');return false}
 const id=++videoId143,chunks=[];let stream,r,failed=false;
 const release=()=>{if(stream)stream.getTracks().forEach(t=>t.stop())};
 try{
  stream=cv.captureStream(30);
  for(const mime of ['video/mp4;codecs=avc1.42E01E','video/mp4','video/webm;codecs=vp8','video/webm','']){
   try{
    if(mime&&!MediaRecorder.isTypeSupported(mime))continue;
    r=new MediaRecorder(stream,{...(mime?{mimeType:mime}:{}),videoBitsPerSecond:5000000});
    r.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};
    r.onerror=()=>{failed=true;release();if(playRecMR===r){playRecMR=null;stopPlayback(false);toast('Recording interrupted')}};
    r.onstop=async()=>{
     release();if(failed||id!==videoId143)return;
     if(playRecMR===r){playRecMR=null;stopPlayback(false)}
     if(!chunks.length){toast('No video frames captured');return}
     const type=r.mimeType||chunks[0].type||mime||'video/webm',ext=type.includes('mp4')?'mp4':'webm';
     let blob=new Blob(chunks,{type});
     if(ext==='mp4')try{blob=new Blob([mp4FixDuration(new Uint8Array(await blob.arrayBuffer()))],{type})}catch(_){}
     if(id===videoId143)openVidModal(blob,'handstyle-studio-'+Date.now()+'.'+ext)
    };
    r.start(500);playRecMR=r;return true
   }catch(_){if(r)r.onstop=r.onerror=r.ondataavailable=null}
  }
 }catch(_){}
 release();toast('Couldn’t start recording on this device');return false
}
function stopPlayback(showMsg){
 if(!playOn&&!playTail&&!playRecMR)return;
 const saved=playSaved;playSaved=null;
 if(playRaf)cancelAnimationFrame(playRaf);playRaf=0;
 stopPlayVideo();playOn=false;playTail=false;playGrav=null;seq143=null;
 down=false;last=null;livePt=predPt=null;
 if(stroke)try{abortStroke()}catch(_){stroke=null}
 $('#playHud').classList.remove('on');hudFade(false);
 if(saved){
  restorePlayState(saved);
  if(saved.wall143)try{uPut(saved.wall143)}finally{uFree(saved.wall143)}
  fastDry=saved.fast;_rngS=saved.rng;
  const wasDamp=dampMode210();dampReplay210=null;if(wasDamp||dampMode210())renderBg();syncDamp210();
 }
 dirty=true;if(showMsg)toast('Replay stopped')
}
function runPlaybackSeq(seq,extraBrews,record=false,capture=null){
 if(!seq||!seq.length){toast('Nothing recorded on this wall yet. Draw a tag first');return}
 if(playOn||playTail)stopPlayback(false);
 closeSheets();
 if(down||stroke)return;
 ++videoId143;playSaved=snapshotPlayState();
 try{
  playSaved.wall143=uSnap();
  const g=playSaved.wall143[0].getContext('2d');
  for(const L of bleedL){if(L.dampWash211)L.upd(L.t0+L.dur+1);g.save();g.globalAlpha=L.a;g.globalCompositeOperation=L.comp||'source-over';g.drawImage(L.c,L.x,L.y);g.restore()}
 }catch(_){uFree(playSaved.wall143);playSaved=null;toast('Could not keep a copy of the wall');return}
 playOn=true;playGrav=null;fastDry=false;seq143={seq,extraBrews};dampReplay210=seq[0].damp210===1;dampReplayWash211=seq[0].dampWash211===1;dampReplayLong212=seq[0].dampLong212===1;
 try{
  undoing=true;resetBoard();clearTimeout(v120Timer);v120BuildField();compose();dirty=false;
 }catch(err){stopPlayback(false);toast('Could not prepare replay');return}finally{undoing=false}
 if(record===true&&!startPlayVideo()){stopPlayback(false);return}

 hudFade(true);
 updatePlaySpdBtn();
 const hud=$('#playHud');if(hud)hud.classList.add('on');
 const vb=$('#playVidBtn');vb.hidden=!(cv.captureStream&&typeof MediaRecorder!=='undefined')||record;vb.textContent='Record from start';
 if(record){$('#playLbl').textContent='Recording';$('#playStop').textContent='Finish'}else $('#playStop').textContent='Stop';
 let si=0,pi=0,phase='gap',tPhase=performance.now(),curS=null,curLast=null,strokeEnd=0;
 const findBottle=id=>BOTTLES.find(x=>x.id===id)||(extraBrews&&extraBrews.find(x=>x.id===id))||null;
 const applyStrokeMeta=s=>{
  const targetPen=PENS.find(x=>x.id===s.penId)||pen;
  pen={...targetPen,props:targetPen.props?{...targetPen.props}:targetPen.props};
 pen._micro230=s.micro230===1?1:0;
 pen._silverWet213=s.silverWet213===1?1:0;
 pen._latch213=s.latch213===1?1:0;
 pen._railCross215=s.railCross215===1?1:0;pen._railSites215=s.railSites215;
 pen._green214=s.green214===1?1:0;
 pen._flickSpecks217=s.flickSpecks217===1?1:0;
 pen._airSplat218=s.airSplat218===1?1:0;
 pen._impactSplat219=s.impactSplat219===1?1:0;
 pen._wetRetrace220=s.wetRetrace220===1?1:0;pen._retraceSpans220=s.retraceSpans220;
 pen._roughSkip215=s.roughSkip215===1?1:0;
 pen._markerContact500=s.markerContact500===1?1:0;
 pen._paintMerge517=s.paintMerge517===1?1:0;pen._silverEven516=s.silverEven516===1?1:0;pen._silverCovers599=s.silverCovers599===1?1:0;pen._violetThin601=s.violetThin601===1?1:0;pen._evenPencil607=s.evenPencil607===1?1:0;pen._nibBody515=s.nibBody515===1?1:0;pen._hardPress516=s.hardPress516===1?1:0;pen._combPaint518=s.combPaint518===1?1:0;pen._fuzzEdge519=s.fuzzEdge519===1?1:0;pen._drain520=s.drain520===1?1:0;pen._lightDrain522=s.lightDrain522===1?1:0;pen._dryLanes524=s.dryLanes524===1?1:0;pen._fleckRun525=s.fleckRun525===1?1:0;pen._rzPaint530=s.rzPaint530===1?1:0;pen._fluid531=s.fluid531===1?1:0;pen._ballTip532=s.ballTip532===1?1:0;pen._gapEarly533=s.gapEarly533===1?1:0;pen._speedGap577=s.speedGap577===1?1:0;pen._gapLuck577=s.gapLuck577==null?1:clamp(+s.gapLuck577||0,0,1.2);pen._seeThrough619=s.seeThrough619===1?1:0;pen._mapColour635=s.mapColour635===1?1:0;pen._underCoat620=s.underCoat620===1?1:0;pen._padRun621=s.padRun621===1?1:0;pen._padPhone651=s.padPhone651===1?1:0;pen._rollRun623=s.rollRun623===1?1:0;pen._paintBody624=s.paintBody624===1?1:0;pen._groutCut652=s.groutCut652===1?1:0;pen._slatCut625=s.slatCut625===1?1:0;pen._slatSwell958=s.slatSwell958===1?1:0;pen._roughSeam623=s.roughSeam623===1?1:0;pen._padDrip616=s.padDrip616===1?1:0;pen._wetDrag615=s.wetDrag615===1?1:0;pen._waxSolid642=s.waxSolid642===1?1:0;pen._sideFilm947=s.sideFilm947===1?1:0;pen._fatRun949=s.fatRun949===1?1:0;pen._lightFilm614=Math.max(0,Math.min(1,+s.lightFilm614||0));if(s.dryLanes524===1)_drySeed524=(+s.drySeed524||0)|0;pen._wetOpen514=s.wetOpen514===1?1:0;pen._evenFilm513=s.evenFilm513===1?1:0;pen._seamGuard510=s.seamGuard510===1?1:0;pen._oilFinish509=s.oilFinish509===1?1:0;pen._wallGrain508=s.wallGrain508===1?1:0;pen._penFilm507=s.penFilm507===1?1:0;pen._overlap506=s.overlap506;pen._wetTurn501=s.wetTurn501;pen._wetTurnMode503=s.wetTurnMode503;
 pen._wetBlend208=s.wetBlend208===1?1:0;pen._wetBlendSites208=s.wetBlendSites208;pen._material206=s.material206===1?1:0;pen._cloudDye201=s.cloudDye201===1?1:0;pen._featherDye199=s.featherDye199===1?1:0;pen._streakAccent199=s.streakAccent199===1?1:0;pen._strongStreak198=s.strongStreak198===1?1:0;pen._dyePool197=s.dyePool197===1?1:0;pen._glassGlide196=s.glassGlide196===1?1:0;pen._compactStreak195=s.compactStreak195===1;pen._wetOrder194=s.wetOrder194===1?1:0;pen._panelStreak193=s.panelStreak193===1?1:0;pen._alcoholGlass192=s.alcoholGlass192===1?1:0;pen._silverDense192=s.silverDense192===1?1:0;pen._nibStreak191=s.nibStreak191===1?1:0;pen._silverGlass190=s.silverGlass190===1?1:0;pen._chromeDrag189=s.chromeDrag189===1?1:0;pen._wetCover187=s.wetCover187===1?1:0;pen._wetSites187=s.wetSites187;pen._cross186=s.cross186===1?1:0;pen._rollPulse179=s.roll179===1?1:0;
  if(s.fill&&pen.fill!==s.fill){const b=findBottle(s.fill);if(b)fillPen(pen,b,true)}
  if(Array.isArray(s.wear158))['drain','_wn','_wt'].forEach((k,i)=>{if(Number.isFinite(s.wear158[i]))pen[k]=clamp(s.wear158[i],0,1e8)});
  if(Array.isArray(s.supply143)&&s.supply143.length===8&&s.supply143.every(Number.isFinite))v2Nib.set(pen,{a:Float32Array.from(s.supply143,x=>clamp(x)),t:performance.now()});
  lastPT=['touch','pen','mouse'].includes(s.pt143)?s.pt143:'touch';
  if(Array.isArray(s.nib143))['fray','round','mush','tipDry','v128Bias','sw'].forEach((k,i)=>{if(Number.isFinite(s.nib143[i]))pen[k]=s.nib143[i]});

  tool=s.tool;color=s.col;angle=s.angle;leanSet=s.leanSet;
  if(s.bm){buffMode=s.bm;rollCol=s.rc||null}
  /* the wall was wet or dry when this stroke was written */if(s.wet!==undefined&&s.wet!==wetSet.has(cur.id)){if(s.wet)wetSet.add(cur.id);else wetSet.delete(cur.id);try{bands[0].s=V(cur);if(dampSurfaces210.has(cur.id))renderBg();renderSurfs();renderReact()}catch(_){}}
  dampReplayLong212=s.dampLong212===1;const damp=s.damp210===1,wash=s.dampWash211===1;if(damp!==dampReplay210||(damp&&wash!==dampReplayWash211)){dampReplay210=damp;dampReplayWash211=wash;renderBg();syncDamp210()}
  if(pen.squeeze)pen.sat=s.sat;
  pen.flow=s.flow;pen.mix=s.mix;if(s.vs!==undefined)pen.vs=s.vs;pen.life=s.life;
 };
 const setGravFromPt=q=>{playGrav=replayGravity143(q)};
 const token=seq143;
 const step=()=>{if(seq143!==token)return;try{stepIn()}catch(err){console.warn(err);stopPlayback(false);toast('Replay interrupted')}};
 const event143=(p,q)=>({pointerType:lastPT,timeStamp:p.t,pressure:q[3],type:'pointermove'});
 const stepIn=()=>{
  if(!playOn)return;
  const now=performance.now();
  if(si>=seq.length){
   if(!playTail){playTail=now;down=false;$('#playLbl').textContent=record?'Recording drips':'Finishing'}
   const elapsed=now-playTail;
   const active=drips.some(d=>!d.dead&&d.vol>.02)||falls.length||bleedL.some(b=>b.dur&&now<b.t0+b.dur);
   if(elapsed<(record?REC_HOLD_MS:1400)||(elapsed<REC_MAX_MS&&active)){
    dirty=true;playRaf=requestAnimationFrame(step);return
   }
   stopPlayback(false);if(!record)toast('Replay finished');return
  }
  curS=seq[si];
  if(phase==='touch'){
   if(!capture.readyToMove(now)){playRaf=requestAnimationFrame(step);return}
   phase='draw';tPhase=now;
  }else if(phase==='gap'){
   if(si===0&&capture&&!capture.ready(now)){playRaf=requestAnimationFrame(step);return}
   const wait=si===0?(record?100:0):clamp(curS.gap??curS.gapReal??0,0,750);
   if(now-tPhase>=wait){
    applyStrokeMeta(curS);if(curS.seed)rngSeed(curS.seed);
    const pt0=curS.pts[0];
    setGravFromPt(pt0);
    const p={x:pt0[0]*W,y:pt0[1]*H,t:now};
    pressNow=pt0[3]??.35;pressSlow=pt0[8]??pressNow;leanNow=pt0[4]??0;
    down=true;last=curLast=p;
    if(curS.tool==='draw'){
     const ev=event143(p,pt0);begin(p,ev,curS.chiselCorner206===1);feed(p,ev);last=point134(p);
     if(stroke&&!(pen.valve&&pen.flow<.35))stamp(last.x,last.y,0,ev);
    }else if(curS.tool==='buff'){
     pad.surfaceBuff215=curS.surfaceBuff215===1?1:0;pad.stain600=curS.buffStain600===1?1:0;pad.way600=null;
     ageDrop();pad.load=0;pad.col=null;pad.dyeWash=false;pad.stk=null;pad.sb=null;pad.passId=(pad.passId||0)+1;pad.pool=0;pad.ptT=0;pad.runX=null;pad.holdT=0;pad.holdSq=0;pad.sqAcc=0;buffAt(p,p);
    }
    strokeEnd=replayStrokeEnd143(curS);pi=1;phase='draw';tPhase=now;dirty=true;
    if(si===0&&capture){phase='touch';capture.touch()}
   }
  }else if(phase==='draw'){
   const elapsed=(now-tPhase)*playSpd;
   while(pi<curS.pts.length&&curS.pts[pi][2]<=elapsed){
    const q=curS.pts[pi];
    setGravFromPt(q);
    const p={x:q[0]*W,y:q[1]*H,t:tPhase+q[2]};
    pressNow=q[3]??.35;leanNow=q[4]??0;pressSlow=q[8]??pressNow;
    if(q.length>=11){_rngS=q[9]>>>0;if(pen.squeeze)pen.sat=clamp(q[10],0,2)}
    if(curS.tool==='draw'&&stroke){
     if(!stroke.landDone){
      stroke.pPeak=Math.max(stroke.pPeak||0,q[11]??pressNow);
      if(q[2]>=90&&!stroke.landQueued158){const active=stroke;active.landQueued158=true;setTimeout(()=>{if(stroke===active)landPulse(active)},0)}
     }
     feed(p,event143(p,q));
     if(!stroke.anc||Math.hypot(p.x-stroke.anc.x,p.y-stroke.anc.y)>5){stroke.anc={x:p.x,y:p.y};lastMove=now;stroke.dwell=0;stroke.primeAcc=0;stroke.priming=0}
    }else if(curS.tool==='buff'){
     toolMove(curLast,p);
    }
    curLast=p;last=point134(p);pi++;dirty=true;
   }
   if(pi>=curS.pts.length&&elapsed>=strokeEnd){
    down=false;
    if(curS.tool==='draw'){finishNib143();end()}
    else if(curS.tool==='buff'){lForce=true;g3Dirty=true;slForce=true;dirty=true}
    si++;phase='gap';tPhase=now;
   }
  }
  playRaf=requestAnimationFrame(step);
 };
 playRaf=requestAnimationFrame(step);
}
function startPlayback(){runPlaybackSeq(recList().slice(),null)}
