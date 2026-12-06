// run timing: draw one stroke, then every 0.5 s record each run's travel (mm): start delay, speed, when it stops
import {chromium} from '../../node_modules/playwright/index.mjs';
import fs from 'fs';
const [,,html]=process.argv;const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const BREWS=JSON.parse(fs.readFileSync(process.env.BREWS,'utf8'));
const b=await chromium.launch({...(fs.existsSync('/usr/bin/google-chrome')?{executablePath:'/usr/bin/google-chrome'}:{}),args:['--no-sandbox']});
for(const br of BREWS){const ctx=await b.newContext({viewport:{width:900,height:900},hasTouch:true});
 await ctx.addInitScript(()=>{for(const k of ['rlGuide','mtbCoach','rlGetApp','rlMusic'])localStorage.setItem(k,k==='rlMusic'?'0':'1')});
 const p=await ctx.newPage();await p.goto('file://'+html);await sleep(1500);await p.evaluate(()=>{const g=document.querySelector('#introGo');if(g)g.click()});await sleep(300);
 const cdp=await ctx.newCDPSession(p);const send=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,radiusX:5,radiusY:5,force:.55,id:1}]});
 await p.evaluate(([pn,w])=>window.__rlSel(pn,w),[br.pen||'eptm05',br.wall||'wplastic']);
 await p.evaluate(([R])=>{window.__rlB.brew(R,R.col);Object.assign(window.__rlP().pen,{sat:R.sat??1,life:1,mix:1})},[br]);
 await send('touchStart',200,250);for(let i=1;i<=40;i++){await sleep(12);await send('touchMove',200+i*12,250)}await send('touchEnd');
 const t0=Date.now(),rows=[];
 for(let k=0;k<40;k++){await sleep(500);if(process.env.DUMP&&k%4==3)console.log(' ',(k+1)/2+'s',JSON.stringify(await p.evaluate(()=>window.__rlB.dr().slice(0,3).map(d=>[d.age&&+d.age.toFixed(1),d.spd&&+d.spd.toFixed(1),d.y]))));rows.push(await p.evaluate(()=>{const mm=4;return window.__rlB.dr().map(d=>(d.Y-(d.y0||250))/mm)}))}
 const all=rows[rows.length-1];const n=all.length;
 const at=t=>{const r=rows[Math.round(t/.5)-1]||[];return r.length?Math.max(...r):0};
 const first=rows.findIndex(r=>r.some(v=>v>1));
 let stop=0;for(let k=rows.length-1;k>0;k--){const a=Math.max(0,...rows[k]),c=Math.max(0,...rows[k-1]);if(a-c>.3){stop=(k+1)*.5;break}}
 console.log(br.name.padEnd(22),'runs',n,'| first run moving by',first<0?'-':((first+1)*.5)+'s','| longest at 1s',at(1).toFixed(0),'mm, 3s',at(3).toFixed(0),'mm, 8s',at(8).toFixed(0),'mm, 20s',at(20).toFixed(0),'mm | still growing until',stop+'s');
 await ctx.close()}
await b.close();
