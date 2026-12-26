import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8'),cut=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const fix=S=>new Function('S',cut('const SOUND=','sound();\n')+'sound();return S')(S);
test('a setting that went bad is put right, so there is always paint',()=>{const ok={dist:12,press:.4,steady:50,ang:35,flz:60,col:'#112233'};assert.deepEqual(fix({...ok}),ok);for(const v of[null,NaN,undefined,'x',0,-1,9]){assert.equal(fix({...ok,press:v}).press,.85);}assert.equal(fix({...ok,dist:null}).dist,12);assert.equal(fix({...ok,ang:null}).ang,35);assert.equal(fix({...ok,col:null}).col,'#1277c8')});
test('every slider move is checked, and a test mark is looked at after opening',()=>{assert(s.includes('0,1));sound();sliders();preview()}'));assert(s.includes('return paintCheck()}'));assert(cut('function paintCheck(','function testMark(').includes('HF=false'))});
test('paint falls into the joints of the water tunnel and runs down them',()=>{const f=new Function('surfPx','doc','surfSc',cut('const RIBS=','\n')+cut('const SEALS=','\n').replace(/\/\*.*?\*\//g,'')+';return inSeal'),q=f({W:2022},{W:2022,surf:'water'},[0,0,1,1]);assert.equal(q(684),683.5);assert.equal(q(689),687.4);assert.equal(q(1340),1339.4);assert.equal(q(660),null);assert.equal(f({W:2022},{W:2022,surf:'gate'},[0,0,1,1])(684),null);assert(s.includes("mt.sunk?-1:1"))});
