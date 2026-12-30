import test from 'node:test';import assert from 'node:assert/strict';import{readFileSync}from'node:fs';
const src=readFileSync(new URL('../src/js/08-drawing.js',import.meta.url),'utf8'),a=src.indexOf('const spen866='),z=src.indexOf('// 0 for a firm press, 1 for a full one',a);
function world(){return Function(`const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));let lastPT='pen',PAD_PENCIL230=false,playOn=false,demo=false,down=false,stroke={dwell:0},tool='draw';const satCap=()=>1.5;const pen={squeeze:1,sat:.7,life:1};${src.slice(a,z)}
return{pen,write(raw,s){down=true;for(let t=0;t<s;t+=.016){raw866=raw;press866(0,.016)}},lift(s){down=false;for(let t=0;t<s;t+=.016)press866(0,.016)},hold(v){stroke.dwell=v},pad(){PAD_PENCIL230=true}}`)()}
test('ordinary S Pen writing leaves the squeeze where it was set',()=>{const w=world();w.write(.42,20);assert.equal(w.pen.sat,.7);w.write(.52,20);assert.ok(w.pen.sat<.72)});
test('a hard press lifts it past 100% and it comes back down',()=>{const w=world();w.write(.42,2);w.write(.9,1);assert.ok(w.pen.sat>1.1,String(w.pen.sat));w.write(.42,2.5);assert.ok(w.pen.sat<.73,String(w.pen.sat))});
test('it comes down after the pen is lifted too, and the bar wins',()=>{const w=world();w.write(.9,1);w.lift(2.5);assert.ok(w.pen.sat<.73);w.write(.9,1);w.lift(.1);w.pen.sat=1.2;w.lift(3);assert.equal(w.pen.sat,1.2)});
test('a heavy hand gets used to itself',()=>{const w=world();w.write(.68,60);assert.ok(w.pen.sat<.8,String(w.pen.sat))});
test('the iPad keeps its own rules',()=>{const w=world();w.pad();w.write(.95,2);assert.equal(w.pen.sat,.7)});
