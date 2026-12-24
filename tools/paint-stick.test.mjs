import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const u=f=>new URL('../src/'+f,import.meta.url),r=f=>readFileSync(u(f),'utf8'),wax=r('js/15w3-wax-stick.js');
const f=new Function('const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),sm=t=>t*t*(3-2*t);'+wax.match(/function waxCover637.*\n/)[0]+wax.match(/const waxTooth637=.*\n/)[0]+'return {waxCover637,waxTooth637}')();
test('the stick is solid in the middle and breaks up at the edge, more on a rough wall and in a quick line',()=>{
 const wall=f.waxTooth637({id:'plastic',rough:.03,absorb:0}),glass=f.waxTooth637({id:'shop',rough:0}),brick=f.waxTooth637({id:'x',rough:.28,absorb:.06}),c=(q,t,fast=0)=>f.waxCover637(q,t,fast,.5,0);
 assert.ok(glass<wall&&wall<brick);assert.ok(c(.4,wall)>.9);assert.ok(c(1,wall)<.55);assert.ok(c(.4,brick)<c(.4,wall));assert.ok(c(.5,wall,1)<c(.5,wall,0)-.15);assert.ok(c(.9,glass)>.8,'even on glass');
});
test('some lines lie flat and solid, the rest stay grainy, always a mix, and a recording repeats it',()=>{
 for(const t of [.16,.45,1]){assert.ok(f.waxCover637(.8,t,1,.5,0,1)>.97,'solid to near the rim');assert.ok(f.waxCover637(1.04,t,0,.5,0,1)<.75,'dry rim')}
 const g=new Function('let playOn=false,pen={};'+wax.match(/let waxKind642[^\n]*\n/)[0]+wax.match(/function waxSolid642.*\n/)[0]+'return ()=>{waxKind642=null;return waxSolid642()}')();
 for(let k=0;k<20;k++){let n=0;for(let i=0;i<4;i++)n+=g();assert.equal(n,2)}
 for(const x of ['33-replay-video.js','33d-backup.js'])assert.ok(r('js/'+x).includes('waxSolid642'));
});
test('eleven colours, each named, no brand, nothing wet',()=>{
 const line=r('js/01-inks-pens.js').split('\n').find(l=>l.startsWith('{"id":"stick13"')),p=JSON.parse(line.replace(/,$/,''));assert.equal(p.colors.length,11);assert.equal(new Set(p.colors).size,11);for(const c of p.colors)assert.ok(p.cNames[c]);assert.equal(p.ink,'solid');
 assert.ok(!/sakura|solid marker/i.test(line+wax+r('js/23b-pen-rack.js')));for(const x of ['stick-lid','stick-lid-ink','pen2-stick13'])assert.ok(existsSync(u(`assets/${x}.webp`)));
});
test('the stick is quick: laid once a frame as a few lines, never dab by dab, and never treated as wet',()=>{
 const stampBody=wax.slice(wax.indexOf('function waxStamp637'),wax.indexOf('function waxLay641'));assert.ok(!/\.fill\(|\.stroke\(|waxPat637/.test(stampBody),'a dab paints nothing itself');
 assert.match(wax,/compose=function\(\)\{waxFlush641\(\);show\(\)\}/);assert.match(wax,/end0=function\(\)\{waxFlush641\(\);done\(\)\}/);
 assert.match(r('js/19-frame-loop-lighting.js'),/function glossAdd\(\)\{[^\n]*waxStick637\(\)&&!demo/);assert.match(r('js/09-drips.js'),/function queueBleed\(\)\{if\(waxStick637\(\)/);assert.match(r('js/15e-stroke-flow-stamp.js'),/if\(demo\|\|!waxStick637\(\)/);
});
test('rubbed paint, not speckle: a thin film in the low spots, solid where it lands, drier along a pull',()=>{
 const b=new Function('const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),sm=t=>t*t*(3-2*t),noise522=()=>.5;'+wax.slice(wax.indexOf('function waxBody643'),wax.indexOf('function waxLay641'))+'return waxBody643')(),at=(d,solid=0,k=.2)=>b({d,k,n:1,solid},10);
 assert.ok(at(0)>.8&&at(0)>at(60)+.3&&at(900)<at(130),'solid start, drier later');assert.ok(at(300,1)>.7&&at(300)<.35,'the two kinds stay apart');
 assert.match(r('js/22-glass-3d-compose.js'),/waxUnder643\(x\);x\.drawImage\(stk\.c/);assert.match(r('js/15e-stroke-flow-stamp.js'),/waxUnder643\(bx\);bx\.drawImage\(stk\.c/);
});
