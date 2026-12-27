import {createRequire} from 'node:module';const {chromium}=createRequire('/home/claude/reach-lab/package.json')('playwright');
import http from 'node:http';import fs from 'node:fs';
const html=fs.readFileSync('/home/claude/reach-lab/index.html');export const TAG=JSON.parse(fs.readFileSync('/tmp/pl/tag.json'));
const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html'});r.end(html)}).listen(0);srv.unref();
export async function openTag({w=412,h=732,dpr=1080/412}={}){const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:dpr,hasTouch:true,isMobile:true});await c.addInitScript(()=>{for(const k of['rlGuide','mtbCoach','rlGetApp','rlPro'])localStorage.setItem(k,'1');
  const rn=performance.now.bind(performance),ra=requestAnimationFrame.bind(window),D0=Date.now.bind(Date);let on=false,t=0,d0=0,q=[],s=11;performance.now=()=>on?t:rn();Date.now=()=>on?Math.round(d0+t):D0();window.requestAnimationFrame=f=>{if(on){q.push(f);return 1}return ra(x=>{if(on)q.push(f);else f(x)})};const d=Object.getOwnPropertyDescriptor(Event.prototype,'timeStamp');Object.defineProperty(Event.prototype,'timeStamp',{get(){return on?t:d.get.call(this)}});
  window.CLK={on(){t=rn();d0=D0()-t;on=true},step(ms=16.67){t+=ms;const a=q;q=[];for(const f of a)f(t)},off(){on=false;const a=q;q=[];for(const f of a)ra(f)}}});
 const p=await c.newPage();p.er=[];p.on('pageerror',e=>p.er.push(e.message));await p.goto(`http://localhost:${srv.address().port}/index.html?app=android`);await p.waitForTimeout(2500);
 for(let k=0;k<4;k++){await p.evaluate(()=>{for(const b of document.querySelectorAll('button'))if(/^(start writing|go tagging|got it|not now|done|skip guide)$/i.test(b.textContent.trim())&&b.offsetParent)b.click()});await p.waitForTimeout(400)}
 p.done=()=>b.close();return p}
export async function setup(p,wall,pen,ink){await p.evaluate(([w,n,i])=>{window.__rlSel(n,w);const P=window.__rlP(),b=P.BOTTLES.find(b=>b.id===i);P.fillPen(P.pen,{...b},false);Object.assign(P.pen,{life:1,mix:1,capped:false,sat:1.15,flow:1});for(const x of document.querySelectorAll('.sheet.open,#toast'))x.classList.remove('open')},[wall,pen,ink]);await p.waitForTimeout(3500);
 await p.evaluate(()=>{const cv=document.querySelector('#cv');cv.setPointerCapture=()=>{};cv.releasePointerCapture=()=>{};let q=[],cur=null,id=5,rest=0;const ev=(t,x,y,f)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:id,pointerType:'touch',isPrimary:true,pressure:t==='pointerup'?0:f,width:18,height:18,button:t==='pointermove'?-1:0,buttons:t==='pointerup'?0:1,clientX:x,clientY:y,bubbles:true,cancelable:true}));
  window.JOB={add(a){q.push(...a)},pump(n){while(n-->0){CLK.step(16.67);if(rest>0){rest--;continue}if(!cur){cur=q.shift();if(!cur)return false;const P=window.__rlP().pen;if(cur.sat)P.sat=cur.sat;P.life=1;id++;cur.i=0;cur.at=cur.pts[0];ev('pointerdown',...cur.at,.6);continue}
   let go=cur.sp*(cur.i<4?.5:1),done=false,A=cur.at;while(go>0){const B=cur.pts[cur.i+1];if(!B){done=true;break}const d=Math.hypot(B[0]-A[0],B[1]-A[1]);if(d<=go){go-=d;A=B;cur.i++}else{A=[A[0]+(B[0]-A[0])*go/d,A[1]+(B[1]-A[1])*go/d];go=0}}
   cur.at=A;ev('pointermove',...A,.6);if(done){ev('pointerup',...A,0);rest=cur.rest??7;cur=null}}return true}}})}
export const word=(L,x,y,w,o,ax=900,x0=0,y0=0)=>L.map(s=>({pts:s.map(a=>[x+(a[0]-x0)/ax*w,y+(a[1]-y0)/ax*w]),...o}));
export const go=async(p,J,each,n=10)=>{await p.evaluate(j=>JOB.add(j),J);while(await p.evaluate(n=>JOB.pump(n),n))if(each)await each();else await p.waitForTimeout(5)};
export const settle=async(p,n,each,k=10)=>{for(let i=0;i<n;i+=k){await p.evaluate(k=>{for(let i=0;i<k;i++)CLK.step(16.67)},k);if(each)await each();else await p.waitForTimeout(5)}};
export const start=p=>p.evaluate(async()=>{CLK.on();await new Promise(r=>setTimeout(r,60));CLK.step()});
