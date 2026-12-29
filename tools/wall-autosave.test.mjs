import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
const s=readFileSync(new URL('../src/js/34-replay-library.js',import.meta.url),'utf8');
function setup(){
 const state={now:1e6,puts:[],draws:0,closed:0,material:[]};
 const ctx={save(){},setTransform(){},drawImage(){state.draws++},restore(){}};
 const c={width:10,height:10,toBlob(cb){state.callback=cb},getContext(){return ctx}};
 const scope={bleedL:[],chromes:[],metalOn:false,etchOn:false,fjOn:false,baked:{c,x:ctx},putMetal:im=>state.material.push(["metal",im]),putEtch:im=>state.material.push(["etchL",im]),putFJ:im=>state.material.push(["fjL",im]),performance:{now:()=>state.now},cloneC:c=>c,freeC(){},clamp:v=>Math.max(0,Math.min(1,v)),sm:v=>v,cur:{id:'wplastic'},W:10,H:10,dpr:1,playOn:false,playTail:false,down:false,drips:[],overOn:false,overL:{c:{width:0}},
   inkG:new Uint8Array([1,2]),colG:['black','white'],washG:new Uint8Array([0,0]),
   clearTimeout(){},setTimeout(){return 1},compose(){},console,
   RL_LAYERS:()=>({baked:{c,x:ctx}}),
   RLDB:{async put(v){state.puts.push(v)},async del(){},async get(){return state.record}},
   createImageBitmap:()=>new Promise(ok=>{state.decode=()=>ok({width:10,height:10,close(){state.closed++}})})};
 vm.createContext(scope);
 vm.runInContext(s.slice(s.indexOf('let rlSaveT='),s.indexOf("$('#wipeT').addEventListener")),scope);
 vm.runInContext('rlRestored=true',scope);
 return {state,scope};
}
test('surface change during PNG capture cannot write mixed wall metadata',async()=>{
 const {state,scope}=setup();const p=scope.rlSaveNow(false);
 scope.cur={id:'night'};state.callback({png:true});await p;
 assert.equal(state.puts.length,0);
});
test('unchanged wall still saves',async()=>{
 const {state,scope}=setup();const p=scope.rlSaveNow(false);
 state.callback({png:true});await p;
 assert.equal(state.puts.length,1);assert.equal(state.puts[0].surf,'wplastic');
});
test('replay tail cannot overwrite a saved wall',async()=>{
 const {state,scope}=setup();scope.playTail=true;await scope.rlSaveNow(true);
 assert.equal(state.callback,undefined);assert.equal(state.puts.length,0);
});
test('an in-flight restore cannot paint over a newly started stroke',async()=>{
 const {state,scope}=setup();state.record={v:1,surf:'wplastic',W:10,H:10,dpr:1,t:Date.now(),inkG:[1,1],layers:{baked:{}}};
 const p=scope.rlRestore();await new Promise(resolve=>setImmediate(resolve));scope.down=true;state.decode();await p;
 assert.equal(state.draws,0);assert.equal(state.closed,1);
});
test('a wall that is still dripping is saved a few seconds after the pen lifts, once, and not in the middle of a line',async()=>{
 const {state,scope}=setup();scope.drips.push({});vm.runInContext('rlTouch=999000',scope);
 await scope.rlSaveNow();assert.equal(state.callback,undefined);
 state.now=1003000;const p=scope.rlSaveNow();state.callback({png:true});await p;assert.equal(state.puts.length,1);
 state.callback=undefined;await scope.rlSaveNow();assert.equal(state.callback,undefined);
 scope.drips.length=0;const q=scope.rlSaveNow();state.callback({png:true});await q;assert.equal(state.puts.length,2);
 scope.down=true;state.callback=undefined;await scope.rlSaveNow();assert.equal(state.callback,undefined);
});
test('drying ink cannot stop a save, but a wipe does',async()=>{
 const {state,scope}=setup();let p=scope.rlSaveNow();scope.rlAutoSave();state.callback({png:true});await p;assert.equal(state.puts.length,1);
 p=scope.rlSaveNow();vm.runInContext('rlWipes++',scope);state.callback({png:true});await p;assert.equal(state.puts.length,1);
});

test('a settled snapshot contains the pending chrome coat, but does not settle the actual wall',()=>{
 const {state,scope}=setup();const live={width:8,height:5,tag:'live-chrome'};
 scope.chromes.push({c:live,x:3,y:6});const draws=[];
 const copy={width:10,height:10,getContext(){return {drawImage(...a){draws.push(a)}}}};
 scope.cloneC=()=>copy;const out=scope.rlCopy();
 assert.equal(out.baked,copy);assert.equal(draws.length,1);
 assert.deepEqual(draws[0],[live,3,6]);assert.equal(scope.chromes.length,1);assert.equal(live.width,8);
});
test('fresh chrome is autosaved after the same quiet window as drips and saved again when cured',async()=>{
 const {state,scope}=setup();scope.chromes.push({c:{width:2,height:2},x:2,y:4});
 vm.runInContext('rlTouch=999000',scope);
 await scope.rlSaveNow();assert.equal(state.callback,undefined);
 state.now=1004000;const a=scope.rlSaveNow();state.callback({png:true});await a;assert.equal(state.puts.length,1);
 state.callback=undefined;await scope.rlSaveNow();assert.equal(state.callback,undefined);
 scope.chromes.length=0;const b=scope.rlSaveNow();state.callback({png:true});await b;assert.equal(state.puts.length,2)
});
test('only artwork masks that are active add new optional PNGs',()=>{
 const env={baked:{},idm:{},ghost:{},ghostC:{},smearC:{},overL:{},metal:{},etchL:{},fjL:{},overOn:false,metalOn:false,etchOn:false,fjOn:false};
 vm.createContext(env);vm.runInContext(s.slice(s.indexOf('const RL_LAYERS='),s.indexOf('let rlSaveT=')),env);
 const keys=()=>Array.from(vm.runInContext('Object.keys(RL_LAYERS())',env));
 assert.deepEqual(keys(),['baked','idm','ghost','ghostC','smearC']);
 env.metalOn=true;assert.deepEqual(keys(),['baked','idm','ghost','ghostC','smearC','metal']);
 env.etchOn=env.fjOn=true;assert.deepEqual(keys(),['baked','idm','ghost','ghostC','smearC','metal','etchL','fjL']);
});
test('old v1 records still restore with no material masks; newer records restore optional masks after all decode',async()=>{
 const {state,scope}=setup();const record={v:1,surf:'wplastic',W:10,H:10,dpr:1,t:Date.now(),inkG:[1,1],colG:['black','white'],layers:{baked:{id:'baked'}}};
 scope.createImageBitmap=async b=>({width:10,height:10,id:b.id,close(){state.closed++}});
 state.record=record;await scope.rlRestore();assert.equal(state.draws,1);assert.equal(state.material.length,0);
 state.record={...record,layers:{...record.layers,metal:{id:'metal-data'},etchL:{id:'etch-data'},fjL:{id:'fluorescent-data'}}};
 await scope.rlRestore();assert.equal(state.draws,2);
 assert.deepEqual(state.material.map(([k,v])=>[k,v.id]),[['metal','metal-data'],['etchL','etch-data'],['fjL','fluorescent-data']]);
 assert.equal(state.closed,5);
});
