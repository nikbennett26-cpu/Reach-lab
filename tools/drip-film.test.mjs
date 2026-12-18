import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const source = readFileSync(new URL('../src/js/14-rain-runs-ledge.js', import.meta.url), 'utf8');
function simulate({ n=180, radius=2.7, width=12, endWidth=2, fused=true, protectedAt=Infinity }={}) {
  const ctxs = [];
  function canvas() {
    const points = [];
    const g = {
      points, fills: 0, arcs: 0,
      beginPath() {}, closePath() {}, save() {}, restore() {},
      moveTo(x,y) { points.push([x,y]); }, lineTo(x,y) { points.push([x,y]); },
      bezierCurveTo(x1,y1,x2,y2,x3,y3) { this.arcs++; points.push([x1,y1],[x2,y2],[x3,y3]); },
      quadraticCurveTo(x1,y1,x2,y2) { points.push([x1,y1],[x2,y2]); },
      fill() { this.fills++; },
    };
    ctxs.push(g);
    return g;
  }
  const top=44,left={y:top,rad:radius,rows:Array(n+1).fill(40),links:[]};
  const right={y:top,rad:radius,rows:Array.from({length:n+1},(_,i)=>40+width+(endWidth-width)*(i/n)**2),links:[]};
  const pair={l:left,r:right,top,width,last:-1,filled:-1};
  left.links.push(pair);right.links.push(pair);
  const clamp=(n)=>Math.max(0,Math.min(1,n));
  const scope={clamp,LMW:128,v126GapMask:[],v126InkAt:()=>0,v126Visible:(x,y)=>y<protectedAt,
    idm:{x:canvas()},roof167:()=>[[40,top],[40+width,top]]};
  const region=source.slice(source.indexOf('function stretch165('),source.indexOf('function mergeRuns('));
  assert(region.length>0);
  vm.runInNewContext('const FILM_TRACK_ROWS=26;\n'+region,scope);
  scope.stretch165(pair,{sid:1,id:1},canvas(),canvas(),fused);
  return {pair,ctxs};
}

test('a late merge cannot fill the tall space between its trails',()=>{
  const {pair,ctxs}=simulate();
  assert(pair.filled>1&&pair.filled<=19,`bridge extended ${pair.filled}px from the stroke`);
  for (const g of ctxs) {
    assert.equal(g.fills,1);
    assert.equal(g.arcs,1);
    assert(g.points.every(([,y])=>y<=pair.top+19));
  }
});

test('fine distant drips do not get bridged',()=>{
  const {ctxs}=simulate({radius:.55,width:11,endWidth:11,fused:false});
  assert(ctxs.every(g=>g.fills===0));
});

test('a heavily fed close pair still gets a short curved shoulder',()=>{
  const {pair,ctxs}=simulate({n:12,radius:2.6,width:8,endWidth:6,fused:false});
  assert(pair.filled>=2&&pair.filled<=12);
  assert(ctxs.every(g=>g.arcs===1));
});

test('the shoulder cannot paint through the carriage trim mask',()=>{
  const {ctxs}=simulate({protectedAt:46});
  assert(ctxs.every(g=>g.fills===0));
});
