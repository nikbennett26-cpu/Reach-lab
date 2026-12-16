/* TAP GESTURES (iPad): two fingers tapped together = undo, three = redo. Only quick taps that don't move count, so a
   two-finger twist on a chisel or a slow press still works as before. The Pencil never triggers them. */
let tapT0=-1e9,lastPenT=-1e9,saidPalm=0;for(const t of ['pointerdown','pointermove'])cv.addEventListener(t,e=>{if(e.pointerType==='pen')lastPenT=performance.now()},true);
(function(){let G=null;const now=()=>performance.now();
 cv.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;if(down&&lastPT==='pen')return;const t=now();if(!G||!G.ids.size){G={ids:new Map(),n:0,t0:t,moved:false,bad:false};tapT0=t}else if(t-G.t0>280)G.bad=true;G.ids.set(e.pointerId,{x:e.clientX,y:e.clientY});if((e.width||0)>80||(e.height||0)>80||now()-lastPenT<800)G.palm=true;/* iPad Safari can report a fingertip contact 40-60 px across: at the old 45 px limit two-finger taps could be taken for a palm and ignored *//* a broad contact is a palm, and so is anything landing right after the Pencil */G.n=Math.max(G.n,G.ids.size)},true);
 cv.addEventListener('pointermove',e=>{if(!G||e.pointerType!=='touch')return;const q=G.ids.get(e.pointerId);if(q&&Math.hypot(e.clientX-q.x,e.clientY-q.y)>14)G.moved=true},true);
 const end=e=>{if(!G||e.pointerType!=='touch'||!G.ids.has(e.pointerId))return;G.ids.delete(e.pointerId);if(G.ids.size)return;const g=G;G=null;
  if(g.n>=2&&g.n<=3&&!g.moved&&!g.bad&&!g.palm&&now()-g.t0<450&&now()-lastPenT>800)setTimeout(()=>{try{g.n===2?undoStep():redoStep()}catch(err){console.warn(err)}},30)};
 addEventListener('pointerup',end,true);addEventListener('pointercancel',end,true)})();
/* PALM GUARD ON THE BARS (iPad): for 3 seconds after the Pencil was on the glass, a finger or palm touching the bottom bars
   is ignored (a resting writing hand used to switch tools). The Pencil itself can always use them. */
(function(){let blockT=0;const inBars=t=>t&&t.closest&&t.closest('.bar.top,.dock,.tools');
 addEventListener('pointerdown',e=>{if(e.pointerType==='pen'&&inBars(e.target))blockT=0;if(e.pointerType!=='touch'||!inBars(e.target))return;if(performance.now()-lastPenT<3000){blockT=performance.now();e.stopPropagation();e.preventDefault()}},true);
 for(const t of ['click','pointerup','touchend'])addEventListener(t,e=>{if(performance.now()-blockT<800&&inBars(e.target)){e.stopPropagation();e.preventDefault()}},true)})();
