/* UNDO / REDO: two-finger tap takes back the last tag or buff, three-finger tap puts it back. A copy of the wall is kept
   after each tag (the dry wall: ink, buff marks, metal/etch layers), up to three steps back, using the same save and restore as
   switching walls. Undoing rewinds the whole wall to that moment, so drips that ran since go too, and wet ink comes back dry. */
const UND=[],RED=[];let undoing=false,uPend=null;
function uSnap(){const b=snap();b.log143=recList().slice();const cl=c=>c&&c.width?cloneC(c):null;b.push(cl(ghost.c),cl(ghostC.c),cl(smearC.c),washG.slice(),buffPass.slice(),BM?BM.m.map(q=>cloneC(q.c||q)):null);return b}
function uFree(b){if(!b)return;try{freeBoard(b);for(const k of [9,10,11])if(b[k]&&b[k].getContext)freeC(b[k]);if(b[14])for(const c of b[14])freeC(c)}catch(_){}}
function putOverPaint180(c){
 if(!c||c.width!==baked.c.width||c.height!==baked.c.height)return;
 const x=need(overL).x;x.save();x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='copy';x.globalAlpha=1;x.drawImage(c,0,0);x.restore();overOn=true
}
function uPut(b){if(b.log143){recLogs[recKey()]=b.log143.slice();recLastT=0}undoing=true;try{resetBoard()}finally{undoing=false}
 putOverPaint180(b.overPaint180);
 for(const [o,c] of [[baked,b[0]],[idm,b[1]],[ghost,b[9]],[ghostC,b[10]],[smearC,b[11]]])if(c&&o.c.width===c.width&&o.c.height===c.height){o.x.save();o.x.setTransform(1,0,0,1,0,0);o.x.globalCompositeOperation='copy';o.x.drawImage(c,0,0);o.x.restore()}
 if(b[2]&&b[2].length===inkG.length){inkG.set(b[2]);colG=b[3].slice()}if(b[7]&&b[7].length===LM.length){LM.set(b[7]);v126GapMask.fill(0);if(b[7].v126GapMask)v126GapMask.set(b[7].v126GapMask)}
 if(b[8]){const c=satC().getContext('2d');c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(b[8],0,0);c.restore();satOn=true}
 putMetal(b[4]?cloneC(b[4]):null);putFJ(b[6]?cloneC(b[6]):null);putEtch(b[5]?cloneC(b[5]):null);
 if(b[11])smearOn=true;if(b[12]&&b[12].length===washG.length)washG.set(b[12]);if(b[13]&&b[13].length===buffPass.length)buffPass.set(b[13]);
 if(b[14]){const M=needBM();if(M.m.length===b[14].length)M.m.forEach((q,i)=>{const x=q.x||q.getContext('2d');x.save();x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='copy';x.drawImage(b[14][i],0,0);x.restore()})}
 g3Dirty=true;lForce=true;slForce=true;try{compose()}catch(_){}dirty=true;prepSnap()}
/* the wall as it was just before a tag starts is kept aside, and only becomes an undo step once the tag is finished */
function uBefore(){if(undoing)return;uFree(uPend);uPend=null;try{uPend=uSnap()}catch(_){}}
function uAfter(){if(undoing||!uPend)return;UND.push(uPend);uPend=null;try{if(!localStorage.getItem('rlUndoHint')&&matchMedia('(pointer:coarse)').matches){localStorage.setItem('rlUndoHint','1');setTimeout(()=>toast('Tip: tap two fingers to undo, three to redo'),900)}}catch(_){}while(UND.length>3)uFree(UND.shift());while(RED.length)uFree(RED.pop())}
function uDrop(){uFree(uPend);uPend=null}
function uClear(){if(undoing)return;uDrop();while(UND.length)uFree(UND.pop());while(RED.length)uFree(RED.pop())}
function undoStep(){uDrop();if(down||!UND.length){toast('Nothing to undo');return}let c=null;try{c=uSnap()}catch(_){}if(c)RED.push(c);const b=UND.pop();uPut(b);uFree(b);toast('Undone')}
function redoStep(){uDrop();if(down||!RED.length){toast('Nothing to redo');return}let c=null;try{c=uSnap()}catch(_){}if(c)UND.push(c);const b=RED.pop();uPut(b);uFree(b);toast('Redone')}
