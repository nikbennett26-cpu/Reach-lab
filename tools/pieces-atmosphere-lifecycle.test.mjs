import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const s=readFileSync('docs/pieces/index.html','utf8'),src=s.slice(s.indexOf('function loopGo(t)'),s.indexOf('/* ---------- touch, pen, mouse ----------'));
test('gallery or lost context release the existing room and do not restart stale visible arrivals',()=>{
 const events=[],mock={hr:{},doc:{},fx:{},mw:{},rainScene:{},music:null,gal:{hidden:false},last:0,tickAt:0};
 const fn=new Function('m',`let {hr,doc,fx,mw,rainScene,music,last,tickAt}=m;const $=()=>m.gal,gl={isContextLost:()=>false};const put=n=>m.events.push(n);const hearOff=()=>{put('room');hr=null},passOut=()=>put('train'),roadOut=()=>put('road'),fxOut=()=>put('park'),mwOut=()=>put('motorway'),rainDrop=()=>put('ripples'),weatherAirReset=()=>put('weather'),rollerStop=()=>put('roller'),musicPause=()=>put('music');${src};return loopGo`);
 mock.events=events;const go=fn(mock);go(1);go(2);assert.deepEqual(events.filter(x=>['room','train','road','park','motorway'].includes(x)),['room','train','road','park','motorway']);
});
