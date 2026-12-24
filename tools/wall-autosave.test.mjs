import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
const s=readFileSync(new URL('../src/js/34-replay-library.js',import.meta.url),'utf8');
function setup(){
 const state={now:1e6,puts:[],draws:0,closed:0};
 const ctx={save(){},setTransform(){},drawImage(){state.draws++},restore(){}};
 const c={width:10,height:10,toBlob(cb){state.callback=cb}};
 const scope={bleedL:[],performance:{now:()=>state.now},cloneC:c=>c,freeC(){},clamp:v=>Math.max(0,Math.min(1,v)),sm:v=>v,cur:{id:'wplastic'},W:10,H:10,dpr:1,playOn:false,playTail:false,down:false,drips:[],overOn:false,overL:{c:{width:0}},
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
