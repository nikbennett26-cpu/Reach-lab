import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
const src=readFileSync(new URL('../src/js/19-frame-loop-lighting.js',import.meta.url),'utf8');
const from=src.indexOf('const _glScr='),to=src.indexOf('function stampFlowSheen',from);
const code=src.slice(from,to).slice(0,src.slice(from,to).indexOf("document.addEventListener('visibilitychange'")+src.slice(from,to).slice(src.slice(from,to).indexOf("document.addEventListener('visibilitychange'")).indexOf('\n')+1);
function make(){
 let writes=0,timer=0;
 const pending=new Map(),events={};
 const scope={down:false,document:{hidden:false,addEventListener(k,f){events[k]=f},createElement(){
   let w=300,h=150;return{get width(){return w},set width(v){if(v)writes++;w=v},get height(){return h},set height(v){if(v)writes++;h=v}}
 }}, freeC(c){c.width=0;c.height=0},addEventListener(k,f){events[k]=f},
 setTimeout(f){pending.set(++timer,f);return timer},clearTimeout(k){pending.delete(k)}};
 vm.createContext(scope);vm.runInContext(code,scope);
 return {scope,pending,events,writes:()=>writes};
}
test('12 fast lifts reuse small gloss buffers and schedule one cleanup',()=>{
 const {scope,pending,writes}=make();
 for(let i=0;i<12;i++){for(let j=0;j<3;j++)scope.glScr(j,1000,1200);scope.releaseGlossScratch()}
 assert.equal(writes(),6);assert.equal(pending.size,1);
 const [f]=pending.values();pending.clear();f();
 for(let j=0;j<3;j++)scope.glScr(j,1000,1200);
 assert.equal(writes(),12);
});
test('large buffers and background pages release scratch immediately',()=>{
 const {scope,pending,events}=make();
 for(let j=0;j<3;j++)scope.glScr(j,1700,1400);
 scope.releaseGlossScratch();assert.equal(pending.size,0);
 const c=scope.glScr(0,1000,1200);scope.releaseGlossScratch();
 scope.document.hidden=true;events.visibilitychange();
 assert.equal(c.width,0);assert.equal(pending.size,0);
});
