import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
const s=readFileSync(new URL('../src/js/19-frame-loop-lighting.js',import.meta.url),'utf8');
const source=s.slice(s.indexOf('const nightGlintCache175='),s.indexOf('let rim171;'));
test('photographed light centre, warmer core and dim shade; reuse until framing moves',()=>{
 const lamp={x:85,y:120,r:230};
 const {get}=vm.runInNewContext(source+';({get:nightGlint175})',{
  W:600,H:800,lampMap145:()=>lamp,lamp139:()=>({x:.2,y:.25}),
  sodiumGrad175(ctx,x,y,r){return {x,y,r,stops:[],addColorStop(t,colour){this.stops.push([t,colour])}}}
 });
 const ctx={},a=get(ctx,300,400,true);
 assert.deepEqual([a.x,a.y,a.r],[42.5,60,115]);
 assert.equal(get(ctx,300,400,true),a);
 assert.match(a.stops[0][1],/255,242,203,1/);
 assert.match(a.stops.at(-1)[1],/132,165,202,\.07/);
 lamp.x+=10;
 assert.notEqual(get(ctx,300,400,true),a);
});
test('dry night frames invalidate the old wet cache',()=>{
 const a=s.indexOf('function drawLight(x)'),b=s.indexOf("const k=W+'x'+H",a);
 const scope={W:600,cur:{id:'night'},lightOn:true,wgOn2:false,wetLayerActive:()=>false,LCOMB:{_wall175:'night'},lForce:false};
 const {call}=vm.runInNewContext(s.slice(a,b)+'};({call:drawLight})',scope);
 call({});assert.equal(scope.LCOMB._wall175,null);assert.equal(scope.lForce,true);
});
