import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const tag=read('src/js/18-pointer-input.js'),pieces=read('docs/pieces/index.html');
const section=(s,a,b)=>{let i=s.indexOf(a);assert.ok(i>=0,a);let j=b?s.indexOf(b,i):s.length;assert.ok(j>i,b);return s.slice(i,j)};
const harness=()=>{const events=new Map(),canvas=new Map(),add=(m)=>(n,f)=>{if(!m.has(n))m.set(n,[]);m.get(n).push(f)};
 let t=0;const cv={addEventListener:add(canvas),setPointerCapture(){}}, clock={now:()=>t},emit=(type,id,x=100+id*25,y=100,opt={})=>{t=opt.t??t+30;const e={type,pointerType:'touch',pointerId:id,clientX:x,clientY:y,timeStamp:t,width:10,height:10,isPrimary:id===1,button:0,preventDefault(){},...opt};
 for(const f of events.get(type)||[])f(e);for(const f of canvas.get(type)||[])f(e);};
 return {cv,clock,add:add(events),emit}};
function tagHarness(){const h=harness(),code=section(tag,'let touchChord=null;');
 const api=new Function('cv','performance','addEventListener','setTimeout',`
 let down=false,lastPT='touch',lastPenT=-1e9,tapT0=0;
 let undo=0,redo=0,hide=0,fs=false;const handTouch669=e=>!!e.palm;
 const undoStep=()=>undo++,redoStep=()=>redo++,fsToolsOff=()=>{},fsOn=v=>{fs=v;hide++};
 const document={body:{classList:{contains:()=>fs}}};
 ${code}
 return {state:()=>({undo,redo,hide,fs}),get:()=>touchChord,setDown:v=>down=v}
 `)(h.cv,h.clock,h.add,f=>f());return {...h,...api}}
const chord=(h,n)=>{for(let i=1;i<=n;i++)h.emit('pointerdown',i);for(let i=1;i<=n;i++)h.emit('pointerup',i)};
test('Tagging two, three and four finger chords each have one action',()=>{
 for(const [n,key] of [[2,'undo'],[3,'redo'],[4,'hide']]){let h=tagHarness();chord(h,n);assert.equal(h.state()[key],1);assert.equal(h.state().undo+h.state().redo+h.state().hide,1)}
});
test('Tagging canceled, replaced, late, or moving contacts never undo',()=>{
 let h=tagHarness();h.emit('pointerdown',1);h.emit('pointerdown',2);h.emit('pointercancel',1);h.emit('pointerup',2);assert.equal(h.state().undo,0);
 h=tagHarness();h.emit('pointerdown',1);h.emit('pointerdown',2);h.emit('pointerup',1);h.emit('pointerdown',3);h.emit('pointerup',2);h.emit('pointerup',3);assert.equal(h.state().undo+h.state().redo,0);
 h=tagHarness();h.emit('pointerdown',1);h.setDown(true);h.emit('pointermove',1,180);h.emit('pointerdown',2);assert.equal(h.get().ignoreAdditional,true);h.setDown(false);h.emit('pointerup',1,180);h.emit('pointerup',2);assert.equal(h.state().undo,0);
 h=tagHarness();h.emit('pointerdown',1,125,100,{t:0});h.setDown(true);h.emit('pointerdown',2,150,100,{t:300});assert.equal(h.get().ignoreAdditional,true);
});
test('Tagging pen interrupts a chord; third and fourth contacts cannot paint',()=>{
 let h=tagHarness();h.emit('pointerdown',1);h.emit('pointerdown',2);h.emit('pointerdown',3,175,100,{pointerType:'pen'});h.emit('pointerup',1);h.emit('pointerup',2);assert.equal(h.state().undo,0);
 assert.match(tag,/if\(ptrs.size>2\)\{twist=null;down=false;if\(stroke\)abortStroke\(\);uDrop\(\);return\}/);
});
function piecesHarness(){
 const h=harness(),code=section(pieces,"cv.addEventListener('pointerdown',e=>{e.preventDefault();if(auto||peek", "/* A Pencil tip always slides");
 const navigation=section(pieces,"const zoom=(x,y,k)=>","function glideStep");
 const api=new Function('cv','performance','addEventListener',`
 let pts=new Map(),pinch=null,tap=null,swallow=null,auto=false,peek=false,openP=false,pick=false,move=false,layers=[1],glide=null,penDown=false,cg=null,lone=null,doorTap=null;
 let view={x:0,y:0,s:2},fit=1,atHome=true,dirtyView=false,st=null,S={pen:false},lampX=0,innerWidth=400,doc=true,now=0;
 let undoN=0,redoN=0,hideN=0,hidden=false,starts=0,commits=0,cancels=0;
 const isPalm=e=>!!e.palm,bigTouch=()=>false,penNear=()=>false,penFirst=()=>{},cardBack=()=>{},wakeAudio=()=>{},panel=()=>{},toolMenu=()=>{},shelf=()=>{},onDoorBtn=()=>false,cardGrab=()=>false,cardGrab2=()=>{},cardSlide=()=>{},pickAt=()=>{},setPick=()=>{},sayPen=()=>{},ringAt=()=>{},shiny=()=>false,doors=()=>{},clampView=()=>{},cl=(v,a,b)=>Math.max(a,Math.min(b,v));
 const document={body:{classList:{contains:()=>hidden}}},clean=v=>{hidden=v;hideN++},undo=()=>undoN++,redoIt=()=>redoN++;
 const ev2=e=>({x:e.clientX,y:e.clientY,p:.5,a:0,z:0}),batch=e=>[ev2(e)],
 stroking=()=>!!st&&!st.done,startStroke=(x,y,pen,t)=>{starts++;now=t/1000;st={x,y,pen,t0:now,len:0,q:[]};return true},endStroke=(cancel=false)=>{if(cancel)cancels++;else commits++;st.done=true},takeIn=(s,b)=>{s.len+=Math.hypot(b[0].x-s.x,b[0].y-s.y);s.x=b[0].x;s.y=b[0].y};
 ${code}
 ${navigation}
 return {state:()=>({undoN,redoN,hideN,hidden,starts,commits,cancels,view:{...view},pts:pts.size,pinch,atHome,glide}),pen:v=>S.pen=v};
 `)(h.cv,h.clock,h.add);return {...h,...api}}
test('Pieces two/three/four fingers undo/redo/hide without a stray stroke',()=>{
 for(const [n,k] of [[2,'undoN'],[3,'redoN'],[4,'hideN']]){let h=piecesHarness();chord(h,n);const a=h.state();assert.equal(a[k],1);assert.equal(a.starts,1);assert.equal(a.cancels,1);assert.equal(a.commits,0);assert.equal(a.pts,0)}
});
test('Pieces intentional pinch moves/zooms and its leftover finger cannot drag',()=>{
 for(const pen of [false,true]){const h=piecesHarness();h.pen(pen);h.emit('pointerdown',1,120);h.emit('pointerdown',2,200);h.emit('pointermove',1,95);h.emit('pointermove',2,230);const a=h.state();assert.ok(a.view.s>2);assert.equal(a.undoN,0);h.emit('pointerup',2,230);const b=h.state();h.emit('pointermove',1,40);assert.deepEqual(h.state().view,b.view);h.emit('pointerup',1,40);assert.equal(h.state().undoN,0)}
});
test('Pieces late touch leaves intentional stroke and canceled chords never undo',()=>{
 let h=piecesHarness();h.emit('pointerdown',1);h.emit('pointermove',1,180);h.emit('pointerdown',2);h.emit('pointerup',2);h.emit('pointerup',1,180);assert.equal(h.state().commits,1);assert.equal(h.state().cancels,0);assert.equal(h.state().undoN,0);
 h=piecesHarness();h.emit('pointerdown',1);h.emit('pointerdown',2);h.emit('pointercancel',1);h.emit('pointerup',2);assert.equal(h.state().undoN,0);
});
