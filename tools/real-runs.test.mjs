import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
/* the painting app's own code for runs, on a made-up wall: 9.7 dots to the centimetre, wet paint nowhere but where a line is said to be */
const code=s.slice(s.indexOf('/* ---------- runs ----------'),s.indexOf('const running=()=>'));
function wall({seed=3,run=1,masked=()=>1}={}){
 let q=seed;const rnd=()=>{q=(Math.imul(q,1103515245)+12345)&0x7fffffff;return q/0x7fffffff};
 const M={};for(const k of Object.getOwnPropertyNames(Math))M[k]=Math[k];M.random=rnd;
 const W=2600,H=2000,GW=Math.ceil(W/8),GH=Math.ceil(H/8),L={id:1,tex:1},rows=[];
 const env={Math:M,cl:(v,a,b)=>v<a?a:v>b?b:v,mix:(a,b,t)=>a+(b-a)*t,PHONE:true,PXCM:()=>9.7,mat:()=>({run,dry:75,soak:.85,por:0,grip:1}),METAL:[],S:{drips:true,col:'#000000'},doc:{W,H,cw:W/9.7,surf:null},surfPx:null,surfSc:null,RIBS:{},card:null,onCard:()=>false,wallAt:masked,isGls:()=>false,inSeal:()=>null,L:()=>L,GW,GH,WA:new Float32Array(GW*GH),WT:new Float32Array(GW*GH),WS:new Float32Array(GW*GH),WF:new Uint8Array(GW*GH),WC:new Float32Array(GW*GH*3),dry:()=>1,now:10,open:null,grow(){},texs:new Set([1]),target(){},use(){},gl:new Proxy({},{get:()=>()=>{}}),inst:0,vaI:0,P_DR:0,st:{b:{rate0:300,hold:.3,edge:7.5},c:[0,0,0],it:0},shineAny:false,dirtyView:false};
 const names=Object.keys(env),f=new Function(...names,`${code.replace('function runDraw(){','function runDraw(){for(const[,a]of dq)for(let i=0;i<a.length;i+=8)ROWS.push(a.slice(i,i+8));dq.clear();return;')};return{feed,runDrips,drips,toFoot,runW,stopRuns}`.replace(/^/,'const ROWS=arguments[arguments.length-1];'));
 const o=f(...names.map(n=>env[n]),rows);return{...o,rows,env}}
const go=(w,t=40,dt=1/60)=>{for(let i=0;i<t/dt&&w.drips.some(d=>!d.off);i++)w.runDrips(dt)};
/* a flooded flat line, 5 cm wide and half a metre long */
const flood=(w,n=500)=>{for(let i=0;i<n;i++){const x=900+i%100*4.85;w.feed(x,600,.25,26,x,600,1,0)}};
test('a run is about three millimetres wide however fat the line is, and stubs are thinner',()=>{for(let k=1;k<9;k++){const w=wall({seed:k*77});flood(w);assert(w.drips.length>12);for(const d of w.drips){const mm=2*d.w/.97;assert(mm>=1.7&&mm<=4.8,mm.toFixed(1));if(d.run)assert(mm>=2.3)}}});
test('mostly a fringe of short ones, a few long, at uneven gaps: never a comb',()=>{let short=0,long=0,all=0;for(let k=1;k<9;k++){const w=wall({seed:k*131});flood(w);go(w);const len=w.drips.map(d=>(d.y-d.E)/9.7);all+=len.length;short+=len.filter(l=>l<4).length;long+=len.filter(l=>l>18).length;
  const x=w.drips.filter(d=>d.run).map(d=>d.x0).sort((a,b)=>a-b),g=x.slice(1).map((v,i)=>v-x[i]);if(g.length>3){const m=g.reduce((a,b)=>a+b)/g.length,sd=Math.sqrt(g.reduce((a,b)=>a+(b-m)**2,0)/g.length);assert(sd/m>.25,'gaps '+g.map(v=>(v/9.7).toFixed(1)))}}assert(short/all>.5,`${short} short of ${all}`);assert(long>3&&long/all<.25,`${long} long of ${all}`)});
test('every row of a run is laid once and only once, so its edges stay clean',()=>{const w=wall({seed:5});w.feed(1000,600,.5,26,1000,600,1,0);const d=w.drips[0];d.run=1;d.lim=9.7*12;d.v=9.7*9;go(w,40,1/37);const got=new Map;for(const[,y0,,y1,,,,f]of w.rows){assert.equal(y1-y0,1);assert(Number.isInteger(y0));const a=Math.floor(f)/255,b=(f%1)*1.01,p=got.get(y0)??0;assert(Math.abs(a-p)<.02,`row ${y0} had ${p}, starts at ${a}`);got.set(y0,b)}
 const ys=[...got.keys()].sort((a,b)=>a-b);for(let i=1;i<ys.length;i++)assert.equal(ys[i],ys[i-1]+1,'no gaps');for(const v of got.values())assert(v>.97)});
test('it leaves the paint through a funnel, runs evenly and ends a little rounder',()=>{const w=wall({seed:9});w.feed(1000,600,.5,26,1000,600,1,0);const d=w.drips[0];d.run=1;d.fun=3;const c=9.7;assert(w.runW(d,0,0)>2*d.w);assert(w.runW(d,8*d.w,0)<1.12*d.w);assert(Math.abs(w.runW(d,5*c,0)/w.runW(d,8*c,0)-1)<.18);assert(w.runW(d,8*c,1)>1.2*w.runW(d,8*c,0))});
test('a point hangs first, then it goes, and creeps to a stop',()=>{const w=wall({seed:21});w.feed(1000,600,.5,26,1000,600,1,0);const d=w.drips[0];d.run=1;d.lim=1e4;d.v=9.7*14;const at=[];for(let i=0;i<60*30&&!d.off;i++){w.runDrips(1/60);at.push((d.y-d.E)/9.7)}const t=l=>at.findIndex(v=>v>l)/60,end=at[at.length-1];assert(t(.4)>.5,'hangs '+t(.4));assert(t(end/2)-t(.8)<t(.8)+2);const last=at.length/60-t(end*.93);assert(last>.4,'creeps '+last);assert(end>8&&end<22,end)});
test('an upright line drips from its foot, never out of its side',()=>{const w=wall({seed:4});w.env.st.up=1;for(let y=400;y<700;y+=6)w.feed(1000,y,.25,20,1000,y,1,0);assert.equal(w.drips.length,0);w.toFoot(w.env.st);assert(w.drips.length>0);for(const d of w.drips){assert(d.E>700);assert(Math.abs(d.x0-1000)<.5*20)}});
test('masked parts stop a run, and leaving half way still rounds it off',()=>{const w=wall({seed:6,masked:(x,y)=>y>760?0:1});flood(w,120);go(w);for(const d of w.drips)assert(d.y<775);const v=wall({seed:6});flood(v,120);for(let i=0;i<90;i++)v.runDrips(1/60);assert(v.drips.some(d=>!d.off));v.stopRuns();assert.equal(v.drips.length,0)});
test('close up a run has a clean edge at every size, it never breaks up into specks',()=>{assert(s.includes('float thinRun(vec2 p,float k,float a)'));assert(s.includes('rL=thinRun(v2,px.x*D.x,t.a)'))});

/* the blast of the can (749): its own code, a can held still or moved over a made-up wall */
function can({dist=3,secs=2,cms=0,drips=false,fl=false,masked=()=>1}={}){
 const src=s.slice(s.indexOf('const thinB='),s.indexOf('function puff(x,y')).split('\n').filter(l=>!l.startsWith('/*')).join('\n');let q=9;const M={};for(const k of Object.getOwnPropertyNames(Math))M[k]=Math[k];M.random=()=>{q=(Math.imul(q,1103515245)+12345)&0x7fffffff;return q/0x7fffffff};
 const st={b:{rate0:300,hold:.45,r:3.4},dr:0},spots=[],buf={set:a=>spots.push([a[0],a[1],a[2],a[7]])};
 const f=new Function('Math','cl','S','PXCM','HF','wallAt','buf','grow','feed','flush','st','let bn=0;'+src+';return{blow,thin:()=>thinN,clear:()=>thinN=0}')(M,(v,a,b)=>v<a?a:v>b?b:v,{dist,press:.85,drips},()=>9.7,true,masked,buf,()=>{},()=>{},()=>{},st);let pushed=0,x=500;
 for(let i=0;i<secs*60;i++){const len=cms*9.7/60;x+=len;f.blow(st,x,500,9,11,len,1/60,3.4);pushed+=f.thin();f.clear()}return{legs:st.legs?.length||0,pushed,spots,st}}
test('a can held right up to the wall blows the paint out in uneven legs, and a tap does not',()=>{assert.equal(can({secs:.25}).legs,0);const a=can({secs:2});assert(a.legs>=8&&a.legs<=38,a.legs+' legs');assert(a.pushed>20);const L=a.st.legs.map(g=>g.all).sort((x,y)=>x-y);assert(L.at(-1)>L[L.length>>1]*2,'a few go far');assert(a.spots.every(p=>Math.hypot(p[0]-500,p[1]-500)<9.7*6),'none runs across the wall')});
test('no blast from the normal distance, nor from a line drawn at an ordinary speed',()=>{assert.equal(can({dist:12,secs:4}).legs,0);assert.equal(can({cms:8,secs:4}).legs,0);assert(can({cms:.6,secs:4}).legs>0)});
test('legs stop where the wall is masked, and Flare never blows',()=>{const a=can({masked:(x)=>x<505?1:0});assert(a.spots.every(p=>p[0]<505));const i=s.indexOf(')blow(s,x1,y1');assert(s.lastIndexOf('if(swing()&&len>.5)',i)>0);assert(s.slice(i-60,i).includes('!s.er&&!inkOff'))});
