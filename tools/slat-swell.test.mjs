/* A marker line on real slats (958): it swells on each slat, pokes out a little at some lips, and does nothing on any other wall. */
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const R=f=>readFileSync(new URL('../src/js/'+f,import.meta.url),'utf8'),s=R('06-wet-ink-flow.js'),h=s.slice(s.indexOf('function slatRows958'),s.indexOf('/* a run that lands on the bar under the shutter,'));
const make=(id,o={})=>{const fills=[];const X=new Proxy({},{get:(t,k)=>k in t?t[k]:k==='fill'?()=>fills.push(1):()=>{},set:(t,k,v)=>(t[k]=v,true)});
 const stroke={x0:1e9,x1:-1e9,len:200};const hs=Array.from({length:12},(_,i)=>[0,100+i*30,400,100+i*30,3]);
 const f=new Function('bands','vanWall604','phFor','wallShape','photoRect','stroke','demo','waxStick637','pen','playOn','stk','curCol','noise522','clamp',h+';return slatSwell958')([{s:{id},x:0,y:0,w:400,h:800}],()=>id==='van',()=>({width:400}),()=>({hs}),()=>({x:0,y:0,w:400,h:800}),stroke,false,()=>!!o.stick,o.pen||{},!!o.play,{x:X},()=>'#111111',(a,b,c)=>{const v=Math.sin(a*12.9+b*78.2+c*3.1)*43758.5;return v-Math.floor(v)},(v,a=0,b=1)=>Math.max(a,Math.min(b,v)));
 const w=[];for(let y=90;y<440;y+=1)w.push(f(200,y,12));return{w,fills,stroke}};
test('the line swells on each slat and is thin in the joints, never by much',()=>{const {w,fills}=make('van');const lo=Math.min(...w),hi=Math.max(...w);assert(hi>1.06&&hi<1.25,String(hi));assert(lo<1&&lo>.85,String(lo));assert(fills.length>4&&fills.length<22,String(fills.length))});
test('nothing on other walls, for the paint stick, metal tips, or old recordings',()=>{for(const r of[make('glass'),make('van',{stick:1}),make('van',{pen:{metal:1}}),make('van',{play:1})]){assert(r.w.every(v=>v===1));assert.equal(r.fills.length,0)}
 assert(make('van',{play:1,pen:{_slatSwell958:1}}).fills.length>0)});
test('recorded and kept in backups',()=>{assert(R('33-replay-video.js').includes("slatSwell958:tool==='draw'")&&R('33-replay-video.js').includes('pen._slatSwell958='));assert(R('33d-backup.js').includes('o.slatSwell958='))});
