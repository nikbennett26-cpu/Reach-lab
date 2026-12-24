import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const r=f=>readFileSync(new URL('../src/js/'+f,import.meta.url),'utf8');
test('the lit sign is only worked out round the sign, and holds still while a dry line is drawn',()=>{
 const s=r('05-photo-surfaces.js'),h=s.match(/function neonHolds647\(\)\{.*\}/)[0],st={},hold=(o={})=>new Function(...Object.keys({down:1,tool:1,stroke:1,neonFor647:1,drips:1,bleedQ:1,neonAt647:1,performance:1}),h+'return neonHolds647()')(...Object.values({down:true,tool:'draw',stroke:st,neonFor647:st,drips:[],bleedQ:[],neonAt647:0,performance:{now:()=>100},...o}));
 assert.equal(hold(),true);assert.equal(hold({down:false}),false,'worked out again at the lift');assert.equal(hold({drips:[1]}),false);assert.equal(hold({tool:'buff'}),false);assert.equal(hold({neonFor647:{}}),false,'a new line starts fresh');assert.equal(hold({performance:{now:()=>900}}),false);
 assert.match(s,/neonBox647;t\.save\(\)[^\n]*t\.clip\(\)/);
});
test('the finished light is blended only where there is ink',()=>{
 const s=r('19-frame-loop-lighting.js'),f=s.slice(s.indexOf('function lightDraw647'),s.indexOf('\n}',s.indexOf('function lightDraw647'))>0?s.length:undefined).split('\n').slice(0,2).join('\n');
 const run=box=>{const L={width:100,height:200,_box647:box},c=[];new Function('LCOMB','nightGloss147','x',f+';lightDraw647(x,200,400)')(L,()=>false,{drawImage:(...a)=>c.push(a.slice(1))});return c};
 assert.deepEqual(run(null),[],'a clean wall costs nothing');assert.deepEqual(run([10,20,30,40]),[[8,18,34,44,16,36,68,88]]);assert.deepEqual(run(undefined),[[0,0,200,400]]);
});
test('the live stick line is never on a layer that gets read back, and is handed over once at the lift',()=>{
 const w=r('15w3-wax-stick.js');assert.match(w,/willReadFrequently:false/);assert.ok(!/waxLive647[^\n]*getImageData/.test(w));
 assert.match(w,/end0=function\(\)\{waxFlush641\(\);waxHand647\(\);done\(\)\}/);assert.match(r('22-glass-3d-compose.js'),/drawImage\(liveLine647\(\),-X0,-Y0\)/);assert.match(r('05f-wall-shape.js'),/liveLine647\(\)/);
});
