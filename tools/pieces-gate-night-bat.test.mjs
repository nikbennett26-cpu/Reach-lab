import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import test from 'node:test';
const html=readFileSync('docs/pieces/index.html','utf8');
const source=html.slice(html.indexOf('/* Brief weather in an actual patch'),html.indexOf('/* ---------- loop ---------- */'));
function setup(){
 const nodes=[],events=[],handlers={},ops=[];
 const g={save(){},restore(){},translate(...a){ops.push(['position',...a])},rotate(){},scale(){},beginPath(){},moveTo(){},quadraticCurveTo(){},closePath(){},ellipse(){},fill(){ops.push(['fill'])},setTransform(){},clearRect(){},drawImage(...a){ops.push(['mask',g.globalCompositeOperation,...a])}};
 const mask={width:1448,height:160},env={now:0,doc:{surf:'gate',light:2,id:1,W:1448,H:1086},surfPx:{W:2896,H:2172},S:{scene:true},skyFor:'gate',skyIm:mask,calm:{matches:false},wingRest:()=>false,$:()=>({hidden:true}),stroking:()=>false,move:false,card:false,auto:false,pinch:false,surfSc:[0,0,1,1],view:{s:.6,x:0,y:0},innerWidth:1000,innerHeight:800,ambR:(a,b)=>(a+b)/2,ambGap:(a,b)=>(a+b)/2,window:{dispatchEvent:e=>events.push(e.detail)},CustomEvent:class{constructor(_,opts){this.detail=opts.detail}},document:{addEventListener(k,f){handlers[k]=f},createElement:tag=>({tagName:tag.toUpperCase(),width:2,height:2,style:{},setAttribute(){},remove(){this.removed=true},getContext(){return g}}),hidden:false},cv:{after:n=>nodes.push(n)}};
 const api=runInNewContext(source+'\n({step:weatherAirStep, reset:weatherAirReset, state:()=>weatherAir})',env);
 return {api,env,nodes,events,handlers,ops,mask};
}
test('Yellow Gate night has a rare silent bat; day has no bat',()=>{
 const {api,env,nodes,events,ops,mask}=setup();
 api.step(.01);assert.ok(api.state().b>25&&api.state().b<55);
 assert.equal(nodes.length,0);api.state().b=0;api.step(.01);
 const e=api.state().event;assert.equal(e.kind,'bat');assert.ok(e.duration>=5.5&&e.duration<=8.5);
 assert.ok(api.state().b>=75);assert.equal(nodes.length,1);
 env.now=e.duration*.2;api.step(.1);assert.ok(ops.some(o=>o[0]==='fill'));
 const m=ops.find(o=>o[0]==='mask');assert.equal(m[1],'destination-in');assert.equal(m[2],mask);
 assert.equal(events.at(-1).kind,'bat');assert.equal(nodes[0].tagName,'CANVAS');assert.ok(+parseFloat(nodes[0].style.height)<120);
 const b=api.state().b;env.stroking=()=>true;api.step(.1);assert.equal(api.state().event,null);assert.equal(api.state().b,b);assert.ok(nodes[0].removed);assert.equal(nodes[0].width,0);
 env.stroking=()=>false;env.doc.light=0;api.step(.1);assert.equal(api.state(),null);
});
test('Only run when the real sky is available and visible; skip when motion is disabled or hidden',()=>{
 const {api,env,nodes,handlers}=setup();
 env.skyIm=null;api.step(.01);api.state().b=0;api.step(.1);assert.equal(nodes.length,0);
 env.skyIm={width:1448,height:160};env.view.y=-800;api.step(.1);assert.equal(nodes.length,0);
 env.view.y=0;api.step(.1);assert.equal(api.state().event.kind,'bat');
 env.document.hidden=true;handlers.visibilitychange();assert.equal(api.state(),null);assert.ok(nodes[0].removed);
 env.document.hidden=false;env.calm.matches=true;api.step(.1);assert.equal(api.state(),null);
 env.calm.matches=false;env.S.scene=false;api.step(.1);assert.equal(api.state(),null);
});
