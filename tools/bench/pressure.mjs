// stylus pressure: the same line at light, medium and hard pressure (pointerType pen), per brew
import {chromium} from '../../node_modules/playwright/index.mjs';
import fs from 'fs';
const [,,html,out]=process.argv;const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const BREWS=JSON.parse(fs.readFileSync(process.env.BREWS||new URL('brews.json',import.meta.url),'utf8'));
const b=await chromium.launch({...(fs.existsSync('/usr/bin/google-chrome')?{executablePath:'/usr/bin/google-chrome'}:{}),args:['--no-sandbox']});
for(const br of BREWS){const ctx=await b.newContext({viewport:{width:900,height:700},deviceScaleFactor:+(process.env.DPR||1)});
 await ctx.addInitScript(()=>{for(const k of ['rlGuide','mtbCoach','rlGetApp','rlMusic'])localStorage.setItem(k,k==='rlMusic'?'0':'1')});
 const p=await ctx.newPage();await p.goto('file://'+html);await sleep(1500);await p.evaluate(()=>{const g=document.querySelector('#introGo');if(g)g.click()});await sleep(400);
 await p.addStyleTag({content:'#emptyCta{display:none!important}'});
 const cdp=await ctx.newCDPSession(p);
 const m=(type,x,y,f)=>cdp.send('Input.dispatchMouseEvent',{type,x,y,button:'left',buttons:type==='mouseReleased'?0:1,clickCount:1,pointerType:'pen',force:f});
 await p.evaluate(([w])=>window.__rlSel('eptm05',w),[br.wall||'plastic']);
 await p.evaluate(([R])=>{window.__rlB.brew(R,R.col);Object.assign(window.__rlP().pen,{sat:R.sat??1,life:1,mix:1});if(R.col)window.__rlCol(R.col)},[br]);
 const info=[];
 for(const [k,f] of [[0,.15],[1,.5],[2,.95]]){const y=230+k*90;await m('mousePressed',250,y,f);for(let i=1;i<=30;i++){await sleep(14);await m('mouseMoved',250+i*13,y,f)}await m('mouseReleased',640,y,0);await sleep(150);info.push((await p.evaluate(()=>window.__rlP().pen.sat)).toFixed(2))}
 await sleep(7000);await p.screenshot({path:`${out}/${br.name}-pressure.png`,clip:{x:200,y:180,width:500,height:420}});
 console.log(br.name.padEnd(12),'squeeze after light/medium/hard:',info.join(' '));await ctx.close()}
await b.close();
