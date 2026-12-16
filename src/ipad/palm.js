/* PALM GUARD ON THE BARS (iPad): for 3 seconds after the Pencil was on the glass, a finger or palm touching the bottom bars
   is ignored (a resting writing hand used to switch tools). The Pencil itself can always use them. */
(function(){let blockT=0;const inBars=t=>t&&t.closest&&t.closest('.bar.top,.dock,.tools');
 addEventListener('pointerdown',e=>{if(e.pointerType==='pen'&&inBars(e.target))blockT=0;if(e.pointerType!=='touch'||!inBars(e.target))return;if(performance.now()-lastPenT<3000){blockT=performance.now();e.stopPropagation();e.preventDefault()}},true);
 for(const t of ['click','pointerup','touchend'])addEventListener(t,e=>{if(performance.now()-blockT<800&&inBars(e.target)){e.stopPropagation();e.preventDefault()}},true)})();
