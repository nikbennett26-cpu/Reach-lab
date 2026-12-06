// hard stylus taps (slams) in a row, light to hardest, per brew
import {chromium} from '../../node_modules/playwright/index.mjs';
import fs from 'fs';
const [,,html,out]=process.argv;const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const BREWS=JSON.parse(fs.readFileSync(process.env.BREWS||new URL('brews.json',import.meta.url),'utf8'));
const b=await chromium.launch({...(fs.existsSync('/usr/bin/google-chrome')?{executablePath:'/usr/bin/google-chrome'}:{}),args:['--no-sandbox']});
for(const br of BREWS){const ctx=await b.newContext({viewport:{width:900,height:700},deviceScaleFactor:2});
 await ctx.addInitScript(()=>{for(const k of ['rlGuide','mtbCoach','rlGetApp','rlMusic'])localStorage.setItem(k,k==='rlMusic'?'0':'1')});
 const p=await ctx.newPage();await p.goto('file://'+html);await sleep(1500);await p.evaluate(()=>{const g=document.querySelector('#introGo');if(g)g.click()});await sleep(400);
 await p.addStyleTag({content:'#emptyCta{display:none!important}'});
 const cdp=await ctx.newCDPSession(p);const m=(type,x,y,f)=>cdp.send('Input.dispatchMouseEvent',{type,x,y,button:'left',buttons:type==='mouseReleased'?0:1,clickCount:1,pointerType:'pen',force:f});
 await p.evaluate(([w])=>window.__rlSel('eptm05',w),[br.wall||'plastic']);
 await p.evaluate(([R])=>{window.__rlB.brew(R,R.col);Object.assign(window.__rlP().pen,{sat:R.sat??1,life:1,mix:1});if(R.col)window.__rlCol(R.col)},[br]);
 let k=0;for(const f of [.8,.9,1]){for(let j=0;j<2;j++){const x=290+k*60,y=300;await m('mousePressed',x,y,f);await sleep(40);await m('mouseMoved',x+1,y,f);await sleep(40);await m('mouseReleased',x+1,y,0);await sleep(250);k++}}
 await sleep(4000);await p.screenshot({path:`${out}/${br.name}-splat.png`,clip:{x:250,y:240,width:420,height:200}});await ctx.close()}
await b.close();
