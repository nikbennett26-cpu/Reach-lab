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
test('the line stays slim on a phone, new or worn, and keeps its width on an iPad',()=>{
 const w=+r('js/01-inks-pens.js').match(/"id":"stick13"[^\n]*?"w":([\d.]+)/)[1],k=new Function('const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));'+wax.match(/function stickWear648.*\n/)[0]+'return stickWear648')(),px=s=>w*4*k(s,false);
 assert.ok(px(.05)>9&&px(.05)<11.5);assert.ok(px(1)>px(.05)*1.2&&px(1)<15.5,'worn is wider, never fat');assert.ok(Math.abs(k(1,true)-1)<1e-9);assert.match(r('ipad/variants.json'),/Paint stick[^\n]*"w\\":7,/);
});
test('eleven colours, each named, no brand, nothing wet',()=>{
 const line=r('js/01-inks-pens.js').split('\n').find(l=>l.startsWith('{"id":"stick13"')),p=JSON.parse(line.replace(/,$/,''));assert.equal(p.colors.length,11);assert.equal(new Set(p.colors).size,11);for(const c of p.colors)assert.ok(p.cNames[c]);assert.equal(p.ink,'solid');
 assert.ok(!/sakura|solid marker/i.test(line+wax+r('js/23b-pen-rack.js')));for(const x of ['stick-lid','stick-lid-ink','pen2-stick13'])assert.ok(existsSync(u(`assets/${x}.webp`)));
});
test('the stick is quick: laid once a frame as a few lines, never dab by dab, and never treated as wet',()=>{
 const stampBody=wax.slice(wax.indexOf('function waxStamp637'),wax.indexOf('/* What makes it read'));assert.ok(stampBody.length>200&&!/\.fill\(|\.stroke\(|waxPat637/.test(stampBody),'a dab paints nothing itself');
 assert.match(wax,/compose=function\(\)\{waxFlush641\(\);waxLook644\(\);show\(\)\}/);assert.match(wax,/end0=function\(\)\{waxFlush641\(\);waxHand647\(\);done\(\)\}/);
 assert.match(r('js/19-frame-loop-lighting.js'),/function glossAdd\(\)\{[^\n]*waxStick637\(\)&&!demo/);assert.match(r('js/09-drips.js'),/function queueBleed\(\)\{if\(waxStick637\(\)/);assert.match(r('js/15e-stroke-flow-stamp.js'),/if\(demo\|\|!waxStick637\(\)/);
});
test('rubbed paint, not speckle: a thin film in the low spots, solid where it lands, drier along a pull',()=>{
 const b=new Function('const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),sm=t=>t*t*(3-2*t),noise522=()=>.5;'+wax.slice(wax.indexOf('function waxBody643'),wax.indexOf('function waxLay641'))+'return waxBody643')(),at=(d,solid=0,k=.2)=>b({d,k,n:1,solid},10);
 assert.ok(at(0)>.8&&at(0)>at(60)+.3&&at(900)<at(130),'solid start, drier later');assert.ok(at(300,1)>.7&&at(300)<.35,'the two kinds stay apart');
 assert.match(r('js/22-glass-3d-compose.js'),/waxUnder643\(x\);x\.drawImage\(liveLine647\(\)/);assert.match(r('js/15e-stroke-flow-stamp.js'),/waxUnder643\(bx\);bx\.drawImage\(stk\.c/);
});
test('the stick reads the real wall: grout and rust are missed, a flat wall is left alone, solid lines miss least',()=>{
 const cut=(a,b)=>wax.slice(wax.indexOf(a),wax.indexOf(b)),F=new Function('const dpr=2,MM=4,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));'+cut('function waxDepth644','function waxRead644')+cut('function waxMiss644','function waxLay641').replace(/\/\/ the film goes[^\n]*/,'')+'return {waxDepth644,waxCuts644,waxMiss644}')();
 const w=120,h=80,L=new Float32Array(w*h).fill(180);for(let i=0;i<w*h;i++)L[i]+=(i*7919%5)-2;const flat=F.waxDepth644(L,w,h,7),cf=F.waxCuts644(flat);assert.equal(flat.filter(v=>v>cf[2]).length,0,'noise is not relief');
 for(let x=0;x<w;x++)for(let y=40;y<43;y++)L[y*w+x]=95;const D=F.waxDepth644(L,w,h,7),c=F.waxCuts644(D);assert.ok(D[41*w+60]>c[0],'the joint is a low spot');assert.ok(D[20*w+60]<c[2]);assert.ok(c[0]>c[1]&&c[1]>c[2]);
 const a=(b,k,i)=>F.waxMiss644(b,k,1,0,10).filter(q=>q[0]===i).reduce((s,q)=>s+q[1],0);assert.ok(a(.95,0,2)===0&&a(.1,0,2)>.9&&a(.1,.9,1)>a(.1,0,1));
 assert.match(wax,/w\.t\|\|down\|\|demo/,'never read while writing');assert.match(r('js/05-photo-surfaces.js'),/function v120Invalidate\(\)\{waxForget644\(\)/);
});
test('a new line rubs into the old: no overlap shows, and it carries older colour along until it runs out',()=>{
 assert.match(wax,/x\.globalAlpha=1\/\* a full coat/);
 const F=new Function('const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),INK={oil:1,solid:1},MM=4,inkG=[0,2,1],colG=["#111111","#0b7f6d","#0b7f6d"];let cell=0;const inkCell=()=>cell;'+wax.slice(wax.indexOf('const WAXLANE645'),wax.indexOf('/* Laid as grain'))+'return {take:waxTake645,at:c=>cell=c}')();
 const W={n:3,len:5,nx:0,ny:1,d:200},Q=[0,0,10],sum=()=>W.lanes.reduce((a,l)=>a+l.a,0);F.at(2);F.take(W,Q,10);assert.equal(sum(),0,'only soft stick paint is picked up');
 F.at(1);for(let i=0;i<8;i++)F.take(W,Q,10);const full=sum();assert.ok(full>1.5&&W.load>.95);assert.equal(W.lanes[0].c,'#0b7f6d');
 F.at(0);for(let i=0;i<4;i++)F.take(W,Q,10);const mid=sum();assert.ok(mid<full&&mid>.2,'dragged on past the crossing');for(let i=0;i<60;i++)F.take(W,Q,10);assert.ok(sum()<.1&&W.load<.05,'and then gone');
 for(const f of ['22-glass-3d-compose.js','15e-stroke-flow-stamp.js'])assert.ok(r('js/'+f).includes('waxOver645('));
});
