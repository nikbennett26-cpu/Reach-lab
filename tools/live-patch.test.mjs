import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const r=f=>readFileSync(new URL('../src/js/'+f,import.meta.url),'utf8');
const c=r('22-glass-3d-compose.js'),code=c.slice(c.indexOf('let live649=null'),c.indexOf('function composeLive649'));
const make=o=>{const e={down:true,stroke:{cp:{x:100,y:100}},tool:'draw',playOn:false,playTail:false,demo:false,twist:null,compare:false,lastMove:1000,drips:[],falls:[],spreads:[],bleedL:[],bleedQ:[],mist:[],waterOn:false,chromes:[],QA:{ema:16},livePt:{x:110,y:100},last:{x:110,y:100},predPt:null,R:()=>8,curScale:1,dpr:2,dctx:{canvas:{width:2000,height:1400}},...o};
 return new Function(...Object.keys(e),code+'return {patch:livePatch649,due:liveDue649,mark:liveMark649,set:(n,f,s=stroke)=>{liveN649=n;liveFull649=f;liveFor649=s},stroke}')(...Object.values(e))};
test('only the patch the pen touched is redrawn while a line is being drawn',()=>{
 const m=make();m.set(0,1000);m.mark(100,100,110,100,30);const q=m.patch(1010);assert.ok(q&&q[0]<=140&&q[0]+q[2]>=280&&q[2]*q[3]<2000*1400*.05,JSON.stringify(q));
});
test('the whole wall is due for a new line, a resting pen, and regularly while paint runs',()=>{
 let m=make();m.set(1,1000,{});assert.equal(m.patch(1010),null);m=make();m.set(1,1000);assert.equal(m.due(1230),true);assert.equal(m.due(1100),false);
 m=make({drips:[1]});m.set(2,1000);assert.equal(m.due(1050),true);assert.equal(m.due(1030),false);m.set(1,1000);assert.equal(m.due(1050),false);
 m=make({drips:[1],QA:{ema:60}});m.set(2,1000);assert.equal(m.due(1120),false,'slow frames: the pen goes first');assert.equal(make({down:false}).patch(1010),null);assert.equal(make({playOn:true}).patch(1010),null);
 assert.match(r('19-frame-loop-lighting.js'),/!wallRests646\(now\)\)\{composeLive649\(now\)/);assert.match(r('19-frame-loop-lighting.js'),/!playOn\?liveDue649\(now\)/);
});
const s=r('18-pointer-input.js'),clamp='const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));';
test('the guessed tip never reaches past the nib, so nothing is taken back',()=>{
 const t=new Function(clamp+s.slice(s.indexOf('const TIPMS649'),s.indexOf('// The Pencil has stopped sending'))+'return {tipAhead614,TIPMS649}')();
 const h=[];for(let i=0;i<14;i++)h.push({x:i*9,y:0,t:i*4});const to=t.tipAhead614(h,t.TIPMS649);assert.ok(to.x-h[13].x>3&&to.x-h[13].x<=12.1,to.x-h[13].x);
});
test('far-apart Pencil points are joined along the curve, close ones and corners are left alone',()=>{
 const mk=()=>new Function('let stroke={};'+s.slice(s.indexOf('let penReal649'),s.indexOf('/* A long guess shows line'))+'return penFill649')(),P=(a,t)=>({x:500+150*Math.cos(a),y:400+150*Math.sin(a),t});
 let f=mk(),worst=0,n=0;for(let k=0;k<20;k++)for(const p of f(P(k*.3,k*50))){n++;if(k>1)worst=Math.max(worst,Math.abs(Math.hypot(p.x-500,p.y-400)-150))}assert.ok(n>90);assert.ok(worst<1.8,'on the circle: '+worst);
 f=mk();let c=0;for(let k=0;k<20;k++)c+=f({x:k*4,y:0,t:k*4}).length;assert.equal(c,20);
 f=mk();f({x:0,y:0,t:0});f({x:60,y:0,t:50});for(const p of f({x:60,y:60,t:100}))assert.ok(Math.abs(p.x-60)<1e-9,'a corner stays sharp');
});
