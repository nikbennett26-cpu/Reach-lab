import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {runInNewContext} from 'node:vm';

const read = name => readFileSync(new URL('../src/js/'+name+'.js',import.meta.url),'utf8');
const drawing=read('08-drawing'), start=read('15a-stroke-start');
const drawCode='const solid530=()=>false,fluidPen531=()=>false;'+drawing.slice(drawing.indexOf('function chWear('),drawing.indexOf('let AC=null'));
const markerCode=start.slice(start.indexOf("function markerContact500("),start.indexOf("function feltWearFilm500("));
const streakCode=start.slice(start.indexOf('function streaks('),start.indexOf('function flushStreaks('));
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);

function fixture(tip='chisel') {
  let rotation=NaN;
  const ctx={beginPath(){},save(){},translate(){},rotate(a){rotation=a},roundRect(){},rect(){},restore(){},fill(){}};
  const pen={tip,w:8,th:3,ink:'oil',valve:true,fray:0,mush:0,life:.25,flow:.3,tipDry:.5};
  const scope={navigator:{},playOn:false,tipCtx:null,stk:{x:ctx},pen,stroke:{gaps:[{}],v125Roll:18},TAU:Math.PI*2,
    g3Mark(){},poolNote(){}, inkPat(){},curCol(){},R:()=>4,MM:1,angle:24,curScale:1,leanNow:.4,
    sm:t=>t*t*(3-2*t),clamp,window:{HSPhysicsV2:true,HSPhysicsV20:true},INK:{oil:{}},
    freshChisel157:()=>false,penFilm507:()=>false,overlapPaint506:()=>true,feltMk:()=>true,flushStreaks(){}};
  return {scope,f:runInNewContext(drawCode+markerCode+streakCode+'\n;({chiselWT,tipPath,blob,streaks,chiselContactExtent})',scope),rotation:()=>rotation};
}

test('rolled chisel stamp and pool use one actual blade angle',()=>{
  const {f,rotation}=fixture();
  f.tipPath(0,20,20);
  near(rotation(),Math.PI*42/180);
  f.blob(20,20,4,{});
  near(rotation(),Math.PI*42/180);
});

test('starved chisel fibre lanes clip to the projected rolled, leaned contact',()=>{
  const {scope,f}=fixture();
  f.streaks({x:0,y:0},{x:0,y:8},.8);
  const q=scope.stroke.sq[0],theta=Math.PI*42/180;
  near(q.nx,Math.cos(theta));near(q.ny,Math.sin(theta));
  const shape=f.chiselWT(1);
  near(q.span158,shape.w/2);
  near(q.hw,f.chiselContactExtent(shape.w,shape.t,shape.rr,Math.cos(theta),Math.sin(theta)));
  assert.ok(q.hw<scope.pen.w/2);
});

test('rounded chisel contact keeps its full cardinal widths and rounds diagonals',()=>{
  const {f}=fixture(),u=Math.SQRT1_2;
  near(f.chiselContactExtent(8,4,1,1,0),4);
  near(f.chiselContactExtent(8,4,1,0,1),2);
  assert.ok(f.chiselContactExtent(8,4,1,u,u)<f.chiselContactExtent(8,4,0,u,u));
});

test('non-chisel streak width and normal are unchanged',()=>{
  const {scope,f}=fixture('needle');
  f.streaks({x:0,y:0},{x:0,y:8},.8);
  const q=scope.stroke.sq[0];
  near(q.nx,-1);near(q.ny,0);near(q.hw,4);near(q.span158,4);
});

test('surface joint probes use the rolled nib rather than the preset angle',()=>{
  const {scope}=fixture();
  const body=start.slice(start.indexOf('const _a=chiselContactAngle()'),start.indexOf('if(_n===2)curScale'));
  assert.ok(body.startsWith('const _a='));
  const calls=[];
  scope.x=10;scope.y=20;scope.s={};scope.wallJoint142={};
  scope.joint142=(x,y)=>{calls.push([x,y]);return {dx:100,dy:100,hw:1}};
  runInNewContext(body,scope);
  assert.equal(calls.length,2);
  const [x,y]=calls[0],a=Math.PI*42/180;
  near((y-20)/(x-10),Math.tan(a));
  near(calls[0][0]+calls[1][0],20);near(calls[0][1]+calls[1][1],40);
});

test('modern liquid-paint felt routes starvation to soft fibres, not the rail cutter',()=>{
  const {scope,f}=fixture();
  scope.penFilm507=()=>true;
  f.streaks({x:0,y:0},{x:0,y:8},.8);
  assert.equal(scope.stroke.sq,undefined);
});
