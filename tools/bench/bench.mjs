// Handstyle Studio ink bench: same strokes, different brews, pictures + numbers
import {chromium} from '../../node_modules/playwright/index.mjs';
import path from 'path';import {fileURLToPath} from 'url';const HERE=path.dirname(fileURLToPath(import.meta.url));
import fs from 'fs';
const [,,html,out]=process.argv;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const BREWS=JSON.parse(fs.readFileSync(path.join(HERE,'brews.json'),'utf8'));
const TESTS=(process.env.TESTS||'tag,dab,cross').split(',');
const b=await chromium.launch({...(fs.existsSync('/usr/bin/google-chrome')?{executablePath:'/usr/bin/google-chrome'}:{}),args:['--no-sandbox']});
const res=[];
for(const br of BREWS)for(const t of TESTS){
 const ctx=await b.newContext({viewport:{width:900,height:700},deviceScaleFactor:1,hasTouch:true});
 await ctx.addInitScript(()=>{for(const k of ['rlGuide','mtbCoach','rlGetApp','rlMusic'])localStorage.setItem(k,k==='rlMusic'?'0':'1')});
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+html);await sleep(1500);
 await p.evaluate(()=>{const g=document.querySelector('#introGo');if(g)g.click()});await sleep(600);
 for(let k=0;k<4;k++){await p.evaluate(()=>{for(const q of document.querySelectorAll('button'))if(/^(start writing|go tagging|got it|not now|done|skip guide)$/i.test(q.textContent.trim())&&q.offsetParent)q.click()});await sleep(120)}
 const cdp=await ctx.newCDPSession(p);
 const send=(type,x,y,f=.55)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,radiusX:5,radiusY:5,force:f,id:1}]});
 const line=async(pts,dt=12)=>{await send('touchStart',...pts[0]);for(const q of pts.slice(1)){await sleep(dt);await send('touchMove',...q)}await send('touchEnd');await sleep(100)};
 const seg=(a,c,n=30)=>Array.from({length:n+1},(_,i)=>[a[0]+(c[0]-a[0])*i/n,a[1]+(c[1]-a[1])*i/n]);
 await p.addStyleTag({content:'#emptyCta{display:none!important}'});await p.evaluate(([w])=>window.__rlSel('eptm05',w),[br.wall||'plastic']);
 const info=await p.evaluate(([R])=>{const i=window.__rlB.brew(R,R.col);Object.assign(window.__rlP().pen,{sat:R.sat??1,life:1,mix:1});if(R.col)window.__rlCol(R.col);return i},[br]);
 const CL={x:150,y:150,width:600,height:440};await sleep(300);await p.screenshot({path:`${out}/${br.name}-${t}-w.png`,clip:CL});
 if(t==='tag'){for(const [a,c] of [[[250,260],[250,420]],[[250,260],[340,330]],[[340,330],[250,380]],[[420,260],[420,420]],[[420,340],[520,340]],[[520,260],[520,420]],[[200,440],[650,430]]])await line(seg(a,c))}
 if(t==='dab'){for(let i=0;i<4;i++){await send('touchStart',450,300,.7);await sleep(160);await send('touchEnd');await sleep(450)}}
 if(t==='damp'){const tb=async n=>p.evaluate(n=>{for(const q of document.querySelectorAll('button'))if(q.textContent.trim().toUpperCase()===n&&q.offsetParent){q.click();return 1}return 0},n);await tb('BUFF');await sleep(400);const rub=[];for(let k=0;k<8;k++)rub.push(...seg([230,250+k*12],[420,250+k*12],8),...seg([420,256+k*12],[230,256+k*12],8));await line(rub,14);await sleep(600);console.log('water at patch',await p.evaluate(()=>window.__rlB.wa(330,300)),'beside',await p.evaluate(()=>window.__rlB.wa(560,300)));await tb('MARKER');await sleep(400);await p.evaluate(([R])=>Object.assign(window.__rlP().pen,{sat:R.sat??1,life:1,mix:1}),[br]);await line(seg([230,300],[680,300],40))}
 if(t==='late'){await line(seg([250,300],[650,300]));await sleep(2500);await line([...seg([450,180],[450,420],24),...seg([450,420],[450,220],20)])}
 if(t==='cross'){await line(seg([250,300],[650,300]));await sleep(150);await line(seg([450,180],[450,420]))}
 await sleep(250);await p.screenshot({path:`${out}/${br.name}-${t}-0.png`,clip:CL});await sleep(7000);
 const d=await p.evaluate(()=>window.__rlD());
 const f=`${out}/${br.name}-${t}.png`;await p.screenshot({path:f,clip:CL});
 res.push({brew:br.name,test:t,info,drips:d.drips,errs});await ctx.close();
}
await b.close();fs.writeFileSync(out+'/results.json',JSON.stringify(res,null,1));
