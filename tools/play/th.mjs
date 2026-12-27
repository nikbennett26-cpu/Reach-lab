/* the same for ink: node th.mjs <every> <names> */
import fs from 'node:fs';import {spawn} from 'node:child_process';import {openTag,setup,start} from './tk.mjs';
const curve=(a,n=60)=>{const o=[];for(let i=0;i<=n;i++){const t=i/n*(a.length-1),k=Math.min(a.length-2,Math.floor(t)),f=t-k,p=j=>a[Math.max(0,Math.min(a.length-1,j))],c=q=>{const A=p(k-1)[q],B=p(k)[q],C=p(k+1)[q],D=p(k+2)[q];return .5*(2*B+(C-A)*f+(2*A-5*B+4*C-D)*f*f+(3*B-A-3*C+D)*f*f*f)};o.push([c(0),c(1)])}return o};
const Q={
 drip:{w:'unit',pen:'eptm05',ink:'std-paint-white',tail:6,L:[{p:[[285,150],[210,95],[95,120],[80,185],[180,215],[275,250],[250,320],[140,335],[65,300]],t:2.6,sat:1.4}]},
 cross:{w:'wplastic',pen:'eptchisel8',ink:'std-alcohol-red',tail:2.5,L:[{p:[[60,150],[180,170],[310,140]],t:.9,sat:1},{p:[[70,250],[180,235],[305,260]],t:.9,sat:1},{p:[[110,90],[125,220],[105,350]],t:.9,sat:1},{p:[[235,90],[225,220],[250,350]],t:.9,sat:1}]},
 buff:{w:'gbox',pen:'eptm05',ink:'std-black-vio',tail:1.5,L:[{p:[[55,330],[70,210],[110,330],[150,215],[170,330],[225,220],[305,210],[250,275],[215,330],[310,335]],t:2,sat:1},{tool:'buff',p:[[30,215],[330,225],[330,265],[30,270],[30,310],[330,315],[330,345],[30,350],[30,300],[330,290],[330,240],[30,225]],t:4}]},
 silver:{w:'reddoor',pen:'eptm05',ink:'std-oil-silver',tail:4,L:[{p:[[270,190],[190,120],[90,200],[110,340],[220,360],[290,280],[200,250]],t:2.2,sat:1.3}]},
 shake:{w:'gbox',pen:'eptm05',ink:'std-alcohol-red',tail:0,L:[],ui:1}};
const every=+process.argv[2];
for(const n of process.argv.slice(3)){const q=Q[n],p=await openTag({w:360,h:640,dpr:3});await setup(p,q.w,q.pen,q.ink);if(!q.ui)await p.addStyleTag({content:'#toast{display:none!important}'});
 if(q.ui){await p.locator('#penBtn').tap();await p.waitForTimeout(9000)}
 let ff,f=0,c=0;const T=Date.now(),film=every<=2;if(film)ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-crf','15','-preset','veryfast','-pix_fmt','yuv420p',`h-${n}.tmp.mp4`]);
 const tick=async()=>{if(++c%every)return;const b=await p.screenshot({type:'jpeg',quality:93});if(film){if(!ff.stdin.write(b))await new Promise(r=>ff.stdin.once('drain',r))}else fs.writeFileSync(`h-${n}-${String(f).padStart(2,'0')}.jpg`,b);f++};
 await start(p);await p.evaluate(()=>{const cv=document.querySelector('#cv');let id=70;window.EV=(t,x,y)=>{if(t==='pointerdown')id++;cv.dispatchEvent(new PointerEvent(t,{pointerId:id,pointerType:'touch',isPrimary:true,pressure:t==='pointerup'?0:.65,width:18,height:18,button:t==='pointermove'?-1:0,buttons:t==='pointerup'?0:1,clientX:x,clientY:y,bubbles:true,cancelable:true}))}});
 const step=async o=>{await p.evaluate(o=>{CLK.step(16.67);if(o)EV(o.e,o.x,o.y)},o||null);await tick()};
 for(let i=0;i<14;i++)await step();if(q.ui){for(let k=0;k<2;k++){await p.evaluate(()=>document.querySelector('#penShake').click());for(let i=0;i<100;i++)await step()}}
 for(const l of q.L){await p.evaluate(l=>{document.querySelector(`[data-tool=${l.tool||'draw'}]`)?.click();const P=__rlP().pen;if(l.sat)P.sat=l.sat;P.life=1},l);const P=l.tool?l.p:curve(l.p),N=Math.round(l.t*60),S=[0];for(let i=1;i<P.length;i++)S.push(S[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  const at=u=>{const s=u*S.at(-1);let i=1;while(i<S.length-1&&S[i]<s)i++;const f=(s-S[i-1])/Math.max(1e-6,S[i]-S[i-1]);return[P[i-1][0]+(P[i][0]-P[i-1][0])*f,P[i-1][1]+(P[i][1]-P[i-1][1])*f]};
  await step({e:'pointerdown',x:P[0][0],y:P[0][1]});for(let i=1;i<=N;i++){const[x,y]=at(i/N);await step({e:'pointermove',x,y})}const[x,y]=at(1);await step({e:'pointerup',x,y});for(let i=0;i<14;i++)await step()}
 for(let i=0;i<q.tail*60;i++)await step();
 if(film){ff.stdin.end();await new Promise(r=>ff.on('close',r));fs.renameSync(`h-${n}.tmp.mp4`,`h-${n}.mp4`)}console.log(n,f,Math.round((Date.now()-T)/1000),p.er.slice(0,3));await p.done()}
process.exit()
