import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
const html=readFileSync(process.argv[2]||'docs/pieces/index.html','utf8');
const source=html.slice(html.indexOf('/* Brief weather in an actual patch'),html.indexOf('/* ---------- loop ---------- */'));
assert.ok(source.includes('weatherAirStep'));
const events=[],nodes=[],handlers={};
const node=tag=>({tagName:tag.toUpperCase(),width:2,height:2,style:{},setAttribute(){},remove(){this.removed=true},getContext(){return {setTransform(){},clearRect(){},beginPath(){},moveTo(){},lineTo(){},ellipse(){},stroke(){},createLinearGradient(){return {addColorStop(){}}}}}});
const env={nightYardSuspenseActive:()=>false,now:0,doc:{surf:'midnight',light:0,id:1,W:1448,H:1086},surfPx:{},S:{scene:true},calm:{matches:false},wingRest:()=>false,$:()=>({hidden:true}),stroking:()=>false,move:false,card:false,auto:false,pinch:false,surfSc:[0,0,1,1],view:{s:.6,x:0,y:0},innerWidth:1000,innerHeight:800,ambR:(a,b)=>(a+b)/2,ambGap:(a,b)=>(a+b)/2,window:{dispatchEvent:e=>events.push(e.detail)},CustomEvent:class{constructor(_,opts){this.detail=opts.detail}},document:{addEventListener(k,f){handlers[k]=f},createElement:tag=>node(tag),hidden:false},cv:{after:n=>nodes.push(n)}};
const api=runInNewContext(source+'\n({step:weatherAirStep, reset:weatherAirReset, state:()=>weatherAir, beam:WEATHER_BEAM, water:WEATHER_WATER})',env);
api.step(.01);assert.ok(api.state());assert.equal(nodes.length,0);assert.ok(api.state().r>12&&api.state().r<25);const first=api.state().r;env.stroking=()=>true;api.step(.5);assert.equal(api.state().r,first);env.stroking=()=>false;api.step(.1);assert.ok(api.state().r<first);
api.state().r=0;api.step(.01);assert.equal(api.state().event.kind,'drizzle');assert.ok(api.state().event.duration>=18&&api.state().event.duration<=22);assert.equal(api.state().event.drops.length,48);assert.equal(nodes.length,2);assert.equal(events.at(-1).phase,'start');
env.now=1.25;api.step(.05);assert.ok(api.state().event.time>=1.25,'real scene clock catches up after a slow rendered frame');
api.step(.1);const [beam,water]=nodes;assert.ok(parseFloat(beam.style.height)<150);assert.ok(parseFloat(water.style.top)>500);assert.ok(parseFloat(water.style.height)<80);
const quiet=api.state().r;env.stroking=()=>true;api.step(.1);assert.equal(api.state().event,null);assert.equal(api.state().r,quiet);assert.ok(nodes.every(n=>n.removed));assert.equal(events.at(-1).phase,'stop');assert.equal(beam.width,0);
env.stroking=()=>false;api.step(.01);api.state().a=0;api.step(.01);assert.equal(api.state().event.kind,'aircraft');assert.equal(events.at(-1).dir,api.state().event.dir);api.step(.1);assert.ok(nodes.at(-1).style.cssText.includes('width:2px;height:2px'));
env.document.hidden=true;handlers.visibilitychange();assert.equal(api.state(),null);assert.equal(events.at(-1).phase,'stop');
env.document.hidden=false;env.doc.surf='tracks';api.step(.01);assert.equal(api.state(),null);env.doc.surf='hopper';env.doc.light=0;api.step(.1);assert.equal(api.state(),null);env.doc.light=2;api.step(.01);api.state().a=0;env.nightYardSuspenseActive=()=>true;api.step(.01);assert.equal(api.state().event,null);assert.equal(api.state().a,0);env.nightYardSuspenseActive=()=>false;api.step(.01);assert.equal(api.state().event.kind,'aircraft');
// Beck at night: the aircraft goes behind trees using the existing sky mask.
api.reset();env.doc.surf='beck';env.doc.light=0;api.step(.1);assert.equal(api.state(),null);
env.doc.light=2;env.surfPx={W:100,H:75};env.skyFor='beck';const mask=new Uint8ClampedArray(100*20*4);for(let y=0;y<20;y++)for(let x=0;x<100;x++)mask[(y*100+x)*4+3]=x<30||x>65?255:0;env.skyIm={width:100,height:20,getContext:()=>({getImageData:()=>({data:mask,width:100,height:20})})};
api.step(.01);api.state().a=0;api.step(.01);const plane=api.state().event;assert.equal(plane.kind,'aircraft');plane.dir=1;plane.time=plane.duration*.15;api.step(.1);assert.ok(+plane.dot.style.opacity>0);plane.time=plane.duration*.5;api.step(.1);assert.equal(+plane.dot.style.opacity,0);plane.time=plane.duration*.85;api.step(.1);assert.ok(+plane.dot.style.opacity>0);
env.S.scene=false;api.step(.1);assert.equal(api.state(),null);env.S.scene=true;env.calm.matches=true;api.step(.1);assert.equal(api.state(),null);
console.log('Weather overlay: beam/puddle bounds, idle-only, aircraft night-only, stop events, hidden, disabled and reduced-motion gates passed.');

assert.match(html,/const planePan=sec=>flight\*\.24\*cl\(2\*sec\/span-1,-1,1\)/);assert.match(html,/p\.pan\.linearRampToValueAtTime\(planePan\(elapsed\+l\),t\+l\)/);
