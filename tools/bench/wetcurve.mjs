// how wet the ink is at the middle of a fresh line, every 0.5 s, for each brew
import {chromium} from '../../node_modules/playwright/index.mjs';
import fs from 'fs';
const [,,html]=process.argv;const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const BREWS=JSON.parse(fs.readFileSync(process.env.BREWS||new URL('brews.json',import.meta.url),'utf8'));
const b=await chromium.launch({...(fs.existsSync('/usr/bin/google-chrome')?{executablePath:'/usr/bin/google-chrome'}:{}),args:['--no-sandbox']});
for(const br of BREWS){const ctx=await b.newContext({viewport:{width:900,height:700},hasTouch:true});
 await ctx.addInitScript(()=>{for(const k of ['rlGuide','mtbCoach','rlGetApp','rlMusic'])localStorage.setItem(k,k==='rlMusic'?'0':'1')});
 const p=await ctx.newPage();await p.goto('file://'+html);await sleep(1500);await p.evaluate(()=>{const g=document.querySelector('#introGo');if(g)g.click()});await sleep(400);
 const cdp=await ctx.newCDPSession(p);const send=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,radiusX:5,radiusY:5,force:.55,id:1}]});
 await p.evaluate(([w])=>window.__rlSel('eptm05',w),[br.wall||'plastic']);
 await p.evaluate(([R])=>{window.__rlB.brew(R,R.col);Object.assign(window.__rlP().pen,{sat:R.sat??1,life:1,mix:1})},[br]);
 await send('touchStart',250,300);for(let i=1;i<=30;i++){await sleep(12);await send('touchMove',250+i*13,300)}await send('touchEnd');
 const v=[];for(let k=0;k<14;k++){await sleep(500);v.push(await p.evaluate(()=>window.__rlB.wet(445,300)))}
 console.log(br.name.padEnd(18),v.map(x=>x.toFixed(2)).join(' '));await ctx.close()}
await b.close();
