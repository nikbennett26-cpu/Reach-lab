// the marks pens leave: a slow S-curve and a fast stroke per pen, per brew (white wall, close-up)
import {chromium} from '../../node_modules/playwright/index.mjs';
import fs from 'fs';
const [,,html,out]=process.argv;const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const BREWS=JSON.parse(fs.readFileSync(process.env.BREWS,'utf8')),PENS=(process.env.PENS||'eptm05').split(',');
const b=await chromium.launch({...(fs.existsSync('/usr/bin/google-chrome')?{executablePath:'/usr/bin/google-chrome'}:{}),args:['--no-sandbox']});
for(const br of BREWS)for(const pen of PENS){const ctx=await b.newContext({viewport:{width:900,height:700},deviceScaleFactor:2});
 await ctx.addInitScript(()=>{for(const k of ['rlGuide','mtbCoach','rlGetApp','rlMusic'])localStorage.setItem(k,k==='rlMusic'?'0':'1')});
 const p=await ctx.newPage();await p.goto('file://'+html);await sleep(1500);await p.evaluate(()=>{const g=document.querySelector('#introGo');if(g)g.click()});await sleep(300);
 await p.addStyleTag({content:'#emptyCta{display:none!important}'});
 const cdp=await ctx.newCDPSession(p);const m=(type,x,y,f)=>cdp.send('Input.dispatchMouseEvent',{type,x,y,button:'left',buttons:type==='mouseReleased'?0:1,clickCount:1,pointerType:'pen',force:f});
 await p.evaluate(([pn,w])=>window.__rlSel(pn,w),[pen,br.wall||'wplastic']);
 await p.evaluate(([R])=>{window.__rlB.brew(R,R.col);Object.assign(window.__rlP().pen,{sat:R.sat??1,life:R.life??1,mix:1,flow:R.flow??1});if(R.col)window.__rlCol(R.col)},[br]);
 const line=async(pts,dt,f)=>{await m('mousePressed',...pts[0],f);for(const q of pts.slice(1)){await sleep(dt);await m('mouseMoved',...q,f)}await m('mouseReleased',...pts[pts.length-1],0);await sleep(200)};
 const S=Array.from({length:41},(_,i)=>[260+i*9,250+Math.sin(i/40*Math.PI*2)*40]);await line(S,22,.6);
 const F=Array.from({length:13},(_,i)=>[260+i*30,380+i*4]);await line(F,10,.45);
 await sleep(5000);await p.screenshot({path:`${out}/${br.name}-${pen}.png`,clip:{x:220,y:180,width:460,height:280}});await ctx.close()}
await b.close();
