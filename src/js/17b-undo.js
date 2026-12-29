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
function uBefore(){if(undoing)return;uDrop();try{if(tool==='draw')uLater646();else uPend=uSnap()}catch(_){uDrop()}}
/* Copying five layers before the first dot could show made every line start late. A new line only touches the wall itself when it is finished, so the copies are
   made one a frame while it is being drawn (646), and any left over before it is laid. The buff changes the wall at once, so it still waits for its copy. */
let uJobs646=null;
function uLater646(){const J=[],b=[null,null,inkG.slice(),colG.slice(),null,null,null,v126SnapLM(),null],add=(k,c)=>{if(c&&c.width)J.push(()=>{b[k]=cloneC(c)})};
 add(0,baked.c);add(1,idm.c);if(metalOn)add(4,metal.c);if(etchOn)add(5,etchL.c);if(fjOn)add(6,fjL.c);if(satOn&&SAT)add(8,SAT);if(overOn)add('overPaint180',overL.c);b.log143=recList().slice();b[9]=b[10]=b[11]=null;add(9,ghost.c);add(10,ghostC.c);add(11,smearC.c);b[12]=washG.slice();b[13]=buffPass.slice();b[14]=null;if(BM){const m=b[14]=[];for(const q of BM.m)J.push(()=>{m.push(cloneC(q.c||q))})}
 uPend=b;uJobs646=J;const next=()=>{if(uJobs646!==J)return;const f=J.shift();if(f)try{f()}catch(_){}if(J.length)requestAnimationFrame(next);else uJobs646=null};requestAnimationFrame(next)}
function uFinish646(){const J=uJobs646;uJobs646=null;if(J)while(J.length)try{J.shift()()}catch(_){}}
function uAfter(){uFinish646();if(undoing||!uPend)return;UND.push(uPend);uPend=null;try{if(!localStorage.getItem('rlUndoHint')&&matchMedia('(pointer:coarse)').matches){localStorage.setItem('rlUndoHint','1');setTimeout(()=>toast('Tip: two fingers undo, three redo, four hide or show tools'),900)}}catch(_){}while(UND.length>3)uFree(UND.shift());while(RED.length)uFree(RED.pop())}
function uDrop(){uJobs646=null;uFree(uPend);uPend=null}
function uClear(){if(undoing)return;uDrop();while(UND.length)uFree(UND.pop());while(RED.length)uFree(RED.pop())}
function undoStep(){uDrop();if(down||!UND.length){toast('Nothing to undo');return}let c=null;try{c=uSnap()}catch(_){}if(c)RED.push(c);const b=UND.pop();uPut(b);uFree(b);toast('Undone')}
function redoStep(){uDrop();if(down||!RED.length){toast('Nothing to redo');return}let c=null;try{c=uSnap()}catch(_){}if(c)UND.push(c);const b=RED.pop();uPut(b);uFree(b);toast('Redone')}
