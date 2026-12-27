import fs from 'node:fs';import {open} from '/tmp/rz/lib.mjs';
export const STYLE=JSON.parse(fs.readFileSync('/tmp/pl/style.json')),TAG=JSON.parse(fs.readFileSync('/tmp/pl/tag.json'));
export async function wall(id,o){const p=await open(o);await p.addStyleTag({content:'#toast,#ring{display:none!important}'});
 await p.evaluate(w=>{const b=document.querySelector(`#wseg button[data-s="${w}"]`);b.classList.remove('lock');b.click()},id);await p.waitForFunction(w=>PIECES.wallUp()&&PIECES.doc.surf===w,id,{timeout:90000});await p.waitForTimeout(2500);
 await p.evaluate(()=>{for(const x of document.querySelectorAll('.panel'))x.hidden=true;Object.assign(PIECES.S,{fl:false,drips:true,flare:false,dist:12,press:1,steady:0});const cv=document.querySelector('canvas');cv.setPointerCapture=()=>{};
  /* a list of lines in 0..1 of the piece; pump(n) moves the hand n steps */
  let q=[],cur=null,id=5,rest=0;const ev=(t,x,y)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:id,pointerType:'mouse',isPrimary:true,button:t==='pointermove'?-1:0,buttons:1,clientX:x,clientY:y,bubbles:true,cancelable:true}));
  window.JOB={add(a){q.push(...a)},left:()=>q.length+(cur?1:0),pump(n){const v=PIECES.view(),c=PIECES.doc,P=a=>[a[0]*c.W*v.s+v.x,a[1]*c.H*v.s+v.y];
   while(n-->0){CLK.step(16.67);if(rest>0){rest--;continue}if(!cur){cur=q.shift();if(!cur)return false;const S=PIECES.S;Object.assign(S,cur.set||{});S.col=cur.col;S.cap=cur.cap;S.dist=cur.dist??12;PIECES.ui();id++;cur.pt=cur.pts.map(P);cur.i=0;cur.d=0;ev('pointerdown',...cur.pt[0]);continue}
    /* go on cur.sp points along the line */let go=cur.sp*(cur.i<2||cur.i>cur.pt.length-4?.6:1),done=false,x,y;let A=cur.at||cur.pt[0];
    while(go>0){const B=cur.pt[cur.i+1];if(!B){done=true;break}const d=Math.hypot(B[0]-A[0],B[1]-A[1]);if(d<=go){go-=d;A=B;cur.i++}else{A=[A[0]+(B[0]-A[0])*go/d,A[1]+(B[1]-A[1])*go/d];go=0}}
    cur.at=A;ev('pointermove',...A);if(done){ev('pointerup',...A);rest=cur.rest??3;cur=null}}
   return true}}});
 return p}
export const place=(L,box,ar)=>L.map(s=>s.map(([x,y])=>[box[0]+x*box[2],box[1]+y*box[2]*ar]));   // box: left, top, width in 0..1 of the piece; ar: piece width over height
export const lines=(L,o)=>L.map(pts=>({pts,...o}));
export const start=p=>p.evaluate(async()=>{CLK.on();await new Promise(r=>setTimeout(r,60));CLK.step()});
export async function run(p,jobs,each,n=12){await p.evaluate(j=>JOB.add(j),jobs);while(await p.evaluate(n=>JOB.pump(n),n))if(each)await each()}
export const piece=(ar,box,C,S)=>[...lines(place(STYLE.fill,box,ar),{col:C.fill,cap:C.fcap||'mega',sp:22*S,dist:12}),...lines(place(STYLE.fade,box,ar),{col:C.fade,cap:C.fcap||'mega',sp:20*S,dist:17}),...lines(place(STYLE.shadow,box,ar),{col:C.dark,cap:'fat',sp:14*S,dist:8}),...lines(place(STYLE.outline,box,ar),{col:C.dark,cap:'stock',sp:9*S,dist:9}),...lines(place(STYLE.key,box,ar),{col:C.key,cap:'stock',sp:12*S,dist:8}),...lines(place(STYLE.hi,box,ar),{col:C.key,cap:'stock',sp:7*S,dist:7})];
