import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../src/js/18-pointer-input.js',import.meta.url),'utf8').split('\n').find(l=>l.startsWith('let lipDx=0;const pt='));
const lips=JSON.parse(readFileSync(new URL('../src/js/05-photo-surfaces.js',import.meta.url),'utf8').match(/VANLIP604=\{van:(\[[^\]]+\])/)[1]).map(y=>y/1846*832);
const make=()=>new Function('cvRect','touchOff','lipYs','tubeStrips','vanWall604','let down=false,tsS=1;const penOff881=()=>[0,0];'+src+';return{pt,set:v=>{down=v}}')(()=>({left:0,top:0}),{x:0,y:0},()=>lips,()=>null,()=>true);
test('ink lands under the finger all the way down the van shutter',()=>{
 assert.ok(lips.length>30);
 for(const type of ['touch','pen'])for(let k=0;k<40;k++){const m=make();m.set(false);m.pt({clientX:200,clientY:60,pointerType:type,timeStamp:0});m.set(true);
  for(let y=60;y<800;y+=1.5){const o=m.pt({clientX:200,clientY:y,pointerType:type,timeStamp:y});assert.ok(Math.hypot(o.x-200,o.y-y)<1.8,`${y}: ${o.x}`)}}
});
