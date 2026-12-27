/* one real-speed, close-up shot of one thing the paint does: node ph.mjs <every n steps> <names...> */
import fs from 'node:fs';import {spawn} from 'node:child_process';import {wall,start} from './kit.mjs';
const curve=(a,n=30)=>{const o=[];for(let i=0;i<=n;i++){const t=i/n*(a.length-1),k=Math.min(a.length-2,Math.floor(t)),f=t-k,p=j=>a[Math.max(0,Math.min(a.length-1,j))],c=(q)=>{const A=p(k-1)[q],B=p(k)[q],C=p(k+1)[q],D=p(k+2)[q];return .5*(2*B+(C-A)*f+(2*A-5*B+4*C-D)*f*f+(3*B-A-3*C+D)*f*f*f)};o.push([c(0),c(1)])}return o};
/* points are in screen points of 360x640. t: seconds the line takes. d: distance, or [from,to]. hold: seconds held still at the end */
const Q={
 dist:{w:'brick',z:2.6,at:[180,330],tail:.8,L:[{p:[[-20,150],[380,140]],d:4,t:1.1,c:'#1f4fd0',cap:'fat'},{p:[[380,235],[-20,245]],d:12,t:1.1,c:'#1f4fd0',cap:'fat'},{p:[[-20,340],[380,330]],d:24,t:1.1,c:'#1f4fd0',cap:'fat'},{p:[[380,450],[-20,460]],d:40,t:1.1,c:'#1f4fd0',cap:'fat'}]},
 run:{w:'gate',z:3.2,at:[180,360],tail:3.6,bare:1,L:[[70,150,1.5],[165,175,1.9],[262,140,1.3]].map(a=>({p:[[a[0],a[1]],[a[0]+1,a[1]]],d:8,t:.1,c:'#0b0b0c',cap:'fat',hold:a[2],gap:.25}))},
 blast:{w:'brick',z:9,at:[180,330],tail:3,bare:1,L:[{p:[[180,260],[181,260]],d:3,t:.1,c:'#d01f2a',cap:'stock',hold:3}]},
 flare:{w:'tracks',bare:1,z:1.5,at:[180,330],tail:.8,L:[[60,500,30,250],[110,480,120,170],[180,480,215,150],[250,500,315,220]].map(a=>({p:[[a[0],a[1]],[(a[0]+a[2])/2-6,(a[1]+a[3])/2],[a[2],a[3]]],d:14,t:.34,c:'#0b0b0c',cap:'mega',fl:1,gap:.45}))},
 slats:{w:'shutter',bare:1,z:3.4,at:[150,330],tail:2.4,L:[{p:[[40,130],[70,320],[60,520]],d:7,t:1.3,c:'#ffd21a',cap:'fat'},{p:[[320,130],[230,330],[130,520]],d:7,t:1.3,c:'#ffd21a',cap:'fat'},{p:[[20,420],[180,380],[345,430]],d:7,t:1.3,c:'#ffd21a',cap:'fat'}]},
 fade:{w:'gate',z:1.7,at:[180,360],tail:.8,L:[...[0,1,2,3].map(i=>({p:[[i%2?340:20,170+i*34],[i%2?20:340,174+i*34]],d:14,t:.8,c:'#1aa7b8',cap:'mega'})),...[0,1,2,3].map(i=>({p:[[i%2?340:20,430-i*36],[i%2?20:340,434-i*36]],d:i>1?30:16,t:.8,c:'#5b2bbd',cap:'mega'}))]},
 chrome:{w:'brick',z:2.2,at:[180,340],tail:1,L:[...[0,1,2,3,4].map(i=>({p:[[i%2?320:40,190+i*38],[i%2?40:320,194+i*38]],d:12,t:.6,c:'#c4c9d1',cap:'mega'})),{p:curve([[30,170],[180,150],[335,175],[340,290],[320,395],[180,400],[40,392],[22,280],[30,168]],60),d:6,t:2,c:'#0b0b0c',cap:'fat'}]}};
const every=+process.argv[2];
for(const n of process.argv.slice(3)){const q=Q[n],p=await wall(q.w,{w:360,h:640,dpr:3,seed:9});await p.addStyleTag({content:'#wings,#street{display:none!important}'+(q.bare?'#bar,#top,#rail,.vs{visibility:hidden!important}':'')});
 await p.evaluate(([z,x,y])=>{const cv=document.querySelector('canvas');for(let i=0;i<8;i++)cv.dispatchEvent(new WheelEvent('wheel',{clientX:x,clientY:y,deltaY:-Math.log(z)/8/.0015,bubbles:true,cancelable:true}))},[q.z,...q.at]);await p.waitForTimeout(3500);
 let ff,f=0;const T=Date.now(),film=every<=2;if(film)ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-crf','15','-preset','veryfast','-pix_fmt','yuv420p',`h-${n}.tmp.mp4`]);
 let c=0;const tick=async()=>{if(++c%every)return;const b=await p.screenshot({type:'jpeg',quality:93});if(film){if(!ff.stdin.write(b))await new Promise(r=>ff.stdin.once('drain',r))}else fs.writeFileSync(`h-${n}-${String(f).padStart(2,'0')}.jpg`,b);f++};
 await start(p);await p.evaluate(()=>{const cv=document.querySelector('canvas');let id=50;window.EV=(t,x,y)=>{if(t==='pointerdown')id++;cv.dispatchEvent(new PointerEvent(t,{pointerId:id,pointerType:'mouse',isPrimary:true,button:t==='pointermove'?-1:0,buttons:1,clientX:x,clientY:y,bubbles:true,cancelable:true}))}});
 const step=async(o)=>{await p.evaluate(o=>{CLK.step(16.67);if(o){if(o.d!=null&&PIECES.S.dist!==o.d){PIECES.S.dist=o.d;PIECES.ui()}if(o.e)EV(o.e,o.x,o.y)}},o||null);await tick()};
 for(let i=0;i<16;i++)await step();
 for(const l of q.L){await p.evaluate(l=>{Object.assign(PIECES.S,{col:l.c,cap:l.cap,fl:!!l.fl,dist:l.d});PIECES.ui()},l);const P=l.p.length>12?l.p:curve(l.p,40),N=Math.max(2,Math.round(l.t*60));let S=[0];for(let i=1;i<P.length;i++)S.push(S[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  const at=u=>{const s=u*S.at(-1);let i=1;while(i<S.length-1&&S[i]<s)i++;const f=(s-S[i-1])/Math.max(1e-6,S[i]-S[i-1]);return[P[i-1][0]+(P[i][0]-P[i-1][0])*f,P[i-1][1]+(P[i][1]-P[i-1][1])*f]};
  await step({e:'pointerdown',x:P[0][0],y:P[0][1]});for(let i=1;i<=N;i++){const u=i/N,[x,y]=at(l.fl?u:u);await step({e:'pointermove',x,y})}
  const[x,y]=at(1);for(let i=0;i<(l.hold||0)*60;i++)await step({e:'pointermove',x:x+Math.sin(i*.7)*.25,y:y+Math.cos(i*.9)*.25});await step({e:'pointerup',x,y});for(let i=0;i<(l.gap??.22)*60;i++)await step()}
 for(let i=0;i<q.tail*60;i++)await step();
 if(film){ff.stdin.end();await new Promise(r=>ff.on('close',r));fs.renameSync(`h-${n}.tmp.mp4`,`h-${n}.mp4`)}console.log(n,f,Math.round((Date.now()-T)/1000),p.er.slice(0,3));await p.done()}
process.exit()
