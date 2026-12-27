/* films a piece being sprayed: node cap.mjs <name> */
import fs from 'node:fs';import {spawn} from 'node:child_process';import {wall,piece,start,run,STYLE} from './kit.mjs';
const V={wide:{id:'brick',w:1280,h:720,dpr:1.5,box:[.2,.34,.56],st:1,C:{fill:'#ef4d98',fade:'#ff9a3c',dark:'#0a0a0a',key:'#f4f4f2'},S:1,k:8},
 tall:{id:'gate',w:360,h:640,dpr:3,box:[.035,.36,.93],st:1.75,C:{fill:'#22b8c7',fade:'#1f4fb8',dark:'#0a0a0a',key:'#f4f4f2',fcap:'fat'},S:.46,k:8},
 pad:{id:'tunnel',w:800,h:1280,dpr:2,box:[.04,.36,.92],st:1.5,C:{fill:'#c4c9d1',fade:'#c4c9d1',dark:'#0a0a0a',key:'#ef4d98',fcap:'mega'},S:.9,k:0}}[process.argv[2]];
const n=process.argv[2],p=await wall(V.id,{w:V.w,h:V.h,dpr:V.dpr});const ar=await p.evaluate(()=>PIECES.doc.W/PIECES.doc.H);
let ff,f=0;const T=Date.now();if(V.k){ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-crf','16','-preset','veryfast','-pix_fmt','yuv420p',`s-${n}.tmp.mp4`])}
const shot=async()=>{if(!ff)return;const b=await p.screenshot({type:'jpeg',quality:92});f++;if(!ff.stdin.write(b))await new Promise(r=>ff.stdin.once('drain',r));if(f%25===0)console.log(f,Math.round((Date.now()-T)/1000))};
await start(p);const J=piece(ar*V.st,V.box,V.C,V.S);
for(let i=0;i<10;i++)await shot();await run(p,J,shot,V.k||40);
await p.evaluate(()=>{for(let i=0;i<30;i++)CLK.step(16.67)});for(let i=0;i<6;i++){await p.evaluate(()=>{for(let i=0;i<6;i++)CLK.step(16.67)});await shot()}
if(ff){ff.stdin.end();await new Promise(r=>ff.on('close',r));fs.renameSync(`s-${n}.tmp.mp4`,`s-${n}.mp4`)}
await p.screenshot({path:`k-${n}.png`});await p.evaluate(()=>{CLK.off()});
await p.addStyleTag({content:'.cleanx #bar,.cleanx #top,.cleanx .vs,.cleanx #rail{visibility:hidden!important}'});await p.evaluate(()=>document.documentElement.classList.add('cleanx'));await p.waitForTimeout(1500);await p.screenshot({path:`k-${n}-bare.png`});await p.evaluate(()=>document.documentElement.classList.remove('cleanx'));
console.log('frames',f,Math.round((Date.now()-T)/1000),p.er.slice(0,3));
try{await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(b=>/^torch$/i.test(b.textContent.trim()));b.click();for(const x of document.querySelectorAll('.panel'))x.hidden=true});await p.waitForTimeout(6000);await p.screenshot({path:`k-${n}-night.png`})}catch(e){console.log('night',String(e).slice(0,200))}
try{await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(b=>/^natural$/i.test(b.textContent.trim()));b.click()});await p.waitForTimeout(1500);await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(b=>/photo studio/i.test(b.textContent));b.click()});await p.waitForTimeout(25000);await p.screenshot({path:`k-${n}-studio.png`});
 await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(b=>/fast forward/i.test(b.textContent)&&b.offsetParent);b?.click()});await p.waitForTimeout(1500);console.log(await p.evaluate(()=>JSON.stringify([...document.querySelectorAll('input[type=range],[role=slider],[role=tab],button')].filter(x=>x.offsetParent).map(x=>x.id+':'+(x.textContent||x.ariaLabel||'').trim().slice(0,18)))));await p.screenshot({path:`k-${n}-ff.png`})}catch(e){console.log('studio',String(e).slice(0,300))}
await p.done();
